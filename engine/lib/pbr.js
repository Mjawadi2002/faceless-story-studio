/* pbr.js: physically based materials for the pixel-voxel look. Off unless story.pbr is set or story.look is "cinematic" (older stories keep the flat look).
   - MeshStandardMaterial with a roughness / metalness palette picked from the texture name
   - a normal map and a roughness map derived from every pixel texture (luminance used as height)
   - world-space procedural noise on world blocks that breaks tiling (colour and roughness)
   - skin: wrap lighting, warm scatter at the light/shadow edge, back-light translucency (cheap subsurface scattering)
   - PCSS soft sun shadows that are sharp at contact and soften with distance
   - the ambient occlusion pass itself lives in stage.js (Stage.render), switched on by PBR.on
   Everything is drawn in code; no texture or asset is copied from any game. */
(function(){
const PBR={on:false,o:{},info:{}};
/* [name test, roughness, metalness, normal strength, kind] - first match wins */
const PAL=[
 [/gold/,.3,.45,1.2,'metal'],
 [/iron|plate|chain|steel|armor|helm|metal/,.36,.35,1.5,'metal'],
 [/water|glass|ice|crystal/,.08,0,.5,'glass'],
 [/^head|skin/,.55,0,.12,'skin'],
 [/shoe|boot|leather|belt|strap|barrel/,.68,0,1.1,'leather'],
 [/plank|log|wood|dead|crate|table|stool|bowl|hay/,.78,0,1.4,'wood'],
 [/leaves|leaf|pine|grass|tuft|flower|moss|mushroom/,.66,0,1.1,'leaf'],
 [/bone|horn/,.48,0,1.0,'bone'],
 [/snow/,.62,0,.8,'snow'],
 [/magma|hell|basalt|obsidian/,.66,0,1.7,'rock'],
 [/stone|brick|cobble|slate|spire|blackstone|dirt|path|ash|mountain|rock/,.9,0,1.9,'stone'],
 [/cloth|robe|cape|torso|sleeve|leg|banner|soup/,.94,0,.9,'cloth'],
];
function classify(key){for(const p of PAL)if(p[0].test(key))return p;return [null,.82,0,.6,'plain'];}

/* derive normal + roughness maps from a pixel CanvasTexture (cached on the texture) */
function derive(t,strength){
  const ud=t.userData||(t.userData={});if(ud.nrm)return ud;
  const cv=t.image,w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data;
  const L=new Float32Array(w*h);let mean=0;for(let i=0;i<w*h;i++){L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;mean+=L[i];}mean/=w*h;
  const at=(x,y)=>L[((y+h)%h)*w+((x+w)%w)];
  const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const nc=mk(),rc=mk(),nx=nc.getContext('2d'),rx=rc.getContext('2d'),ni=nx.createImageData(w,h),ri=rx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const dx=(at(x+1,y)-at(x-1,y))*strength,dy=(at(x,y+1)-at(x,y-1))*strength;
    let X=-dx,Y=dy,Z=1;const n=Math.hypot(X,Y,Z);X/=n;Y/=n;Z/=n;const o=(y*w+x)*4;
    ni.data[o]=(X*.5+.5)*255;ni.data[o+1]=(Y*.5+.5)*255;ni.data[o+2]=(Z*.5+.5)*255;ni.data[o+3]=255;
    const r=Math.max(.45,Math.min(1,.78+(mean-at(x,y))*.6));ri.data[o]=ri.data[o+1]=ri.data[o+2]=r*255;ri.data[o+3]=255;}
  nx.putImageData(ni,0,0);rx.putImageData(ri,0,0);
  const tex=c=>{const q=new THREE.CanvasTexture(c);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.magFilter=THREE.NearestFilter;q.minFilter=THREE.LinearMipmapLinearFilter;q.anisotropy=8;return q;};
  ud.nrm=tex(nc);ud.rgh=tex(rc);return ud;
}

const NOISE=`
float pbrH(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float pbrN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(pbrH(i),pbrH(i+vec3(1,0,0)),f.x),mix(pbrH(i+vec3(0,1,0)),pbrH(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(pbrH(i+vec3(0,0,1)),pbrH(i+vec3(1,0,1)),f.x),mix(pbrH(i+vec3(0,1,1)),pbrH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const DIRECT=/float dotNL = saturate\( dot\( geometry\.normal, directLight\.direction \) \);\s*vec3 irradiance = dotNL \* directLight\.color;/;
const SKIN=`float dNL = dot( geometry.normal, directLight.direction );
	float dotNL = saturate( dNL );
	vec3 irradiance = directLight.color * saturate( ( dNL + .42 ) / 1.42 );
	irradiance += directLight.color * vec3( .62, .24, .14 ) * ( 1. - abs( dNL ) ) * .3 * step( -.42, dNL );
	irradiance += directLight.color * vec3( .62, .2, .1 ) * pow( saturate( dot( geometry.viewDir, -directLight.direction ) ), 5. ) * .3;`;
const LEAF=`float dNL = dot( geometry.normal, directLight.direction );
	float dotNL = saturate( dNL );
	vec3 irradiance = directLight.color * saturate( ( dNL + .25 ) / 1.25 );
	irradiance += directLight.color * vec3( .32, .42, .08 ) * pow( saturate( dot( geometry.viewDir, -directLight.direction ) ), 3. ) * .45;`;
const CHAR=/^(head|torso|sleeve|leg|shoe|robe|cape|n\d)/;
function patch(m,kind,world,ch){
  const amt=world?(kind==='stone'||kind==='rock'?.2:.14):0;
  m.onBeforeCompile=sh=>{
    let v=sh.vertexShader,f=sh.fragmentShader;
    if(world){
      v=v.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvWP=(modelMatrix*wp).xyz;}');
      f=f.replace('#include <common>','#include <common>\nvarying vec3 vWP;'+NOISE)
       .replace('#include <map_fragment>','#include <map_fragment>\n{float nz=pbrN(vWP*.37)*.6+pbrN(vWP*1.9)*.4;diffuseColor.rgb*=1.+(nz-.5)*'+amt.toFixed(3)+';}')
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(pbrN(vWP*4.3)-.5)*.14,.04,1.);');
    }
    if(kind==='skin'||kind==='leaf'){
      const ch=THREE.ShaderChunk.lights_physical_pars_fragment;
      if(DIRECT.test(ch)){f=f.replace('#include <lights_physical_pars_fragment>',ch.replace(DIRECT,kind==='skin'?SKIN:LEAF));PBR.info[kind]=1;}else PBR.info.directMiss=1;
    }
    if(ch)f='#define PBR_MASK '+(PBR.o.charMask??.5).toFixed(3)+'\n'+f;
    sh.vertexShader=v;sh.fragmentShader=f;
  };
  m.customProgramCacheKey=()=>'pbr4'+kind+(world?'w':'')+(ch?'c':'');
}
const metals=[];
/* replacement for pix.js lam(): t is a pixel texture, extra = material options, o = {world, kind} */
PBR.mat=function(t,extra,o){
  o=o||{};const key=(t&&t.userData&&t.userData.key)||'';const p=classify(o.kind==='skin'?'skin':key);
  const kind=o.kind||p[4];
  const m=new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:p[1],metalness:p[2]},extra||{}));
  if(t&&t.image&&t.image.getContext){const ud=derive(t,p[3]*(PBR.o.normal??1));m.normalMap=ud.nrm;m.normalScale=new THREE.Vector2(1,1);m.roughnessMap=ud.rgh;m.roughness=Math.min(1,p[1]/.78);}
  if(kind==='metal'||kind==='glass')metals.push(m);
  patch(m,kind,!!o.world,!o.world&&(o.kind==='skin'||CHAR.test(key)));m.userData.pbr=kind;return m;
};
/* convert any plain Lambert material left in the scene (sets, props, fx) once, keeping colour, map, emissive, transparency */
const done=new Map();
PBR.upgradeScene=function(scene){
  scene.traverse(o=>{if(!o.isMesh||o.userData.pbrDone)return;o.userData.pbrDone=1;
    if(o.castShadow&&!o.isInstancedMesh)o.receiveShadow=true;
    const conv=m=>{if(!m||!m.isMeshLambertMaterial)return m;if(done.has(m))return done.get(m);
      const n=PBR.mat(m.map||null,{color:m.color.clone(),emissive:m.emissive.clone(),emissiveMap:m.emissiveMap,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,depthWrite:m.depthWrite,fog:m.fog},{world:o.isInstancedMesh});
      if(!m.map){n.roughness=.82;}n.userData=Object.assign({},m.userData,{pbr:n.userData.pbr});done.set(m,n);return n;};
    o.material=Array.isArray(o.material)?o.material.map(conv):conv(o.material);});
  PBR.info.upgraded=done.size;
};
/* small environment for metals and glass, rebuilt when the sky colours change */
let pm=null,envRT=null,lastKey='';
PBR.env=function(r,top,bot,hor){
  if(PBR.o.env===0)return;
  const key=[top.getHexString(),bot.getHexString(),hor.getHexString()].join();if(key===lastKey)return;lastKey=key;
  if(!pm)pm=new THREE.PMREMGenerator(r);
  const es=new THREE.Scene(),g=new THREE.SphereGeometry(10,32,16),pos=g.attributes.position,col=new Float32Array(pos.count*3),tc=new THREE.Color();
  for(let i=0;i<pos.count;i++){const y=pos.getY(i)/10;if(y>0)tc.copy(hor).lerp(top,Math.pow(y,.6));else tc.copy(hor).lerp(bot,Math.pow(-y,.5));col[i*3]=tc.r;col[i*3+1]=tc.g;col[i*3+2]=tc.b;}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,depthWrite:false})));
  if(envRT)envRT.dispose();envRT=pm.fromScene(es,.02);
  metals.forEach(m=>{m.envMap=envRT.texture;m.envMapIntensity=m.userData.pbr==='glass'?1.2:1.35;m.needsUpdate=true;});
};
/* PCSS for the sun (orthographic shadow camera of half-size sb, depth range far): inserted into getShadow() */
PBR.patchShadows=function(sb,range){
  const lc=THREE.ShaderChunk,lf=lc.lights_fragment_begin,MK=PBR.o.shadowMask??.78;
  const RX=/directLight\.color \*= all\( bvec2\( directLight\.visible, receiveShadow \) \) \? getShadow\( directionalShadowMap\[ i \], directionalLightShadow\.shadowMapSize, directionalLightShadow\.shadowBias, directionalLightShadow\.shadowRadius, vDirectionalShadowCoord\[ i \] \) : 1\.0;/;
  if(lf.indexOf('pbrSunMask')<0&&RX.test(lf)){
    lc.lights_fragment_begin='float pbrSunMask=1.;\n'+lf.replace(RX,'pbrSunMask=min(pbrSunMask,all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0);')
      +'\n#ifndef PBR_MASK\n#define PBR_MASK '+(+MK).toFixed(3)+'\n#endif\nreflectedLight.directDiffuse*=mix(1.,pbrSunMask,PBR_MASK);reflectedLight.directSpecular*=pbrSunMask;\n';
    PBR.info.mask=1;
  }else if(lf.indexOf('pbrSunMask')<0)PBR.info.maskMiss=1;
  if(PBR.o.pcss===0)return;
  const c=THREE.ShaderChunk,s=c.shadowmap_pars_fragment;if(s.indexOf('pcssSun')>=0)return;
  const light=PBR.o.shadowSoft??.045;
  const fn=`
#define PCSS_SB ${(+sb).toFixed(2)}
#define PCSS_RANGE ${(+range).toFixed(2)}
#define PCSS_LIGHT ${(+light).toFixed(4)}
vec2 pcssDisk(int i,float a){float r=sqrt((float(i)+.5)/32.);float th=float(i)*2.39996+a;return vec2(cos(th),sin(th))*r;}
float pcssSun(sampler2D sm,vec2 smSize,vec4 sc){
  float zr=sc.z;vec2 tx=1./smSize;float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float a=ign*6.2831853;
  float sUV=.55/(2.*PCSS_SB);float sum=0.,n=0.;
  for(int i=0;i<16;i++){vec2 o=pcssDisk(i*2,a)*sUV;float d=unpackRGBAToDepth(texture2D(sm,sc.xy+o));if(d<zr){sum+=d;n+=1.;}}
  if(n<.5)return 1.;
  float dist=(zr-sum/n)*PCSS_RANGE;float pen=clamp(dist*PCSS_LIGHT,.015,.5)/(2.*PCSS_SB);pen=max(pen,1.6*tx.x);
  float lit=0.;for(int i=0;i<32;i++){vec2 o=pcssDisk(i,a)*pen;lit+=step(zr,unpackRGBAToDepth(texture2D(sm,sc.xy+o)));}
  return lit/32.;
}
`;
  let t=s.replace('#ifdef USE_SHADOWMAP','#ifdef USE_SHADOWMAP'+fn);
  const k='#if defined( SHADOWMAP_TYPE_PCF )';const i=t.indexOf(k);
  if(i<0){PBR.info.pcssMiss=1;return;}
  t=t.slice(0,i)+'return pcssSun( shadowMap, shadowMapSize, shadowCoord );\n\t\t'+t.slice(i);
  c.shadowmap_pars_fragment=t;PBR.info.pcss=1;
};
window.PBR=PBR;
})();

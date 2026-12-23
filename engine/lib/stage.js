/* stage.js: renderer, light, time of day, camera (with portrait handling). Exposes window.Stage.
   Time-of-day keyframes are the ones of the Tawelti world (morning, golden hour, dusk, night). */
(function(){
const {K,clamp,lerp}=VX;
const KF=[
 {s1:0xA9DCCB,s2:0xF6F7F4,hs:0xFFFFFF,hg:0xBFE3D4,hi:.62,sc:0xFFF6E3,si:.7,sp:[-9,15,10],lamp:0,win:0xBFE3D4},
 {s1:0x8CCBBE,s2:0xF6D79A,hs:0xFFEBC8,hg:0xE0C79C,hi:.55,sc:0xFFC577,si:.8,sp:[13,9,9],lamp:.15,win:0xFFE0A0},
 {s1:0x2E5163,s2:0xE69F5A,hs:0x9DB1C4,hg:0x6A5558,hi:.42,sc:0xFF9A5A,si:.5,sp:[15,4.5,6],lamp:.75,win:0xFFD27A},
 {s1:0x0E1E1A,s2:0x2B4A3F,hs:0x7F9AB8,hg:0x24333A,hi:.34,sc:0x8FA8FF,si:.26,sp:[-8,13,6],lamp:1,win:0xFFD27A}];

const Stage={K,KF};
Stage.init=function(canvas,opts){
  opts=opts||{};
  const W=innerWidth,H=innerHeight;Stage.W=W;Stage.H=H;Stage.portrait=H>W;
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:false});
  r.setPixelRatio(1);r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xBFE3D4,36,110);
  const cam=new THREE.PerspectiveCamera(Stage.portrait?54:36,W/H,.5,260);
  const hemi=new THREE.HemisphereLight(0xffffff,0xBFE3D4,.9);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffffff,.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  const sb=opts.shadowBox||16;Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:1,far:90});sun.shadow.bias=-.0016;sun.shadow.normalBias=.08;
  scene.add(sun,sun.target);
  if(window.PBR&&PBR.on){r.shadowMap.type=THREE.PCFShadowMap;sun.shadow.mapSize.set(PBR.o.smap||2048,PBR.o.smap||2048);PBR.patchShadows(sb,89);r.toneMapping=THREE.NoToneMapping;}
  const plights=[[-1.5,3,-2.5],[4,3,-2]].map(p=>{const l=new THREE.PointLight(0xFFB868,0,13,2);l.position.set(...p);scene.add(l);return l;});
  const winMat=new THREE.MeshBasicMaterial({color:0xBFE3D4}),lampMat=new THREE.MeshBasicMaterial({color:0xFFE9B8});
  Object.assign(Stage,{r,scene,cam,hemi,sun,plights,winMat,lampMat});
  return Stage;
};
const tmpC=new THREE.Color();
/* v: 0 morning, 1 golden hour (about .33), 2 dusk (.66), 3 night (1) -> pass 0..1 */
Stage.setTod=function(v,sky){
  const {scene,hemi,sun,plights,winMat,lampMat}=Stage;
  const x=clamp(v,0,1)*3,i=Math.min(2,Math.floor(x)),f=x-i,a=KF[i],b=KF[i+1],L=(p,q)=>lerp(p,q,f);
  const mix=(k)=>new THREE.Color(a[k]).lerp(new THREE.Color(b[k]),f);
  const s1=mix('s1'),s2=mix('s2');
  const bg=sky&&sky.color!=null?new THREE.Color(sky.color):s1;
  scene.background=bg;scene.fog.color.copy(sky&&sky.fog!=null?new THREE.Color(sky.fog):s2);
  hemi.color.copy(mix('hs'));hemi.groundColor.copy(mix('hg'));hemi.intensity=L(a.hi,b.hi);
  sun.color.copy(mix('sc'));sun.intensity=L(a.si,b.si);
  const d=[L(a.sp[0],b.sp[0]),L(a.sp[1],b.sp[1]),L(a.sp[2],b.sp[2])];
  sun.position.set(d[0]*1.6,d[1]*1.6,d[2]*1.6);sun.target.position.set(0,0,0);Stage.sunDir=sun.position.clone();
  const lamp=L(a.lamp,b.lamp);Stage.lamp=lamp;plights.forEach(p=>p.intensity=.22+lamp*1.1*(Stage.lampScale==null?1:Stage.lampScale));
  if(window.PBR&&PBR.on){const hi=hemi.intensity;PBR.env(Stage.r,hemi.color.clone().multiplyScalar(hi*1.1),hemi.groundColor.clone().multiplyScalar(hi*.5),scene.fog.color.clone().multiplyScalar(.9));}
  winMat.color.copy(mix('win'));lampMat.color.set(0xFFE9B8).lerp(new THREE.Color(0xFFC060),lamp);
};

/* ---- camera ---- */
const smooth=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const EASE={smooth,linear:x=>clamp(x,0,1),in:x=>{x=clamp(x,0,1);return x*x*x;},out:x=>{x=clamp(x,0,1);return 1-Math.pow(1-x,3);}};
const V3=(a)=>new THREE.Vector3(a[0],a[1],a[2]);
Stage.camKeys=[];Stage.shots={};Stage.actors={};Stage.pull=1.18;
/* resolve one key to {p:Vector3,l:Vector3} at time t */
function resolveKey(k,t,orbitF){
  const por=Stage.portrait;
  if(k.orbit){
    const o=k.orbit,f=orbitF==null?0:orbitF,a=lerp(o.a0,o.a1,f)*Math.PI/180,c=o.c;
    return {p:new THREE.Vector3(c[0]+Math.sin(a)*o.r,o.h,c[2]+Math.cos(a)*o.r),l:new THREE.Vector3(c[0],c[1]+(o.ly||0),c[2])};
  }
  if(k.follow){
    const a=Stage.actors[k.follow],o=k.off||[2,2,4],ly=k.ly==null?1.3:k.ly;
    const x=a?a.x:0,z=a?a.z:0,y=a?(a.y||0):0;
    return {p:new THREE.Vector3(x+o[0],y+o[1],z+o[2]),l:new THREE.Vector3(x,y+ly,z)};
  }
  const p=(por&&k.pp)?k.pp:k.p,l=(por&&k.pl)?k.pl:k.l;
  const P=V3(p),Lk=V3(l);
  if(por&&!k.pp&&Stage.pull!==1){P.sub(Lk).multiplyScalar(Stage.pull).add(Lk);}
  return {p:P,l:Lk};
}
Stage.camAt=function(t){
  const K_=Stage.camKeys;if(!K_.length)return;
  let i=0;while(i<K_.length-2&&K_[i+1].t<=t)i++;
  if(K_.length===1){const r=resolveKey(K_[0],t,0);Stage.cam.position.copy(r.p);Stage.cam.lookAt(r.l);return;}
  const a=K_[i],b=K_[i+1],raw=(t-a.t)/Math.max(1e-6,b.t-a.t),f=(EASE[a.ease]||smooth)(raw);
  let p,l;
  if(a.orbit){const r=resolveKey(a,t,(EASE[a.ease]||smooth)(raw));p=r.p;l=r.l;}
  else{
    const A=resolveKey(a,t,0),B=resolveKey(b,t,0);
    p=A.p.lerp(B.p,f);l=A.l.lerp(B.l,f);
  }
  /* handheld: slow deterministic drift (sum of sines), per key 'hand' or story.handheld */
  const hand=(a.hand!=null?a.hand:Stage.hand)||0;
  if(hand){const n1=Math.sin(t*.71+1.3)*.6+Math.sin(t*1.37+.4)*.3+Math.sin(t*2.9)*.1,n2=Math.sin(t*.53+2.1)*.6+Math.sin(t*1.61+.9)*.3+Math.sin(t*3.3+1)*.1,n3=Math.sin(t*.89+.7)*.6+Math.sin(t*1.93)*.4;
    p.x+=n1*hand;p.y+=n2*hand*.7;p.z+=n3*hand*.5;l.x+=n2*hand*.35;l.y+=n1*hand*.3;}
  /* shake: deterministic, from story.shake [{t,d,amp,roll}] - exponential decay, several frequencies, a little roll */
  let roll=lerp(a.roll||0,b.roll!=null?b.roll:(a.roll||0),f);
  (Stage.shakes||[]).forEach(s=>{const e=t-s.t;if(e>=0&&e<s.d){const k=Math.exp(-e/(s.d*.35))*(s.amp||.12)*(1-e/s.d);
    p.x+=(Math.sin(t*61)*.6+Math.sin(t*97+2)*.4)*k;p.y+=(Math.sin(t*47+1)*.6+Math.sin(t*83)*.4)*k;l.x+=Math.sin(t*53+2)*k*.5;l.y+=Math.sin(t*71+3)*k*.4;roll+=Math.sin(t*39+1)*k*(s.roll!=null?s.roll:.35);}});
  Stage.cam.position.copy(p);Stage.cam.lookAt(l);if(roll)Stage.cam.rotateZ(roll);
  Stage.lookPt=l;Stage.camPt=p;
  if(a.fov||b.fov){const fa=a.fov||Stage.cam.fov,fb=b.fov||fa;Stage.cam.fov=lerp(fa,fb,f);Stage.cam.updateProjectionMatrix();}
};
Stage.setCamKeys=function(keys,shots){
  Stage.shots=shots||{};
  Stage.camKeys=keys.map(k=>{
    let o=Object.assign({},k);
    if(typeof k.shot==='string'){const s=Stage.shots[k.shot];if(!s)throw new Error('unknown shot "'+k.shot+'" (set shots: '+Object.keys(Stage.shots).join(', ')+')');o=Object.assign({},s,k);delete o.shot;}
    return o;
  }).sort((x,y)=>x.t-y.t);
};

/* ---- lighting that follows the shot: the sun's shadow box is centred on what the camera looks at; a rim light from behind the subject ---- */
Stage.follow=function(){
  const {sun,lookPt,camPt}=Stage;if(!lookPt)return;
  const L=new THREE.Vector3(lookPt.x,Math.max(0,lookPt.y-1.2),lookPt.z);
  if(Stage.shadowFollow!==false){const d=Stage.sunDir||sun.position.clone();sun.target.position.copy(L);sun.position.copy(L).add(d);sun.target.updateMatrixWorld();}
  const rm=Stage.rim;if(rm&&camPt){const v=new THREE.Vector3().subVectors(lookPt,camPt).setY(0).normalize();rm.position.set(lookPt.x+v.x*8,lookPt.y+5,lookPt.z+v.z*8);rm.target.position.copy(lookPt);rm.target.updateMatrixWorld();}
};
Stage.setRim=function(color,i){if(!Stage.rim){Stage.rim=new THREE.DirectionalLight(0xffffff,0);Stage.scene.add(Stage.rim,Stage.rim.target);}Stage.rim.color.set(color);Stage.rim.intensity=i;};
/* ---- bloom: scene -> multisampled target -> bright pass -> blur (quarter res, two passes) -> added back ---- */
Stage.initPost=function(o){
  const r=Stage.r,W=Stage.W,H=Stage.H;o=Object.assign({strength:.4,threshold:.55,knee:.25,radius:1.0},o||{});Stage.postO=o;
  const ro={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat};
  let rt;if(r.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget){rt=new THREE.WebGLMultisampleRenderTarget(W,H,ro);rt.samples=4;}else rt=new THREE.WebGLRenderTarget(W,H,ro);
  const q=(w,h)=>new THREE.WebGLRenderTarget(w,h,ro),w4=Math.max(2,W>>2),h4=Math.max(2,H>>2),w8=Math.max(2,W>>3),h8=Math.max(2,H>>3);
  const T={a4:q(w4,h4),b4:q(w4,h4),a8:q(w8,h8),b8:q(w8,h8)};
  const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mk=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false});
  const bright=mk('uniform sampler2D t;uniform float th,kn;varying vec2 vUv;void main(){vec4 s=texture2D(t,vUv);vec3 c=s.rgb;float l=max(c.r,max(c.g,c.b));float w=smoothstep(th,th+kn,l)*s.a;gl_FragColor=vec4(c*w,1.);}',{t:{value:null},th:{value:o.threshold},kn:{value:o.knee}});
  const blur=mk('uniform sampler2D t;uniform vec2 dir;varying vec2 vUv;void main(){vec3 s=texture2D(t,vUv).rgb*.227;s+=texture2D(t,vUv+dir*1.385).rgb*.316;s+=texture2D(t,vUv-dir*1.385).rgb*.316;s+=texture2D(t,vUv+dir*3.231).rgb*.07;s+=texture2D(t,vUv-dir*3.231).rgb*.07;gl_FragColor=vec4(s,1.);}',{t:{value:null},dir:{value:new THREE.Vector2()}});
  const comp=mk('uniform sampler2D tb,t4,t8;uniform float k;varying vec2 vUv;void main(){vec3 c=texture2D(tb,vUv).rgb+(texture2D(t4,vUv).rgb*.6+texture2D(t8,vUv).rgb*.8)*k;gl_FragColor=vec4(c,1.);}',{tb:{value:null},t4:{value:null},t8:{value:null},k:{value:o.strength}});
  const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bright);mesh.frustumCulled=false;qs.add(mesh);
  const pass=(m,out)=>{mesh.material=m;r.setRenderTarget(out);r.render(qs,qc);};
  /* ambient occlusion (scalable ambient obscurance from a half-res depth pass), only with the v4 look */
  let ao=null;
  if(window.PBR&&PBR.on&&PBR.o.ao!==0){
    const w2=Math.max(2,W>>1),h2=Math.max(2,H>>1),dt=new THREE.DepthTexture(w2,h2);dt.type=THREE.UnsignedIntType;
    const dRT=new THREE.WebGLRenderTarget(w2,h2,Object.assign({},ro,{depthBuffer:true,depthTexture:dt}));
    const VZ='uniform float nr,fr;float vz(vec2 uv){float d=texture2D(tD,uv).x;return (nr*fr)/((fr-nr)*d-fr);}';
    const sao=mk('uniform sampler2D tD;uniform vec2 res;uniform float p00,p11,rad,k;varying vec2 vUv;'+VZ+`
      vec3 vp(vec2 uv){float z=vz(uv);return vec3((uv*2.-1.)*vec2(1./p00,1./p11)*(-z),z);}
      void main(){float d=texture2D(tD,vUv).x;if(d>=.99999){gl_FragColor=vec4(1.);return;}
        vec3 P=vp(vUv);vec2 px=1./res;vec3 a=vp(vUv+vec2(px.x,0.)),b=vp(vUv-vec2(px.x,0.)),c=vp(vUv+vec2(0.,px.y)),e=vp(vUv-vec2(0.,px.y));
        vec3 dx=abs(a.z-P.z)<abs(b.z-P.z)?a-P:P-b,dy=abs(c.z-P.z)<abs(e.z-P.z)?c-P:P-e;vec3 N=normalize(cross(dx,dy));if(dot(N,-P)<0.)N=-N;
        float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float rs=min(rad*p11*.5/(-P.z),.1);float o=0.;
        for(int i=0;i<16;i++){float r=(float(i)+.5)/16.;float th=float(i)*2.39996+ign*6.2831853;vec2 q=vec2(cos(th),sin(th))*r*rs*vec2(res.y/res.x,1.);
          vec3 v=vp(vUv+q)-P;float l=length(v);o+=max(0.,dot(N,v)/max(l,1e-4)-.1)*(1.-smoothstep(rad*.6,rad*1.3,l));}
        gl_FragColor=vec4(vec3(clamp(1.-o/16.*k,0.,1.)),1.);}`,
      {tD:{value:dt},res:{value:new THREE.Vector2(w2,h2)},p00:{value:1},p11:{value:1},rad:{value:PBR.o.aoRadius??.8},k:{value:PBR.o.ao??1.9},nr:{value:.5},fr:{value:260}});
    const bl=mk('uniform sampler2D tA,tD;uniform vec2 dir;varying vec2 vUv;'+VZ+`
      void main(){float z0=vz(vUv),s=0.,w=0.;for(int i=-4;i<=4;i++){vec2 uv=vUv+dir*float(i);float wt=exp(-float(i*i)/9.)/(1.+abs(vz(uv)-z0)*6.);s+=texture2D(tA,uv).x*wt;w+=wt;}gl_FragColor=vec4(vec3(s/w),1.);}`,
      {tA:{value:null},tD:{value:dt},dir:{value:new THREE.Vector2()},nr:{value:.5},fr:{value:260}});
    ao={dRT,sao,bl,a:q(w2,h2),b:q(w2,h2),w2,h2,hide:new THREE.MeshBasicMaterial({colorWrite:false})};
    comp.fragmentShader='uniform sampler2D tb,t4,t8,tao;uniform float k,aoOn;varying vec2 vUv;void main(){vec4 B=texture2D(tb,vUv);float o=mix(1.,texture2D(tao,vUv).x,aoOn*(1.-B.a));vec3 c=B.rgb*o+(texture2D(t4,vUv).rgb*.6+texture2D(t8,vUv).rgb*.8)*k;gl_FragColor=vec4(c,1.);}';
    comp.uniforms.tao={value:ao.a.texture};comp.uniforms.aoOn={value:1};comp.needsUpdate=true;
  }
  Stage.post={rt,T,bright,blur,comp,pass,w4,h4,w8,h8,ao};
};
Stage.render=function(){
  const {r,scene,cam,post}=Stage;
  if(!post||Stage.bloom===0){r.setRenderTarget(null);r.render(scene,cam);return;}
  const {rt,T,bright,blur,comp,pass,w4,h4,w8,h8,ao}=post;
  if(window.PBR&&PBR.on)PBR.upgradeScene(scene);
  /* glow mask in alpha: only light-emitting (MeshBasic) surfaces keep alpha 1, lit surfaces write alpha 0, so lit ground never blooms */
  scene.traverse(o=>{const m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(x=>{if(x.userData.gm)return;x.userData.gm=1;if(!x.isMeshBasicMaterial&&!x.transparent&&!x.isShaderMaterial)x.opacity=0;if(x.userData.noBloom)x.opacity=0;});});
  const cc=r.getClearAlpha();r.setClearAlpha(0);r.setRenderTarget(rt);r.clear();r.render(scene,cam);r.setClearAlpha(cc);
  if(ao){ /* depth of opaque things only, shadows reused */
    const hid=[];scene.traverse(o=>{if(o.visible&&(o.isMesh||o.isPoints||o.isSprite)){const m=Array.isArray(o.material)?o.material[0]:o.material;if(m&&(m.transparent||m.depthWrite===false)){o.visible=false;hid.push(o);}}});
    const au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;const bg=scene.background;scene.background=null;scene.overrideMaterial=ao.hide;
    r.setRenderTarget(ao.dRT);r.clear();r.render(scene,cam);scene.overrideMaterial=null;scene.background=bg;r.shadowMap.autoUpdate=au;hid.forEach(o=>o.visible=true);
    const pe=cam.projectionMatrix.elements;Object.assign(ao.sao.uniforms.p00,{value:pe[0]});ao.sao.uniforms.p11.value=pe[5];
    [ao.sao,ao.bl].forEach(m=>{m.uniforms.nr.value=cam.near;m.uniforms.fr.value=cam.far;});
    pass(ao.sao,ao.b);ao.bl.uniforms.tA.value=ao.b.texture;ao.bl.uniforms.dir.value.set(1.5/ao.w2,0);pass(ao.bl,ao.a);
    ao.bl.uniforms.tA.value=ao.a.texture;ao.bl.uniforms.dir.value.set(0,1.5/ao.h2);pass(ao.bl,ao.b);
    comp.uniforms.tao.value=ao.b.texture;
  }
  bright.uniforms.t.value=rt.texture;bright.uniforms.th.value=Stage.postO.threshold;pass(bright,T.a4);
  const R=Stage.postO.radius;
  blur.uniforms.t.value=T.a4.texture;blur.uniforms.dir.value.set(R/w4,0);pass(blur,T.b4);blur.uniforms.t.value=T.b4.texture;blur.uniforms.dir.value.set(0,R/h4);pass(blur,T.a4);
  blur.uniforms.t.value=T.a4.texture;blur.uniforms.dir.value.set(R/w4*2,0);pass(blur,T.a8);blur.uniforms.t.value=T.a8.texture;blur.uniforms.dir.value.set(0,R/h4*2);pass(blur,T.b8);
  blur.uniforms.t.value=T.b8.texture;blur.uniforms.dir.value.set(R/w8*2,0);pass(blur,T.a8);blur.uniforms.t.value=T.a8.texture;blur.uniforms.dir.value.set(0,R/h8*2);pass(blur,T.b8);
  comp.uniforms.tb.value=rt.texture;comp.uniforms.t4.value=T.a4.texture;comp.uniforms.t8.value=T.b8.texture;comp.uniforms.k.value=Stage.bloom!=null?Stage.bloom:Stage.postO.strength;pass(comp,null);
};
window.Stage=Stage;
})();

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
  sun.position.set(d[0]*1.6,d[1]*1.6,d[2]*1.6);sun.target.position.set(0,0,0);
  const lamp=L(a.lamp,b.lamp);Stage.lamp=lamp;plights.forEach(p=>p.intensity=.22+lamp*1.1*(Stage.lampScale==null?1:Stage.lampScale));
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
  /* shake: deterministic, from story.shake [{t,d,amp}] */
  (Stage.shakes||[]).forEach(s=>{const e=t-s.t;if(e>=0&&e<s.d){const k=(1-e/s.d)*(s.amp||.12);p.x+=Math.sin(t*61)*k;p.y+=Math.sin(t*47+1)*k;l.x+=Math.sin(t*53+2)*k*.5;}});
  Stage.cam.position.copy(p);Stage.cam.lookAt(l);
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
window.Stage=Stage;
})();

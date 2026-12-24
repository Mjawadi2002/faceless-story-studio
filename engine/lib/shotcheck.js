/* shotcheck.js: finds blocked shots without looking at pictures.
   After the scene is posed for time t, it renders three tiny passes from the shot camera (36 x 64 pixels):
     1. depth of the whole scene,
     2. an ID pass: every actor in its own flat colour, the set in black,
     3. the shot's subject alone.
   Comparing them tells, exactly per pixel:
     - how much of the subject is hidden, and by whom (an actor, or the set: a post, a wall, a tree),
     - which other actor fills the frame in front of the subject,
     - how much of the frame is something closer than 1.2 m that is not the subject (a hat brim, a post),
     - whether the camera stands inside an actor,
     - whether the caption covers the subject's eyes (when the face is turned to the camera).
   The subject is the follow target of the camera key, else the actor nearest the point the camera looks at
   (an establishing shot with nobody near that point has no subject; then only the foreground test runs).
   Used by: node scripts/render.mjs <story> --check 0.5   (references/08). It restores everything it touches. */
(function(){
let rt=null,buf=null,depthMat=null;const idMats=[];
/* inverse of three.js packDepthToRGBA (r128 packing.glsl): r is the least significant byte, a the most */
function unpackRGBA(r,g,b,a){return (r/255/16777216+g/255/65536+b/255/256+a/255)*255/256;}
function viewDist(d,cam){const n=cam.near,f=cam.far,z=d*2-1;return 2*n*f/(f+n-z*(f-n));}
function setup(W,H){
  const w=W>=H?64:36,h=W>=H?36:64;
  if(!rt||rt.width!==w||rt.height!==h){rt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,type:THREE.UnsignedByteType});buf=new Uint8Array(w*h*4);}
  if(!depthMat)depthMat=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  return [w,h];
}
function idMat(i){if(!idMats[i]){const m=new THREE.MeshBasicMaterial({color:0,fog:false,toneMapped:false});m.color.setRGB(i/255,0,0);idMats[i]=m;}return idMats[i];}
const soft=m=>m&&!Array.isArray(m)&&((m.transparent&&m.opacity<.6)||m.blending===THREE.AdditiveBlending||m.depthWrite===false);
/* mode 'depth' -> Float32Array of view distances (Infinity = nothing); mode 'id' -> Uint8Array (255 = nothing, 0 = set, k = actor k) */
function pass(cam,w,h,mode,owner,only){
  const r=Stage.r,scene=Stage.scene,hidden=[],swapped=[];
  scene.traverse(o=>{if(!o.visible)return;
    if(!(o.isMesh||o.isPoints||o.isSprite||o.isLine))return;
    const k=owner.get(o)||0;
    if(o.isPoints||o.isSprite||o.isLine||soft(o.material)||(only!=null&&k!==only)){o.visible=false;hidden.push(o);return;}
    if(mode==='id'){swapped.push([o,o.material]);o.material=idMat(k);}
  });
  const bg=scene.background,ov=scene.overrideMaterial,fog=scene.fog,au=r.shadowMap.autoUpdate,cc=r.getClearColor(new THREE.Color()),ca=r.getClearAlpha();
  scene.background=null;scene.fog=null;r.shadowMap.autoUpdate=false;if(mode==='depth')scene.overrideMaterial=depthMat;
  r.setRenderTarget(rt);r.setClearColor(0xffffff,1);r.clear();r.render(scene,cam);r.readRenderTargetPixels(rt,0,0,w,h,buf);r.setRenderTarget(null);
  scene.background=bg;scene.overrideMaterial=ov;scene.fog=fog;r.shadowMap.autoUpdate=au;r.setClearColor(cc,ca);
  hidden.forEach(o=>o.visible=true);swapped.forEach(([o,m])=>o.material=m);
  const N=w*h;
  if(mode==='id'){const out=new Uint8Array(N);for(let i=0;i<N;i++){const a=buf[i*4],g=buf[i*4+1];out[i]=(a===255&&g===255)?255:a;}return out;}
  const out=new Float32Array(N);
  for(let i=0;i<N;i++){const a=buf[i*4],b=buf[i*4+1],c=buf[i*4+2],d=buf[i*4+3];
    out[i]=(a===255&&b===255&&c===255&&d===255)?Infinity:viewDist(unpackRGBA(a,b,c,d),cam);}
  return out;
}
function keyAt(t){const K=Stage.camKeys||[];let i=0;while(i<K.length-1&&K[i+1].t<=t)i++;return K[i]||{};}
/* call after window.__story.seek(t, true) */
function measure(t){
  const cam=Stage.cam,acts=Stage.actors||{},k=keyAt(t);cam.updateMatrixWorld();
  const ids=Object.keys(acts).filter(id=>acts[id].visible!==false&&acts[id].c&&acts[id].c.root&&acts[id].c.root.visible);
  const owner=new Map();ids.forEach((id,i)=>acts[id].c.root.traverse(o=>owner.set(o,i+1)));
  let subj=k.follow&&ids.includes(k.follow)?k.follow:null,follow=!!subj;
  if(!subj&&Stage.lookPt){let best=2.6;for(const id of ids){const a=acts[id],d=Math.hypot(a.x-Stage.lookPt.x,a.z-Stage.lookPt.z);if(d<best){best=d;subj=id;}}}
  const si=subj?ids.indexOf(subj)+1:-1;
  const [w,h]=setup(Stage.W,Stage.H),N=w*h;
  const D=pass(cam,w,h,'depth',owner,null),I=pass(cam,w,h,'id',owner,null);
  const res={t:+t.toFixed(2),subject:subj,issues:[]};
  let fg=0;for(let i=0;i<N;i++)if(D[i]<1.2&&I[i]!==si)fg++;
  res.fg=+(fg/N).toFixed(2);
  /* visible share of the frame per actor, and its mean distance */
  const cnt=new Array(ids.length+1).fill(0),dsum=new Array(ids.length+1).fill(0);
  for(let i=0;i<N;i++){const v=I[i];if(v!==255){cnt[v]++;dsum[v]+=D[i]<Infinity?D[i]:0;}}
  for(const id of ids){const a=acts[id],cx=cam.position.x-a.x,cz=cam.position.z-a.z,top=(a.y||0)+1.8*((a.c.root.scale&&a.c.root.scale.y)||1);
    if(Math.hypot(cx,cz)<.32&&cam.position.y>(a.y||0)&&cam.position.y<top)res.issues.push(`camera inside ${id}`);}
  if(subj){
    const S=pass(cam,w,h,'id',owner,si);let sp=0,hid=0;const by={};
    for(let i=0;i<N;i++)if(S[i]!==255){sp++;if(I[i]!==si){hid++;const b=I[i]===0?'the set':(I[i]===255?'?':ids[I[i]-1]);by[b]=(by[b]||0)+1;}}
    res.subjectFrame=+(sp/N).toFixed(2);res.hidden=sp?+(hid/sp).toFixed(2):null;
    const sDist=cnt[si]?dsum[si]/cnt[si]:Infinity;
    /* caption over the eyes: the eyes' own box (a hat does not count), only when the face turns to the camera */
    const ce=window.Overlay&&Overlay.capEl,ac=acts[subj].c;
    if(sp>N*.03&&ce&&ce.textContent.trim()&&+getComputedStyle(ce).opacity>.3&&ac.head){
      ac.root.updateMatrixWorld(true);
      const bx=new THREE.Box3().setFromObject(ac.eyes);
      if(bx.isEmpty()){const hp=ac.head.localToWorld(new THREE.Vector3(0,.24,.24));bx.setFromCenterAndSize(hp,new THREE.Vector3(.3,.12,.05));}
      const hp=ac.head.getWorldPosition(new THREE.Vector3()),fw=ac.head.localToWorld(new THREE.Vector3(0,0,1)).sub(hp),toCam=cam.position.clone().sub(hp);
      if(fw.dot(toCam)>0){
        let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,front=true;
        for(let k=0;k<8;k++){const v=new THREE.Vector3(k&1?bx.max.x:bx.min.x,k&2?bx.max.y:bx.min.y,k&4?bx.max.z:bx.min.z).project(cam);if(v.z>1)front=false;
          const px=(v.x+1)/2*innerWidth,py=(1-v.y)/2*innerHeight;x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py);}
        const ew=x1-x0,eh=y1-y0,cr=ce.getBoundingClientRect();
        if(front&&eh>innerHeight*.006&&x1>0&&x0<innerWidth&&y1>0&&y0<innerHeight){
          const ix=Math.max(0,Math.min(x1,cr.right)-Math.max(x0,cr.left)),iy=Math.max(0,Math.min(y1,cr.bottom)-Math.max(y0,cr.top)),cov=ix*iy/Math.max(1,ew*eh);
          if(cov>.35)res.issues.push(`the caption covers ${subj}'s eyes (${Math.round(cov*100)}% of the eyes)`);
          res.eyes=[+(y0/innerHeight*100).toFixed(1),+(y1/innerHeight*100).toFixed(1)];
        }
      }
    }
    if(sp===0){if(follow)res.issues.push(`${subj} (followed) is not in frame`);}
    else if(hid/sp>=.45){const who=Object.entries(by).sort((a,b)=>b[1]-a[1]).map(e=>e[0]).join(', ');res.issues.push(`${subj} ${Math.round(hid/sp*100)}% hidden by ${who}`);}
    ids.forEach((id,j)=>{const c=cnt[j+1]/N;if(id!==subj&&c>=.3&&dsum[j+1]/cnt[j+1]<sDist)res.issues.push(`${id} fills ${Math.round(c*100)}% of the frame in front of ${subj}`);});
  }else{
    ids.forEach((id,j)=>{const c=cnt[j+1]/N;if(c>=.5&&dsum[j+1]/cnt[j+1]<2)res.issues.push(`${id} fills ${Math.round(c*100)}% of the frame`);});
  }
  /* the caption on screen now: its phrase (start time, words) and its box, so render.mjs can suggest a height per phrase */
  const ce2=window.Overlay&&Overlay.capEl,ph=window.Overlay&&Overlay.phr&&Overlay.phr[Overlay.curPhrase];
  if(ph&&ce2&&ce2.textContent.trim()){const r=ce2.getBoundingClientRect();res.cap={p0:+ph.t0.toFixed(2),p1:+ph.t1.toFixed(2),text:ph.words.map(w=>w.w).join(' '),top:+(r.top/innerHeight*100).toFixed(1),bot:+(r.bottom/innerHeight*100).toFixed(1),y:parseFloat(ce2.style.top)};}
  if(fg/N>=.3)res.issues.push(`${Math.round(fg/N*100)}% of the frame is closer than 1.2 m and is not ${subj||'an actor'} (a post, a wall, a hat?)`);
  return res;
}
window.ShotCheck={measure};
})();

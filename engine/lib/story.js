/* story.js: turns story.json into a deterministic scene. Exposes window.__story = { duration, fps, seek(t), ready }.
   Nothing here uses Math.random or the wall clock: seek(t) always draws the same frame for the same t.
   Schema documented in references/03-script-format.md. */
(function(){
const {clamp,lerp,pose,makeChar}=VX;
const smooth=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const back=x=>{x=clamp(x,0,1)-1;return 1+2.9*x*x*x+1.9*x*x;};

function boot(story,set,ctx){
  const {scene,cam}=Stage;
  /* ---- anchors: arrays [x,z,yaw] or {x,z,yaw,sit} ---- */
  const A={};
  Object.entries(set.anchors||{}).forEach(([k,v])=>{A[k]=Array.isArray(v)?{x:v[0],z:v[1],yaw:v[2]||0}:Object.assign({},v);});
  const where=(n,who)=>{
    if(typeof n==='string'){
      const m=n.match(/^(.+?)([+-]\d.*)?$/);const base=m[1];
      if(!A[base])throw new Error('unknown anchor "'+n+'"'+(who?' (actor '+who+')':'')+'. Anchors: '+Object.keys(A).join(', '));
      const o=Object.assign({},A[base]);
      if(m[2]){const d=m[2].split(',').map(Number);o.x+=d[0];if(d[1]!=null)o.z+=d[1];}
      return o;
    }
    if(Array.isArray(n))return {x:n[0],z:n[1],yaw:n[2]||0};
    return {x:n.x,z:n.z,yaw:n.yaw||0,y:n.y};
  };
  const faceYaw=(from,face)=>{
    if(face==null)return null;
    if(typeof face==='number')return face*Math.PI/180;
    if(typeof face==='string'&&story.cast&&story.cast[face]&&!A[face])return {actor:face};
    const p=where(face);return Math.atan2(p.x-from.x,p.z-from.z);
  };

  /* ---- cast ---- */
  const cast=[];
  Object.entries(story.cast||{}).forEach(([id,c],n)=>{
    const LK=resolveLook(c.look||'guest'),ch=LK.mob?VX.makeMob(LK.mob,LK):makeChar(LK);ch.seed=n*1.7+.4;scene.add(ch.root);
    const sc=(resolveLook(c.look||'guest').scale)||1;ch.root.scale.setScalar(c.scale||sc);
    const a={id,c:ch,x:0,z:0,y:0,yaw:0,state:'idle',keys:[],vis:[[0,true]]};
    Stage.actors[id]=a;cast.push(a);
  });
  /* ---- acts -> keys ---- */
  const byWho={};
  (story.acts||[]).forEach(o=>{(byWho[o.who]=byWho[o.who]||[]).push(o);});
  cast.forEach(a=>{
    const def=story.cast[a.id],p0=where(def.at||[0,0],a.id);
    let cur={t:0,x:p0.x,z:p0.z,y:p0.y!=null?p0.y:(p0.sit?.08:0),yaw:def.yaw!=null?def.yaw*Math.PI/180:(p0.yaw||0),state:def.state||(p0.sit?'sit':'idle')};
    a.keys.push(Object.assign({},cur));
    const hold=t=>{if(t>cur.t+1e-4){a.keys.push(Object.assign({},cur,{t}));}};
    (byWho[a.id]||[]).sort((x,y)=>x.t-y.t).forEach(o=>{
      if(o.hide!=null||o.show!=null){a.vis.push([o.t,o.show!=null?!!o.show:!o.hide]);}
      if(o.at!=null){const p=where(o.at,a.id);if(!o.glide)hold(o.t);cur={t:o.t,hop:o.hop,x:p.x,z:p.z,y:o.y!=null?o.y:(p.y!=null?p.y:(p.sit?.08:0)),yaw:o.yaw!=null?o.yaw*Math.PI/180:(p.yaw!=null?p.yaw:cur.yaw),state:o.state||cur.state,mv:o.mv,back:o.back};a.keys.push(Object.assign({tp:!o.glide},cur));}
      if(o.go!=null||o.sit!=null){
        const tgt=where(o.go!=null?o.go:o.sit,a.id),sit=o.sit!=null||tgt.sit;
        hold(o.t);
        const mv=o.move||'walk',speed=o.speed||(mv==='run'?4.4:2.4);
        const pts=(o.via||[]).map(v=>where(v,a.id)).concat([tgt]);
        let t=o.t,from={x:cur.x,z:cur.z};
        pts.forEach((p,i)=>{
          const d=Math.hypot(p.x-from.x,p.z-from.z),dur=Math.max(.05,d/speed),last=i===pts.length-1;
          t+=dur;const mvYaw=Math.atan2(p.x-from.x,p.z-from.z);
          let yaw=mvYaw,fa=null;if(last){const fy=faceYaw(p,o.face);if(fy&&typeof fy==='object')fa=fy.actor;yaw=sit?(tgt.yaw||0):(typeof fy==='number'?fy:(o.yaw!=null?o.yaw*Math.PI/180:mvYaw));}
          a.keys.push({t,x:p.x,z:p.z,y:0,yaw,state:last?(sit?'idle':(o.then||'idle')):mv,mv,fa});
          from={x:p.x,z:p.z};cur={t,x:p.x,z:p.z,y:0,yaw,fa,state:last?(sit?'idle':(o.then||'idle')):mv};
        });
        if(sit){const ts=t+.35;a.keys.push({t:ts,x:tgt.x,z:tgt.z,y:.08,yaw:tgt.yaw||0,state:o.then||'sit'});cur={t:ts,x:tgt.x,z:tgt.z,y:.08,yaw:tgt.yaw||0,state:o.then||'sit'};}
        a.endT=cur.t;o.__end=cur.t;
      }
      if(o.stand){hold(o.t);cur=Object.assign({},cur,{t:o.t,y:0,state:o.state||'idle'});a.keys.push(Object.assign({},cur));}
      if(o.state&&o.go==null&&o.sit==null&&o.at==null&&!o.stand){hold(o.t);cur=Object.assign({},cur,{t:o.t,state:o.state});a.keys.push(Object.assign({},cur));}
      if(o.face!=null&&o.go==null&&o.sit==null&&o.at==null){const fy=faceYaw(cur,o.face);hold(o.t);cur=Object.assign({},cur,{t:o.t,yaw:typeof fy==='number'?fy:cur.yaw,fa:(fy&&typeof fy==='object')?fy.actor:null});a.keys.push(Object.assign({},cur));}
    });
    a.keys.sort((x,y)=>x.t-y.t);
  });
  /* second pass: keys that face another actor */
  cast.forEach(a=>a.keys.forEach(k=>{if(k.fa){const o=Stage.actors[k.fa];if(!o)throw new Error('face: unknown actor '+k.fa);evalActor(o,k.t);k.yaw=Math.atan2(o.x-k.x,o.z-k.z);}}));
  function evalActor(a,t){
    const K=a.keys;let i=0;while(i<K.length-1&&K[i+1].t<=t)i++;
    const k=K[i],n=K[i+1];let x=k.x,z=k.z,y=k.y,yaw=k.yaw,st=k.state,pitch=0,sq=0;
    if(k.mv==='jump'&&i>0&&!k.tp&&t-k.t<.22)sq=1-(t-k.t)/.22;
    if(n&&t>k.t&&!n.tp){
      const dx=n.x-k.x,dz=n.z-k.z,d=Math.hypot(dx,dz);
      if(d>.06){const f=(t-k.t)/(n.t-k.t);x=k.x+dx*f;z=k.z+dz*f;y=k.y+(n.y-k.y)*f;st=n.mv||'walk';yaw=Math.atan2(dx,dz)+(n.back?Math.PI:0);
        const v=d/Math.max(.05,n.t-k.t);
        if(n.mv==='jump'){const h=n.hop!=null?n.hop:Math.min(1.5,Math.max(.45,d*.24));y+=4*h*f*(1-f);pitch=-(.5-f)*.9;}
        else if(n.mv==='run')pitch=Math.min(.24,v*.028);else if(n.mv==='walk')pitch=Math.min(.06,v*.02);}
      else if(n.yaw!==k.yaw&&n.state===k.state){/* pure turn: ease over .35s before the key */const f=smooth(1-(n.t-t)/.35);yaw=k.yaw+wrap(n.yaw-k.yaw)*f;}
      if(d<=.06&&n.y!==k.y){/* rise or sink in place */const f=smooth((t-k.t)/(n.t-k.t));y=k.y+(n.y-k.y)*f;}
    }
    a.x=x;a.z=z;a.y=y;a.yaw=yaw;a.state=st;a.pitch=pitch;a.sq=sq;
    let v=true;a.vis.forEach(([vt,vv])=>{if(t>=vt)v=vv;});a.visible=v;
  }
  /* ---- props ---- */
  const props=(story.props||[]).map(p=>{
    const g=Props.make(p.kind,p.scale);scene.add(g);
    const keys=(p.keys||[[p.from||0].concat(p.at||[0,0,0])]).map(k=>({t:k[0],x:k[1],y:k[2],z:k[3],ry:k[4]||0}));
    return {p,g,keys};
  });
  function evalProp(o,t){
    const {p,g,keys}=o,from=p.from!=null?p.from:keys[0].t,to=p.to!=null?p.to:1e9;
    let vis=t>=from&&t<=to;
    let x,y,z,ry;
    let i=0;while(i<keys.length-1&&keys[i+1].t<=t)i++;
    const k=keys[i],n=keys[i+1];
    if(n&&t>k.t){const f=smooth((t-k.t)/(n.t-k.t));x=lerp(k.x,n.x,f);y=lerp(k.y,n.y,f);z=lerp(k.z,n.z,f);ry=lerp(k.ry,n.ry,f);}else{x=k.x;y=k.y;z=k.z;ry=k.ry;}
    g.position.set(x,y,z);g.rotation.y=ry*Math.PI/180;
    const at=p.attach;
    if(at&&t>=at.from&&t<=at.to){
      const a=Stage.actors[at.actor];
      if(a){
        a.c.root.updateMatrixWorld(true);
        const arm=(at.hand==='l')?a.c.arms[0]:a.c.arms[1],off=at.off||[0,-.62,.14];
        const w=arm.localToWorld(new THREE.Vector3(off[0],off[1],off[2]));g.position.copy(w);g.rotation.y=a.yaw;
        if(at.ry!=null)g.rotation.y=a.yaw+at.ry*Math.PI/180;
      }
    }
    g.visible=vis;
    if(p.bob&&vis){g.position.y+=Math.sin(t*3)*.05;g.rotation.y+=t*(p.spin||0);}
  }
  /* ---- emotes ---- */
  const emotes=(story.emotes||[]).map(e=>({e,m:Props.emote(e.kind),}));emotes.forEach(o=>scene.add(o.m));
  function evalEmote(o,t){
    const {e,m}=o,d=e.d||1.4,age=t-e.t;
    if(age<0||age>d){m.visible=false;return;}
    const a=Stage.actors[e.who];if(!a){m.visible=false;return;}
    m.visible=a.visible;const k=Math.min(1,(d-age)/.25);
    m.position.set(a.x,(a.y||0)+2.45+Math.sin(age*5)*.04+(e.dy||0),a.z);
    m.quaternion.copy(cam.quaternion);m.scale.setScalar(Math.max(.01,back(age/.3)*k));
  }
  /* ---- time of day ---- */
  const todKeys=Array.isArray(story.tod)?story.tod:[[0,story.tod!=null?story.tod:.33]];
  function todAt(t){let i=0;while(i<todKeys.length-1&&todKeys[i+1][0]<=t)i++;const k=todKeys[i],n=todKeys[i+1];if(!n)return k[1];return lerp(k[1],n[1],smooth((t-k[0])/(n[0]-k[0])));}
  Stage.lampScale=set.lampScale;
  Stage.pull=story.portraitPull!=null?story.portraitPull:1.18;
  Stage.shakes=story.shake||[];
  Stage.setCamKeys(story.camera&&story.camera.length?story.camera:[{t:0,shot:'wide'}],set.shots);
  if(window.FX)FX.init(story.fx,scene,Stage.actors);
  /* talking: who speaks when, from the caption words (story.talk = [{who,t0,t1}] is added by the generator) */
  const TALK=(story.talk||[]);
  const talking=(id,t)=>TALK.some(w=>w.who===id&&t>=w.t0&&t<=w.t1);
  const DUR=story.duration,FPS=story.fps||30;
  /* speed ramps: story.ramp=[{t0,t1,k}] - inside the window the scene slows to (1-k) of real speed in the middle and catches up at the edges, so every key after it keeps its time */
  const RAMP=story.ramp||[];
  const warp=t=>{for(const r of RAMP){if(t>r.t0&&t<r.t1){const u=(t-r.t0)/(r.t1-r.t0);return r.t0+(r.t1-r.t0)*(u+(r.k||.6)*Math.sin(2*Math.PI*u)/(2*Math.PI));}}return t;};
  /* light windows: story.light=[{t0,t1,rim,ri,bloom}] over the defaults story.rim {color,i} and story.bloom */
  /* look:'cinematic' (or pbr) turns on the newer defaults: rim light, bloom/AO post pass, handheld drift, running dust. Without it a story keeps the original flat look. */
  const CINE=story.look==='cinematic'||!!story.pbr;
  const LW=story.light||[],RIM=Object.assign({color:'0xFFD9A8',i:CINE?.45:0},story.rim||{});
  Stage.hand=story.handheld!=null?story.handheld:(CINE?.035:0);
  Stage.setRim(+RIM.color,RIM.i);
  if(story.post!=null?story.post!==false:CINE){Stage.initPost(story.postFx||{});}
  const lightAt=t=>{let c=+RIM.color,i=RIM.i,b=story.bloom!=null?story.bloom:null,s=1,h=1;for(const w of LW){if(t>=w.t0&&t<w.t1){if(w.rim!=null)c=+w.rim;if(w.ri!=null)i=w.ri;if(w.bloom!=null)b=w.bloom;if(w.sun!=null)s=w.sun;if(w.amb!=null)h=w.amb;}}return {c,i,b,s,h};}; /* sun/amb: per-shot multipliers on the sun and sky light, for a face turned straight into the sun */
  /* dust: puffs at the feet of running actors (every .2 s) and a ring of puffs where a jump lands; all found from the keys, so deterministic */
  const PUFF=[];const hsh=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
  const visAt=(a,t)=>{let v=true;a.vis.forEach(([vt,vv])=>{if(t>=vt)v=vv;});return v;};
  if(story.dust!=null?story.dust!==false:CINE)cast.forEach((a,ai)=>{if((story.noDust||[]).includes(a.id))return;const K=a.keys;
    for(let i=0;i<K.length-1;i++){const k=K[i],n=K[i+1];if(n.tp)continue;const dx=n.x-k.x,dz=n.z-k.z,d=Math.hypot(dx,dz),dt=n.t-k.t;if(d<.4||dt<=0)continue;
      if(n.mv==='run'&&d>1.5){for(let tb=k.t+.1;tb<n.t;tb+=.2){const f=(tb-k.t)/dt;if(!visAt(a,tb))continue;PUFF.push({t:tb,x:k.x+dx*f+(hsh(tb,ai)-.5)*.3,y:k.y+(n.y-k.y)*f,z:k.z+dz*f+(hsh(ai,tb)-.5)*.3,s:.11,life:.5});}}
      if(n.mv==='jump'&&n.y<.05&&visAt(a,n.t))for(let j=0;j<7;j++){const an=j/7*Math.PI*2;PUFF.push({t:n.t,x:n.x+Math.sin(an)*.35,y:n.y,z:n.z+Math.cos(an)*.35,s:.15,life:.6,vx:Math.sin(an)*.9,vz:Math.cos(an)*.9});}}});
  const dustM=new THREE.MeshLambertMaterial({color:+(story.dustColor||'0x8E8070'),transparent:true,opacity:.5,depthWrite:false});
  const pool=[];for(let i=0;i<90;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),dustM.clone());m.visible=false;scene.add(m);pool.push(m);}
  function drawDust(t){let j=0;for(const p of PUFF){const e=t-p.t;if(e<0||e>p.life||j>=pool.length)continue;const m=pool[j++],u=e/p.life;m.visible=true;
    m.position.set(p.x+(p.vx||0)*u*.6,p.y+.08+u*.45,p.z+(p.vz||0)*u*.6);m.scale.setScalar(p.s*(1+u*1.6));m.rotation.set(u*2,p.t*7,u);m.material.opacity=.38*(1-u)*(1-u);}
    for(;j<pool.length;j++)pool[j].visible=false;}

  /* ---- pose blending: a change of pose eases over BLEND s instead of snapping (deterministic: found from the keys, not from the last frame) ---- */
  const BLEND=.28;
  function stAt(a,t){const K=a.keys;let i=0;while(i<K.length-1&&K[i+1].t<=t)i++;const k=K[i],n=K[i+1];let st=k.state;if(n&&t>k.t&&!n.tp&&Math.hypot(n.x-k.x,n.z-k.z)>1e-4)st=n.mv||'walk';return st;}
  function snapP(c){const [lL,lR]=c.legs,[aL,aR]=c.arms;return [lL.rotation.x,lR.rotation.x,aL.rotation.x,aR.rotation.x,aL.rotation.z,aR.rotation.z,c.head.rotation.y,c.head.rotation.x,c.body.position.y,c.weapon?c.weapon.rotation.x:0,c.bow?c.bow.rotation.x:0];}
  function setP(c,v){const [lL,lR]=c.legs,[aL,aR]=c.arms;[lL.rotation.x,lR.rotation.x,aL.rotation.x,aR.rotation.x,aL.rotation.z,aR.rotation.z,c.head.rotation.y,c.head.rotation.x,c.body.position.y]=v;if(c.weapon)c.weapon.rotation.x=v[9];if(c.bow)c.bow.rotation.x=v[10];}
  /* seated actors (raised onto a stool) keep their legs bent whatever the upper body does, so point/raise/think/sad/cast work on a stool */
  function seatFix(a){if(a.y>.04){a.c.legs[0].rotation.x=a.c.legs[1].rotation.x=-1.5;}}
  function poseB(a,t){
    const st=a.state;let tc=null;
    if(stAt(a,t-BLEND)!==st){let lo=t-BLEND,hi=t;for(let j=0;j<9;j++){const m=(lo+hi)/2;if(stAt(a,m)===st)hi=m;else lo=m;}tc=hi;}
    if(tc==null){pose(a.c,st,t);seatFix(a);return;}
    pose(a.c,stAt(a,tc-1e-3),t);seatFix(a);const A=snapP(a.c);
    pose(a.c,st,t);seatFix(a);const B=snapP(a.c);
    const f=smooth((t-tc)/BLEND);setP(a.c,A.map((v,i)=>v+(B[i]-v)*f));
  }
  function draw(T,quick){const t=warp(T); /* quick: pose everything for T but skip the picture (used by the shot check) */
    let sky=set.sky;if(story.sky)for(const w of story.sky){if(t>=w.t0&&t<w.t1){sky={color:w.color!=null?+w.color:null,fog:w.fog!=null?+w.fog:(w.color!=null?+w.color:null)};break;}}   /* story.sky = [{t0,t1,color,fog}] overrides the set's sky per scene */
    Stage.setTod(todAt(t),sky);
    cast.forEach(a=>{evalActor(a,t);const r=a.c.root;r.visible=a.visible;r.position.set(a.x,a.y,a.z);r.rotation.order='YXZ';r.rotation.set(a.pitch||0,a.yaw+(a.state==='spin'?t*13:0),0);
      if(!a.bs)a.bs=r.scale.clone();const q=a.sq||0;r.scale.set(a.bs.x*(1+.12*q),a.bs.y*(1-.2*q),a.bs.z*(1+.12*q));a.c.talking=talking(a.id,T);poseB(a,t);if(a.c.mouth){a.c.mouth.scale.y=a.c.talking?1+1.3*Math.abs(Math.sin(t*13+a.x)):1;}});
    props.forEach(o=>evalProp(o,t));
    if(set.tick)set.tick(t,Stage.actors);
    if(window.FX)FX.update(t);
    drawDust(t);
    Stage.camAt(t);Stage.cam.updateProjectionMatrix();Stage.cam.updateMatrixWorld();
    emotes.forEach(o=>evalEmote(o,t)); /* after the camera, so a bubble faces this frame's camera, not the last shot's */
    const lw=lightAt(t);Stage.rim.color.set(lw.c);Stage.rim.intensity=lw.i;Stage.bloom=lw.b;Stage.sun.intensity*=lw.s;Stage.hemi.intensity*=lw.h;Stage.follow();
    if(quick){if(window.Overlay)Overlay.update(T);return;} /* captions are DOM: cheap, and the shot check needs their box */
    Stage.render();
    if(window.Overlay)Overlay.update(T);
  }
  return {duration:DUR,fps:FPS,seek:draw,actors:Stage.actors};
}
window.StoryBoot=boot;
})();

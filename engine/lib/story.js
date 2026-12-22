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
    return {x:n.x,z:n.z,yaw:n.yaw||0};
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
    const ch=makeChar(resolveLook(c.look||'guest'));ch.seed=n*1.7+.4;scene.add(ch.root);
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
      if(o.at!=null){const p=where(o.at,a.id);hold(o.t);cur={t:o.t,x:p.x,z:p.z,y:p.y!=null?p.y:(p.sit?.08:0),yaw:o.yaw!=null?o.yaw*Math.PI/180:(p.yaw||cur.yaw),state:o.state||cur.state};a.keys.push(Object.assign({tp:true},cur));}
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
    const k=K[i],n=K[i+1];let x=k.x,z=k.z,y=k.y,yaw=k.yaw,st=k.state;
    if(n&&t>k.t&&!n.tp){
      const dx=n.x-k.x,dz=n.z-k.z,d=Math.hypot(dx,dz);
      if(d>1e-4){const f=(t-k.t)/(n.t-k.t);x=k.x+dx*f;z=k.z+dz*f;y=k.y+(n.y-k.y)*f;st=n.mv||'walk';yaw=Math.atan2(dx,dz);}
      else if(n.yaw!==k.yaw&&n.state===k.state){/* pure turn: ease over .35s before the key */const f=smooth(1-(n.t-t)/.35);yaw=k.yaw+wrap(n.yaw-k.yaw)*f;}
    }
    a.x=x;a.z=z;a.y=y;a.yaw=yaw;a.state=st;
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
  const DUR=story.duration,FPS=story.fps||30;
  function draw(t){
    let sky=set.sky;if(story.sky)for(const w of story.sky){if(t>=w.t0&&t<w.t1){sky={color:w.color!=null?+w.color:null,fog:w.fog!=null?+w.fog:(w.color!=null?+w.color:null)};break;}}   /* story.sky = [{t0,t1,color,fog}] overrides the set's sky per scene */
    Stage.setTod(todAt(t),sky);
    cast.forEach(a=>{evalActor(a,t);const r=a.c.root;r.visible=a.visible;r.position.set(a.x,a.y,a.z);r.rotation.y=a.yaw;pose(a.c,a.state,t);});
    props.forEach(o=>evalProp(o,t));
    emotes.forEach(o=>evalEmote(o,t));
    if(set.tick)set.tick(t,Stage.actors);
    Stage.camAt(t);Stage.cam.updateProjectionMatrix();Stage.cam.updateMatrixWorld();
    Stage.r.render(scene,cam);
    if(window.Overlay)Overlay.update(t);
  }
  return {duration:DUR,fps:FPS,seek:draw,actors:Stage.actors};
}
window.StoryBoot=boot;
})();

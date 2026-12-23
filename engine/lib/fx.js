/* fx.js: deterministic action effects driven by story.fx (pure function of t, no randomness at runtime).
   Kinds: arrow {from,to,d} · bolt {from,to,d,color} · smoke {at,d,n,r,color} · ring {at,d,r,color} · shield {at,size,d,color,opacity}
          chips {at,d,n,type} · burst {at,d,n,r,color} · spark {from,to,d,color,hold} · eyes {pts:[[x,y,z,delay]],d,color} · glow {at,d,size,color}
          flash {d,color,amt} (screen flash, DOM) · speed {d} (speed lines, DOM)
   Positions: [x,y,z] or "actorId" or "actorId@1.2" (height above the actor's feet) or {actor,y,dx,dz}. */
(function(){
const FX={list:[]};
const BOX=new THREE.BoxGeometry(1,1,1);
const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
const glowM=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op??1,depthWrite:false});
function P(p,actors){
  if(Array.isArray(p))return new THREE.Vector3(p[0],p[1],p[2]);
  if(typeof p==='string'){const [id,hy]=p.split('@');const a=actors[id];if(!a)throw new Error('fx: unknown actor '+id);return new THREE.Vector3(a.x,(a.y||0)+(hy!=null?+hy:1.1),a.z);}
  const a=actors[p.actor];if(!a)throw new Error('fx: unknown actor '+p.actor);return new THREE.Vector3(a.x+(p.dx||0),(a.y||0)+(p.y??1.1),a.z+(p.dz||0));
}
const build={
  arrow(e,sc){const g=new THREE.Group();const m=(c,w,hh,d,x,y,z)=>{const q=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({color:c}));q.scale.set(w,hh,d);q.position.set(x,y,z);g.add(q);};
    m(0x8A6440,.035,.035,.8,0,0,0);m(0xC9CFD6,.07,.07,.14,0,0,.44);m(0xF4F1EA,.12,.01,.16,0,0,-.36);m(0xF4F1EA,.01,.12,.16,0,0,-.36);
    const tr=[0,1,2].map(i=>{const q=new THREE.Mesh(BOX,glowM(0xFFFFFF,.35-i*.1));q.scale.set(.03,.03,.5);g.add(q);q.position.z=-.7-i*.45;return q;});sc.add(g);return {g};},
  bolt(e,sc){const g=new THREE.Group();const core=new THREE.Mesh(BOX,glowM(e.color??0x8FD0FF));core.scale.setScalar(.2);g.add(core);
    const tr=[0,1,2,3].map(i=>{const q=new THREE.Mesh(BOX,glowM(e.color??0x8FD0FF,.6-i*.13));q.scale.setScalar(.16-i*.03);sc.add(q);return q;});sc.add(g);return {g,tr};},
  smoke(e,sc){const n=e.n??10;const ps=[];for(let i=0;i<n;i++){const q=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({color:e.color??0x5A4A78,transparent:true,opacity:.9,depthWrite:false}));sc.add(q);ps.push([q,h(i,1)*Math.PI*2,.4+h(i,2)*.6,h(i,3)]);}return {ps};},
  ring(e,sc){const ps=[];for(let i=0;i<48;i++){const q=new THREE.Mesh(BOX,glowM(e.color??0x8FD0FF,.9));sc.add(q);ps.push([q,i/48*Math.PI*2]);}return {ps};},
  shield(e,sc){const s=e.size??[3,3,.2];const q=new THREE.Mesh(BOX,glowM(e.color??0xFFD27A,e.opacity??.38));q.scale.set(s[0],s[1],s[2]);sc.add(q);
    const edge=[];for(let i=0;i<4;i++){const b=new THREE.Mesh(BOX,glowM(e.color??0xFFD27A,.85));sc.add(b);edge.push(b);}
    const sp=[];for(let i=0;i<14;i++){const b=new THREE.Mesh(BOX,glowM(0xFFF4C0,.9));b.scale.setScalar(.07);sc.add(b);sp.push([b,h(i,9),h(i,10),h(i,11)]);}return {q,edge,sp,s};},
  chips(e,sc){const mats=e.type?PX.blockMats(e.type):new THREE.MeshLambertMaterial({color:e.color??0xB98A55});const ps=[];for(let i=0;i<(e.n??8);i++){const q=new THREE.Mesh(BOX,mats);q.scale.setScalar(.1+h(i,4)*.12);q.castShadow=true;sc.add(q);
    ps.push([q,(h(i,5)-.5)*3.2,2.2+h(i,6)*2.6,(h(i,7)-.5)*3.2,h(i,8)*12]);}return {ps};},
  burst(e,sc){const ps=[];for(let i=0;i<(e.n??16);i++){const q=new THREE.Mesh(BOX,glowM(e.color??0xFFE08A));sc.add(q);const a=h(i,12)*Math.PI*2,b=(h(i,13)-.3)*1.4;ps.push([q,Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b),.6+h(i,14)*.8]);}return {ps};},
  spark(e,sc){const q=new THREE.Mesh(BOX,glowM(e.color??0xB79BFF));q.scale.setScalar(e.size??.12);sc.add(q);const halo=new THREE.Mesh(BOX,glowM(e.color??0xB79BFF,.25));halo.scale.setScalar((e.size??.12)*2.6);sc.add(halo);return {q,halo};},
  eyes(e,sc){const ps=e.pts.map(([x,y,z,dl],i)=>{const g=new THREE.Group();[-1,1].forEach(s=>{const q=new THREE.Mesh(BOX,glowM(e.color??0xC9B0FF));const k=e.scale??1;q.scale.set(.11*k,.07*k,.02);q.position.x=s*.14*k;g.add(q);});g.position.set(x,y,z);sc.add(g);return [g,dl||0,i];});return {ps};},
  glow(e,sc){const q=new THREE.Mesh(BOX,glowM(e.color??0xB79BFF,.9));q.scale.setScalar(e.size??.2);sc.add(q);const halo=new THREE.Mesh(BOX,glowM(e.color??0xB79BFF,.22));halo.scale.setScalar((e.size??.2)*2.4);sc.add(halo);return {q,halo};},
  embers(e,sc){const ps=[];for(let i=0;i<(e.n??30);i++){const q=new THREE.Mesh(BOX,glowM(i%3?(e.color??0xFF5A1E):0xFFB060));sc.add(q);ps.push([q,h(i,21)*Math.PI*2,h(i,22),h(i,23),.4+h(i,24)*.8]);}return {ps};},
  flash(e){if(!FX.flashDiv){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0';document.body.appendChild(d);FX.flashDiv=d;}return {};},
  speed(e){if(!FX.speedDiv){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,.0) 0deg 5deg,rgba(255,255,255,.22) 5deg 5.6deg);-webkit-mask:radial-gradient(circle at 50% 50%,transparent 38%,#000 75%);mask:radial-gradient(circle at 50% 50%,transparent 38%,#000 75%)';document.body.appendChild(d);FX.speedDiv=d;}return {};}
};
function hideAll(o){['g','q','halo'].forEach(k=>{if(o[k])o[k].visible=false;});(o.tr||[]).forEach(q=>q.visible=false);(o.ps||[]).forEach(p=>p[0].visible=false);(o.edge||[]).forEach(q=>q.visible=false);(o.sp||[]).forEach(p=>p[0].visible=false);}
FX.init=function(list,scene,actors){FX.actors=actors;FX.list=(list||[]).map(e=>({e,o:build[e.kind](e,scene)}));
  if(FX.vignette!==false&&!document.getElementById('fxvig')){const d=document.createElement('div');d.id='fxvig';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(10,6,24,.42) 100%)';document.body.appendChild(d);}};
FX.update=function(t){
  let flash=0,flashC='255,255,255',speed=0;
  FX.list.forEach(({e,o})=>{
    const d=e.d??.6,age=t-e.t,f=age/d,on=age>=0&&(age<=d||(e.hold&&age>=0));
    if(!on){hideAll(o);return;}
    const A=FX.actors,ff=Math.min(1,Math.max(0,f));
    switch(e.kind){
      case 'arrow':{const a=P(e.from,A),b=P(e.to,A),arc=e.arc||0;const p=a.clone().lerp(b,ff);p.y+=Math.sin(ff*Math.PI)*arc;o.g.visible=age<=d;o.g.position.copy(p);const q=a.clone().lerp(b,Math.min(1,ff+.02));q.y+=Math.sin(Math.min(1,ff+.02)*Math.PI)*arc;o.g.lookAt(q.x+(b.x-a.x)*.001,q.y,q.z+(b.z-a.z)*.001);break;}
      case 'bolt':{const a=P(e.from,A),b=P(e.to,A);const p=a.clone().lerp(b,ff);p.y+=Math.sin(ff*Math.PI)*(e.arc??.4);o.g.visible=true;o.g.position.copy(p);o.g.rotation.set(t*9,t*7,0);
        o.tr.forEach((q,i)=>{const g=Math.max(0,ff-(i+1)*.06);const pp=a.clone().lerp(b,g);pp.y+=Math.sin(g*Math.PI)*(e.arc??.4);q.visible=ff>(i+1)*.06;q.position.copy(pp);});break;}
      case 'smoke':{const c=P(e.at,A),r=e.r??.8;o.ps.forEach(([q,a,sp,k])=>{q.visible=true;const rr=r*sp*(1-Math.pow(1-ff,2));q.position.set(c.x+Math.cos(a)*rr,c.y-.3+ff*(.8+k)*.9,c.z+Math.sin(a)*rr);const s=(.35+k*.35)*(ff<.25?ff/.25:1-(ff-.25)*.9);q.scale.setScalar(Math.max(.01,s)*(e.scale??1));q.material.opacity=.85*(1-ff);q.rotation.set(a+ff*2,k*3,0);});break;}
      case 'ring':{const c=P(e.at,A),r=(e.r??7)*(1-Math.pow(1-ff,3));o.ps.forEach(([q,a])=>{q.visible=true;q.position.set(c.x+Math.cos(a)*r,c.y+.15,c.z+Math.sin(a)*r);q.scale.set(.45,.22*(1-ff)+.04,.45);q.rotation.y=-a;q.material.opacity=.95*(1-ff);});if(age<.12)flash=Math.max(flash,.5*(1-age/.12));break;}
      case 'shield':{const c=P(e.at,A),s=o.s,fl=.85+Math.sin(t*23)*.08+Math.sin(t*7)*.07;const fin=Math.min(1,age/.25),fout=e.hold?1:Math.min(1,(d-age)/.2);const k=Math.max(0,Math.min(fin,fout));
        o.q.visible=k>0;o.q.position.copy(c);o.q.material.opacity=(e.opacity??.38)*k*fl;o.q.scale.set(s[0]*(.6+.4*k),s[1]*(.6+.4*k),s[2]);
        const ew=.08;[[0,s[1]/2,s[0],ew],[0,-s[1]/2,s[0],ew],[-s[0]/2,0,ew,s[1]],[s[0]/2,0,ew,s[1]]].forEach(([x,y,w,hh],i)=>{const b=o.edge[i];b.visible=k>0;b.position.set(c.x+x*(.6+.4*k),c.y+y*(.6+.4*k),c.z+s[2]/2+.01);b.scale.set(w,hh,.05);b.material.opacity=.9*k*fl;});
        o.sp.forEach(([b,u,v,w])=>{b.visible=k>0;const ph=(t*.8+w)%1;b.position.set(c.x+(u-.5)*s[0],c.y+(v-.5)*s[1]+ph*.6,c.z+s[2]/2+.05);b.material.opacity=(1-ph)*k;});break;}
      case 'chips':{const c=P(e.at,A);o.ps.forEach(([q,vx,vy,vz,r])=>{q.visible=true;const y=c.y+vy*age-4.9*age*age;q.position.set(c.x+vx*age,Math.max(0.06,y),c.z+vz*age);q.rotation.set(r*age,r*age*.7,0);});break;}
      case 'burst':{const c=P(e.at,A),r=e.r??2;o.ps.forEach(([q,x,y,z,sp])=>{q.visible=true;const k=r*sp*(1-Math.pow(1-ff,2));q.position.set(c.x+x*k,c.y+y*k,c.z+z*k);q.scale.setScalar(.13*(1-ff)+.01);q.material.opacity=1-ff;});if(e.flash&&age<.15)flash=Math.max(flash,e.flash*(1-age/.15));break;}
      case 'spark':{const a=P(e.from,A),b=P(e.to,A),p=a.clone().lerp(b,ff);if(ff<1){p.x+=Math.sin(t*3)*.25*(1-ff);p.z+=Math.cos(t*2.3)*.2*(1-ff);}o.q.visible=o.halo.visible=true;o.q.position.copy(p);o.halo.position.copy(p);const pl=1+Math.sin(t*6)*.15;o.halo.scale.setScalar((e.size??.12)*2.6*pl);o.q.rotation.set(t*2,t*3,0);break;}
      case 'eyes':{o.ps.forEach(([g,dl,i])=>{const a2=age-dl;g.visible=a2>=0&&age<=d;if(!g.visible)return;const bl=((t*.9+i*.37)%3)<.1;g.scale.set(1,bl?.1:Math.min(1,a2/.15),1);g.lookAt(Stage.cam.position);});break;}
      case 'glow':{const c=P(e.at,A);o.q.visible=o.halo.visible=true;o.q.position.copy(c);o.halo.position.copy(c);const pl=1+Math.sin(t*5)*.18;o.halo.scale.setScalar((e.size??.2)*2.4*pl*Math.min(1,age/.3));o.q.scale.setScalar((e.size??.2)*Math.min(1,age/.3));break;}
      case 'embers':{const c=P(e.at,A),r=e.r??1.2,ht=e.h??3;o.ps.forEach(([q,a,u,v,sp])=>{q.visible=true;const ph=(t*sp*.35+u)%1;q.position.set(c.x+Math.cos(a+ph*2)*r*(.3+v*.7),c.y+ph*ht,c.z+Math.sin(a+ph*2)*r*(.3+v*.7));q.scale.setScalar((e.size??.07)*(1-ph*.8));});break;}
      case 'flash':{flash=Math.max(flash,(e.amt??.8)*(1-ff));if(e.color)flashC=e.color;break;}
      case 'speed':{speed=Math.max(speed,Math.sin(ff*Math.PI));break;}
    }
  });
  if(FX.flashDiv){FX.flashDiv.style.opacity=flash.toFixed(3);FX.flashDiv.style.background='rgb('+flashC+')';}
  if(FX.speedDiv){FX.speedDiv.style.opacity=(speed*.8).toFixed(3);FX.speedDiv.style.transform='rotate('+(t*40%6)+'deg) scale(1.2)';}
};
window.FX=FX;
})();

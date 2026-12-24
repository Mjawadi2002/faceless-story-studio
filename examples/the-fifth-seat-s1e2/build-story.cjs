/* The Fifth Seat, Episode 2 "Black Bells": cinematic blocking for the spire set with the pixel look (pbr) and quest captions. Writes story.json next to this file.
   Geography (spire set): road x = roadX(z) · bell posts every 7 m from z=10 (bell0) to z=-53 (bell9), bells hang 0.62 m off each post toward the road
   bridge planks x -2..2, z -23..-17 over the stream · ruin arch at (8,-25) · fortress door (0,-63.1) y 4.0, FZ=-70.
   Scene time = output time except inside the speed ramps (same endpoints, local slow motion). */
const fs=require('fs'),P=require('path');
const dir=__dirname;
const D=180/Math.PI,yawTo=(x0,z0,x1,z1)=>Math.atan2(x1-x0,z1-z0)*D;
const roadX=z=>{if(z>8)return 0;const i=(8-z)/.95;return Math.sin(i*.19)*1.3*(i<20?.5:1);};
const acts=[],fx=[];
const A=(who,t,o)=>acts.push(Object.assign({who,t},o));
function path(who,pts,mv='run'){let px=null,pz=null;pts.forEach((p,i)=>{const [t,x,z,y,o={}]=p;
  const yaw=o.yaw!=null?o.yaw:(px!=null&&(x!==px||z!==pz)?yawTo(px,pz,x,z)+(o.back?180:0):undefined);
  A(who,t,Object.assign({at:[x,z],y:y??0,glide:i>0,mv:o.mv||mv,hop:o.hop,state:o.st||(i===pts.length-1?'stand':o.st)},yaw!=null?{yaw}:{},o.back?{back:true}:{}));px=x;pz=z;});}

/* ================= LINES ================= */
const VID={narrator:'JBFqnCBsd6RMkjVDRZzb',vera:'sO0mf3I4bsr9RdQaNd0J',sael:'3bMMFnv44fDwVPsFtKwZ',brokk:'TLS15X9bCEDl1vGoUK57',edric:'onwK4e9ZLuTAKqWW03F9'};
const TAG={l7:'[gruff] ',l8:'[shouts] ',l9:'[shouts] ',l11:'[quietly] ',l12:'[softly] ',l13:'[whispers] '};
const L=[
 ['l1',0.2,'narrator','The bell plays his song. Brokk will not say his name.'],
 ['l2',6.75,'sael','Every bell we pass starts ringing.'],
 ['l3',9.65,'vera','Same four notes. Every time.'],
 ['l4',12.6,'edric','Brokk. You knew that tune last night.'],
 ['l5',15.6,'brokk','Everyone knows that tune.'],
 ['l6',17.6,'sael','Then tell us who taught you.'],
 ['l7',20.1,'brokk','Not here.'],
 ['l8',25.6,'sael','Brokk, stop! The ground!'],
 ['l9',29.6,'edric','Hold the line!'],
 ['l10',41.6,'edric','Nobody gets left behind. Remember?'],
 ['l11',44.2,'brokk','He used to say that.'],
 ['l12',46.7,'vera','Brokk. Say his name.'],
 ['l13',49.4,'brokk','Aldric.'],
 ['l14',54.2,'narrator','The bells stopped. And something looked back.']];
const est=L.map(([id,t,who,tx])=>{let c=t;return tx.split(/\s+/).map(w=>{const d=.18+w.replace(/[^a-z]/gi,'').length*.055;const o={w,t0:+c.toFixed(2),t1:+(c+d).toFixed(2),who};c+=d+.07;return o;});}).flat();
let talk;const capF=P.join(dir,'captions.json');
const capReal=fs.existsSync(capF)&&!JSON.parse(fs.readFileSync(capF,'utf8')).estimated;
if(capReal){const c=JSON.parse(fs.readFileSync(capF,'utf8'));talk=c.words.filter(w=>w.who&&w.who!=='narrator').map(w=>({who:w.who,t0:w.t0,t1:w.t1}));}
else{talk=est.filter(w=>w.who!=='narrator').map(w=>({who:w.who,t0:w.t0,t1:w.t1}));
  fs.writeFileSync(capF,JSON.stringify({estimated:true,style:'quest',words:est}));}

/* ================= ACT 1 · THE ROAD (0-23) ================= */
/* the crew walks the road toward the fortress at 1.1 m/s; z(t) is the front of the group */
const zc=t=>5.6-1.1*t;
const walk=(who,off,dz,t0,t1,step=2)=>{const pts=[];for(let t=t0;t<=t1+1e-6;t+=step){const tt=Math.min(t,t1),z=zc(tt)+dz;pts.push([+tt.toFixed(2),+(roadX(z)+off).toFixed(2),+z.toFixed(2),0,{mv:'walk',st:'walk'}]);if(tt===t1)break;}
  if(pts[pts.length-1][0]<t1){const z=zc(t1)+dz;pts.push([t1,+(roadX(z)+off).toFixed(2),+z.toFixed(2),0,{mv:'walk',st:'walk'}]);}return pts;};
/* Brokk leads (with the pony); stops dead under the first bell at 3.2, then walks on */
const bw=walk('brokk',-.45,0,0,3.2),bl=bw[bw.length-1];
path('brokk',[...bw,[4.3,bl[1],bl[2],0,{mv:'walk',st:'sad',yaw:180}],...walk('brokk',-.45,0,5.2,20).map(p=>(p[0]===5.2?(p[4]={mv:'walk',st:'walk'},p):p))],'walk');
A('brokk',3.2,{state:'sad'});A('brokk',5.2,{state:'walk'});
path('pony',walk('pony',-1.2,1.2,0,20),'walk');A('pony',3.3,{state:'idle'});A('pony',5.2,{state:'walk'});
path('vera',walk('vera',.95,1.5,0,20),'walk');
path('edric',[...walk('edric',-.15,2.3,0,11.6),...walk('edric',.6,.35,12.2,20)],'walk');
path('sael',[...walk('sael',.25,2.9,0,16.8),[17.12,-2.55,-12.1,0,{mv:'run',st:'walk'}],[17.4,roadX(zc(17.4)-1.25)-.3,zc(17.4)-1.25,0,{mv:'run',st:'walk',back:true,yaw:17.802325210961442}],
  [20.0,roadX(zc(20)-1.25)-.3,zc(20)-1.25,0,{mv:'walk',back:true,st:'talk'}]],'walk');
A('sael',17.6,{state:'point'});A('sael',18.9,{state:'talk'});A('vera',9.7,{state:'talk'});A('vera',11.6,{state:'walk'});
A('edric',12.6,{state:'talk'});A('edric',15.4,{state:'walk'});A('sael',6.9,{state:'point'});A('sael',8.6,{state:'walk'});
/* 20: Brokk pushes past Sael and stomps over the bridge; Sael spins aside; the pony trots after him */
path('brokk',[[20.0,roadX(zc(20))-.45,zc(20),0,{mv:'walk',st:'march'}],[22.2,-1.25,-22.0,0,{mv:'walk',st:'march'}],[24.0,.2,-26.5,0,{mv:'walk',st:'stand',yaw:180}]],'walk');
path('sael',[[20.15,roadX(zc(20)-1.25)-.3,zc(20)-1.25,0,{st:'spin'}],[20.7,-1.95,-18.2,0,{mv:'walk',st:'stand',yaw:200}],[22.0,-1.95,-18.6,0,{mv:'walk',st:'walk'}],[24.6,-1.6,-22.4,0,{mv:'walk',st:'stand',yaw:180}]],'walk');
path('pony',[[20.3,roadX(zc(20)+1.2)-1.2,zc(20)+1.2,0,{mv:'walk',st:'walk'}],[22.6,-.55,-21.6,0,{mv:'walk',st:'walk'}],[24.6,2.9,-24.2,0,{mv:'walk',st:'idle',yaw:160}]],'walk');
path('vera',[[20,roadX(zc(20)+1.5)+.95,zc(20)+1.5,0,{mv:'walk',st:'walk'}],[23.2,-1.0,-19.9,0,{mv:'walk',st:'walk'}],[25.3,-.4,-23.6,0,{mv:'walk',st:'stand',yaw:180}]],'walk');
path('edric',[[20,roadX(zc(20)+.35)+.6,zc(20)+.35,0,{mv:'walk',st:'walk'}],[23.6,-.6,-20.4,0,{mv:'walk',st:'walk'}],[25.6,-.7,-21.8,0,{mv:'walk',st:'stand',yaw:180}]],'walk');

/* ================= ACT 2 · THE AMBUSH (25-44) ================= */
A('sael',27.55,{state:'aim',face:yawTo(-1.6,-22.4,1.4,-29.5)});
/* five hollow soldiers climb up out of the ground (y -2.2 -> 0) in ash, red slits lit */
const S={s1:[2.8,-29.6,27.6],s2:[-1.6,-30.4,27.85],s3:[4.6,-28.0,28.0],s4:[-6.5,-27.5,28.2],s5:[-5.2,-29.8,28.35]};
Object.entries(S).forEach(([id,[x,z,t]])=>{A(id,0,{hide:true});A(id,t,{show:true,at:[x,z],y:-2.2,yaw:yawTo(x,z,.2,-26.5),state:'menace'});
  A(id,t+1.1,{at:[x,z],y:0,glide:true,mv:'walk',yaw:yawTo(x,z,.2,-26.5),state:'menace'});
  fx.push({kind:'smoke',t,d:1.6,at:[x,.3,z],n:12,r:1.1,color:0x4A4040,scale:1.3},{kind:'chips',t,d:.9,at:[x,.2,z],n:5,type:'dirt'},{kind:'burst',t:t+.6,d:.5,at:[x,1.55,z],n:6,r:.5,color:0xFF4A1E});});
A('brokk',27.8,{state:'stand',face:yawTo(.2,-26.5,2.8,-29.6)});
/* 29.5 Edric draws and runs off the bridge; Vera and Sael spread out */
A('edric',29.4,{state:'raise'});path('edric',[[29.6,-.7,-21.8,0,{st:'raise'}],[31.0,.9,-25.2,0,{st:'raise',yaw:160}]],'run');
/* 31.5 Brokk charges s1 alone: axe chop, s1 knocked back in an arc and bursts into ash */
path('brokk',[[31.5,.2,-26.5,0,{st:'run'}],[32.05,1.9,-28.6,0,{st:'chop',yaw:yawTo(1.9,-28.6,2.8,-29.6)}]],'run');
path('s1',[[32.25,2.8,-29.6,0,{st:'hit'}],[32.8,4.4,-31.9,0,{mv:'jump',st:'jump',back:true,hop:.6}]],'run');A('s1',32.82,{hide:true});
fx.push({kind:'burst',t:32.25,d:.4,at:[2.5,1.2,-29.2],n:14,r:1.4,color:0xFFD27A,flash:.12},{kind:'smoke',t:32.25,d:.9,at:[2.6,.3,-29.3],n:8,r:.9,color:0x6A5A4A});
/* 33.5 s2 shield-shoves Brokk off his feet; s3 looms over him */
path('s2',[[33.4,-1.6,-30.4,0,{st:'run'}],[33.95,1.0,-29.6,0,{st:'bash',yaw:yawTo(1.0,-29.6,1.9,-28.6)}]],'run');
path('brokk',[[34.0,1.9,-28.6,0,{st:'hit'}],[34.35,2.3,-27.5,0,{mv:'jump',st:'down',back:true,hop:.25}]],'run');
path('s3',[[34.0,4.6,-28.0,0,{mv:'walk',st:'march'}],[35.0,4.2,-28.6,0,{mv:'walk',st:'raise',yaw:yawTo(4.2,-28.6,2.3,-27.5)}]],'walk');
A('s2',34.4,{state:'raise',face:yawTo(1.0,-29.6,2.3,-27.5)});
/* 35.6 Sael: one arrow; s2 knocked back, ash */
A('sael',35.4,{state:'shoot',face:yawTo(-1.6,-22.4,1.0,-29.6)});A('sael',36.4,{state:'aim'});
fx.push({kind:'arrow',t:35.65,d:.3,arc:.1,from:'sael@1.35',to:'s2@0.95'});
path('s2',[[35.95,1.0,-29.6,0,{st:'hit'}],[36.4,.4,-31.0,0,{mv:'jump',st:'jump',back:true,hop:.5}]],'run');A('s2',36.42,{hide:true});
/* 37 Edric dives in front of Brokk: shield block (sparks), then the bash; s3 flies back, ash */
path('edric',[[36.6,.9,-25.2,0,{st:'raise'}],[37.35,3.2,-27.95,0,{st:'raise',yaw:yawTo(3.2,-27.95,4.2,-28.6)}]],'run');
A('s3',37.2,{state:'slash'});A('s3',37.55,{state:'raise'});
A('edric',37.85,{state:'bash'});A('edric',38.6,{state:'raise'});
fx.push({kind:'burst',t:37.5,d:.45,at:[3.65,1.45,-28.25],n:18,r:1.5,color:0xFFD27A,flash:.18},{kind:'chips',t:37.5,d:.8,at:[3.65,1.4,-28.25],n:6,type:'iron'});
path('s3',[[37.95,4.2,-28.6,0,{st:'hit'}],[38.45,5.9,-30.1,0,{mv:'jump',st:'jump',back:true,hop:.55}]],'run');A('s3',38.47,{hide:true});
/* 39 s4 + s5 rush Vera; her staff spin sends out a ring of frost: both freeze, then crumble */
path('s4',[[39.0,-6.5,-27.5,0,{st:'run'}],[40.0,-1.9,-24.7,0,{st:'raise'}]],'run');
path('s5',[[39.1,-5.2,-29.8,0,{st:'run'}],[40.0,-1.3,-25.9,0,{st:'raise'}]],'run');
A('vera',39.1,{state:'spin',face:yawTo(-.4,-23.6,-1.6,-25.3)});A('vera',39.7,{state:'cast'});A('vera',41.0,{state:'stand'});
fx.push({kind:'ring',t:39.85,d:.9,at:[-.4,.05,-23.6],r:6,color:0x9FDCFF},{kind:'burst',t:39.85,d:.5,at:[-.4,1.9,-23.6],n:14,r:1.6,color:0xCFF0FF,flash:.25});
[['s4',-1.9,-24.7],['s5',-1.3,-25.9]].forEach(([id,x,z])=>{A(id,40.0,{state:'stand'});fx.push({kind:'burst',t:40.0,d:.7,at:[x,1.1,z],n:12,r:.9,color:0xBFE6FF},
  {kind:'smoke',t:40.75,d:1.1,at:[x,.8,z],n:12,r:1.0,color:0x9AA8B8,scale:1.1},{kind:'chips',t:40.75,d:.9,at:[x,.9,z],n:8,type:'iron'});A(id,40.75,{hide:true});});
/* 41.5 Edric holds out his hand; Brokk gets up */
path('edric',[[40.6,3.2,-27.95,0,{mv:'walk',st:'stand'}],[41.3,2.5,-28.6,0,{mv:'walk',st:'stand',yaw:yawTo(2.5,-28.6,2.3,-27.5)}]],'walk');
A('edric',41.55,{state:'point'});A('edric',43.6,{state:'stand'});
A('brokk',42.6,{state:'kneel'});A('brokk',43.3,{state:'stand',face:180});
/* off camera: Sael and the pony come up; Vera walks over to Brokk */
path('sael',[[41.5,-1.6,-22.4,0,{mv:'walk',st:'walk'}],[45.5,-1.1,-26.9,0,{mv:'walk',st:'stand',yaw:180}]],'walk');
path('pony',[[41.5,2.9,-24.2,0,{mv:'walk',st:'walk'}],[44.5,3.7,-26.3,0,{mv:'walk',st:'idle',yaw:200}]],'walk');
path('vera',[[42.0,-.4,-23.6,0,{mv:'walk',st:'walk'}],[46.2,1.1,-28.2,0,{mv:'walk',st:'stand',yaw:yawTo(1.1,-28.2,2.3,-27.5)}]],'walk');
A('vera',46.7,{state:'talk'});A('vera',48.6,{state:'stand'});

/* ================= ACT 3 · THE NAME (44-63) ================= */
A('brokk',44.0,{state:'sad'});A('brokk',49.15,{face:180,state:'stand'});
A('edric',44.0,{at:[2.9,-29.1],yaw:yawTo(2.9,-29.1,2.3,-27.5),state:'stand'});
/* 52-54 while the bells hang frozen, the crew lines up facing the fortress */
const ROW={sael:[-1.0,-26.9],vera:[.15,-27.6],brokk:[1.2,-27.9],edric:[2.3,-27.4],pony:[3.7,-26.3]};
Object.entries(ROW).forEach(([w,[x,z]])=>A(w,52.0,{at:[x,z],yaw:180,state:w==='pony'?'idle':'stand'}));
/* the King: two red eyes in the black doorway (face never shown) */
A('king',0,{at:'door',hide:true});A('king',56.9,{show:true,face:0,state:'stand'});
fx.push({kind:'flash',t:62.8,d:.45,amt:.4,color:'255,60,30'});

/* ================= CAMERA: [t0,t1,start,end] (hard cut at each t0) ================= */
const C=[
 /* hook: the first bell starts to swing by itself, the crew walks up behind it */
 [0,2.4,{p:[-.15,1.0,1.1],l:[-1.0,1.72,3.0],fov:46},{p:[-.25,1.0,1.5],l:[-1.0,1.7,3.0],fov:44}],
 /* Brokk stops dead under it */
 [2.4,4.6,{p:[.2,1.0,-.6],l:[-.1,.95,2.4],fov:40,hand:.015},{p:[.15,1.0,-.2],l:[-.1,.95,2.2],fov:38}],
 /* title: crane up over the road, the fortress far ahead */
 [4.6,6.8,{p:[7,9,6],l:[0,2,-28],fov:50},{p:[6,13,2],l:[0,3,-34],fov:50}],
 /* side dolly: a bell in the foreground swings as they pass */
 [6.8,8.8,{follow:'sael',off:[1.25,1.9,-.95],ly:1.4,hand:.02,fov:40},{follow:'sael',off:[1.2,1.9,-.9],ly:1.4,fov:40}],
 /* Vera close, walking, looking up at the bells */
 [8.8,12.2,{follow:'vera',off:[.45,1.5,-2.3],ly:1.5,hand:.02,fov:42},{follow:'vera',off:[.35,1.45,-2.0],ly:1.5,fov:42}],
 /* Edric catches up to Brokk: two-shot */
 [12.2,15.5,{p:[.07,1.5,-12.4],l:[.07,1.12,-7.95],hand:.02,fov:44},{p:[-.31,1.5,-15.3],l:[-.31,1.12,-10.95],fov:44}],
 /* Brokk won't look at anyone */
 [15.5,17.5,{follow:'brokk',off:[1.25,1.0,-1.0],ly:.95,hand:.015,fov:40},{follow:'brokk',off:[1.15,1.0,-.9],ly:.95,fov:40}],
 /* over Brokk's shoulder: Sael walks backwards in his face */
 [17.5,20.0,{follow:'sael',off:[.3,2.05,2.6],ly:1.32,hand:.02,fov:38},{follow:'sael',off:[.28,2.0,2.4],ly:1.32,fov:38}],
 /* water level: Brokk stomps onto the bridge */
 [20.0,23.0,{p:[-1.9,.32,-24.6],l:[-1.2,.65,-18.2],fov:46,hand:.02},{p:[-2.0,.34,-24.9],l:[-1.0,.7,-21.4],fov:46}],
 /* wide from the stream bank: Brokk alone ahead, the crew on the bridge */
 [23.0,25.5,{p:[3.2,5.5,-13.0],l:[0,.6,-24],fov:46},{p:[2.6,4.7,-15.0],l:[0,.6,-24.5],fov:46}],
 /* Sael stops and draws */
 [25.5,27.5,{p:[-1.15,1.45,-24.15],l:[-1.6,1.62,-22.4],fov:62,ease:'out'},{p:[-1.2,1.45,-24.0],l:[-1.6,1.62,-22.4],fov:60}],
 /* low behind Brokk: soldiers climb out of the ground, every bell rings at once */
 [27.5,29.6,{p:[.4,2.4,-23.0],l:[2.6,.9,-29.6],fov:46,hand:.03},{p:[.45,2.3,-23.5],l:[2.6,.9,-29.6],fov:46}],
 /* Edric charges toward camera */
 [29.6,31.5,{follow:'edric',off:[1.6,1.2,-1.8],ly:1.15,hand:.05,fov:48},{follow:'edric',off:[1.45,1.15,-1.7],ly:1.15,fov:48}],
 /* side: Brokk's chop (slow motion) */
 [31.5,33.5,{p:[-2.6,1.2,-27.0],l:[2.4,1.0,-29.2],fov:42,hand:.04},{p:[-2.3,1.15,-27.3],l:[2.6,1.0,-29.4],fov:40}],
 /* ground level: Brokk is shoved down, s3 looms */
 [33.5,35.5,{p:[5.6,.55,-24.8],l:[2.4,.85,-28.6],fov:50,hand:.05},{p:[5.4,.52,-25.1],l:[2.4,.85,-28.6],fov:48}],
 /* behind Sael along the arrow */
 [35.5,37.0,{p:[.2,3.4,-33.2],l:[-.6,.9,-24.0],fov:40},{p:[.15,3.3,-33.0],l:[-.6,.9,-24.0],fov:40}],
 /* Edric's block and bash (slow motion) */
 [37.0,39.0,{p:[5.9,1.25,-25.5],l:[3.5,1.1,-28.2],fov:46,hand:.04},{p:[5.5,1.2,-25.9],l:[3.6,1.1,-28.3],fov:42}],
 /* top-down: Vera's ring of frost */
 [39.0,41.5,{p:[1.2,6.6,-20.6],l:[-1.4,.3,-25.0],fov:48},{p:[.9,6.1,-21.1],l:[-1.4,.3,-25.0],fov:46}],
 /* low behind Brokk on the ground: Edric holds out his hand */
 [41.5,44.0,{p:[4.8,1.0,-26.4],l:[2.4,.95,-28.0],fov:44,hand:.02},{p:[4.6,1.0,-26.6],l:[2.4,.95,-28.0],fov:44}],
 /* Brokk close */
 [44.0,46.6,{p:[2.0,1.05,-29.9],l:[2.3,.95,-27.5],fov:40,hand:.015},{p:[2.05,1.05,-29.7],l:[2.3,.95,-27.5],fov:40}],
 /* over Brokk's shoulder to Vera */
 [46.6,49.0,{p:[2.3,1.3,-26.8],l:[1.1,1.45,-28.2],fov:42,hand:.015},{p:[2.25,1.3,-26.9],l:[1.1,1.45,-28.2],fov:40}],
 /* slow push on Brokk: he says the name */
 [49.0,51.9,{p:[2.05,1.0,-29.6],l:[2.3,.95,-27.5],fov:36,ease:'linear'},{p:[2.2,.98,-28.85],l:[2.3,.95,-27.5],fov:34}],
 /* every bell stops dead, mid-swing: three quick cuts */
 [51.9,52.6,{p:[.6,1.2,-23.2],l:[-1.17,1.55,-25.0],fov:44},{p:[.6,1.2,-23.25],l:[-1.17,1.55,-25.0],fov:44}],
 [52.6,53.3,{p:[1.0,1.1,-29.6],l:[2.87,1.6,-32.0],fov:44},{p:[1.0,1.1,-29.65],l:[2.87,1.6,-32.0],fov:44}],
 [53.3,54.0,{p:[.7,.8,-21.0],l:[0,2.0,-50],fov:30},{p:[.7,.8,-21.0],l:[0,2.0,-50],fov:30}],
 /* the crew from behind, looking down the road at the fortress */
 [54.0,57.0,{p:[.55,2.2,-21.8],l:[0,5.4,-62],fov:40,ease:'linear'},{p:[.55,2.25,-22.9],l:[0,5.3,-62],fov:32}],
 /* push toward the black gate: two red eyes open */
 [57.0,60.0,{p:[0,4.3,-44],l:[0,4.9,-63.3],fov:34,ease:'linear'},{p:[0,4.35,-49.5],l:[0,4.9,-63.3],fov:30}],
 /* Vera sees it */
 [60.0,61.6,{p:[.12,1.5,-29.4],l:[.15,1.45,-27.6],fov:40},{p:[.12,1.5,-29.25],l:[.15,1.45,-27.6],fov:40}],
 /* the eyes, close */
 [61.6,63.3,{p:[0,5.75,-56.8],l:[0,5.85,-63.1],fov:18,ease:'linear'},{p:[0,5.77,-57.8],l:[0,5.85,-63.1],fov:16}],
 /* question card over the dark gate */
 [63.3,69,{p:[0,4.6,-48],l:[0,5.4,-63.3],fov:34},{p:[0,4.6,-48.6],l:[0,5.4,-63.3],fov:34}]];
const np=k=>k.p?Object.assign({pp:k.p,pl:k.l},k):k;const camera=[];C.forEach(([t0,t1,a,b])=>{camera.push(Object.assign({t:t0},np(a)));camera.push(Object.assign({t:t1-.04},np(b)));});

const shake=[{t:27.6,d:1.6,amp:.04,roll:.08},{t:32.25,d:.5,amp:.12,roll:.4},{t:34.0,d:.4,amp:.09,roll:.3},{t:37.5,d:.35,amp:.08},{t:37.9,d:.5,amp:.12,roll:.35},{t:39.85,d:.6,amp:.08,roll:.2},{t:62.8,d:.5,amp:.05}];
const ramp=[{t0:31.8,t1:33.2,k:.6},{t0:37.3,t1:38.7,k:.6}];
/* ================= SOUND: scene-time cues placed at their output time (inverse of the speed ramps) ================= */
const warpF=t=>{for(const r of ramp){if(t>r.t0&&t<r.t1){const u=(t-r.t0)/(r.t1-r.t0);return r.t0+(r.t1-r.t0)*(u+r.k*Math.sin(2*Math.PI*u)/(2*Math.PI));}}return t;};
const outT=s=>{let lo=s-2,hi=s+2;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(warpF(m)<s)lo=m;else hi=m;}return +((lo+hi)/2).toFixed(3);};
const SX='audio/sfx/',E1='../s1e1v3/audio/sfx/',E0='../s1e1/audio/sfx/';
const cue=(t,f,gain,dur)=>Object.assign({t:outT(t),file:f.includes('/')?f:SX+f,gain},dur?{dur}:{});
const BELL_T=[.5,6.86,13.23,19.59,25.95];
const sfx=[
 cue(0,'wind.wav',.3,69),
 ...[0,5,10,15].map(t=>cue(t,'walk.mp3',t===0?.22:.32)),cue(20,'walk.mp3',.42),
 ...BELL_T.map((t,i)=>cue(t,'bell_tune_hi.wav',i===0?.38:.4)),
 cue(21.0,E1+'thud.mp3',.35),cue(22.4,E1+'thud.mp3',.3),
 cue(25.5,E1+'unsheath.mp3',.35),
 cue(27.6,'bells_all.wav',.7),cue(27.6,E1+'hit.mp3',.55),cue(27.6,E0+'rumble1.wav',.55,3.5),
 cue(27.6,'rise.mp3',.85),cue(28.15,'rise.mp3',.6),
 cue(30.0,'bells_bed_cut.wav',.24),
 cue(29.4,E1+'unsheath.mp3',.6),cue(29.6,E1+'steps_run.mp3',.4),cue(31.5,E1+'steps_run.mp3',.35),
 cue(31.95,E1+'spin_a.mp3',.45),cue(32.05,E1+'chop_b.mp3',.85),cue(32.25,E1+'bash.mp3',.7),cue(32.82,E1+'poof_a.mp3',.5),
 cue(33.4,E1+'steps_run.mp3',.3),cue(33.95,E1+'bash.mp3',.85),cue(34.35,E1+'thud.mp3',.85),
 cue(35.6,E1+'arrow_a.mp3',.7),cue(35.95,'clang.mp3',.4),cue(36.42,E1+'poof_a.mp3',.5),
 cue(36.6,E1+'steps_run.mp3',.3),cue(37.5,'clang.mp3',1.0),cue(37.9,E1+'bash.mp3',.9),cue(38.47,E1+'poof_a.mp3',.5),
 cue(39.0,E1+'steps_run.mp3',.3),cue(39.1,E1+'spin_a.mp3',.5),cue(39.85,E1+'shock_b.mp3',.65),cue(39.9,'freeze.mp3',.9),cue(40.0,'freeze.mp3',.45),
 cue(40.75,'shatter.mp3',.85),cue(40.82,'shatter.mp3',.6),
 cue(56.5,E1+'door_hum.mp3',.22,6),cue(62.8,E1+'hit.mp3',.85),cue(62.8,E0+'rumble1.wav',.45,4)];
const story={title:'The Fifth Seat \u00B7 Episode 2 \u00B7 Black Bells',slug:'the-fifth-seat-s1e2',fps:30,duration:69,set:'spire',fades:{in:.2,out:.6},pbr:true,
 tod:[[0,.27],[51.8,.3],[52.0,.52],[69,.56]],
 setOptions:{bells:{wave:[.5,3,1.1],all:27.6,stop:51.9},doorGlow:0,fireFrom:999,starsFrom:51.9,firefliesUntil:0,fifthBowlUntil:0},
 speakers:{narrator:{narrator:true,color:'#E8C77A'},vera:{name:'Vera',color:'#7FB4FF'},sael:{name:'Sael',color:'#9BD98F'},brokk:{name:'Brokk',color:'#EBA26A'},edric:{name:'Edric',color:'#C9D4E6'}},
 cast:{vera:{look:'vera',at:[0,0]},sael:{look:'sael',at:[0,0]},brokk:{look:'brokk',at:[0,0]},edric:{look:'edric',at:[0,0]},pony:{look:'pony',at:[0,0],state:'walk'},
   king:{look:'hollow',at:'door'},...Object.fromEntries(Object.entries(S).map(([id,[x,z]])=>[id,{look:'hsoldier',at:[x,z]}]))},
 acts,fx,talk,shake,ramp,camera,handheld:.025,dust:true,
 music:{file:'audio/music_e2.wav',gain:.42,mood:'none'},sfx,duckSfx:{threshold:.02,ratio:4},voiceLevels:true,
 rim:{color:'0xFFD9A8',i:.3},bloom:.32,
 light:[{t0:0,t1:27.5,rim:'0xFFE2B8',ri:.28,bloom:.3},{t0:27.5,t1:51.9,rim:'0xFF9A6A',ri:.4,bloom:.36},{t0:51.9,t1:69,rim:'0xFF5A3A',ri:.42,bloom:.42},{t0:17.5,t1:20,ri:.1,bloom:.05,sun:.55,amb:.6},{t0:46.6,t1:49,ri:.15,bloom:.12,sun:.6,amb:.9}],
 emotes:[{who:'sael',t:25.4,kind:'bang',d:1.1}],
 titles:[{t0:0,t1:4.5,kicker:'THE FIFTH SEAT \u00B7 EPISODE 2',text:'The bell plays *his song*.\nBrokk will not say his name.',style:'tale',y:18,size:60},
   {t0:4.65,t1:6.8,kicker:'EPISODE 2',text:'BLACK *BELLS*',style:'tale',size:124},
   {t0:63.4,t1:69,kicker:'EPISODE 2',text:'Would you keep\n*walking*?',sub:'Next: The Priest Who Hummed',style:'tale'}],
 titleStyle:'tale',captions:{style:'quest',place:[{t0:6.69,t1:6.79,yp:30},{t0:9.6,t1:9.7,yp:30},{t0:10.77,t1:10.87,yp:30},{t0:17.53,t1:17.63,yp:30},{t0:25.55,t1:25.65,yp:37},{t0:26.59,t1:26.69,yp:37},{t0:43.2,t1:43.3,yp:76},{t0:46.85,t1:46.95,yp:30},{t0:47.31,t1:47.41,yp:30}]},voice:{provider:'eleven',model:'eleven_v3',stability:.5,voiceId:VID.narrator},
 sky:[{t0:0,t1:51.9,color:'0x8A8E9C',fog:'0x9C949A'},{t0:51.9,t1:69,color:'0x3A2226',fog:'0x4A2A2C'}],
 grade:[{t0:0,t1:51.9,saturate:.92,contrast:1.05},{t0:46.6,t1:48.96,fade:.02,saturate:.95,contrast:1.06,brightness:.97},{t0:51.9,t1:57,saturate:.82,contrast:1.12,brightness:.94},{t0:57,t1:60,saturate:.8,contrast:1.18,brightness:.72},{t0:60,t1:61.6,saturate:.82,contrast:1.12,brightness:.92},{t0:61.6,t1:63.3,saturate:.8,contrast:1.2,brightness:.72},{t0:63.3,t1:69,fade:.4,brightness:.42,saturate:.7,contrast:.9}],
 lines:L.map(([id,t,who,text])=>({id,t,who,text:(TAG[id]||'')+text,voiceId:VID[who]}))};
fs.writeFileSync(P.join(dir,'story.json'),JSON.stringify(story,null,1));
console.log('ok',acts.length,'acts',fx.length,'fx',camera.length,'cam keys',capReal?'real captions':'estimated captions');

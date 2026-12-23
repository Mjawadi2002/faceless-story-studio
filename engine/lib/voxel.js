/* voxel.js: builders, characters and poses, extracted from the Tawelti world (apps/dashboard/public/world/index.html lines 569-723).
   Global script (no modules) so it also runs from file://. Exposes window.VX. */
const TX=s=>s;
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE=matchMedia('(pointer:coarse)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const K={fd:0x143528,f:0x1E4D3B,am:0xE8A33D,bone:0xF6F7F4,ink:0x14201B,mint:0xBFE3D4,stone:0xD8DDD4,ok:0x2E8B5E,danger:0xC2452D,
  wood:0xA2703F,woodD:0x6B4528,tileA:0xF3EFE2,tileB:0xD3E3D3,asph:0x3B4A42,cream:0xF1E3BF,pink:0xF1B7A6,leaf:0x3F7D4F,leaf2:0x5C9A62,sand:0xE7D9B5};

/* ---------- merged voxel builder: thousands of boxes become a few draw calls ---------- */
const UB=new THREE.BoxGeometry(1,1,1);
const UP=UB.attributes.position.array,UN=UB.attributes.normal.array,UI=UB.index.array;
class Bld{
  constructor(){this.pos=[];this.nor=[];this.col=[];this.idx=[];this.n=0;}
  box(w,h,d,x,y,z,color,flat){
    const c=new THREE.Color(color),v=Math.sin(x*12.9898+z*78.233+y*37.7)*43758.5453,jit=flat?1:1+(((v%1)+1)%1-.5)*.07,cy=y+h/2;
    for(let i=0;i<24;i++){
      const ux=UP[i*3],uy=UP[i*3+1],uz=UP[i*3+2],ny=UN[i*3+1];
      this.pos.push(x+ux*w,cy+uy*h,z+uz*d);this.nor.push(UN[i*3],ny,UN[i*3+2]);
      let k=jit;if(!flat){if(ny<-.5)k*=.6;else if(ny<.5&&uy<0)k*=.8;}
      this.col.push(c.r*k,c.g*k,c.b*k);
    }
    for(let i=0;i<36;i++)this.idx.push(UI[i]+this.n);
    this.n+=24;return this;
  }
  mesh(basic){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.pos,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.nor,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.col,3));
    g.setIndex(this.idx);
    const m=new THREE.Mesh(g,basic?new THREE.MeshBasicMaterial({vertexColors:true}):new THREE.MeshLambertMaterial({vertexColors:true}));
    if(!basic){m.castShadow=true;m.receiveShadow=true;}
    return m;
  }
}
/* ---------- canvas textures (signs, QR cards, wall screens) ---------- */
const FONT='"Bagel Fat One","Noto Kufi Arabic","Trebuchet MS",sans-serif';
const REDRAW=[];
function tex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.anisotropy=4;
  t.redraw=(...a)=>{if(a.length)t.args=a;const x=c.getContext('2d');x.clearRect(0,0,w,h);draw(x,w,h,...(t.args||[]));t.needsUpdate=true;};
  REDRAW.push(t);t.redraw();return t;
}
function plane(t,w,h,x,y,z,rx=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.x=rx;return m;}
function rr(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath();}
const hex=c=>'#'+c.toString(16).padStart(6,'0');
function signTex(text,bg,fg,sub){
  return tex(512,sub?160:128,(x,w,h)=>{
    x.fillStyle=hex(K.ink);rr(x,4,10,w-4,h-10,26);x.fill();x.fillStyle=hex(bg);rr(x,0,4,w-8,h-14,24);x.fill();x.strokeStyle=hex(K.ink);x.lineWidth=6;x.stroke();
    x.fillStyle=hex(fg);x.textAlign='center';x.textBaseline='middle';let fs=sub?62:68;const tx=TX(text);x.font='400 '+fs+'px '+FONT;while(x.measureText(tx).width>w-70&&fs>24){fs-=4;x.font='400 '+fs+'px '+FONT;}x.fillText(tx,w/2-4,sub?58:h/2-2);
    if(sub){x.font='600 30px Outfit,"Noto Sans Arabic",sans-serif';x.fillText(TX(sub),w/2-4,118);}
  });
}
function qrTex(n){
  return tex(128,160,(x,w,h)=>{
    x.fillStyle=hex(K.ink);rr(x,4,4,w-4,h-4,14);x.fill();x.fillStyle='#fff';rr(x,0,0,w-6,h-6,14);x.fill();x.strokeStyle=hex(K.ink);x.lineWidth=4;x.stroke();
    const g=21,s=4.6,ox=(w-6-g*s)/2,oy=12;let r=n*7919+13;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647;};
    x.fillStyle=hex(K.ink);
    const fp=(a,b)=>{x.fillRect(ox+a*s,oy+b*s,7*s,7*s);x.fillStyle='#fff';x.fillRect(ox+(a+1)*s,oy+(b+1)*s,5*s,5*s);x.fillStyle=hex(K.ink);x.fillRect(ox+(a+2)*s,oy+(b+2)*s,3*s,3*s);};
    for(let i=0;i<g;i++)for(let j=0;j<g;j++){const inF=(i<8&&j<8)||(i>12&&j<8)||(i<8&&j>12);if(!inF&&rnd()>.52)x.fillRect(ox+i*s,oy+j*s,s,s);}
    fp(0,0);fp(14,0);fp(0,14);
    x.fillStyle=hex(K.am);x.fillRect(ox+9*s,oy+9*s,3*s,3*s);
    x.fillStyle=hex(K.ink);x.textAlign='center';x.font='400 24px '+FONT;x.fillText(TX('TABLE '+n),(w-6)/2,148);
  });
}
function qrBelly(){
  return tex(64,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=hex(K.ink);let r=7;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647;};
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){if(rnd()>.5)x.fillRect(4+i*7,4+j*7,7,7);}
    x.fillRect(2,2,16,16);x.fillStyle='#fff';x.fillRect(5,5,10,10);x.fillStyle=hex(K.ink);x.fillRect(8,8,4,4);});
}

/* ---------- characters ---------- */
const BOXG=new THREE.BoxGeometry(1,1,1),mc={},bc={};
let PXON=false;
const mL=c=>(PXON&&window.PX)?PX.noiseMat(c):(mc[c]||(mc[c]=new THREE.MeshLambertMaterial({color:c})));
const mB=c=>bc[c]||(bc[c]=new THREE.MeshBasicMaterial({color:c}));
function mb(par,w,h,d,col,x,y,z,basic){const m=new THREE.Mesh(BOXG,basic?mB(col):mL(col));m.scale.set(w,h,d);m.position.set(x,y,z);if(!basic&&w*h*d>.008)m.castShadow=true;par.add(m);return m;}
const SKIN=[0xF2C9A0,0xD9A77A,0xA9764B,0x7B5033];
function makeChar(o){PXON=!!o.px;try{return makeChar0(o);}finally{PXON=false;}}
function makeChar0(o){
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);const PT={sleeves:[],legs:[],shoes:[],hands:[]};
  const sk=o.skin??SKIN[0],top=o.top??K.am,bot=o.bot??0x2B3A55,hair=o.hair??0x2A1A12;
  const legs=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.14,.5,0);body.add(p);PT.legs.push(mb(p,.22,.42,.24,bot,0,-.21,0));PT.shoes.push(mb(p,.24,.1,.32,o.shoe??K.ink,0,-.45,.04));return p;});
  PT.torso=mb(body,.56,.55,.32,top,0,.775,0);
  if(o.apron){mb(body,.56,.4,.04,o.apron,0,.68,.17);mb(body,.56,.08,.34,o.apron,0,.97,0);}
  if(o.shirt)mb(body,.16,.46,.02,o.shirt,0,.78,.165);
  if(o.tag)mb(body,.2,.07,.03,K.am,0,1.03,.18);
  if(o.tie)mb(body,.06,.34,.02,K.am,0,.8,.175);
  const arms=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.38,.99,0);body.add(p);PT.sleeves.push(mb(p,.17,.42,.2,o.sleeve??top,0,-.21,0));PT.hands.push(mb(p,.15,.14,.18,sk,0,-.49,0));return p;});
  const head=new THREE.Group();head.position.set(0,1.05,0);body.add(head);
  PT.headBox=mb(head,.5,.46,.46,sk,0,.23,0);
  const eyes=new THREE.Group();head.add(eyes);let mouth=null;
  if(o.px&&!o.glowEyes&&!o.noFace){[-1,1].forEach(s=>{mb(eyes,.115,.11,.02,0xF6F2EA,s*.11,.24,.236);mb(eyes,.06,.085,.026,o.eyec??0x2A1A12,s*.11-s*.026,.235,.242);mb(eyes,.025,.025,.03,0xFFFFFF,s*.11-s*.04,.26,.246,true);});
    [-1,1].forEach(s=>{const b=mb(head,.14,.035,.03,o.brow??hair,s*.11,.33,.245);b.rotation.z=s*(o.browTilt??-.05);});
    mouth=new THREE.Group();mouth.position.set(0,.105,.236);head.add(mouth);mb(mouth,.13,.035,.02,o.mouthc??0x6E3029,0,0,0);}
  else [-1,1].forEach(s=>{mb(eyes,.07,.1,.02,o.glowEyes?(o.glowc??0xFFD23A):K.ink,s*.11,.25,.235,true);});
  if(o.glasses){[-1,1].forEach(s=>mb(head,.18,.15,.012,K.ink,s*.11,.25,.231,true));[-1,1].forEach(s=>mb(head,.14,.11,.016,0xBFE3D4,s*.11,.25,.233,true));mb(head,.08,.03,.014,K.ink,0,.27,.232,true);}
  const st=o.style||'short';
  if(st==='hijab'){const c=o.scarf??K.f;mb(head,.58,.16,.54,c,0,.5,-.01);mb(head,.08,.46,.52,c,-.28,.22,-.02);mb(head,.08,.46,.52,c,.28,.22,-.02);mb(head,.58,.5,.12,c,0,.22,-.25);mb(head,.4,.08,.1,c,0,.0,.21);mb(head,.46,.06,.08,c,0,.44,.22);mb(body,.62,.14,.4,c,0,1.02,0);}
  else{
    mb(head,.54,.14,.5,hair,0,.5,-.01);mb(head,.54,.36,.1,hair,0,.3,-.21);mb(head,.52,.08,.05,hair,0,.43,.235);
    if(st==='bun')mb(head,.22,.22,.22,hair,0,.66,-.08);
    if(st==='long'){mb(head,.1,.42,.4,hair,-.27,.2,-.03);mb(head,.1,.42,.4,hair,.27,.2,-.03);mb(head,.54,.44,.1,hair,0,.08,-.21);}
    if(st==='curly'){[[-.26,.5],[.26,.5],[0,.6],[-.28,.32],[.28,.32]].forEach(p=>mb(head,.2,.2,.2,hair,p[0],p[1],-.04));}
    if(st==='cap'){mb(head,.56,.12,.52,o.capc??K.fd,0,.54,-.01);mb(head,.4,.05,.2,o.capc??K.fd,0,.5,.33);}
  }
  /* ---- costume pieces (fantasy looks). All optional; colours are hex numbers. ---- */
  const hc=o.hatc??0x3B2A55;
  if(o.hat==='witch'){mb(head,.86,.05,.86,hc,0,.55,0);[[.52,.2,.6],[.4,.2,.78],[.28,.2,.96],[.17,.18,1.12]].forEach(([w,h,y],i)=>{const m=mb(head,w,h,w,hc,i*.025,y,-i*.04);m.rotation.z=-i*.06;});mb(head,.54,.07,.54,o.band??K.am,0,.62,0);}
  if(o.hat==='helm'){const s=o.metal??0xB9C2C9;mb(head,.6,.24,.56,s,0,.56,-.01);mb(head,.07,.5,.56,s,-.29,.3,-.01);mb(head,.07,.5,.56,s,.29,.3,-.01);mb(head,.6,.5,.07,s,0,.3,-.25);mb(head,.6,.08,.06,s,0,.4,.25);mb(head,.1,.2,.06,s,0,.12,.26);
    if(o.plume)for(let i=0;i<4;i++)mb(head,.1,.14,.16,o.plume,0,.72+i*.06,-.05-i*.09);}
  if(o.hat==='horned'){const s=o.metal??0x8C939A;mb(head,.6,.2,.56,s,0,.55,-.01);mb(head,.62,.06,.58,o.band??0x6B4528,0,.46,-.01);[-1,1].forEach(d=>{const a=mb(head,.1,.22,.1,0xEFE6D2,d*.36,.62,0);a.rotation.z=-d*.6;const b=mb(head,.07,.16,.07,0xEFE6D2,d*.45,.78,0);b.rotation.z=-d*.25;});}
  if(o.hat==='crown'){const g=0xE8B23D;mb(head,.58,.1,.54,g,0,.56,-.01);[[-.22,.2],[0,.2],[.22,.2],[-.22,-.2],[.22,-.2]].forEach(([x,z])=>mb(head,.1,.16,.1,g,x,.68,z));mb(head,.08,.08,.04,0xC2452D,0,.6,.28,true);}
  /* ---- dark-fantasy additions (faceless costume pieces) ---- */
  if(o.hat==='hood'){const c=o.hatc??0x2F3A52,v=o.void??0x06070B;
    mb(head,.64,.14,.62,c,0,.56,-.03);mb(head,.1,.62,.6,c,-.31,.26,-.03);mb(head,.1,.62,.6,c,.31,.26,-.03);mb(head,.64,.66,.12,c,0,.24,-.3);
    mb(head,.5,.12,.2,c,0,.5,.2);if(o.void!=='open'){mb(head,.5,.46,.1,v,0,.23,.2);if(o.glowEyes)[-1,1].forEach(s=>{const e=mb(head,.12,.065,.02,o.glowc??0xFFD23A,s*.11,.25,.262,true);e.rotation.z=s*.28;mb(head,.045,.03,.02,0xFFD8A8,s*.1,.247,.274,true);});}if(o.band!=null){mb(head,.56,.05,.05,o.band,0,.57,.27);[-1,1].forEach(d=>mb(head,.05,.56,.05,o.band,d*.285,.28,.27));}mb(head,.2,.18,.16,c,0,.7,-.12);mb(body,.78,.16,.5,c,0,1.0,0);
    if(o.glint)[-1,1].forEach(s=>mb(head,.07,.05,.02,o.glint,s*.1,.25,.262,true));}
  if(o.hat==='greathelm'){const m=o.metal??0x8C939A,yb=o.visorLow??.0,yt=.56;
    mb(head,.6,yt-yb,.56,m,0,(yb+yt)/2,-.01);mb(head,.62,.07,.58,o.band??0x5A5F66,0,yt-.02,-.01);mb(head,.1,yt-yb-.1,.06,0x70777E,0,(yb+yt)/2-.04,.29);
    mb(head,.44,.05,.02,o.slit??0x050608,0,yb+(yt-yb)*.62,.285,true);if(o.crest)mb(head,.1,.18,.4,o.crest,0,yt+.1,-.02);}
  if(o.hat==='kinghelm'){const m=0x16121F;
    mb(head,.62,.62,.58,m,0,.26,-.01);mb(head,.5,.1,.5,0x2A2238,0,.6,-.01);mb(head,.12,.5,.06,0x1A1622,0,.24,.3);mb(head,.4,.05,.02,0x050408,0,.3,.295,true);
    mb(head,.16,.045,.02,0xFFA52E,0,.3,.3,true);
    [-1,1].forEach(d=>{[[.3,.5,.26,.3],[.4,.74,.22,.55],[.34,.96,.18,.9],[.2,1.1,.14,1.3]].forEach(([x,y,w,r],i)=>{const h=mb(head,w*.5,w,w*.5,0x4A3868,d*x,y,-.02);h.rotation.z=-d*r;});});}
  if(o.halo){const hc2=o.halo,sc=o.haloScale??1,g=new THREE.Group();g.position.set(0,o.haloY??.95,o.haloZ??-.22);g.scale.set(sc,sc,sc);head.add(g);
    for(let i=0;i<8;i++){if(o.haloBroken&&(i===2||i===5))continue;const a=i*Math.PI/4,r=mb(g,.07,.3,.04,hc2,Math.sin(a)*.34,Math.cos(a)*.34,0,true);r.rotation.z=-a;}
    for(let i=0;i<14;i++){if(o.haloBroken&&(i===3||i===4||i===10))continue;const a=i*Math.PI*2/14;mb(g,.09,.09,.04,hc2,Math.sin(a)*.2,Math.cos(a)*.2,0,true);}}
  if(o.pendant){const g=new THREE.Group();g.position.set(0,.92,.2);g.scale.set(.5,.5,.5);body.add(g);
    for(let i=0;i<8;i++){if(o.pendantBroken&&(i===2||i===5))continue;const a=i*Math.PI/4,r=mb(g,.06,.16,.03,o.pendant,Math.sin(a)*.2,Math.cos(a)*.2,0,true);r.rotation.z=-a;}mb(g,.14,.14,.03,o.pendant,0,0,0,true);}
  if(o.mask){mb(head,.52,.48,.06,o.mask,0,.23,.235);if(o.maskGlint)[-1,1].forEach(s=>mb(head,.07,.05,.02,o.maskGlint,s*.11,.27,.268,true));}
  if(o.horns)[-1,1].forEach(d=>{const h=o.horns===true?0x2A1A18:o.horns;const a=mb(head,.12,.26,.12,h,d*.24,.66,0);a.rotation.z=-d*.35;const b=mb(head,.08,.2,.08,h,d*.33,.86,0);b.rotation.z=-d*.7;});
  if(o.ears==='elf')[-1,1].forEach(d=>{const e=mb(head,.06,.26,.1,sk,d*.29,.34,-.02);e.rotation.z=-d*.55;});
  if(o.beard){mb(head,.5,.22,.12,o.beard,0,.08,.2);mb(head,.4,.24,.12,o.beard,0,-.1,.21);mb(head,.24,.16,.1,o.beard,0,-.28,.21);mb(head,.3,.05,.04,o.beard,0,.18,.25);}
  if(o.cape){PT.cape=mb(body,.62,1.0,.05,o.cape,0,.5,-.2);mb(body,.66,.1,.36,o.cape,0,1.02,0);}
  if(o.robe){PT.robe=mb(body,.64,.5,.4,o.robe,0,.28,0);mb(body,.7,.08,.44,o.trim??o.robe,0,.04,0);}
  (o.acc||[]).forEach(a=>{const par={body,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1]}[a[0]]||body;const m=mb(par,a[1],a[2],a[3],a[4],a[5],a[6],a[7],!!a[10]);if(a[8])m.rotation.z=a[8];if(a[9])m.rotation.x=a[9];});
  if(o.armor){mb(body,.6,.2,.36,o.armor,0,.9,0);mb(body,.6,.08,.36,o.armor,0,.55,0);[-1,1].forEach(d=>mb(body,.24,.14,.3,o.armor,d*.38,1.0,0));}
  /* weapons: right hand (arms[1]) holds staff/sword/axe, left hand (arms[0]) holds bow/shield. pose() keeps staff, axe and bow upright. */
  let weapon=null,bow=null;
  if(o.weapon&&o.weapon!=='bow'){weapon=new THREE.Group();weapon.position.set(0,-.5,.05);arms[1].add(weapon);
    if(o.weapon==='staff'){mb(weapon,.08,1.7,.08,0x6B4528,0,.1,0);mb(weapon,.16,.08,.16,0x6B4528,0,.9,0);const orb=mb(weapon,.2,.2,.2,o.glow??0xB57BFF,0,1.04,0,true);weapon.userData.orb=orb;}
    if(o.weapon==='sword'){mb(weapon,.08,.2,.08,0x4A3426,0,.02,0);mb(weapon,.34,.06,.1,0xC9A24A,0,-.1,0);mb(weapon,.1,.9,.04,0xD9E0E5,0,-.6,0);mb(weapon,.05,.1,.03,0xD9E0E5,0,-1.08,0);}
    if(o.weapon==='sunstaff'){mb(weapon,.08,1.75,.08,0x8A6440,0,.12,0);mb(weapon,.14,.1,.14,0xD9A93F,0,.95,0);const g=new THREE.Group();g.position.set(0,1.22,0);weapon.add(g);
      for(let i=0;i<8;i++){const a=i*Math.PI/4,r=mb(g,.05,.16,.05,0xE8C060,Math.sin(a)*.2,Math.cos(a)*.2,0);r.rotation.z=-a;}const orb=mb(g,.14,.14,.14,o.glow??0xFFE08A,0,0,0,true);weapon.userData.orb=orb;}
    if(o.weapon==='axe'){mb(weapon,.08,1.1,.08,0x6B4528,0,.2,0);mb(weapon,.06,.34,.3,0xA8B0B6,0,.62,.14);mb(weapon,.06,.2,.12,0xA8B0B6,0,.62,-.08);}
  }
  if(o.weapon==='bow'){bow=new THREE.Group();bow.position.set(0,-.5,.06);arms[0].add(bow);const w=0x7B5033;
    [[0,0,.12],[.22,.03,.1],[.42,.09,.1],[.58,.17,.08]].forEach(([y,z,h])=>{mb(bow,.06,h+.12,.06,w,0,y,-z);mb(bow,.06,h+.12,.06,w,0,-y,-z);});
    mb(bow,.015,1.3,.015,0xEFE6D2,0,0,-.24,true);mb(bow,.03,.03,.7,0xD9C9A3,0,0,.08);mb(bow,.06,.06,.08,0xA8B0B6,0,0,.45);}
  if(o.shield){const sh=mb(arms[0],.46,.58,.08,o.shield,-.02,-.36,.2);mb(sh,.22,1.02,1.2,o.shieldMark??0xE8B23D,0,0,0);mb(sh,1.02,.08,1.2,o.shieldMark??0xE8B23D,0,.46,0);mb(sh,.34,.28,1.6,o.shieldMark??0xE8B23D,0,0,0);}
  /* dark skin for creatures: skin colour is already o.skin */
  const hand=new THREE.Group();arms[1].add(hand);hand.visible=!!o.hold;
  if(o.hold==='phone')mb(hand,.1,.2,.04,K.ink,.02,-.56,.1);
  if(o.hold==='candle'){mb(hand,.16,.05,.16,0x8A8070,0,-.6,.1);mb(hand,.08,.2,.08,0xF1E6C8,0,-.48,.1);mb(hand,.05,.08,.05,o.candlec??0xFFC060,0,-.34,.1,true);if(o.candlec)mb(hand,.03,.05,.03,0xFFD0A0,0,-.32,.1,true);}
  if(o.hold==='book'){mb(hand,.22,.28,.08,0x6B2E22,0,-.6,.12);mb(hand,.18,.24,.09,0xF1E6C8,0,-.6,.12);}
  if(o.hold==='clip'){mb(hand,.3,.04,.22,0x2B3A34,.1,-.58,.12);mb(hand,.2,.02,.16,0xF6F7F4,.1,-.56,.12);}
  if(o.hold==='tray'){mb(hand,.38,.03,.38,0xD0D0D0,.1,-.6,.2);const ct=mb(hand,.1,.1,.1,K.am,.1,-.54,.2);}
  const cup=mb(arms[1],.12,.14,.12,0xFFFFFF,0,-.55,.12);cup.visible=false;mb(cup,.9,.2,.9,K.am,0,.55,0);
  const tray=new THREE.Group();tray.position.set(0,.85,.42);tray.visible=false;body.add(tray);mb(tray,.56,.04,.4,0xC9CFC6,0,0,0);const trayItem=mb(tray,.2,.14,.2,0xFFFFFF,.05,.09,0);mb(trayItem,1,.2,1,K.am,0,.55,0);
  const lap=new THREE.Group();lap.position.set(0,.62,.5);lap.visible=false;body.add(lap);mb(lap,.5,.04,.34,K.ink,0,0,0);const lp=mb(lap,.5,.3,.03,K.ink,0,.16,-.15);mb(lp,.9,.8,.1,K.mint,0,0,-1,true);
  if(o.px&&window.PX)PX.dress(PT,Object.assign({skin:sk},o));
  return {root,body,legs,arms,head,eyes,mouth,cup,tray,lap,hand,o,weapon,bow};
}
function pose(c,st,t,sp){
  const [lL,lR]=c.legs,[aL,aR]=c.arms;let ly=0,la=0,ra=0,rz=0,lz=0,hy=0,hx=0,by=0,lg=0,legs=0;
  const bl=((t*.7+(c.seed||0))%4)<.12;c.eyes.scale.y=bl?.1:1;
  switch(st){
    case 'walk':{const p=t*11;legs=Math.sin(p)*.75;la=-Math.sin(p)*.6;ra=Math.sin(p)*.6;by=Math.abs(Math.sin(p))*.05;break;}
    case 'carry':{const p=t*11;legs=Math.sin(p)*.7;la=ra=-1.2;by=Math.abs(Math.sin(p))*.04;break;}
    case 'sit':{lg=-1.5;la=ra=-.55;hy=Math.sin(t*.6+(c.seed||0))*.15;break;}
    case 'sip':{lg=-1.5;la=-.55;const k=(Math.sin(t*.7+(c.seed||0))+1)/2;ra=-.55-k*1.6;hx=-k*.12;hy=Math.sin(t*.6)*.1;break;}
    case 'chat':{lg=-1.5;la=-.7;ra=-.9+Math.sin(t*5+(c.seed||0))*.3;hx=Math.sin(t*2.4+(c.seed||0))*.1;hy=Math.sin(t*.8)*.25;break;}
    case 'type':{lg=-1.5;la=ra=-1.15+Math.sin(t*14)*.05;rz=0;hx=.2;break;}
    case 'run':{const p=t*16;legs=Math.sin(p)*1.0;la=-Math.sin(p)*.9;ra=Math.sin(p)*.9;by=Math.abs(Math.sin(p))*.09;hx=.15;break;}
    case 'cheer':{la=ra=-2.9+Math.sin(t*10)*.3;by=Math.abs(Math.sin(t*5))*.08;break;}
    case 'think':{la=-.1;ra=-2.0;hx=.15;hy=Math.sin(t)*.2;break;}
    case 'sad':{hx=.4;la=ra=.06;by=-.02;break;}
    case 'sleep':{la=ra=.1;by=.0;break;}
    case 'wave':{ra=-2.9+Math.sin(t*9)*.35;by=Math.sin(t*3)*.02;break;}
    case 'hand':{lg=-1.5;la=-.5;ra=-3.0+Math.sin(t*7)*.25;hy=Math.sin(t*1.5)*.3;break;}
    case 'make':{la=-1.0+Math.sin(t*6)*.25;ra=-.9+Math.cos(t*6)*.25;by=Math.sin(t*3)*.01;hx=.1;break;}
    case 'point':{ra=-1.5;by=Math.sin(t*2)*.01;break;}
    /* fantasy poses */
    case 'cast':{ra=-2.2+Math.sin(t*2.2)*.08;la=-.7+Math.sin(t*2.2+1)*.1;lz=.25;by=Math.sin(t*2.2)*.02;hx=-.12;break;}
    case 'aim':{la=-1.55;ra=-1.45;rz=.35;lz=-.05;hx=.03;hy=.12;by=Math.sin(t*1.6)*.006;break;}
    case 'raise':{ra=-2.95+Math.sin(t*2)*.04;la=-1.0;lz=-.1;hx=-.15;by=Math.sin(t*2)*.01;break;}
    case 'march':{const p=t*8;legs=Math.sin(p)*.55;la=-Math.sin(p)*.35;ra=c.o.weapon?-.5:Math.sin(p)*.35;by=Math.abs(Math.sin(p))*.035;break;}
    case 'menace':{la=ra=-.75+Math.sin(t*1.3)*.08;lz=.55;rz=.55;by=Math.sin(t*1.3)*.03;hx=.1;hy=Math.sin(t*.4)*.15;break;}
    case 'slash':{const k=((t*1.6+(c.seed||0))%1),e=k<.35?k/.35:1-(k-.35)/.65;ra=-2.9+e*2.5;rz=-.3+e*.5;la=-.6;hx=.1;by=-.03;legs=.35;break;}
    case 'chop':{const k=((t*1.4+(c.seed||0))%1),e=k<.3?k/.3:1-(k-.3)/.7;ra=la=-3.0+e*2.5;hx=.15*e;by=-.04*e;legs=.3;break;}
    case 'shoot':{const k=((t*1.2+(c.seed||0))%1);la=-1.55;ra=k<.8?-1.45:-1.2;rz=k<.8?.35:.15;hx=.03;hy=.12;break;}
    case 'bash':{la=-1.5;lz=-.2;ra=-.8;hx=.18;by=-.04;legs=.45;break;}
    case 'push':{la=ra=-1.62;lz=.12;rz=-.12;hx=.12;legs=.5;by=-.05;break;}
    case 'pray':{la=ra=-1.15;lz=-.42;rz=-.42;hx=.28;by=Math.sin(t*1.2)*.008;break;}
    case 'kneel':{la=ra=-.3;hx=.3;by=-.3;break;}
    case 'hit':{la=ra=-.7;lz=.6;rz=.6;hx=-.35;by=-.02;legs=.25;break;}
    case 'down':{la=ra=-.2;by=-.05;break;}
    case 'jump':{const k=Math.abs(Math.sin(t*3));by=.1+k*.35;legs=.5;la=ra=-2.6;break;}
    case 'crouch':{la=-.8;ra=c.o.weapon?-1.0:-.8;hx=.2;by=-.14;legs=.55;break;}
    case 'spin':{ra=-1.6;la=-1.6;lz=.5;rz=.5;by=Math.abs(Math.sin(t*10))*.05;break;}
    case 'fly':{lz=rz=Math.sin(t*15+(c.seed||0))*.9+.3;by=Math.sin(t*15)*.03;break;}
    case 'talk':{la=-.35+Math.sin(t*3.1+(c.seed||0))*.25;ra=(c.o.weapon?-.55:-.6)+Math.sin(t*2.3)*.35;rz=.05;hy=Math.sin(t*1.1)*.22;hx=Math.sin(t*2.7)*.05;by=Math.sin(t*1.5)*.01;break;}
    case 'stand':{by=Math.sin(t*1.5+(c.seed||0))*.01;la=-.15;ra=c.o.weapon?-.45:-.15;hx=.04;break;}
    case 'tend':{lg=-1.5;la=-1.05+Math.sin(t*2.6)*.18;ra=-1.05+Math.sin(t*2.6+1.6)*.18;hx=.38;hy=Math.sin(t*.7)*.08;break;}   /* sitting on the ground, smoothing something in front */
    default:{by=Math.sin(t*2+(c.seed||0))*.012;hy=Math.sin(t*.5+(c.seed||0))*.2;la=Math.sin(t*1.4)*.04;ra=c.o.hold==='tray'?-.95:c.o.hold==='clip'?-.4:c.o.hold==='phone'?-.5:c.o.weapon?-.4:-la;}
  }
  if(st==='sit'||st==='sip'||st==='chat'||st==='type'||st==='hand'||st==='tend'){lL.rotation.x=lR.rotation.x=lg;}else if(st==='kneel'){lL.rotation.x=-1.5;lR.rotation.x=.25;}else{lL.rotation.x=legs;lR.rotation.x=-legs;}
  aL.rotation.x=la;aR.rotation.x=ra;aL.rotation.z=-lz;aR.rotation.z=rz;
  if(c.o.bird){if(st==='fly'){aL.rotation.x=aR.rotation.x=0;}else{aL.rotation.z=1.35;aR.rotation.z=-1.35;aL.rotation.x=aR.rotation.x=0;}}c.head.rotation.y=hy;c.head.rotation.x=hx;c.body.position.y=by;
  if(c.weapon){c.weapon.rotation.x=c.o.weapon==='sword'?0:-ra;if(c.weapon.userData.orb){const k=st==='cast'?1.25+Math.sin(t*9)*.18:1;c.weapon.userData.orb.scale.setScalar(.2*k);}}
  if(c.bow)c.bow.rotation.x=-la;
  c.body.rotation.x=(st==='sleep')?-1.5:(st==='down')?1.45:(st==='hit')?-.25:(st==='crouch'||st==='kneel')?.12:0;c.body.rotation.y=(st==='spin')?t*13:0;
  if(c.mouth){const tk=st==='talk'||c.talking;c.mouth.scale.y=tk?1+Math.abs(Math.sin(t*17+(c.seed||0)))*1.3:1;}c.cup.visible=(st==='sip');if(c.hand)c.hand.visible=!!c.o.hold&&st!=='sip'&&st!=='carry'&&st!=='sit'&&st!=='type'&&st!=='hand';c.tray.visible=(st==='carry');c.lap.visible=(st==='type');
}
const LOOKS={
  guest:{skin:0xF0B98D,top:K.am,sleeve:K.am,bot:0x3C4F7A,hair:0x3A2416,style:'short',hold:'phone'},
  owner:{skin:0xC98A5E,top:0x2A9D6F,sleeve:0x2A9D6F,bot:K.ink,hair:0x3A2416,style:'short',glasses:true,shirt:K.bone,tie:true,hold:'clip'},
  waiter:{skin:0xF0B98D,top:K.bone,sleeve:K.bone,bot:K.ink,hair:0x15110F,style:'short',apron:0x1B2B24,tag:true,hold:'tray'}
};
function makeTawli(){
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);
  [-1,1].forEach(s=>mb(b,.13,.16,.13,K.ink,s*.16,.08,0));
  mb(b,.5,.34,.3,K.f,0,.33,0);
  const bt=qrBelly(),pl=new THREE.Mesh(new THREE.PlaneGeometry(.26,.26),new THREE.MeshBasicMaterial({map:bt}));pl.position.set(0,.33,.155);b.add(pl);
  mb(b,.82,.14,.56,K.am,0,.57,0);mb(b,.84,.04,.58,0xF5C979,0,.66,0);
  [-1,1].forEach(s=>{mb(b,.09,.12,.02,K.ink,s*.17,.58,.285,true);});
  mb(b,.08,.035,.02,K.ink,0,.52,.285,true);
  g.userData.b=b;return g;
}
function snapshot(role){
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  r.setPixelRatio(2);r.setSize(260,312);
  const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0xBFE3D4,.72));
  const d=new THREE.DirectionalLight(0xffffff,.5);d.position.set(3,4,5);s.add(d);
  const c=makeChar(LOOKS[role]);pose(c,role==='guest'?'wave':'idle',.4,1);c.root.rotation.y=.5;c.root.scale.setScalar(1.15);s.add(c.root);
  const cam=new THREE.PerspectiveCamera(28,260/312,.1,50);cam.position.set(2.1,1.6,4.6);cam.lookAt(0,.78,0);
  r.render(s,cam);const url=r.domElement.toDataURL('image/png');r.dispose();r.forceContextLoss();return url;
}
window.VX={K,Bld,tex,plane,signTex,qrTex,hex,makeChar,pose,makeTawli,snapshot,mb,mL,mB,LOOKS,SKIN,clamp,lerp,$,RM,COARSE,rr,FONT};

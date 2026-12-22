/* props.js: small voxel props and floating emote icons. window.Props = { make(kind), KINDS, emote(kind) }.
   Everything is drawn from boxes or canvas shapes: no emoji, no images, deterministic. */
(function(){
const {K,mb,tex,hex,rr}=VX;
const KINDS={};
const def=(n,fn)=>{KINDS[n]=fn;};
def('cup',g=>{mb(g,.22,.2,.22,0xffffff,0,.1,0);mb(g,.18,.04,.18,K.woodD,0,.2,0);mb(g,.07,.1,.04,0xffffff,.13,.1,0);});
def('plate',g=>{mb(g,.5,.04,.5,0xffffff,0,.02,0);mb(g,.34,.18,.3,K.cream,0,.13,0);mb(g,.34,.06,.3,K.pink,0,.25,0);});
def('croissant',g=>{mb(g,.5,.04,.5,0xffffff,0,.02,0);mb(g,.34,.14,.2,0xD59A3C,0,.11,0);mb(g,.2,.1,.16,0xE9B25E,0,.2,0);});
def('bean',g=>{mb(g,.14,.1,.2,K.woodD,0,.05,0);mb(g,.02,.1,.2,0x2B1A10,0,.05,0);});
def('book',g=>{mb(g,.36,.06,.26,K.f,0,.03,0);mb(g,.34,.04,.24,K.bone,.01,.065,0);});
def('letter',g=>{mb(g,.3,.02,.2,K.bone,0,.01,0);mb(g,.06,.025,.06,K.danger,0,.02,0);});
def('phone',g=>{mb(g,.1,.2,.02,K.ink,0,.1,0);mb(g,.08,.16,.005,K.mint,0,.1,.012,true);});
def('bag',g=>{mb(g,.34,.34,.18,0x7B5033,0,.17,0);mb(g,.34,.08,.2,0x6B4528,0,.34,0);mb(g,.2,.04,.04,K.ink,0,.42,0);});
def('gift',g=>{mb(g,.34,.3,.34,K.danger,0,.15,0);mb(g,.36,.06,.1,K.am,0,.3,0);mb(g,.1,.3,.36,K.am,0,.15,0);mb(g,.14,.1,.14,K.am,0,.36,0);});
def('lantern',g=>{mb(g,.2,.04,.2,K.ink,0,.02,0);mb(g,.16,.24,.16,0xFFE9B8,0,.16,0,true);mb(g,.22,.04,.22,K.ink,0,.3,0);mb(g,.04,.1,.04,K.ink,0,.35,0);});
def('key',g=>{mb(g,.06,.2,.03,K.am,0,.1,0);mb(g,.16,.14,.03,K.am,0,.24,0);mb(g,.1,.04,.03,K.am,.05,.04,0);});
def('coin',g=>{mb(g,.14,.14,.02,K.am,0,.07,0);});
def('flower',g=>{mb(g,.03,.3,.03,K.leaf,0,.15,0);mb(g,.14,.14,.04,K.pink,0,.34,0);mb(g,.06,.06,.05,K.am,0,.34,0);});
def('crate',g=>{mb(g,.5,.34,.5,K.wood,0,.17,0);mb(g,.52,.04,.52,K.woodD,0,.34,0);});
def('suitcase',g=>{mb(g,.5,.34,.18,0x2B3A55,0,.17,0);mb(g,.2,.04,.04,K.ink,0,.38,0);});
def('star',g=>{mb(g,.2,.2,.04,K.am,0,.1,0,true);mb(g,.08,.34,.04,K.am,0,.1,0,true);mb(g,.34,.08,.04,K.am,0,.1,0,true);});
def('umbrella',g=>{mb(g,.03,.6,.03,K.ink,0,.3,0);mb(g,.7,.1,.7,K.danger,0,.62,0);mb(g,.4,.08,.4,K.danger,0,.7,0);});
def('map',g=>{mb(g,.4,.02,.3,K.cream,0,.01,0);mb(g,.1,.025,.02,K.danger,.05,.02,.02);});
def('envelope',g=>{mb(g,.3,.03,.2,K.bone,0,.015,0);mb(g,.1,.04,.1,K.am,0,.03,0);});
def('lamp',g=>{mb(g,.14,.03,.14,K.ink,0,.015,0);mb(g,.03,.34,.03,K.ink,0,.17,0);mb(g,.22,.16,.22,0xFFE9B8,0,.4,0,true);});
def('bedroll',g=>{mb(g,.62,.26,.26,0x5A0E12,0,.13,0);mb(g,.64,.08,.08,0x3A080C,0,.13,.0);[-.2,.2].forEach(x=>mb(g,.05,.28,.28,0x3B2F26,x,.13,0));});
def('cake',g=>{mb(g,.5,.04,.5,0xffffff,0,.02,0);mb(g,.34,.18,.34,K.cream,0,.13,0);mb(g,.34,.06,.34,K.pink,0,.25,0);mb(g,.03,.1,.03,K.bone,0,.33,0);mb(g,.04,.05,.04,K.am,0,.4,0,true);});

function make(kind,scale){
  const f=KINDS[kind];if(!f)throw new Error('unknown prop "'+kind+'". Kinds: '+Object.keys(KINDS).join(', '));
  const g=new THREE.Group();f(g);g.scale.setScalar(scale||1);return g;
}

/* ---- emotes: a flat icon that floats above a head and always faces the camera ---- */
const DRAW={
  bang:(x,w,h)=>{x.fillStyle=hex(K.danger);rr(x,w*.42,h*.1,w*.16,h*.52,w*.06);x.fill();x.beginPath();x.arc(w*.5,h*.78,w*.09,0,7);x.fill();},
  q:(x,w,h)=>{x.strokeStyle=hex(K.f);x.lineWidth=w*.13;x.lineCap='round';x.beginPath();x.arc(w*.5,h*.34,w*.2,Math.PI*1.1,Math.PI*2.35);x.lineTo(w*.5,h*.62);x.stroke();x.fillStyle=hex(K.f);x.beginPath();x.arc(w*.5,h*.8,w*.075,0,7);x.fill();},
  heart:(x,w,h)=>{x.fillStyle=hex(K.danger);x.beginPath();x.moveTo(w*.5,h*.8);x.bezierCurveTo(w*.05,h*.5,w*.2,h*.1,w*.5,h*.34);x.bezierCurveTo(w*.8,h*.1,w*.95,h*.5,w*.5,h*.8);x.fill();},
  idea:(x,w,h)=>{x.fillStyle=hex(K.am);x.beginPath();x.arc(w*.5,h*.4,w*.24,0,7);x.fill();x.fillStyle=hex(K.ink);x.fillRect(w*.4,h*.66,w*.2,h*.1);x.fillRect(w*.43,h*.78,w*.14,h*.06);x.strokeStyle=hex(K.am);x.lineWidth=w*.04;[[-1,-.3],[0,-.45],[1,-.3]].forEach(([a,b])=>{x.beginPath();x.moveTo(w*(.5+a*.34),h*(.4+b*.2));x.lineTo(w*(.5+a*.44),h*(.4+b*.4));x.stroke();});},
  zzz:(x,w,h)=>{x.fillStyle=hex(K.f);x.font='700 '+(h*.4)+'px "Bagel Fat One",Georgia,serif';x.textAlign='center';x.fillText('Z',w*.32,h*.7);x.font='700 '+(h*.3)+'px "Bagel Fat One",Georgia,serif';x.fillText('z',w*.58,h*.5);x.font='700 '+(h*.22)+'px "Bagel Fat One",Georgia,serif';x.fillText('z',w*.78,h*.32);},
  dots:(x,w,h)=>{x.fillStyle=hex(K.ink);[.28,.5,.72].forEach(p=>{x.beginPath();x.arc(w*p,h*.55,w*.07,0,7);x.fill();});},
  star:(x,w,h)=>{x.fillStyle=hex(K.am);x.beginPath();for(let i=0;i<10;i++){const r=i%2?w*.16:w*.34,a=-Math.PI/2+i*Math.PI/5;x.lineTo(w*.5+Math.cos(a)*r,h*.5+Math.sin(a)*r);}x.closePath();x.fill();},
  sweat:(x,w,h)=>{x.fillStyle=hex(0x7DB8E8);x.beginPath();x.moveTo(w*.5,h*.14);x.bezierCurveTo(w*.9,h*.6,w*.7,h*.88,w*.5,h*.88);x.bezierCurveTo(w*.3,h*.88,w*.1,h*.6,w*.5,h*.14);x.fill();}
};
const ecache={};
function emote(kind){
  const d=DRAW[kind];if(!d)throw new Error('unknown emote "'+kind+'". Kinds: '+Object.keys(DRAW).join(', '));
  if(!ecache[kind]){
    const t=tex(128,128,(x,w,h)=>{x.fillStyle='#fff';x.strokeStyle=hex(K.ink);x.lineWidth=7;x.beginPath();x.arc(w/2,h/2,w*.45,0,7);x.fill();x.stroke();d(x,w,h);});
    ecache[kind]=t;
  }
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshBasicMaterial({map:ecache[kind],transparent:true,depthWrite:false,fog:false}));
  m.renderOrder=10;return m;
}
window.Props={make,KINDS,emote,EMOTES:Object.keys(DRAW)};
})();

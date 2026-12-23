/* mobs.js: blocky animals and creatures, same rig contract as VX.makeChar (legs = back legs, arms = front legs or wings, head, eyes, body)
   so VX.pose drives them: idle, walk, run, crouch (pounce), fly (birds), sleep. Looks use {mob:'wolf', ...} (see looks.js). */
(function(){
const BOX=new THREE.BoxGeometry(1,1,1);const gm={};
function furTex(c,streak){return PX.make('fur'+c+'_'+streak,16,16,P=>{P.noise(c,.3);for(let i=0;i<16;i+=3)for(let j=0;j<16;j++)if(P.r()>.4)P.mul(i,j,.84);if(streak!=null)P.speck(streak,10,1);});}
function mat(c,o){if(o&&o.glow)return gm[c]||(gm[c]=new THREE.MeshBasicMaterial({color:c}));if(o&&o.fur)return new THREE.MeshLambertMaterial({map:furTex(c,o.streak)});return PX.noiseMat(c);}
function bx(par,w,h,d,c,x,y,z,o){const m=new THREE.Mesh(BOX,mat(c,o));m.scale.set(w,h,d);m.position.set(x,y,z);if(!(o&&o.glow)){m.castShadow=true;m.receiveShadow=true;}par.add(m);return m;}
function rig(){const root=new THREE.Group(),body=new THREE.Group();root.add(body);const dummy=()=>{const g=new THREE.Group();g.visible=false;return g;};
  return {root,body,legs:[],arms:[],head:new THREE.Group(),eyes:new THREE.Group(),cup:dummy(),tray:dummy(),lap:dummy(),hand:dummy(),weapon:null,bow:null};}
function limb(r,arr,x,y,z,w,h,d,c,hoof,o){const p=new THREE.Group();p.position.set(x,y,z);r.body.add(p);bx(p,w,h,d,c,0,-h/2,0,o);if(hoof!=null)bx(p,w*1.05,h*.14,d*1.05,hoof,0,-h+h*.07,0);arr.push(p);return p;}
function eyes(r,x,y,z,o){[-1,1].forEach(s=>{if(o.glowEyes){bx(r.eyes,.07,.06,.02,o.glowc??0xB79BFF,s*x,y,z,{glow:true});}else{bx(r.eyes,.08,.08,.02,0xF4F1EA,s*x,y,z);bx(r.eyes,.045,.06,.025,0x14100C,s*x,y,z+.004);bx(r.eyes,.02,.02,.03,0xFFFFFF,s*x+s*.01,y+.015,z+.008,{glow:true});}});}
const MOBS={
  wolf(o){const r=rig(),f=o.fur??0x8A8E96,belly=o.belly??0xC9CCD2,F={fur:true,streak:o.streak};
    bx(r.body,.5,.44,1.0,f,0,.72,0,F);bx(r.body,.46,.1,.9,belly,0,.52,0);bx(r.body,.58,.46,.34,o.ruff??belly,0,.76,.36,F);
    const tail=new THREE.Group();tail.position.set(0,.88,-.5);r.body.add(tail);const tb=bx(tail,.14,.14,.5,f,0,0,-.22,F);tail.rotation.x=-.5;bx(tail,.15,.15,.12,belly,0,0,-.48);
    limb(r,r.arms,-.14,.56,.34,.14,.56,.16,f,0x3A3A40,F);limb(r,r.arms,.14,.56,.34,.14,.56,.16,f,0x3A3A40,F);
    limb(r,r.legs,-.14,.56,-.36,.15,.56,.18,f,0x3A3A40,F);limb(r,r.legs,.14,.56,-.36,.15,.56,.18,f,0x3A3A40,F);
    r.head.position.set(0,.92,.56);r.body.add(r.head);bx(r.head,.38,.34,.34,f,0,.04,.08,F);bx(r.head,.22,.16,.22,belly,0,-.04,.32);bx(r.head,.09,.06,.05,0x14100C,0,.03,.44);
    bx(r.head,.2,.04,.02,0x3A1E1E,0,-.1,.43);[-1,1].forEach(s=>{const e=bx(r.head,.1,.16,.06,f,s*.12,.28,.02,F);e.rotation.z=-s*.15;bx(r.head,.05,.08,.02,0x3A2A2E,s*.12,.27,.055);});
    r.head.add(r.eyes);eyes(r,.1,.1,.255,o);if(o.glowEyes)for(let i=0;i<5;i++)bx(r.body,.08,.08,.08,o.glowc??0xB79BFF,(i%2?.18:-.18),.98+i*.02,.3-i*.2,{glow:true});
    return r;},
  pony(o){const r=rig(),c=o.coat??0x9A5A32,m=o.mane??0x3A2416,F={fur:true};
    bx(r.body,.6,.58,1.25,c,0,.72,0,F);bx(r.body,.62,.08,.5,o.saddle??0x6B2E22,0,1.3,-.05);bx(r.body,.64,.06,.3,0xD9A93F,0,1.3,-.05);
    [-1,1].forEach(s=>{bx(r.body,.16,.34,.4,o.bags??0x8A6440,s*.38,.92,-.2);bx(r.body,.17,.06,.41,0x5A3A22,s*.38,1.18,-.2);});bx(r.body,.66,.18,.18,o.roll??0x3B5A8F,0,1.36,-.42);
    const neck=new THREE.Group();neck.position.set(0,1.2,.5);r.body.add(neck);const nb=bx(neck,.3,.55,.32,c,0,.2,.05,F);neck.rotation.x=.45;bx(neck,.08,.6,.2,m,0,.25,-.12);
    r.head.position.set(0,1.62,.82);r.body.add(r.head);bx(r.head,.3,.3,.48,c,0,0,.12,F);bx(r.head,.28,.2,.2,0xC9A080,0,-.06,.36);bx(r.head,.32,.12,.1,m,0,.18,-.04);
    [-1,1].forEach(s=>{bx(r.head,.07,.14,.06,c,s*.1,.22,0);bx(r.head,.03,.03,.02,0x14100C,s*.07,-.06,.465);});bx(r.head,.32,.04,.5,0x5A3A22,0,.02,.12);
    r.head.add(r.eyes);[-1,1].forEach(s=>{bx(r.eyes,.02,.08,.08,0xF4F1EA,s*.155,.06,.2);bx(r.eyes,.025,.06,.045,0x14100C,s*(.155+.004),.06,.2+.01);bx(r.eyes,.03,.02,.02,0xFFFFFF,s*(.155+.006),.06+.02,.2+.02,{glow:true});});
    const tail=new THREE.Group();tail.position.set(0,1.0,-.64);r.body.add(tail);bx(tail,.14,.55,.12,m,0,-.2,-.05);tail.rotation.x=.3;
    limb(r,r.arms,-.18,.74,.42,.16,.74,.18,c,0x2A1E16,F);limb(r,r.arms,.18,.74,.42,.16,.74,.18,c,0x2A1E16,F);
    limb(r,r.legs,-.18,.74,-.44,.17,.74,.2,c,0x2A1E16,F);limb(r,r.legs,.18,.74,-.44,.17,.74,.2,c,0x2A1E16,F);return r;},
  deer(o){const r=rig(),c=o.coat??0xA8743F,F={fur:true,streak:0xE8D8C0};
    bx(r.body,.46,.46,1.0,c,0,.92,0,F);bx(r.body,.4,.1,.8,0xE8DCC8,0,.72,0);
    const neck=new THREE.Group();neck.position.set(0,1.1,.42);r.body.add(neck);bx(neck,.22,.5,.24,c,0,.2,.04,F);neck.rotation.x=.3;
    r.head.position.set(0,1.55,.6);r.body.add(r.head);bx(r.head,.26,.26,.4,c,0,0,.1,F);bx(r.head,.2,.16,.14,0xE8DCC8,0,-.06,.3);bx(r.head,.06,.05,.03,0x14100C,0,-.02,.38);
    [-1,1].forEach(s=>{bx(r.head,.14,.06,.06,c,s*.17,.12,0);const a=new THREE.Group();a.position.set(s*.08,.14,-.02);r.head.add(a);bx(a,.04,.3,.04,0xE8DCC0,0,.15,0);bx(a,.04,.16,.04,0xE8DCC0,s*.08,.28,.04).rotation.z=-s*.6;bx(a,.04,.12,.04,0xE8DCC0,-s*.02,.34,.08);});
    r.head.add(r.eyes);[-1,1].forEach(s=>{bx(r.eyes,.02,.08,.08,0xF4F1EA,s*.135,.04,.12);bx(r.eyes,.025,.06,.045,0x14100C,s*(.135+.004),.04,.12+.01);bx(r.eyes,.03,.02,.02,0xFFFFFF,s*(.135+.006),.04+.02,.12+.02,{glow:true});});
    bx(r.body,.12,.16,.06,0xF4F1EA,0,1.05,-.52);
    limb(r,r.arms,-.14,.72,.36,.11,.72,.12,c,0x2A1E16,F);limb(r,r.arms,.14,.72,.36,.11,.72,.12,c,0x2A1E16,F);
    limb(r,r.legs,-.14,.72,-.38,.12,.72,.14,c,0x2A1E16,F);limb(r,r.legs,.14,.72,-.38,.12,.72,.14,c,0x2A1E16,F);return r;},
  rabbit(o){const r=rig(),c=o.coat??0xB59A7A,F={fur:true};
    bx(r.body,.22,.2,.32,c,0,.14,0,F);bx(r.body,.1,.1,.08,0xF4F1EA,0,.2,-.18);
    r.head.position.set(0,.28,.15);r.body.add(r.head);bx(r.head,.18,.17,.18,c,0,0,.04,F);bx(r.head,.06,.04,.03,0xE58A9A,0,-.02,.14);[-1,1].forEach(s=>{bx(r.head,.05,.22,.07,c,s*.05,.18,-.02,F);bx(r.head,.03,.16,.02,0xE5A8B0,s*.05,.18,.015);});
    r.head.add(r.eyes);[-1,1].forEach(s=>bx(r.eyes,.04,.05,.02,0x14100C,s*.06,.03,.135));
    limb(r,r.arms,-.07,.1,.1,.06,.1,.07,c,null,F);limb(r,r.arms,.07,.1,.1,.06,.1,.07,c,null,F);limb(r,r.legs,-.08,.1,-.1,.08,.1,.12,c,null,F);limb(r,r.legs,.08,.1,-.1,.08,.1,.12,c,null,F);return r;},
  raven(o){const r=rig(),c=o.feather??0x1E1C26,F={fur:true,streak:0x4A4466};o.bird=true;
    bx(r.body,.2,.2,.34,c,0,.16,0,F);const tail=bx(r.body,.16,.04,.2,c,0,.18,-.24);tail.rotation.x=-.3;
    r.head.position.set(0,.3,.16);r.body.add(r.head);bx(r.head,.16,.16,.16,c,0,0,.02,F);bx(r.head,.06,.05,.14,0x3A3A44,0,-.02,.14);
    r.head.add(r.eyes);[-1,1].forEach(s=>{bx(r.eyes,.02,.04,.04,o.glowEyes?(o.glowc??0xB79BFF):0xD9C060,s*.085,.03,.05,{glow:!!o.glowEyes});});
    [-1,1].forEach(s=>{const p=new THREE.Group();p.position.set(s*.1,.22,0);r.body.add(p);bx(p,.34,.03,.24,c,s*.17,0,-.02,F);r.arms.push(p);});
    [-1,1].forEach(s=>{const p=new THREE.Group();p.position.set(s*.05,.07,.02);r.body.add(p);bx(p,.03,.07,.03,0x3A3A44,0,-.035,0);r.legs.push(p);});return r;},
  owl(o){const r=rig(),c=o.feather??0x8A6A4A,F={fur:true,streak:0xC9B08A};o.bird=true;
    bx(r.body,.3,.36,.26,c,0,.08,0,F);bx(r.body,.2,.26,.04,0xD9C8A8,0,.1,.13);
    r.head.position.set(0,.44,0);r.body.add(r.head);bx(r.head,.32,.24,.26,c,0,.06,0,F);bx(r.head,.26,.16,.02,0xD9C8A8,0,.06,.13);[-1,1].forEach(s=>{const e=bx(r.head,.06,.1,.06,c,s*.12,.22,-.02);e.rotation.z=-s*.3;});
    bx(r.head,.05,.06,.04,0x5A4A2A,0,.02,.15);r.head.add(r.eyes);[-1,1].forEach(s=>{bx(r.eyes,.08,.08,.02,0xFFC23A,s*.07,.08,.145,{glow:true});bx(r.eyes,.04,.05,.025,0x14100C,s*.07,.08,.15);});
    [-1,1].forEach(s=>{const p=new THREE.Group();p.position.set(s*.15,.36,0);r.body.add(p);bx(p,.4,.04,.24,c,s*.2,0,0,F);r.arms.push(p);});
    [-1,1].forEach(s=>{const p=new THREE.Group();p.position.set(s*.07,-.06,.04);r.body.add(p);bx(p,.06,.06,.08,0xD9A93F,0,-.03,0);r.legs.push(p);});return r;}
};
VX.makeMob=function(kind,o){const f=MOBS[kind];if(!f)throw new Error('unknown mob '+kind);const r=f(o);r.o=o;r.root.traverse(m=>{if(m.isMesh&&m.material&&!m.material.isMeshBasicMaterial){m.castShadow=true;}});return r;};
})();

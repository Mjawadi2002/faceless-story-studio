/* pix.js: procedural pixel textures (all original, drawn in code), pixel "skins" for characters and block materials for blocky sets.
   Exposes window.PX. Loaded after voxel.js. A look opts in with px:true (see looks.js). */
(function(){
const cache={},mcache={};
function hs(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function R(seed){let s=(seed%2147483646)+1;return()=>{s=s*16807%2147483647;return (s-1)/2147483646;};}
const rgb=c=>[(c>>16)&255,(c>>8)&255,c&255];
function make(key,w,h,draw){
  if(cache[key])return cache[key];
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');
  const img=x.createImageData(w,h),d=img.data;
  const P={w,h,r:R(hs(key)),
    set(i,j,c,k=1){i|=0;j|=0;if(i<0||j<0||i>=w||j>=h)return;const q=rgb(c),o=(j*w+i)*4;d[o]=Math.min(255,q[0]*k);d[o+1]=Math.min(255,q[1]*k);d[o+2]=Math.min(255,q[2]*k);d[o+3]=255;},
    mul(i,j,k){i|=0;j|=0;if(i<0||j<0||i>=w||j>=h)return;const o=(j*w+i)*4;d[o]=Math.min(255,d[o]*k);d[o+1]=Math.min(255,d[o+1]*k);d[o+2]=Math.min(255,d[o+2]*k);},
    rect(i,j,ww,hh,c,k=1){for(let b=j;b<j+hh;b++)for(let a=i;a<i+ww;a++)this.set(a,b,c,k);},
    noise(c,amt,i0=0,j0=0,ww=w,hh=h){for(let b=j0;b<j0+hh;b++)for(let a=i0;a<i0+ww;a++)this.set(a,b,c,1+(this.r()-.5)*amt);},
    speck(c,n,k=1,i0=0,j0=0,ww=w,hh=h){for(let q=0;q<n;q++)this.set(i0+this.r()*ww,j0+this.r()*hh,c,k);}};
  draw(P,w,h);x.putImageData(img,0,0);
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;t.userData=t.userData||{};t.userData.key=key;
  return cache[key]=t;
}
const lam=(t,extra,po)=>(window.PBR&&PBR.on)?PBR.mat(t,extra,po):new THREE.MeshLambertMaterial(Object.assign({map:t},extra||{}));
const lamW=t=>lam(t,null,{world:true});
/* generic noisy material for any coloured box (replaces flat colour on px characters) */
function lum(c){const q=rgb(c);return (q[0]*.3+q[1]*.59+q[2]*.11)/255;}
function noiseMat(c){return mcache['n'+c]||(mcache['n'+c]=lam(make('n'+c,8,8,(P)=>P.noise(c,lum(c)>.6?.07:.15))));}

/* ---------- emblems (drawn on chests, shields, banners) ---------- */
function emblem(P,kind,c,cx,cy){
  if(kind==='sun'){P.rect(cx-1,cy-1,3,3,c);[[0,-3],[0,3],[-3,0],[3,0],[-2,-2],[2,-2],[-2,2],[2,2]].forEach(([a,b])=>P.set(cx+a,cy+b,c));P.set(cx,cy,c,1.25);}
  if(kind==='sunbroken'){P.rect(cx-1,cy-1,3,3,c);[[0,-3],[-3,0],[3,0],[-2,-2],[2,2]].forEach(([a,b])=>P.set(cx+a,cy+b,c));P.set(cx+1,cy-1,0x000000);}
  if(kind==='star'){P.set(cx,cy-2,c);P.rect(cx-1,cy-1,3,3,c);P.set(cx-2,cy,c);P.set(cx+2,cy,c);P.set(cx-1,cy+2,c);P.set(cx+1,cy+2,c);}
  if(kind==='leaf'){for(let j=-3;j<=3;j++){const w=3-Math.abs(j)*.8;P.rect(cx-Math.floor(w/2),cy+j,Math.max(1,Math.round(w)),1,c);}P.set(cx,cy+4,c,.7);}
  if(kind==='tower'){P.rect(cx-1,cy-2,3,5,c);P.set(cx-2,cy-3,c);P.set(cx,cy-3,c);P.set(cx+2,cy-3,c);P.set(cx,cy,0x000000,.2);}
  if(kind==='anvil'){P.rect(cx-3,cy-1,7,2,c);P.rect(cx-1,cy+1,3,2,c);P.rect(cx-2,cy+3,5,1,c);}
}
/* ---------- character skin pieces ---------- */
function clothBase(P,o,c,pat){
  if(pat==='chain'){P.noise(c,.1);for(let j=0;j<P.h;j++)for(let i=0;i<P.w;i++)if((i+j)%2===0)P.mul(i,j,.78);else if(j%2===0)P.mul(i,j,1.12);return;}
  if(pat==='plate'){P.noise(c,.08);for(let j=0;j<P.h;j+=5){for(let i=0;i<P.w;i++){P.mul(i,j,.7);P.mul(i,j+1,1.18);}}P.set(1,2,0xFFFFFF,.9);P.set(P.w-2,2,0xFFFFFF,.9);for(let i=0;i<P.w;i++)P.mul(i,P.h-1,.75);return;}
  if(pat==='leather'){P.noise(c,.14);for(let j=0;j<P.h;j+=4)for(let i=(j/4)%2?1:3;i<P.w;i+=5)P.mul(i,j,.8);return;}
  if(pat==='fur'){P.noise(c,.3);for(let i=0;i<P.w;i++)if(P.r()>.5)P.mul(i,P.h-1,.7);return;}
  if(pat==='stars'){P.noise(c,.1);P.speck(0xE8D8FF,4,1);P.speck(c,10,1.3);return;}
  P.noise(c,lum(c)>.6?.06:.13);for(let i=0;i<P.w;i++)P.mul(i,0,1.12);
}
function torsoTex(o,front){
  const key='torso'+JSON.stringify([o.top,o.pat,o.trim,o.belt,o.buckle,o.emblem,o.emblemc,o.strap,o.collar,o.tabard,o.stole,front]);
  return make(key,16,16,(P)=>{
    clothBase(P,o,o.top,o.pat);
    if(o.collar!=null){P.rect(0,0,16,2,o.collar);P.noise(o.collar,.25,0,0,16,2);}
    if(front){
      if(o.tabard!=null){P.noise(o.tabard,.1,4,1,8,13);P.rect(4,1,1,13,o.tabard,.7);P.rect(11,1,1,13,o.tabard,.7);if(o.trim!=null){P.rect(4,13,8,1,o.trim);}}
      if(o.vneck){for(let j=0;j<4;j++){P.rect(6+j*0,j,4-j,1,o.skin,0.95);}P.rect(7,0,2,4,o.skin,.92);}
      if(o.trim!=null&&o.tabard==null&&!o.stole){P.rect(7,1,2,12,o.trim);P.noise(o.trim,.2,7,1,2,12);}
      if(o.stole!=null){[4,10].forEach(i=>{P.rect(i,0,2,14,o.stole);P.noise(o.stole,.2,i,0,2,14);for(let j=2;j<14;j+=4)P.set(i+(j%8?0:1),j,0xFFF4D0);});}
      if(o.strap!=null){for(let j=0;j<14;j++){P.set(2+j*.85,j,o.strap);P.set(3+j*.85,j,o.strap,.85);}P.set(9,7,0xC9A24A);}
      if(o.emblem)emblem(P,o.emblem,o.emblemc??0xE8C060,8,7);
    }
    if(o.belt!=null){P.rect(0,13,16,2,o.belt);P.noise(o.belt,.2,0,13,16,2);if(front){P.rect(7,12,3,4,o.buckle??0xD9A93F);P.set(8,13,o.belt);}}
    for(let i=0;i<16;i++)P.mul(i,15,.8);
  });
}
function sleeveTex(o){return make('sleeve'+[o.sleeve,o.top,o.pat,o.cuff].join(),8,16,(P)=>{clothBase(P,o,o.sleeve??o.top,o.pat==='plate'?'plate':o.pat==='chain'?'chain':o.pat);if(o.cuff!=null){P.rect(0,12,8,3,o.cuff);P.noise(o.cuff,.2,0,12,8,3);}for(let i=0;i<8;i++)P.mul(i,15,.75);});}
function legTex(o){return make('leg'+[o.bot,o.pat2].join(),8,16,(P)=>{P.noise(o.bot,.13);for(let j=0;j<16;j+=3)P.mul(3,j,.85);P.rect(1,6,6,2,o.bot,1.08);for(let i=0;i<8;i++)P.mul(i,0,.8);});}
function shoeTex(o){return make('shoe'+o.shoe,8,8,(P)=>{P.noise(o.shoe??0x3A2A1E,.18);P.rect(0,6,8,2,o.shoe??0x3A2A1E,.6);P.set(2,2,0xFFFFFF,.5);});}
function robeTex(o,front){return make('robe'+[o.robe,o.trim,o.stole,o.pat,front,o.stoleSun,o.torn].join(),16,16,(P)=>{
  clothBase(P,o,o.robe,o.pat==='stars'?'stars':'cloth');
  for(let j=0;j<16;j+=3)for(let i=2;i<16;i+=5)P.mul(i+(j%2),j,.88);
  if(o.trim!=null){P.rect(0,13,16,3,o.trim);P.noise(o.trim,.2,0,13,16,3);if(front&&o.stole==null){P.rect(7,0,2,13,o.trim);}}
  if(front&&o.stole!=null){[4,10].forEach(i=>{P.rect(i,0,2,16,o.stole);P.noise(o.stole,.2,i,0,2,16);});emblem(P,o.stoleSun===0?'sunbroken':'sun',o.stoleSun||0xFFF0B8,5,9);emblem(P,'sunbroken',o.stoleSun||0xFFF0B8,11,9);}
  if(o.torn)for(let i=0;i<16;i++)if(P.r()>.5)P.rect(i,14+(P.r()*2|0),1,2,0x000000,.2);
});}
function capeTex(o){return make('cape'+[o.cape,o.capeTrim,o.torn].join(),16,16,(P)=>{P.noise(o.cape,.14);for(let i=0;i<16;i+=4)for(let j=0;j<16;j++)P.mul(i,j,.9);if(o.capeTrim!=null)P.rect(0,0,16,2,o.capeTrim);if(o.torn)for(let i=0;i<16;i++)if(P.r()>.55)P.rect(i,13+P.r()*3,1,4,0x000000,.15);});}
function headTex(o,face){
  const sk=o.skin??0xF2C9A0,hair=o.hair??0x2A1A12;
  return make('head'+[sk,hair,face,o.stubble,o.freckles,o.blush,o.scar,o.pale].join(),16,16,(P)=>{
    P.noise(sk,.07);
    if(face==='front'){
      for(let i=0;i<16;i++){P.mul(i,15,.86);P.mul(i,14,.93);}
      P.set(7,9,sk,.84);P.set(8,9,sk,.84);P.set(7,10,sk,.9);P.set(8,10,sk,.9);
      if(o.blush!==false){[[2,10],[3,10],[12,10],[13,10]].forEach(([a,b])=>P.set(a,b,0xE58A7A,1));}
      if(o.freckles)[[4,9],[5,10],[11,9],[10,10]].forEach(([a,b])=>P.set(a,b,sk,.78));
      if(o.stubble)for(let j=12;j<16;j++)for(let i=2;i<14;i++)if(P.r()>.62&&!(j===12&&i>5&&i<10))P.set(i,j,o.stubble,1+(P.r()-.5)*.3);
    }else if(face==='side'){P.rect(0,0,16,4,hair);P.noise(hair,.2,0,0,16,4);P.rect(7,7,2,3,sk,.86);P.set(8,8,sk,.72);}
    else if(face==='back'||face==='top'){P.noise(hair,.22);for(let i=0;i<16;i+=2)for(let j=0;j<16;j++)P.mul(i,j,.92);}
  });
}
function mats6(side,top,bottom,front,back){return [lam(side),lam(side),lam(top),lam(bottom),lam(front),lam(back)];}
/* dress a character built by VX.makeChar: parts are meshes to retexture */
function dress(parts,o){
  const swap=(m,mm)=>{if(m){m.material=mm;}};
  const tf=torsoTex(o,true),tb=torsoTex(o,false),ts=sleeveTex(o);
  swap(parts.torso,[lam(tb),lam(tb),lam(tb),lam(tb),lam(tf),lam(tb)]);
  swap(parts.headBox,mats6(headTex(o,'side'),headTex(o,'top'),headTex(o,'front'),headTex(o,'front'),headTex(o,'back')));
  if(parts.headBox){const m=parts.headBox.material;m[3]=lam(headTex(o,'front'));}
  parts.sleeves.forEach(s=>swap(s,lam(ts)));
  const lt=legTex(o);parts.legs.forEach(s=>swap(s,lam(lt)));
  const st=shoeTex(o);parts.shoes.forEach(s=>swap(s,lam(st)));
  if(parts.robe){const rf=robeTex(o,true),rb=robeTex(o,false);swap(parts.robe,[lam(rb),lam(rb),lam(rb),lam(rb),lam(rf),lam(rb)]);}
  if(parts.cape){swap(parts.cape,lam(capeTex(o)));}
  if(window.PBR&&PBR.on){ /* skin: head, hands, ears get the scattering material; whole character receives shadows */
    const sk=o.skin??0xF2C9A0,nm=noiseMat(sk),skm=PBR.mat(nm.map,null,{kind:'skin'});
    if(parts.headBox)parts.headBox.material=parts.headBox.material.map(x=>PBR.mat(x.map,null,{kind:'skin'}));
    let root=parts.headBox||parts.torso;while(root&&root.parent)root=root.parent;
    if(root)root.traverse(m=>{if(!m.isMesh)return;if(m.material===nm)m.material=skm;if(m.castShadow)m.receiveShadow=true;});
  }
}

/* ---------- blocks (16x16, original patterns) ---------- */
const B={};
const def=(name,draw)=>{B[name]=()=>make('blk_'+name,16,16,draw);};
def('grass',P=>{P.noise(0x5FAE4E,.22);P.speck(0x8FD36A,18,1);P.speck(0x3F8A3A,16,1);});
def('grassLush',P=>{P.noise(0x58B04A,.2);P.speck(0x9BE07A,20,1);P.speck(0x3C8636,18,1);});
def('grassDry',P=>{P.noise(0x8FA04E,.24);P.speck(0xB9B862,16,1);P.speck(0x6A7A3C,16,1);});
def('ash',P=>{P.noise(0x4A4244,.24);P.speck(0x645A5A,14,1);P.speck(0x2E2829,18,1);P.speck(0xE07A3A,2,1);});
def('blackstone',P=>{P.noise(0x221C1D,.3);P.speck(0x3A2E2E,18,1);P.speck(0x110C0D,14,1);});
def('dirt',P=>{P.noise(0x8A5E3B,.26);P.speck(0x6A4529,22,1);P.speck(0xA47652,10,1);P.speck(0x8C8C8C,3,1);});
const side=(top,base)=>P=>{P.noise(base,.26);P.speck(0x6A4529,18,1);P.speck(0xA47652,8,1);for(let i=0;i<16;i++){const d=3+(P.r()*3|0);for(let j=0;j<d;j++)P.set(i,j,top,1+(P.r()-.5)*.25);}};
def('grassSide',side(0x5FAE4E,0x8A5E3B));def('grassLushSide',side(0x58B04A,0x8A5E3B));def('grassDrySide',side(0x8FA04E,0x8A5E3B));def('ashSide',side(0x4A4244,0x3A2E28));
def('blackstoneSide',P=>{P.noise(0x221C1D,.3);P.speck(0x3A2E2E,14,1);for(let i=0;i<16;i++)if(P.r()>.8)P.rect(i,0,1,2,0xC2361E,1);});
def('stone',P=>{P.noise(0x8A8A90,.18);for(let k=0;k<5;k++){let i=P.r()*16,j=P.r()*16;for(let s=0;s<5;s++){P.set(i,j,0x5E5E66);i+=P.r()>.5?1:0;j+=1;}}P.speck(0xA6A6AE,10,1);});
def('cobble',P=>{P.noise(0x5A5A62,.1);const cells=[[0,0,6,5],[6,0,5,4],[11,0,5,5],[0,5,4,5],[4,4,7,6],[11,5,5,6],[0,10,7,6],[7,10,5,6],[12,11,4,5]];cells.forEach(([a,b,w,h])=>{P.noise(0x9A9AA2,.22,a+1,b+1,w-1,h-1);P.rect(a+1,b+1,w-2,1,0xB4B4BC,1);});});
def('path',P=>{P.noise(0x9C8462,.22);P.speck(0x7A6448,22,1);P.speck(0xBCA57E,14,1);P.speck(0x8A8A8A,8,1);});
const bricks=(c,mortar,moss)=>P=>{P.noise(mortar,.15);for(let r=0;r<4;r++){const off=r%2?4:0;for(let q=-1;q<3;q++){const a=q*8+off;P.noise(c,.2,Math.max(0,a+1),r*4+1,Math.min(7,16-(a+1)),3);for(let i=Math.max(0,a+1);i<Math.min(16,a+8);i++)P.mul(i,r*4+1,1.15);}}if(moss){P.speck(0x4F8A3E,26,1,0,0,16,8);P.speck(0x6FA850,10,1,0,0,16,5);}};
def('brick',bricks(0x8C8C96,0x56565E));def('brickMoss',bricks(0x8C8C96,0x56565E,true));def('spire',bricks(0x3C3450,0x1E1A28));def('spireDark',bricks(0x2C2640,0x14111C));
def('logSide',P=>{P.noise(0x6B4A2E,.18);for(let i=0;i<16;i+=3){for(let j=0;j<16;j++)P.mul(i,j,.72);}P.speck(0x8A6440,8,1);});
def('logTop',P=>{P.noise(0xB08A5A,.12);for(let r=7;r>0;r-=2)for(let a=0;a<64;a++){P.set(7.5+Math.cos(a/10)*r,7.5+Math.sin(a/10)*r,0x8E6A42);}P.rect(0,0,16,1,0x6B4A2E);P.rect(0,15,16,1,0x6B4A2E);P.rect(0,0,1,16,0x6B4A2E);P.rect(15,0,1,16,0x6B4A2E);});
def('deadSide',P=>{P.noise(0x5A5050,.2);for(let i=1;i<16;i+=4)for(let j=0;j<16;j++)P.mul(i,j,.7);});
def('planks',P=>{for(let r=0;r<4;r++){P.noise([0xB98A55,0xA97C4A,0xB28450,0xA47548][r],.12,0,r*4,16,4);for(let i=0;i<16;i++)P.mul(i,r*4+3,.62);const s=r%2?11:4;for(let j=r*4;j<r*4+3;j++)P.mul(s,j,.65);P.set(s-2,r*4+1,0x3A2A1A);}});
def('leaves',P=>{P.noise(0x3E8C3A,.3);P.speck(0x6CBF56,26,1);P.speck(0x245A24,30,1);});
def('leavesAut',P=>{P.noise(0x4F9A3E,.3);P.speck(0xD9A03A,10,1);P.speck(0x2C6A2A,26,1);P.speck(0x8CCF5E,14,1);});
def('pine',P=>{P.noise(0x2C6A4A,.3);P.speck(0x4A9A6A,22,1);P.speck(0x173E2C,28,1);});
def('clothRed',P=>{P.noise(0xB23A34,.12);for(let j=0;j<16;j+=2)for(let i=j%4?0:1;i<16;i+=2)P.mul(i,j,.9);P.rect(0,0,16,1,0xE8C060);});
def('clothBlue',P=>{P.noise(0x2F4F8F,.12);for(let j=0;j<16;j+=2)for(let i=j%4?0:1;i<16;i+=2)P.mul(i,j,.9);P.rect(0,0,16,1,0xE8C060);});
def('clothCream',P=>{P.noise(0xE6DCC0,.1);for(let j=0;j<16;j+=2)for(let i=j%4?0:1;i<16;i+=2)P.mul(i,j,.93);});
def('iron',P=>{P.noise(0x6E737A,.14);P.rect(0,0,16,1,0x9AA0A8);P.set(2,2,0x2A2E33);P.set(13,2,0x2A2E33);P.set(2,13,0x2A2E33);P.set(13,13,0x2A2E33);});
def('gold',P=>{P.noise(0xE0B03A,.16);P.speck(0xFFE38A,16,1);P.speck(0xA67A1E,10,1);});
def('crystal',P=>{P.noise(0x8E6BFF,.3);P.speck(0xE2D6FF,14,1);P.speck(0x5A3DC0,10,1);});
def('crystalWarm',P=>{P.noise(0xFFC060,.2);P.speck(0xFFF2C0,14,1);});
def('water',P=>{P.noise(0x3A6EC0,.14);for(let k=0;k<6;k++){const j=P.r()*16|0,i=P.r()*12|0;P.rect(i,j,4,1,0x8FC0FF,1);}});
def('obsidian',P=>{P.noise(0x161012,.3);P.speck(0x6A1A12,10,1);});
def('hay',P=>{P.noise(0xD8B04A,.2);for(let i=0;i<16;i+=2)for(let j=0;j<16;j++)if(P.r()>.5)P.mul(i,j,.82);P.rect(0,7,16,2,0x8A6A2E);});
def('barrelSide',P=>{P.noise(0x8E6238,.14);for(let i=0;i<16;i+=4)for(let j=0;j<16;j++)P.mul(i,j,.75);P.rect(0,2,16,2,0x55585E);P.rect(0,12,16,2,0x55585E);});
def('crate',P=>{P.noise(0xB48650,.12);P.rect(0,0,16,2,0x7A5530);P.rect(0,14,16,2,0x7A5530);P.rect(0,0,2,16,0x7A5530);P.rect(14,0,2,16,0x7A5530);for(let k=0;k<12;k++)P.rect(2+k,2+k,2,1,0x7A5530);});
def('mushroom',P=>{P.noise(0xC23A30,.12);[[3,3],[10,4],[6,9],[12,11],[2,12]].forEach(([a,b])=>P.rect(a,b,2,2,0xF4EBDD));});
def('snowcap',P=>{P.noise(0xDDE4F0,.08);});
def('mountain',P=>{P.noise(0x3A3A56,.22);P.speck(0x50507A,14,1);});
def('moon',P=>{P.noise(0xF2EEDA,.06);[[4,4,3],[10,9,2],[5,11,2]].forEach(([a,b,s])=>P.rect(a,b,s,s,0xC8C2AC));});
def('flame',P=>{P.noise(0xFFB040,.25);P.speck(0xFFF0A0,20,1);});
const flower=(c,c2)=>P=>{P.noise(0x3F8A3A,.2,7,7,2,9);P.set(5,10,0x3F8A3A);P.set(6,11,0x3F8A3A);P.set(10,9,0x4F9A3E);P.set(9,10,0x4F9A3E);P.noise(c,.25,4,1,8,6);P.rect(3,2,1,4,c);P.rect(12,2,1,4,c);P.rect(6,3,4,2,c2);};
def('flowerRed',flower(0xD83A3A,0xFFD23A));def('flowerYellow',flower(0xF2C230,0xA8641E));def('flowerBlue',flower(0x4A7CE0,0xF4F1EA));def('flowerWhite',flower(0xF4F1EA,0xF2C230));
def('tuft',P=>{for(let i=0;i<16;i++){const h=5+(P.r()*11|0);if(i%2&&P.r()>.4)continue;for(let j=16-h;j<16;j++)P.set(i,j,0x5FAE4E,.8+P.r()*.5);}});
def('soup',P=>{P.noise(0xC98A3A,.2);P.speck(0xE8C060,10,1);P.speck(0x7A9A3A,6,1);});
def('banner',P=>{P.noise(0x2F4F8F,.1);emblem(P,'tower',0xE8C060,8,7);P.rect(0,0,16,1,0xE8C060);});

/* ---- demon fortress blocks (all drawn here; *E = glow map: black = no glow) ---- */
const lcg=seed=>{let x=seed;return()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff;};};
const crackPts=(seed,n)=>{const r=lcg(seed),pts=[];for(let k=0;k<n;k++){let i=r()*16,j=r()*16;const di=r()>.5?1:-1;for(let s=0;s<7;s++){pts.push([i|0,j|0]);if(r()>.45)i+=di;else j+=1;}}return pts;};
const mortar=(P,c,k)=>{for(let r=0;r<4;r++){for(let i=0;i<16;i++)if(P.r()<k)P.set(i,r*4,c);const off=r%2?4:0;for(let q=0;q<2;q++){const a=q*8+off;if(P.r()<k)for(let j=r*4;j<r*4+4;j++)P.set(a,j,c);}}};
def('hellbrick',bricks(0x26201F,0x0B0808));
def('hellbrickE',P=>{P.rect(0,0,16,16,0x000000);mortar(P,0xB0280E,.16);});
def('hellbrickDark',bricks(0x1A1516,0x070505));
def('magma',P=>{P.noise(0x1E1617,.28);P.speck(0x3A2C2E,14,1);crackPts(7,4).forEach(([i,j])=>P.set(i,j,0xFF6A22));});
def('magmaE',P=>{P.rect(0,0,16,16,0x000000);crackPts(7,4).forEach(([i,j])=>P.set(i,j,0xFF5A1E));});
def('basalt',P=>{P.noise(0x262022,.3);P.speck(0x3E3436,16,1);P.speck(0x140E10,12,1);});
def('basaltE',P=>{P.rect(0,0,16,16,0x000000);const r=lcg(31);for(let k=0;k<5;k++)P.set(r()*16,r()*16,0xC23A1A);});
def('lava',P=>{P.noise(0xE8481A,.22);const r=lcg(5);for(let k=0;k<7;k++){const i=r()*14|0,j=r()*14|0;P.noise(0xFFB040,.2,i,j,2+(r()*3|0),2);}for(let k=0;k<6;k++)P.rect(r()*15|0,r()*15|0,2,1,0x8A1A0C);});
def('redglass',P=>{P.noise(0xD8361E,.18);P.speck(0xFF9A50,10,1);P.rect(7,0,2,16,0x3A0A08);P.rect(0,7,16,2,0x3A0A08);P.rect(0,0,16,1,0x3A0A08);P.rect(0,15,16,1,0x3A0A08);});
def('horn',P=>{P.noise(0x221A1C,.2);for(let j=0;j<16;j+=3)for(let i=0;i<16;i++)P.mul(i,j,.62);P.speck(0x3A2E30,8,1);});
def('bone',P=>{P.noise(0x9E927E,.14);P.speck(0x7A6E5C,18,1);P.speck(0xBDB19C,10,1);crackPts(11,2).forEach(([i,j])=>P.set(i,j,0x7A6E5E));});
def('clothBlood',P=>{P.noise(0x7A1414,.12);for(let j=0;j<16;j+=2)for(let i=j%4?0:1;i<16;i+=2)P.mul(i,j,.9);emblem(P,'sunbroken',0x120808,8,7);P.rect(0,0,16,1,0xB8862A);P.rect(0,15,16,1,0xB8862A);});
def('clothBloodPlain',P=>{P.noise(0x6E1212,.12);for(let j=0;j<16;j+=2)for(let i=j%4?0:1;i<16;i+=2)P.mul(i,j,.9);P.rect(0,0,1,16,0x3A0808);P.rect(15,0,1,16,0x3A0808);});
def('darkiron',P=>{P.noise(0x34302F,.16);P.rect(0,0,16,1,0x56504E);P.set(2,2,0x141212);P.set(13,2,0x141212);P.set(2,13,0x141212);P.set(13,13,0x141212);});
def('slate',P=>{P.noise(0x2A2228,.14);for(let r=0;r<4;r++){for(let i=0;i<16;i++)P.mul(i,r*4+3,.55);const o=r%2?2:6;for(let j=r*4;j<r*4+3;j++){P.mul(o,j,.6);P.mul(o+8,j,.6);}}});
/* block material sets: [side,side,top,bottom,side,side]. 'glow' types ignore light. */
const SETS={grass:['grassSide','grass','dirt'],grassLush:['grassLushSide','grassLush','dirt'],grassDry:['grassDrySide','grassDry','dirt'],ash:['ashSide','ash','dirt'],
  blackstone:['blackstoneSide','blackstone','blackstone'],dirt:['dirt'],stone:['stone'],cobble:['cobble'],path:['dirt','path','dirt'],brick:['brick'],brickMoss:['brickMoss','brick','brick'],
  spire:['spire'],spireDark:['spireDark'],log:['logSide','logTop','logTop'],dead:['deadSide','logTop','logTop'],planks:['planks'],leaves:['leaves'],leavesAut:['leavesAut'],pine:['pine'],
  clothRed:['clothRed'],flowerRed:['flowerRed'],flowerYellow:['flowerYellow'],flowerBlue:['flowerBlue'],flowerWhite:['flowerWhite'],tuft:['tuft'],soup:['soup'],clothBlue:['clothBlue'],clothCream:['clothCream'],iron:['iron'],gold:['gold'],water:['water'],obsidian:['obsidian'],hay:['hay'],barrel:['barrelSide','logTop','logTop'],crate:['crate'],
  mushroom:['mushroom'],hellbrick:['hellbrick'],hellbrickDark:['hellbrickDark'],magma:['magma'],basalt:['basalt'],horn:['horn'],bone:['bone'],clothBlood:['clothBlood'],clothBloodPlain:['clothBloodPlain'],darkiron:['darkiron'],slate:['slate'],snow:['snowcap'],mountain:['mountain','snowcap','mountain'],banner:['banner']};
const ALPHA={flowerRed:1,flowerYellow:1,flowerBlue:1,flowerWhite:1,tuft:1};
const EMIS={hellbrick:'hellbrickE',magma:'magmaE',basalt:'basaltE'};
const GLOW={lava:'lava',redglass:'redglass',crystal:'crystal',crystalWarm:'crystalWarm',flame:'flame',moon:'moon'};
function blockMats(type){
  if(mcache['b'+type])return mcache['b'+type];
  let m;
  if(GLOW[type]){const t=B[GLOW[type]]();const mm=new THREE.MeshBasicMaterial({map:t,fog:type!=='moon'});m=[mm,mm,mm,mm,mm,mm];}
  else if(ALPHA[type]){const mm=new THREE.MeshLambertMaterial({map:B[type](),alphaTest:.5,side:THREE.DoubleSide});m=[mm,mm,mm,mm,mm,mm];}
  else{const s=SETS[type]||[type];const side=lamW(B[s[0]]()),top=s[1]?lamW(B[s[1]]()):side,bot=s[2]?lamW(B[s[2]]()):side;
    if(type==='water'){[side,top,bot].forEach(x=>{x.transparent=true;x.opacity=.82;});}
    m=[side,side,top,bot,side,side];
    if(EMIS[type]){const em=B[EMIS[type]]();m=m.map(x=>{const c=x.clone();c.emissiveMap=em;c.emissive=new THREE.Color(0xFFFFFF);c.emissiveIntensity=1.0;return c;});}}
  return mcache['b'+type]=m;
}
/* BlockWorld: collect blocks, then build one InstancedMesh per type. b(type,x,y,z,w,h,d,ry): centre x,z; bottom y. */
class BlockWorld{
  constructor(){this.list={};}
  b(type,x,y,z,w=1,h=1,d=1,ry=0){(this.list[type]=this.list[type]||[]).push([x,y,z,w,h,d,ry]);return this;}
  build(scene,opts={}){
    const geo=new THREE.BoxGeometry(1,1,1);geo.translate(0,.5,0);
    const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),P=new THREE.Vector3(),E=new THREE.Euler();
    const out={};
    Object.entries(this.list).forEach(([type,arr])=>{
      const im=new THREE.InstancedMesh(geo,blockMats(type),arr.length);
      arr.forEach((a,i)=>{P.set(a[0],a[1],a[2]);E.set(0,a[6],0);Q.setFromEuler(E);S.set(a[3],a[4],a[5]);M.compose(P,Q,S);im.setMatrixAt(i,M);});
      im.instanceMatrix.needsUpdate=true;
      if(!GLOW[type]&&type!=='water'){im.castShadow=opts.shadows!==false;im.receiveShadow=true;}
      scene.add(im);out[type]=im;
    });
    (this.bigs||[]).forEach(([type,x,y,z,w,h,d,ry])=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(0,h/2,0);const uv=g.attributes.uv;
      const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*dims[f][0],uv.getY(i)*dims[f][1]);}
      const m=new THREE.Mesh(g,blockMats(type));m.position.set(x,y,z);m.rotation.y=ry||0;if(!GLOW[type]){m.castShadow=opts.shadows!==false;m.receiveShadow=true;}scene.add(m);});
    return out;
  }
  big(type,x,y,z,w,h,d,ry){(this.bigs=this.bigs||[]).push([type,x,y,z,w,h,d,ry]);return this;}
}
window.PX={make,noiseMat,dress,emblem,blockMats,BlockWorld,B,hs,R};
})();

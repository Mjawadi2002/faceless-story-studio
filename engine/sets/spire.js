/* set: spire. A blocky fantasy valley built from 1-unit pixel-textured blocks (made for The Fifth Seat):
   rolling block hills, oak/pine/dead forests by zone (lush green camp -> dry grass -> ash -> blackstone at the Spire), a stream with a plank bridge,
   cobble road with lantern posts, mossy ruins, the camp (fire, plank table, five bowls, log stools, cloth tents, crates, barrels, banner, hitching post),
   the Black Spire in dark bricks with glowing crystal windows and the cracked crown, block mountains, stars, a moon, drifting clouds, fireflies.
   Options: fifthBowlUntil, flare, spireGlow, crownFrom, doorGlow (0..1), collapse [t] (Spire steps shake + falling blocks). */
SETS['spire']=function(ctx){
  const {scene,VX}=ctx,{K}=VX;const o=ctx.opts||{};
  const W=new PX.BlockWorld();
  const CX=11,CZ=2,FZ=-70;
  const H=(a,b)=>Kit.h(a,b);
  const sm=t=>t*t*(3-2*t);
  const vn=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);const a=H(xi,zi),b=H(xi+1,zi),c=H(xi,zi+1),d=H(xi+1,zi+1);return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf;};
  const roadX=z=>{if(z>8)return 0;const i=(8-z)/.95;return Math.sin(i*.19)*1.3*(i<20?.5:1);};
  function flatD(x,z){let d=1e9;const bx=(x0,x1,z0,z1)=>{const dx=Math.max(x0-x,0,x-x1),dz=Math.max(z0-z,0,z-z1);d=Math.min(d,Math.hypot(dx,dz));};
    bx(-6,30,-9,26);if(z<14&&z>-64)d=Math.min(d,Math.max(0,Math.abs(x-roadX(z))-6));bx(-26,26,-66,-24);bx(-22,22,-92,-60);return d;}
  const HT={};
  const height=(x,z)=>{const k=x+','+z;if(HT[k]!=null)return HT[k];const d=flatD(x,z);let h=0;if(d>1.5){h=Math.floor(Math.min(11,(d-1.5)*.45+vn(x*.13,z*.13)*4.5-1.2));if(h<0)h=0;}return HT[k]=h;};
  const STR=x=>-20+Math.sin(x*.12)*2.5;
  const isWater=(x,z)=>x>-44&&x<44&&Math.abs(z-STR(x))<1.25&&height(x,z)===0;
  const onRoad=(x,z)=>z<12&&z>-64&&Math.abs(x-roadX(z))<=1.15;
  const zone=(x,z)=>z+(vn(x*.18+40,z*.18)-.5)*10;
  function topType(x,z){
    if(onRoad(x,z))return H(x,z*3)>.6?'cobble':'path';
    const dc=Math.hypot(x-(CX-2),z-(CZ-1.2));if(dc<5.4&&H(x*7,z)>.18+dc*.1)return 'path';
    const t=zone(x,z);
    if(t>-10)return H(x+3,z)>.82?'grass':'grassLush';
    if(t>-28)return H(x,z+5)>.45?'grassDry':'grass';
    if(t>-48)return H(x,z)>.4?'ash':'grassDry';
    return H(x,z)>.35?'blackstone':'ash';
  }
  /* ---- terrain ---- */
  for(let x=-52;x<=52;x++)for(let z=-100;z<=32;z++){
    const h=height(x,z);
    if(isWater(x,z)){W.b('water',x,-1.25,z);W.b('dirt',x,-2.25,z);continue;}
    W.b(topType(x,z),x,h-1,z);
    const mn=Math.min(height(x+1,z),height(x-1,z),height(x,z+1),height(x,z-1),h);
    for(let y=mn-1;y<h-1;y++)W.b(y<h-4?'stone':'dirt',x,y,z);
  }
  W.big('blackstone',0,-2.05,-40,420,1,420);
  /* ---- trees, bushes, flowers, rocks ---- */
  function oak(x,z,h0,leaf){const th=4+(H(x,z)*2|0);for(let y=0;y<th;y++)W.b('log',x,h0+y,z);
    [[th-2,2],[th-1,2],[th,1],[th+1,0]].forEach(([dy,r])=>{for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
      if(r===0&&Math.abs(dx)+Math.abs(dz)>1)continue;if(Math.abs(dx)>r||Math.abs(dz)>r)continue;if(r===2&&Math.abs(dx)===2&&Math.abs(dz)===2&&H(x+dx,z+dz+dy)>.3)continue;if(dx===0&&dz===0&&dy<th)continue;
      W.b(leaf,x+dx,h0+dy,z+dz);}});}
  function pine(x,z,h0){const th=6+(H(x,z)*3|0);for(let y=0;y<th;y++)W.b('log',x,h0+y,z);
    for(let y=2;y<=th+1;y++){const r=Math.max(0,Math.round((th+1-y)*.42))-(y%2===0&&y<th?0:1);const rr=Math.max(0,r);
      for(let dx=-rr;dx<=rr;dx++)for(let dz=-rr;dz<=rr;dz++){if(Math.abs(dx)+Math.abs(dz)>rr+(rr>1?0:0))continue;if(dx===0&&dz===0&&y<th)continue;W.b('pine',x+dx,h0+y,z+dz);}}
    W.b('pine',x,h0+th+1,z);}
  function dead(x,z,h0){const th=4+(H(x,z)*3|0);for(let y=0;y<th;y++)W.b('dead',x,h0+y,z);
    W.b('dead',x+.85,h0+th-2.2,z,1.4,.4,.4);W.b('dead',x+1.4,h0+th-2.2,z,.36,1.1,.36);W.b('dead',x-.2,h0+th-1.2,z+.8,.4,.4,1.2);W.b('dead',x-.7,h0+th-.4,z,1.0,.34,.34);}
  const camp=(x,z)=>x>CX-11&&x<CX+12&&z>CZ-10&&z<CZ+9;
  const keep=(x,z)=>camp(x,z)||(Math.abs(x-roadX(z))<4.5&&z<34&&z>-66)||(z<-24&&z>-92&&Math.abs(x)<15)||(x>CX-4&&x<CX+6&&z>CZ+6&&z<CZ+30);
  for(let gx=-50;gx<=50;gx+=4)for(let gz=-96;gz<=30;gz+=4){
    const x=gx+(H(gx,gz)*3|0),z=gz+(H(gz,gx)*3|0);if(keep(x,z)||isWater(x,z)||isWater(x+1,z)||isWater(x-1,z))continue;
    const h0=height(x,z),t=zone(x,z),r=H(x*3,z*5),inFlat=flatD(x,z)<1.5;
    if(inFlat&&r<.55)continue;
    if(t>-10){if(r<.72)oak(x,z,h0,H(x,z*2)>.82?'leavesAut':'leaves');else pine(x,z,h0);}
    else if(t>-30){if(r<.4)pine(x,z,h0);else if(r<.62)oak(x,z,h0,'leavesAut');else if(r<.85)dead(x,z,h0);}
    else if(r<.7)dead(x,z,h0);
  }
  for(let i=0;i<900;i++){const x=Math.round((H(i,71)-.5)*96),z=Math.round(-94+H(i,72)*124);if(isWater(x,z)||onRoad(x,z))continue;
    const h0=height(x,z),t=zone(x,z),r=H(i,73),dc=Math.hypot(x-(CX-2),z-(CZ-1.5));if(dc<6.2&&camp(x,z))continue;if(x>CX-3&&x<CX+5&&z>CZ-6&&z<CZ-1)continue;
    const ox=(H(i,74)-.5)*.5,oz=(H(i,75)-.5)*.5;
    if(t>-10){if(r<.32)W.b(['flowerRed','flowerYellow','flowerBlue','flowerWhite'][i%4],x+ox,h0,z+oz,.24,.42,.24);else if(r<.7)W.b('tuft',x+ox,h0,z+oz,.34,.22+H(i,76)*.16,.34);else if(r<.8&&!camp(x,z))W.b('leaves',x,h0,z,1,1,1);else if(r<.86)W.b('stone',x+ox,h0,z+oz,.7,.45,.6);else if(r<.9)W.b('mushroom',x+ox,h0,z+oz,.26,.2,.26);}
    else if(t>-30){if(r<.4)W.b('tuft',x+ox,h0,z+oz,.34,.2,.34);else if(r<.5)W.b('flowerYellow',x+ox,h0,z+oz,.22,.38,.22);else if(r<.62)W.b('stone',x+ox,h0,z+oz,.8,.5,.7);}
    else{if(r<.2)W.b('stone',x+ox,h0,z+oz,.9,.6,.8);else if(r<.3)W.b('cobble',x+ox,h0,z+oz,.6,.4,.6);}
  }
  /* ---- road: lantern posts, signpost, bridge ---- */
  const LAMPS=[],POSTS=[];
  for(let z=10;z>-60;z-=7){const side=(Math.round(z/7)%2)?1:-1,x=roadX(z)+side*2.2,lit=z>-24;
    POSTS.push([x,z,side]);W.b('log',x,0,z,.24,2.1,.24);W.b('iron',x,2.1,z,.46,.08,.46);W.b('iron',x,1.72,z,.4,.06,.4);if(lit){W.b('crystalWarm',x,1.78,z,.28,.3,.28);LAMPS.push([x,1.95,z]);}else W.b('iron',x,1.78,z,.06,.3,.06);}
  W.b('log',CX-5.5,0,CZ+6.5,.22,1.7,.22);W.b('planks',CX-5.5,1.15,CZ+6.5,1.1,.42,.12);W.b('planks',CX-5.1,1.15,CZ+6.5,.9,.3,.1,.35);
  for(let x=-2;x<=2;x++)for(let z=-23;z<=-17;z++)W.b('planks',x,-.22,z,1,.22,1);
  [-2.4,2.4].forEach(x=>{[-23,-20,-17].forEach(z=>W.b('log',x,-.6,z,.26,1.5,.26));W.b('log',x,.72,-20,.18,.14,6.4);});
  /* ---- black bells (opt-in: o.bells = {wave:[t0,z0,speed], all:t, stop:t}): one small black iron bell hangs from an arm on each lantern post.
     Each starts swinging when the wave reaches its post (or at 'all'), and at 'stop' every bell freezes dead mid-swing. ---- */
  const BELLS=[];
  if(o.bells){const bm=PX.blockMats('darkiron'),gm=new THREE.MeshBasicMaterial({color:0xC2321A});
    POSTS.forEach(([x,z,side],i)=>{const ax=x-side*.62;W.b('darkiron',x-side*.33,1.93,z,.66,.07,.07);
      const g=new THREE.Group();g.position.set(ax,1.93,z);scene.add(g);
      const box=(w,h,d,y,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||bm);q.position.y=y;q.castShadow=true;g.add(q);return q;};
      box(.05,.12,.05,-.06);box(.17,.1,.17,-.15);box(.27,.22,.27,-.3);box(.36,.08,.36,-.44);box(.3,.012,.3,-.485,gm);
      const cl=new THREE.Group();cl.position.y=-.2;g.add(cl);const cb=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.07),bm);cb.position.y=-.3;cl.add(cb);
      BELLS.push({g,cl,z,ph:H(i,301)*6.28,amp:.42+H(i,302)*.16,f:1.05+H(i,303)*.25});});}
  const bellAng=(b,t)=>{const B=o.bells;let ts=Infinity;if(B.wave){const [t0,z0,sp]=B.wave;ts=t0+Math.max(0,z0-b.z)/sp;}if(B.all!=null)ts=Math.min(ts,B.all);
    const T=B.stop!=null?Math.min(t,B.stop):t,e=T-ts;if(e<0)return [0,0];const env=Math.min(1,e/.5);
    const a=b.amp*env*Math.sin(2*Math.PI*b.f*e),c=b.amp*env*.55*Math.sin(2*Math.PI*b.f*e-.9);return [a,c-a];};
  /* ---- ruins and standing stones ---- */
  [[-7,-13],[8,-25],[-9,-33]].forEach(([x,z],k)=>{const hh=height(x,z);
    for(let y=0;y<5;y++)W.b('brickMoss',x-2,hh+y,z);for(let y=0;y<(k===1?3:5);y++)W.b('brickMoss',x+2,hh+y,z);
    for(let i=-2;i<=(k===1?-1:2);i++)W.b(i===0?'brick':'brickMoss',x+i,hh+5,z);W.b('brick',x+3.2,hh,z+1.3,.9,.9,.9,.4);W.b('brickMoss',x-3.3,hh,z+.6);W.b('leaves',x-2,hh+5,z,1,.5,1);});
  for(let i=0;i<26;i++){const x=(H(i,7)-.5)*52,z=-28-H(i,8)*30;if(Math.abs(x)<5)continue;const hh=height(Math.round(x),Math.round(z)),n=2+(H(i,9)*3|0);
    for(let y=0;y<n;y++)W.b(y===n-1&&H(i,10)>.5?'brickMoss':'stone',x,hh+y,z,1,1,1,H(i,11));}
  /* ---- the Demon King's fortress (black hellbrick, glowing red mortar, lava, horns, skull gate). Door, landing and steps keep the flashback's positions. ---- */
  const roof=(x,y,z,w,h,n=6)=>{for(let k=0;k<n;k++){const f=1-k/n;W.big('slate',x,y+k*h/n,z,w*f+.2,h/n,w*f+.2);}W.b('darkiron',x,y+h,z,.18,1.6,.18);};
  const merlons=(x0,x1,y,z,skip)=>{for(let x=x0;x<=x1+1e-6;x+=2){if(skip&&skip(x))continue;W.b('hellbrickDark',x,y,z,1,1.1,1);W.b('darkiron',x,y+1.1,z,.14,.55,.14);}};
  const ring=(cx,cz,w,d,y)=>{merlons(cx-w/2+.5,cx+w/2-.5,y,cz+d/2-.5);merlons(cx-w/2+.5,cx+w/2-.5,y,cz-d/2+.5);for(let zz=cz-d/2+2.5;zz<=cz+d/2-2.5;zz+=2){W.b('hellbrickDark',cx-w/2+.5,y,zz,1,1.1,1);W.b('hellbrickDark',cx+w/2-.5,y,zz,1,1.1,1);}};
  const slits=(x,z,y0,y1,step)=>{for(let y=y0;y<=y1;y+=step)W.b('redglass',x,y,z+.03,.5,1.5,.12);};
  /* platform */
  W.big('hellbrick',0,0,FZ-8,48,3,32);
  merlons(-23.5,23.5,3,FZ+7.5,x=>Math.abs(x)<5.6);
  /* keep: four tiers + needle */
  const T=[[16,20,12,3,FZ-2],[12,14,9,23,FZ-3],[8,12,6.5,37,FZ-3.5],[5,9,4.5,49,FZ-3.5]];
  T.forEach(([w,h,d,y,z],i)=>{W.big(i%2?'hellbrickDark':'hellbrick',0,y,z,w,h,d);W.big('darkiron',0,y+h-.4,z,w+.5,.5,d+.5);ring(0,z,w,d,y+h);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{const tw=i<2?2.2:1.6;W.big('hellbrickDark',sx*(w/2),y+h-4,z+sz*(d/2),tw,5,tw);roof(sx*(w/2),y+h+1,z+sz*(d/2),tw+.4,i<2?6:4.5,5);});});
  [[3,4],[2.2,4],[1.4,4],[.8,4],[.4,3]].forEach(([w,h],i)=>W.big(i<2?'hellbrickDark':'darkiron',0,58+i*4,FZ-3.5,w,h,w));
  /* red windows */
  [-6.2,-3.6,3.6,6.2].forEach(x=>slits(x,FZ+4,5,17,4));[-3,0,3].forEach(x=>slits(x,FZ+1.5,25,33,4));[-1.8,1.8].forEach(x=>slits(x,FZ-.25,39,45,3));slits(0,FZ-1.25,51,55,3);
  /* towers: front pair, mid pair, rear pair */
  [[11,FZ+1,30,5],[19,FZ-8,22,4.4],[15,FZ-19,26,4.6]].forEach(([x,z,h,w])=>[-1,1].forEach(sx=>{const X=sx*x;
    W.big('hellbrick',X,3,z,w,h,w);W.big('hellbrickDark',X,3+h,z,w+1.2,1,w+1.2);ring(X,z,w+1.2,w+1.2,4+h);roof(X,5+h,z,w+.6,h*.42,7);slits(X,z+w/2,7,h-2,4.5);}));
  /* curtain walls */
  [-1,1].forEach(sx=>{W.big('hellbrick',sx*16.8,3,FZ-.5,6.8,9,2);[14,16,18].forEach(x=>merlons(sx*x,sx*x,12,FZ-.5));
    W.big('hellbrick',sx*22.6,3,FZ-12,2,9,18);W.big('hellbrick',sx*17.2,3,FZ-22.8,6,9,2);});
  W.big('hellbrick',0,3,FZ-23.6,24,9,2);
  /* gate: pointed obsidian arch around the glowing doors */
  [-1,1].forEach(sx=>W.big('obsidian',sx*2.6,3,FZ+4.2,1.2,7.6,.9));
  [[2.3,10.6],[1.75,11.3],[1.1,11.9],[.45,12.4]].forEach(([x,y])=>[-1,1].forEach(sx=>W.big('obsidian',sx*x,y,FZ+4.2,1.0,.75,.9)));W.big('obsidian',0,12.9,FZ+4.2,1.0,.6,.9);
  /* portcullis, half raised */
  [-1.5,-.75,0,.75,1.5].forEach(x=>{W.b('darkiron',x,7.6,FZ+4.72,.16,3.0,.16);W.b('darkiron',x,7.25,FZ+4.72,.1,.35,.1);});[8.0,9.0,10.0].forEach(y=>W.b('darkiron',0,y,FZ+4.74,3.4,.14,.14));
  /* skull above the gate */
  W.big('bone',0,15.2,FZ+4.4,7,5.4,1.4);W.big('bone',0,20.6,FZ+4.1,5.6,1,1.2);W.big('bone',0,13.9,FZ+4.5,4.6,1.3,1.2);
  [-1.6,1.6].forEach(x=>{W.b('obsidian',x,16.8,FZ+5.13,1.8,1.7,.06);W.b('lava',x,17.25,FZ+5.17,.7,.6,.06);});
  W.b('obsidian',0,15.7,FZ+5.13,.8,.9,.06);for(let i=-2;i<=2;i++)W.b('bone',i*.86,13.2,FZ+4.9,.62,.8,.5);
  [-1,1].forEach(sx=>[[4.2,18.2,1.3,1.2],[5.2,19.0,1.0,1.0],[5.9,20.0,.8,.8],[6.2,21.1,.6,.6]].forEach(([x,y,w,h],i)=>W.b(i===3?'lava':'horn',sx*x,y,FZ+4.4,w,h,w)));
  /* banners */
  const banner=(x,y0,z,w,h)=>{W.b('darkiron',x,y0+h,z,w+.5,.25,.25);W.big('clothBloodPlain',x,y0,z,w,h,.06);W.b('clothBlood',x,y0+h-w-.4,z+.03,w*.86,w*.86,.06);[-.35,0,.35].forEach((dx,i)=>W.b('clothBloodPlain',x+dx*w,y0-.5+(i===1?.15:0),z,w*.3,.6,.06));};
  [-5.6,5.6].forEach(x=>banner(x,8.2,FZ+4.08,2.1,11.2));[-1,1].forEach(sx=>banner(sx*11,10,FZ+3.58,2,10));
  /* giant horns rising beside the steps */
  [-1,1].forEach(sx=>{const N=18;for(let i=0;i<N;i++){const u=i/(N-1),a=(1-u)*(1-u),b=2*(1-u)*u,c=u*u;
    const x=sx*(a*7.6+b*15+c*4.2),y=b*12+c*22,z=a*(FZ+12.4)+b*(FZ+10.6)+c*(FZ+6.6),sz=2.3-u*1.75;W.b(i>=N-2?'lava':'horn',x,y,z,sz,sz*1.15,sz,u*.6*sx);}});
  /* lava pools, falls and cracks */
  [-1,1].forEach(sx=>{W.b('lava',sx*15,-.08,FZ+13,12,.14,8);W.b('basalt',sx*15,-.1,FZ+8.6,12.6,.3,.8);W.b('basalt',sx*15,-.1,FZ+17.4,12.6,.3,.8);W.b('basalt',sx*9.2,-.1,FZ+13,.8,.3,8);
    [16,19.5,22].forEach(x=>W.b('lava',sx*x,0,FZ+8.1,1.4,3.05,.3));});
  for(let i=0;i<40;i++){const x=(H(i,31)-.5)*56,z=-30-H(i,32)*30;if(Math.abs(x)<3.2&&z>-57)continue;W.b('lava',x,-.04,z,.6+H(i,33)*2.8,.08,.18,H(i,34)*3);}
  /* braziers: beside the steps and along the approach */
  const braz=(x,z,h)=>{W.big('hellbrick',x,0,z,1.3,h,1.3);W.b('darkiron',x,h,z,1.6,.35,1.6);W.b('flame',x,h+.35,z,.8,1.0,.8);W.b('flame',x,h+1.2,z,.4,.6,.4);};
  [-1,1].forEach(sx=>{braz(sx*5.6,FZ+13.6,3.2);[-50,-44,-38].forEach(z=>braz(sx*4.6,z,1.6));});
  const doorM=[];{const a=new THREE.Mesh(new THREE.BoxGeometry(4,7,.2),new THREE.MeshBasicMaterial({color:0xA82814}));a.position.set(0,6.9,FZ+4.55);scene.add(a);doorM.push(a);
    const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,5,.2),new THREE.MeshBasicMaterial({color:0xF07A34}));b.position.set(0,6.1,FZ+4.6);scene.add(b);doorM.push(b);}
  const STEPS=[];for(let i=0;i<8;i++){STEPS.push([0,0,FZ+6+(8-i)*.9,10-i,(i+1)*.5,1]);}
  STEPS.forEach(([x,y,z,w,h,d])=>W.big('hellbrick',x,y,z,w,h,d));
  /* the crown: a huge cracked sun-ring above the Spire (same shape as Aldric's pendant) */
  const crown=[];
  {const cy=64,cz=FZ-3.5,cm=new THREE.MeshBasicMaterial({map:PX.B.lava(),color:0xFFD0B0,fog:false});for(let i=0;i<8;i++){if(i===2||i===5)continue;const a=i*Math.PI/4;
      const r=new THREE.Mesh(new THREE.BoxGeometry(1.1,5.2,.8),cm);r.position.set(Math.sin(a)*6.5,cy+Math.cos(a)*6.5,cz);r.rotation.z=-a;scene.add(r);crown.push(r);}
    for(let i=0;i<14;i++){if(i===3||i===4||i===10)continue;const a=i*Math.PI*2/14;const r=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,.8),cm);r.position.set(Math.sin(a)*3.6,cy+Math.cos(a)*3.6,cz);scene.add(r);crown.push(r);}}
  /* ---- mountains ---- */
  for(let i=0;i<15;i++){const x=-140+i*20,h=24+H(i,41)*26,z=-118-H(i,42)*14;for(let j=0;j<5;j++)W.big('mountain',x,j*h/5,z,28-j*4.8,h/5,18-j*2.8);}
  for(let s=-1;s<=1;s+=2)for(let i=0;i<7;i++){const z=20-i*18,h=14+H(i,s+50)*14,x=s*(70+H(i,s+60)*10);for(let j=0;j<4;j++)W.big('mountain',x,j*h/4,z,18-j*4,h/4,16-j*3.4);}
  /* ---- the camp ---- */
  const FX=CX-4.3,FZ2=CZ-.6;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;W.b('cobble',FX+Math.cos(a)*.85,0,FZ2+Math.sin(a)*.85,.36,.26,.36,a);}
  W.b('log',FX,0,FZ2,1.1,.15,.15,.5);W.b('log',FX,.12,FZ2,1.1,.15,.15,-.6);W.b('log',FX,.24,FZ2,.15,.15,1.0,.2);W.b('crystalWarm',FX,.01,FZ2,.7,.05,.7);
  [-1,1].forEach(s=>W.b('log',FX+s*.95,0,FZ2,.1,1.35,.1));W.b('log',FX,1.3,FZ2,2.0,.08,.08);
  W.b('iron',FX+1.45,0,FZ2+.7,.5,.38,.5);W.b('soup',FX+1.45,.38,FZ2+.7,.4,.02,.4);
  W.b('planks',CX,.78,CZ-3.4,5.4,.18,1.15);[-2.2,0,2.2].forEach(x=>W.b('log',CX+x,0,CZ-3.4,.4,.78,.4));
  const bowls=[];for(let i=0;i<5;i++){const g=new THREE.Group();const bx=CX-2+i;
    const m1=new THREE.Mesh(new THREE.BoxGeometry(.42,.14,.42),PX.blockMats('planks'));m1.position.set(bx,1.03,CZ-3.4);m1.castShadow=true;g.add(m1);
    const m2=new THREE.Mesh(new THREE.BoxGeometry(.34,.03,.34),i===4?PX.noiseMat(0x3A2A1A):PX.blockMats('soup'));m2.position.set(bx,1.1,CZ-3.4);g.add(m2);scene.add(g);bowls.push(g);}
  [[CX-2.4,CZ-1.9],[CX-.8,CZ-1.9],[CX+.8,CZ-1.9],[CX+2.4,CZ-1.9],[CX+3.9,CZ-1.9]].forEach(([x,z])=>W.b('log',x,0,z,.62,.52,.62));
  function tent(x,z,cloth){for(let i=0;i<5;i++)W.b(cloth,x,.1+i*.42,z,3.2-i*.64,.42,3.1);W.b('obsidian',x,.1,z+1.56,.9,1.2,.04);
    [-1,1].forEach(s=>W.b('log',x+s*1.7,0,z+1.7,.12,.7,.12));W.b('log',x,2.2,z,.14,.5,.14);}
  tent(CX+7,CZ-5,'clothRed');tent(CX-4.6,CZ-7.8,'clothBlue');
  W.b('crate',CX+9.4,0,CZ-3.4,.9,.9,.9);W.b('crate',CX+9.4,.9,CZ-3.4,.75,.75,.75,.3);W.b('crate',CX+9.4,0,CZ-2.3,.8,.8,.8,.2);W.b('barrel',CX+5,0,CZ-7.1,.8,1,.8);W.b('barrel',CX+5.9,0,CZ-7.3,.8,1,.8);
  W.b('log',CX-7.2,0,CZ-6.6,.2,3.4,.2);W.b('log',CX-7.2,3.3,CZ-6.6,1.1,.1,.1);W.b('banner',CX-7.2,1.8,CZ-6.55,1.0,1.5,.06);
  [CX+9.2,CX+11.2].forEach(x=>W.b('log',x,0,CZ+2.4,.24,1.1,.24));W.b('log',CX+10.2,.95,CZ+2.4,2.3,.14,.14);W.b('hay',CX+11.6,0,CZ+3.6,1,1,1);W.b('hay',CX+11.4,0,CZ+4.6,.9,.6,.9,.3);
  W.b('clothBlue',CX+8.9,0,CZ-1.3,.8,.16,1.7,-.2);W.b('clothRed',CX+7.8,0,CZ-1.6,.8,.16,1.7);
  W.b('log',CX+4.6,0,CZ+1.6,.22,1.9,.22);W.b('iron',CX+4.6,1.9,CZ+1.6,.42,.08,.42);W.b('crystalWarm',CX+4.6,1.56,CZ+1.6,.26,.3,.26);
  W.b('log',CX+1.2,0,CZ-7.2,2.4,.5,.5,0);
  /* owl perch: a dead tree with one branch */
  W.b('dead',CX-4.4,0,CZ+6.5,.5,4.4,.5);W.b('dead',CX-3.5,3.9,CZ+6.5,1.6,.28,.28);W.b('dead',CX-4.9,3.0,CZ+6.5,1.0,.24,.24,.6);
  /* chopping stump + woodpile */
  W.b('log',CX+5.8,0,CZ+5.0,.8,.55,.8);[0,1,2].forEach(i=>W.b('log',CX+7.0,i*.28,CZ+5.6-i*.05,1.4,.26,.26,1.571));W.b('log',CX+7.3,0,CZ+5.2,1.4,.26,.26,1.571);W.b('planks',CX+1.6,0,CZ-6.6,1.2,.6,.6,.2);
  W.build(scene);
  scene.fog.near=o.fogNear??42;scene.fog.far=o.fogFar??190;
  /* ---- sky: stars, moon, clouds ---- */
  let STARS=null;
  {const sg=new THREE.BoxGeometry(1,1,1),sm2=new THREE.MeshBasicMaterial({color:0xFFFFFF,fog:false});const im=new THREE.InstancedMesh(sg,sm2,320);const M=new THREE.Matrix4();
    for(let i=0;i<320;i++){const a=H(i,91)*Math.PI*2,e=.12+H(i,92)*1.2,r=235,s=.5+H(i,93)*1.1;M.makeScale(s,s,s);M.setPosition(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r-40);im.setMatrixAt(i,M);}scene.add(im);STARS=im;
    const bm=o.bloodMoon;const moon=new THREE.Mesh(new THREE.BoxGeometry(bm?44:16,bm?44:16,2),new THREE.MeshBasicMaterial({map:PX.B.moon(),color:bm?0xFF6A4A:0xFFFFFF,fog:false}));moon.position.set(bm?-52:-70,bm?100:95,bm?-250:-190);moon.lookAt(0,0,0);scene.add(moon);}
  const clouds=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(12+H(i,81)*22,2.2,7+H(i,82)*12),new THREE.MeshBasicMaterial({color:0xE8DDF6,transparent:true,opacity:.42}));
    m.position.set(-150+i*24+H(i,83)*10,46+H(i,84)*16,-150+H(i,85)*150);scene.add(m);clouds.push([m,m.position.x]);}
  const flies=[];{const fm=new THREE.MeshBasicMaterial({color:0xE6FF8A});for(let i=0;i<46;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.07),fm);const a=H(i,61)*Math.PI*2,r=7+H(i,62)*9;
    const p=[CX+Math.cos(a)*r,.5+H(i,63)*2.4,CZ+Math.sin(a)*r];scene.add(m);flies.push([m,p,H(i,64)*10]);}}
  /* ---- lights ---- */
  const flameMat=new THREE.MeshBasicMaterial({map:PX.B.flame()});
  const flames=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),i===0?flameMat:new THREE.MeshBasicMaterial({color:[0xE8A33D,0xFFE08A,0xC2452D][i]}));m.position.set(FX,.5,FZ2);scene.add(m);return m;});
  const sparks=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.05),new THREE.MeshBasicMaterial({color:0xFFC060}));scene.add(m);sparks.push(m);}
  const fireL=new THREE.PointLight(0xFF9A3C,1.6,18,1.6);fireL.position.set(CX-3.6,1.4,CZ+.4);scene.add(fireL);
  const lampL=new THREE.PointLight(0xFFC070,.8,9,1.8);lampL.position.set(CX+4.6,1.7,CZ+1.9);scene.add(lampL);
  const spireL=new THREE.PointLight(0xFF4A1E,2.0,60,1.4);spireL.position.set(0,6,FZ+12);scene.add(spireL);
  const moonL=new THREE.PointLight(0x9CB2F0,1.4,150,1.0);moonL.position.set(-18,30,10);scene.add(moonL);
  const rim=new THREE.DirectionalLight(0xB4A6FF,.38);rim.position.set(-10,12,-30);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xFFE2B8,.22);fill.position.set(8,6,20);scene.add(fill);
  /* falling blocks for the collapse (deterministic) */
  const debris=[];{const dm=PX.blockMats('hellbrick');for(let i=0;i<26;i++){const s=.4+H(i,101)*.9;const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),dm);m.visible=false;m.castShadow=true;scene.add(m);
    debris.push([m,(i%2?1:-1)*(2.8+H(i,102)*3.2),FZ+6.5+H(i,103)*6,16+H(i,104)*10,H(i,105)*1.6,H(i,106)*6]);}}
  const GY=3.6;
  const A={pose1:[-3.3,2,0],pose2:[-1.1,2,0],pose3:[1.1,2,0],pose4:[3.3,2,0],
    m1:[-1.8,-6,Math.PI],m2:[-.6,-6.4,Math.PI],m3:[.6,-6.2,Math.PI],m4:[1.8,-5.8,Math.PI],road1:[0,0,Math.PI],road2:[.3,-12,Math.PI],bridge:[.4,-20,Math.PI],
    fire:[CX,CZ],c1:{x:CX-2.4,z:CZ-1.9,yaw:0,sit:true},c2:{x:CX-.8,z:CZ-1.9,yaw:0,sit:true},c3:{x:CX+.8,z:CZ-1.9,yaw:0,sit:true},c4:{x:CX+2.4,z:CZ-1.9,yaw:0,sit:true},
    fifth:{x:CX+3.9,z:CZ-1.9,yaw:0,sit:true},table:[CX,CZ-2.2,0],stand1:[CX-2.4,CZ+5.4,0],stand2:[CX-.8,CZ+5.6,0],stand3:[CX+.8,CZ+5.6,0],stand4:[CX+2.4,CZ+5.4,0],
    ...Object.fromEntries(POSTS.map(([x,z,sd],i)=>['bell'+i,[x-sd*.62,z,0]])),
    p1:[-1.8,-34,Math.PI],p2:[-.6,-34.3,Math.PI],p3:[.6,-34.1,Math.PI],p4:[1.8,-33.8,Math.PI],gate:{x:0,z:FZ+8,yaw:0,y:GY},door:{x:0,z:FZ+6.9,yaw:Math.PI,y:4.0},f1:{x:-1.8,z:FZ+9,yaw:0,y:3.0},f2:{x:-.6,z:FZ+8.6,yaw:0,y:3.2},f3:{x:.7,z:FZ+8.8,yaw:0,y:3.1},f4:{x:1.9,z:FZ+9.2,yaw:0,y:2.9},
    a1:[-4,0,0],a2:[-2,0,0],a3:[0,0,0],a4:[2,0,0],a5:[4,0,0],pony:{x:CX+10.2,z:CZ+3.3,yaw:-1.9},rabbit1:[CX-7,CZ+5,.6],owl1:{x:CX-3.2,z:CZ+6.5,yaw:-.4,y:4.03},stump:[CX+5.8,CZ+4.1,Math.PI],cook:[CX+.5,CZ-4.4,0],firev:[FX+1.2,FZ2+1.3,-.7],deer1:[-14,-6,1.2],raven1:{x:-7,z:-13,yaw:.6,y:5.2},wolf1:[-16,-30,1.0],wolf2:[-18,-28,1.3]};

  return {anchors:A,lampScale:.6,shadowBox:30,sky:{color:0x5A4878,fog:0x6A5080},
    tick(t){let fl=0;(o.flare||[]).forEach(f0=>{const a=t-f0;if(a>=0&&a<1.4)fl=Math.max(fl,Math.sin(Math.min(1,a/.25)*Math.PI/2)*(1-Math.max(0,(a-.25)/1.15)));});
      flames.forEach((m,i)=>{const k=(1+Math.sin(t*(14+i*3)+i)*.2)*(1+fl*.3);m.scale.set((.45-i*.1)*(1+fl*.12),(.85-i*.18)*k,(.45-i*.1)*(1+fl*.2));m.position.y=.4+i*.2*(1+fl*.2);m.rotation.y=t*(1+i)*.6;});
      sparks.forEach((m,i)=>{const ph=(t*.7+i*.137)%1;m.position.set(FX+Math.sin(i*7.1+t)*.35*ph,.5+ph*2.6*(1+fl),FZ2+Math.cos(i*5.3+t)*.35*ph);m.scale.setScalar(1-ph);});
      fireL.intensity=(1.15+Math.sin(t*17)*.18)*(1+fl*.2);lampL.intensity=.8+Math.sin(t*9)*.06;
      spireL.intensity=(o.spireGlow??1)*(2.4+Math.sin(t*1.7)*.5+Math.sin(t*5.3)*.2);
      const dg=(o.doorOffAt!=null&&t>=o.doorOffAt)?0:(o.doorGlow??1);doorM.forEach((m,i)=>{m.visible=dg>.02;m.scale.set(1,1,1);});if(dg<.02)spireL.intensity*=.25;
      {const lit=!(o.fireFrom!=null&&t<o.fireFrom);flames.forEach(m=>m.visible=lit);sparks.forEach(m=>m.visible=lit);if(!lit)fireL.intensity=.12;}
      if(o.bowlsAt)bowls.forEach((g,i)=>{const t0=o.bowlsAt[i];if(t0==null)return;const e=t-t0;g.visible=e>=0;g.position.y=e>=0&&e<.18?.35*(1-e/.18):0;});
      {const on=!(o.crownFrom!=null&&t<o.crownFrom);const k=o.crownFrom!=null&&t>=o.crownFrom?1+Math.max(0,1-(t-o.crownFrom)/.8)*.8:1;crown.forEach(m=>{m.visible=on;m.scale.set(k,k,1);});}
      flies.forEach(([m,p,ph])=>{m.position.set(p[0]+Math.sin(t*.7+ph)*.7,p[1]+Math.sin(t*1.3+ph)*.35,p[2]+Math.cos(t*.6+ph)*.7);m.visible=Math.sin(t*2.2+ph*3)>-.4&&!(o.firefliesUntil!=null&&t>=o.firefliesUntil&&!(o.firefliesFrom!=null&&t>=o.firefliesFrom));});
      clouds.forEach(([m,x0])=>{m.position.x=x0+t*.9;});
      if(bowls[4])bowls[4].visible=!(o.fifthBowlUntil!=null&&t<o.fifthBowlUntil);
      if(STARS&&o.starsFrom!=null)STARS.visible=t>=o.starsFrom;
      BELLS.forEach(b=>{const [a,c]=bellAng(b,t);b.g.rotation.x=a;b.cl.rotation.x=c;});
      debris.forEach(([m,x,z,y0,dl,rot])=>{let e=-1;(o.collapse||[]).forEach(c0=>{if(t>=c0+dl)e=t-c0-dl;});if(e<0){m.visible=false;return;}m.visible=true;const y=Math.max(m.scale.y*.2,y0-4.9*e*e);m.position.set(x,y,z+e*1.2);m.rotation.set(e*rot,e*rot*.7,0);});
    },
    shots:{
      world:{p:[26,7,22],l:[2,12,-50],pp:[17,2.4,20],pl:[3,24,-55]},world2:{p:[-8,7,18],l:[0,10,-62],pp:[-6,9,22],pl:[0,12,-62]},
      wide:{p:[0,6,14],l:[0,1.5,-8],pp:[0,9,18],pl:[0,1.5,-8]},top:{p:[0,40,12],l:[0,0,-22]},
      road:{p:[1.4,1.4,6],l:[0,2.5,-40],pp:[1.2,1.7,9],pl:[0,3,-40]},road_low:{p:[.4,.5,2],l:[0,3,-40],pp:[.4,.6,3.5],pl:[0,3.5,-40]},
      spire:{p:[0,4,-30],l:[0,22,-70],pp:[0,3,-24],pl:[0,26,-70]},spire_close:{p:[0,5,-52],l:[0,12,-70],pp:[0,5,-47],pl:[0,15,-70]},
      camp_wide:{p:[CX+.6,2.2,CZ+7.5],l:[CX+.6,1.2,CZ-2.6],pp:[CX+.6,2.4,CZ+9.6],pl:[CX+.6,1.4,CZ-2.6]},
      camp_table:{p:[CX+.7,1.9,CZ+3.6],l:[CX+.7,1.0,CZ-3.4],pp:[CX+.7,2.2,CZ+5.6],pl:[CX+.7,1.0,CZ-3.0]},
      camp_fire:{p:[CX-.9,1.25,CZ+3.3],l:[CX-3.4,.85,CZ-1.3],pp:[CX-1.1,1.3,CZ+3.9],pl:[CX-3.4,.85,CZ-1.3]},
      flash1:{p:[4,2.6,-40],l:[0,3.4,-58],pp:[3.2,2.4,-43],pl:[0,3.4,-58]},flash2:{p:[2.4,5.0,-56.0],l:[0,5.2,-64.5],pp:[1.9,5.0,-57.4],pl:[0,5.2,-64.5]},flash3:{p:[.8,3.1,-25.5],l:[0,5.2,-62],pp:[.7,2.9,-27.5],pl:[0,5.6,-62]},behind:{p:[CX+.6,3.4,CZ+5.6],l:[CX-2.6,6.5,-50],pp:[CX+.5,3.1,CZ+4.2],pl:[CX-2.6,7,-50]},
      cover:{p:[CX+.75,2.4,CZ+13.2],l:[CX+.75,1.55,CZ-1.9],pp:[CX+.75,2.4,CZ+13.2],pl:[CX+.75,1.55,CZ-1.9]},
      aerial:{p:[CX+16,17,CZ+26],l:[-2,5,-42],pp:[CX+10,22,CZ+30],pl:[-1,6,-42]},vista:{p:[1.6,3.2,24],l:[0,9,-60],pp:[1.2,3.6,26],pl:[0,12,-60]},
      bridge_s:{p:[3.2,2.0,-13.2],l:[0,.5,-20.5],pp:[3,2.4,-12.4],pl:[0,.5,-20.5]},ruins:{p:[-.6,2.3,-4.6],l:[-7.2,2.2,-13.4],pp:[-2,2.1,-7],pl:[-7.4,2.6,-13.4]},
      props:{p:[CX-2.6,2.4,CZ+3.2],l:[CX-1.6,.6,CZ-2.6],pp:[CX-2.4,2.9,CZ+4.6],pl:[CX-1.4,.6,CZ-2.6]},tents:{p:[CX+1.5,2.2,CZ+3],l:[CX+4,1,CZ-6],pp:[CX+1.5,2.6,CZ+5],pl:[CX+4,1,CZ-6]},
      bowl:{p:[CX+1.5,2.75,CZ+0.6],l:[CX+1.7,0.95,CZ-3.7],pp:[CX+1.6,2.35,CZ-0.5],pl:[CX+1.8,1.0,CZ-3.7]},
      camp_empty:{p:[CX+3.6,1.3,CZ+2.4],l:[CX+3.6,.9,CZ-2.6],pp:[CX+3.4,1.4,CZ+3.2],pl:[CX+3.4,.9,CZ-2.6]},
      camp_two:{p:[CX,1.3,CZ+2.8],l:[CX,1.0,CZ-1.9],pp:[CX,1.35,CZ+3.6],pl:[CX,1.0,CZ-1.9]},
      cu_vera:{p:[CX-2.2,1.45,CZ+2.3],l:[CX-2.4,1.0,CZ-1.9],pp:[CX-2.2,1.5,CZ+2.9],pl:[CX-2.4,.95,CZ-1.9]},
      cu_vera_s:{p:[CX-2.2,2.0,CZ+2.3],l:[CX-2.4,1.55,CZ-1.9],pp:[CX-2.2,2.05,CZ+2.9],pl:[CX-2.4,1.5,CZ-1.9]},
      cu_sael:{p:[CX-.6,1.45,CZ+2.3],l:[CX-.8,1.0,CZ-1.9],pp:[CX-.6,1.5,CZ+2.9],pl:[CX-.8,.95,CZ-1.9]},
      cu_sael_s:{p:[CX-.6,2.0,CZ+2.3],l:[CX-.8,1.55,CZ-1.9],pp:[CX-.6,2.05,CZ+2.9],pl:[CX-.8,1.5,CZ-1.9]},
      cu_brokk:{p:[CX+.9,1.1,CZ+1.8],l:[CX+.8,.8,CZ-1.9],pp:[CX+.9,1.15,CZ+2.4],pl:[CX+.8,.75,CZ-1.9]},
      cu_brokk_s:{p:[CX+.9,1.5,CZ+1.8],l:[CX+.8,1.2,CZ-1.9],pp:[CX+.9,1.55,CZ+2.4],pl:[CX+.8,1.15,CZ-1.9]},
      cu_edric:{p:[CX+2.2,1.45,CZ+2.3],l:[CX+2.4,1.0,CZ-1.9],pp:[CX+2.2,1.5,CZ+2.9],pl:[CX+2.4,.95,CZ-1.9]},
      cu_edric_s:{p:[CX+2.2,2.05,CZ+2.3],l:[CX+2.4,1.6,CZ-1.9],pp:[CX+2.2,2.1,CZ+2.9],pl:[CX+2.4,1.55,CZ-1.9]},
      hero1:{p:[-1.6,1.7,6.4],l:[-3.3,1.4,2],pp:[-2.4,1.8,7.2],pl:[-3.3,1.35,2]},hero2:{p:[.6,1.5,6.2],l:[-1.1,1.25,2],pp:[0,1.6,7],pl:[-1.1,1.2,2]},
      hero3:{p:[2.4,1.3,6.0],l:[1.1,1.55,2],pp:[1.9,1.4,6.8],pl:[1.1,1.6,2]},hero4:{p:[4.6,1.0,5.0],l:[3.3,.85,2],pp:[4.2,1.1,5.8],pl:[3.3,.8,2]},
      crown2:{p:[0,24,-44],l:[0,62,-72],pp:[0,22,-42],pl:[0,60,-72]},crown:{p:[0,7,-34],l:[0,56,-72],pp:[0,6,-30],pl:[0,52,-72]},gate:{p:[0,4.6,-52],l:[0,5.5,-62],pp:[0,5,-50],pl:[0,6,-62]}}};
};
SETS['spire'].shadowBox=30;SETS['spire'].pbr=true;

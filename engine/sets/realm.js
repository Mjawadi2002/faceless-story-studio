/* set: realm. A fantasy valley: meadow in front (hero marks), a path north over a river bridge, a small village on the left,
   pine forests on both sides, and far to the north a dark fortress on a scorched plain with lava cracks and mountains behind.
   Lava and torches flicker (tick, deterministic).
   Anchors: pose1..pose4 (hero marks, facing the camera), m1..m4 (marching marks, further up the path), path1 path2, bridge,
            village, gate (in front of the fortress, facing south), gate_back
   Shots:   world world2 (high sweep), witch witch2, elf elf2, knight knight2, dwarf dwarf2 (close-ups, 2 = slight push-in),
            march_low march_low2 (behind the group, low), march_wide, gate gate_close, wide, top */
SETS['realm']=function(ctx){
  const {scene,VX}=ctx,{K,Bld}=VX;
  /* setOptions: camp (build the night camp on the east meadow), clear [[x0,x1,z0,z1],...] (no trees/rocks there), fireFlare [t...], bed5Until t */
  const CX=12,CZ=1.5,o=ctx.opts||{},CAMP=!!o.camp,inClear=(x,z)=>(CAMP&&x>6.5&&x<18.5&&z>-4.5&&z<17)||(o.clear||[]).some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]);const S=new Bld(),L=new Bld();
  const GR=0x6FA467,GR2=0x5E9659,DARK=0x2E2628,ASH=0x4A3E3E,STONE=0x3A3436,STONE2=0x4C4446;
  /* ground: meadow (south) blending to scorched plain (north) */
  S.box(160,.3,70,0,-.3,10,GR,true);
  for(let i=0;i<10;i++)S.box(160,.3,4,0,-.3-i*.001,-25-i*4,[GR2,0x6E7A4E,0x6A6248,0x5A4E44,0x4E4240,ASH,0x3E3436,DARK,DARK,DARK][i],true);
  S.box(160,.3,60,0,-.31,-90,DARK,true);
  for(let i=0;i<40;i++){const x=(Kit.h(i,11)-.5)*60,z=(Kit.h(i,12)-.5)*40+2;if(Math.abs(x)<5&&z>-6)continue;S.box(.5,.04,.5,x,.0,z,Kit.h(i,13)>.5?0x86B874:0x5E9659,true);}   /* grass tufts */
  /* path: meadow -> bridge -> plain -> fortress */
  for(let i=0;i<60;i++){const z=6-i*.9,x=Math.sin(i*.21)*1.2*(i<20?.5:1);S.box(1.9,.02,1.1,x,.02,z,i<34?K.sand:0x6A5A4E,true);}
  /* river + bridge */
  S.box(160,.06,3.6,0,-.02,-14,0x4F8FB4,true);S.box(160,.22,.4,0,0,-12.1,0x8A938C,true);S.box(160,.22,.4,0,0,-15.9,0x8A938C,true);
  S.box(3.2,.22,4.6,.4,.12,-14,K.wood);for(let i=0;i<9;i++)S.box(3.2,.06,.4,.4,.34,-16.1+i*.52,K.woodD);
  [-1,1].forEach(d=>{S.box(.14,.9,4.6,.4+d*1.55,.3,-14,K.woodD);for(let i=0;i<4;i++)S.box(.2,1.1,.2,.4+d*1.55,0,-16.1+i*1.4,K.woodD);});
  /* village (west) */
  [[-18,2,0xE7D9B5,0xA8452D],[-21.5,-2,0xF1E3BF,0x6B4528],[-17,-5,0xE7D9B5,0x1E4D3B]].forEach(([x,z,w,r])=>{
    S.box(3.4,2.2,3,x,0,z,w);S.box(.9,1.3,.1,x,0,z+1.52,K.woodD);S.box(.7,.6,.1,x-1,1,z+1.52,0x2B2224);
    for(let i=0;i<4;i++)S.box(3.8-i*.95,.42,3.4,x,2.2+i*.42,z,r);S.box(.5,1.2,.5,x+1,2.6,z-.6,0x8A6A55);});
  /* forests */
  for(let i=0;i<120;i++){const x=(Kit.h(i,1)-.5)*90,z=(Kit.h(i,2)-.5)*50-6;
    if((Math.abs(x)<7&&z>-20)||(x<-13&&x>-25&&z>-8&&z<6)||(z>-16.5&&z<-11.5)||inClear(x,z))continue;
    if(Kit.h(i,3)>.3)Kit.pine(S,x,z,.9+Kit.h(i,4)*1.1);else Kit.tree(S,x,z,1+Kit.h(i,4)*.8);}
  for(let i=0;i<18;i++){const x=(Kit.h(i,7)-.5)*36,z=(Kit.h(i,8)-.5)*14-2;if(Math.abs(x)<5||inClear(x,z))continue;Kit.rock(S,x,z,.5+Kit.h(i,9)*.8);}
  /* scorched plain: dead trees, broken rocks, lava cracks (basic, glowing) */
  for(let i=0;i<26;i++){const x=(Kit.h(i,21)-.5)*60,z=-24-Kit.h(i,22)*20;if(Math.abs(x)<4)continue;S.box(.25,1.6+Kit.h(i,23)*1.2,.25,x,0,z,0x2A2222);S.box(.9,.15,.15,x+.3,1.3,z,0x2A2222);}
  for(let i=0;i<34;i++){const x=(Kit.h(i,31)-.5)*50,z=-28-Kit.h(i,32)*22,w=.8+Kit.h(i,33)*2.4;if(Math.abs(x)<3.5&&z>-38)continue;L.box(w,.03,.18,x,.01,z,i%3?0xFF5A1F:0xFFB03A,true);}
  /* fortress on the north ridge */
  const FZ=-48;
  S.box(30,2.4,10,0,0,FZ-2,STONE);                                         /* ridge */
  S.box(16,7,6,0,2.4,FZ-3,STONE);S.box(16,.8,6.6,0,9.4,FZ-3,STONE2);        /* keep */
  for(let i=0;i<8;i++)S.box(1,1,6.6,-7.5+i*2.15,10.2,FZ-3,STONE2);          /* crenels */
  [[-9,FZ-2,15],[9,FZ-2,15],[-4,FZ-5,19],[4,FZ-5,19],[0,FZ-6,23]].forEach(([x,z,h])=>{S.box(3.2,h,3.2,x,0,z,STONE);S.box(3.8,.7,3.8,x,h,z,STONE2);for(let i=0;i<4;i++)S.box(4.2-i*1.05,1,4.2-i*1.05,x,h+.7+i,z,0x241E20);});
  L.box(5,5.4,.4,0,2.4,FZ,0xC8461C,true);L.box(3.6,4.4,.42,0,2.4,FZ,0xFF8A3A,true);S.box(5.8,.6,.6,0,7.8,FZ,STONE2);       /* gate */
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)L.box(.6,.9,.1,-6+i*3,4.6+j*2.6,FZ-.01,0xFF6A2A,true);   /* lit windows */
  [[-9,14],[9,14],[-4,17],[4,17],[0,21]].forEach(([x,h])=>L.box(.6,1,.1,x,h-3,FZ+(x===0?-4.4:Math.abs(x)===4?-3.4:-.4),0xFF6A2A,true));
  /* steps up to the gate platform where the king stands */
  for(let i=0;i<6;i++)S.box(8,.4,1,0,i*.4,FZ+7-i*1,STONE2);S.box(10,2.4,5,0,0,FZ+2.6,STONE);
  /* mountains behind */
  for(let i=0;i<9;i++){const x=-60+i*15,h=14+Kit.h(i,41)*14,z=-72-Kit.h(i,42)*8;for(let j=0;j<5;j++)S.box(18-j*3.4,h/5,12-j*2,x,j*h/5,z,j<4?0x3B3236:0x5A4E52);}
  /* night camp on the east meadow: fire, two log seats, five bedrolls in a row (the fifth is cape red), packs */
  let mB5=null,flames=[],campL=null;
  if(CAMP){
  S.box(1.5,.12,1.5,CX,0,CZ,0x55524C);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;S.box(.34,.22,.34,CX+Math.cos(a)*.78,0,CZ+Math.sin(a)*.78,0x8A938C);}
  S.box(1,.13,.13,CX,.12,CZ,K.woodD);S.box(.13,.13,1,CX,.24,CZ,K.woodD);
  S.box(.5,.48,2.2,CX-2.3,0,CZ+.2,K.woodD);S.box(.5,.48,2.2,CX+2.3,0,CZ+.2,K.woodD);S.box(3.4,.48,.5,CX,0,CZ-2.1,K.woodD);
  const BED=[[0x6B5A7A,0x8A7A9A],[0x4E6B47,0x6E8B67],[0x5C6670,0x7C8690],[0x7B5033,0x9B7053]];
  BED.forEach(([c,p],i)=>{const x=CX-3+i*1.5;S.box(.9,.1,1.9,x,0,CZ+3.2,c);S.box(.9,.2,.34,x,.1,CZ+2.45,p);});
  [[CX-4.2,CZ+1.4],[CX+4.4,CZ-.6],[CX-3.6,CZ-1.6]].forEach(([x,z],i)=>{S.box(.55,.5,.4,x,0,z,i%2?0x6B4528:0x7B5033);S.box(.58,.1,.43,x,.5,z,0x4A3426);});
  const bed5=new Bld();bed5.box(.9,.1,1.9,CX+3,0,CZ+3.2,0x5A0E12);bed5.box(.9,.2,.34,CX+3,.1,CZ+2.45,0x7A1A1E);bed5.box(.9,.02,.08,CX+3,.11,CZ+3.6,0x3A080C);
  mB5=bed5.mesh();scene.add(mB5);
  flames=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:[0xE8A33D,0xF5C979,0xC2452D][i]}));m.position.set(CX,.5,CZ);scene.add(m);return m;});
  campL=new THREE.PointLight(0xFF9A3C,1.5,15,1.8);campL.position.set(CX,1.1,CZ);scene.add(campL);
  }
  const mS=S.mesh();scene.add(mS);const mL=L.mesh(true);scene.add(mL);
  /* light */
  const lava=new THREE.PointLight(0xFF4A1A,2.0,24,1.6);lava.position.set(0,2,FZ+22);scene.add(lava);
  const gateL=new THREE.PointLight(0xFF9A4A,.9,12,2);gateL.position.set(0,5,FZ+1.2);scene.add(gateL);
  const torches=[-3,3].map(x=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.5,.3),new THREE.MeshBasicMaterial({color:0xFFB03A}));m.position.set(x,5.6,FZ+3.2);scene.add(m);
    const p=new THREE.Mesh(new THREE.BoxGeometry(.18,2,.18),new THREE.MeshLambertMaterial({color:0x2A2222}));p.position.set(x,4.4,FZ+3.2);scene.add(p);return m;});
  const GY=2.4;   /* king platform height */
  const A={pose1:[-3.3,2,0],pose2:[-1.1,2,0],pose3:[1.1,2,0],pose4:[3.3,2,0],
    m1:[-1.8,-6,Math.PI],m2:[-.6,-6.4,Math.PI],m3:[.6,-6.2,Math.PI],m4:[1.8,-5.8,Math.PI],
    path1:[0,0,Math.PI],path2:[.3,-9,Math.PI],bridge:[.4,-14,Math.PI],village:[-18,5,0],
    gate:{x:0,z:FZ+3.2,yaw:0,y:GY},gate_back:{x:0,z:FZ+1,yaw:0,y:GY},
    /* camp (east meadow) */
    fire:[CX,CZ],camp1:{x:CX-2.3,z:CZ+.2,yaw:Math.PI/2,sit:true},camp2:{x:CX-.85,z:CZ-2.1,yaw:0,sit:true},camp3:{x:CX+.85,z:CZ-2.1,yaw:0,sit:true},camp4:{x:CX+2.3,z:CZ+.2,yaw:-Math.PI/2,sit:true},
    bed5:{x:CX+4.15,z:CZ+3.3,yaw:-Math.PI/2,y:-.3},stand1:[CX-2.4,CZ+5.4,0],stand2:[CX-.8,CZ+5.6,0],stand3:[CX+.8,CZ+5.6,0],stand4:[CX+2.4,CZ+5.4,0],
    /* flashback line-up, five across */
    line1:[-3.2,2,0],line2:[-1.6,2,0],line3:[0,2,0],line4:[1.6,2,0],line5:[3.2,2,0],
    /* the road: far side of the bridge, and the scorched plain */
    q1:[.4,-19,Math.PI],q2:[.4,-20.3,Math.PI],q3:[.4,-21.6,Math.PI],q4:[.4,-22.9,Math.PI],
    p1:[-1.8,-28,Math.PI],p2:[-.6,-28.3,Math.PI],p3:[.6,-28.1,Math.PI],p4:[1.8,-27.8,Math.PI]};
  return {anchors:A,lampScale:.6,shadowBox:24,sky:{color:0x4A3B57,fog:0x4A3B57},
    tick(t){const k=1+Math.sin(t*2.3)*.12+Math.sin(t*7.1)*.06;lava.intensity=2.2*k;gateL.intensity=.85+Math.sin(t*11)*.15;
      torches.forEach((m,i)=>{const s=1+Math.sin(t*(13+i*3)+i)*.18;m.scale.set(1,s,1);});
      let fl=0;(o.fireFlare||[]).forEach(f0=>{const a=t-f0;if(a>=0&&a<1.4)fl=Math.max(fl,Math.sin(Math.min(1,a/.25)*Math.PI/2)*(1-Math.max(0,(a-.25)/1.15)));});
      flames.forEach((m,i)=>{const k=(1+Math.sin(t*(14+i*3)+i)*.2)*(1+fl*1.6);m.scale.set((.38-i*.09)*(1+fl*.5),(.75-i*.16)*k,(.38-i*.09)*(1+fl*.5));m.position.y=.38+i*.2*(1+fl);});
      if(campL)campL.intensity=(1.4+Math.sin(t*17)*.25)*(1+fl*1.4);
      if(mB5)mB5.visible=!(o.bed5Until!=null&&t>=o.bed5Until);},
    shots:{
      world:{p:[-16,13,20],l:[0,1,-26],pp:[-12,18,24],pl:[0,1,-24]},
      world2:{p:[-6,10,15],l:[0,2,-30],pp:[-4,14,19],pl:[0,2,-30]},
      wide:{p:[0,6,14],l:[0,1.5,-8],pp:[0,9,17],pl:[0,1.5,-8]},
      top:{p:[0,30,10],l:[0,0,-18]},
      witch:{p:[-1.6,1.7,6.4],l:[-3.3,1.4,2],pp:[-2.4,1.8,7.2],pl:[-3.3,1.35,2]},
      witch2:{p:[-2.0,1.6,5.4],l:[-3.3,1.45,2],pp:[-2.7,1.7,6.2],pl:[-3.3,1.4,2]},
      elf:{p:[.6,1.5,6.2],l:[-1.1,1.25,2],pp:[0,1.6,7],pl:[-1.1,1.2,2]},
      elf2:{p:[.2,1.45,5.2],l:[-1.1,1.3,2],pp:[-.3,1.55,6],pl:[-1.1,1.25,2]},
      knight:{p:[2.4,1.1,6.0],l:[1.1,1.55,2],pp:[1.9,1.2,6.8],pl:[1.1,1.6,2]},
      knight2:{p:[2.1,1.0,5.0],l:[1.1,1.7,2],pp:[1.7,1.1,5.8],pl:[1.1,1.7,2]},
      dwarf:{p:[4.6,1.0,5.0],l:[3.3,.85,2],pp:[4.2,1.1,5.8],pl:[3.3,.8,2]},
      dwarf2:{p:[4.3,.95,4.2],l:[3.3,.9,2],pp:[4.0,1.0,5.0],pl:[3.3,.85,2]},
      march_low:{p:[.4,1.3,9.0],l:[0,2.2,-40],pp:[.3,1.6,11.5],pl:[0,2.8,-40]},
      march_low2:{p:[.2,1.4,4.6],l:[0,2.6,-40],pp:[.2,1.7,7.0],pl:[0,3.2,-40]},
      march_wide:{p:[-8,4,0],l:[0,1,-8]},
      camp_beds:{p:[CX+4.6,1.3,CZ+6.4],l:[CX+1,.3,CZ+3],pp:[CX+4.2,1.6,CZ+7.4],pl:[CX+1.2,.3,CZ+3]},
      camp_beds2:{p:[CX+3.8,1.0,CZ+5.2],l:[CX+1.6,.3,CZ+3],pp:[CX+3.6,1.3,CZ+6.2],pl:[CX+1.8,.3,CZ+3]},
      camp_wide:{p:[CX,3.2,CZ+9.5],l:[CX,.8,CZ],pp:[CX,4.6,CZ+12],pl:[CX,.8,CZ]},
      camp_bran:{p:[CX+2.2,1.1,CZ+5.6],l:[CX+3.7,.5,CZ+3.3],pp:[CX+2.4,1.3,CZ+6.6],pl:[CX+3.7,.5,CZ+3.3]},
      camp_two:{p:[CX+1.5,1.6,CZ+4.5],l:[CX-1.6,.9,CZ-1],pp:[CX+2,1.8,CZ+6],pl:[CX-1.6,.9,CZ-1]},
      camp_fire:{p:[CX,1.2,CZ+3.6],l:[CX,.7,CZ],pp:[CX,1.4,CZ+4.4],pl:[CX,.7,CZ]},
      camp_dawn:{p:[CX,1.7,CZ+12],l:[CX,1.2,CZ+5],pp:[CX,2.2,CZ+14.5],pl:[CX,1.3,CZ+5]},
      camp_oswin:{p:[CX+1.2,1.3,CZ+8.6],l:[CX+.8,1.5,CZ+5.6],pp:[CX+1,1.4,CZ+9.4],pl:[CX+.8,1.5,CZ+5.6]},
      camp_ilo:{p:[CX-.9,1.25,CZ+8.4],l:[CX-.8,1.35,CZ+5.6],pp:[CX-.9,1.35,CZ+9.2],pl:[CX-.8,1.35,CZ+5.6]},
      camp_pack:{p:[CX+4.4,1.2,CZ+8.6],l:[CX+2.4,.8,CZ+5.4],pp:[CX+4,1.4,CZ+9.6],pl:[CX+2.4,.8,CZ+5.4]},
      lineup:{p:[0,2.0,10],l:[0,1.2,2],pp:[0,2.2,13.5],pl:[0,1.4,2]},
      corin_walk:{p:[1.0,1.5,6.5],l:[0,1.5,-12],pp:[.9,1.7,8.5],pl:[0,1.6,-12]},
      bridge_a:{p:[1.6,1.5,-2.5],l:[.2,1.2,-20],pp:[1.4,1.8,-.5],pl:[.2,1.3,-20]},
      bridge_b:{p:[1.4,1.6,-9],l:[.2,1.4,-30],pp:[1.2,1.9,-7.5],pl:[.2,1.5,-30]},
      plain:{p:[-1.6,2.6,-20.5],l:[.2,2.2,-42],pp:[-.8,2.6,-21],pl:[.3,2.5,-42]},
      ilo_plain:{p:[2.6,1.4,-31],l:[-.9,1.3,-29.6],pp:[2.9,1.45,-31.2],pl:[-.6,1.3,-29.7]},
      bran_plain:{p:[1.6,1.0,-30.2],l:[1.8,.9,-27.8],pp:[1.6,1.05,-30.7],pl:[1.8,.9,-27.8]},
      gate:{p:[0,3.4,FZ+16],l:[0,4.2,FZ+3],pp:[0,3.6,FZ+19],pl:[0,4.6,FZ+3]},
      gate_close:{p:[0,4.4,FZ+9.6],l:[0,5,FZ+3.2],pp:[0,4.6,FZ+11.6],pl:[0,5,FZ+3.2]}}};
};
SETS['realm'].shadowBox=24;

/* set: office. Open-plan office cut-away: four desks with monitors, whiteboard, meeting table, glass wall with skyline, plant, water cooler.
   Anchors: door, desk1..desk4 (sit), boss_desk (sit), board, cooler, meeting1..meeting4 (sit), mid, front */
SETS['office']=function(ctx){
  const {scene,VX}=ctx,{K,Bld,signTex,plane}=VX;const S=new Bld(),G=new Bld();
  S.box(60,.3,40,0,-.3,0,K.stone,true);
  for(let i=-9;i<9;i++)for(let j=-6;j<5;j++)S.box(1,.1,1,i+.5,0,j+.5,(i+j)&1?0xC7CCC4:0xD3D8CF,true);
  S.box(18.4,4.6,.4,0,0,-6.2,0xE9ECE6);S.box(.4,4.6,11.4,-9.2,0,-.5,0xE9ECE6);S.box(.4,4.6,11.4,9.2,0,-.5,0xE9ECE6);
  /* skyline window */
  G.box(8,2.6,.1,-3,2.2,-5.98,0xBFE3D4,true);for(let i=0;i<9;i++)S.box(.7+(i%3)*.2,.8+Kit.h(i,5)*1.6,.1,-6.6+i*.9,.9+0,-5.9,[0x9FB3A9,0x8CA39A,0xB4C4BA][i%3]);S.box(8.2,.1,.2,-3,.9,-5.95,K.ink);
  /* whiteboard */
  S.box(3.4,1.8,.1,5.6,1.6,-5.95,K.ink);G.box(3.2,1.6,.05,5.6,1.6,-5.9,0xF6F7F4,true);G.box(1,.08,.02,4.9,2.2,-5.86,K.f,true);G.box(1.6,.08,.02,5.2,1.9,-5.86,K.danger,true);G.box(1.2,.08,.02,5,1.6,-5.86,K.am,true);
  const A={door:[-8,4,Math.PI/2],board:[5.6,-4.6,Math.PI],cooler:[8,-3,Math.PI],mid:[0,2,Math.PI],front:[0,4,Math.PI]};
  [[-6,-3],[-2,-3],[-6,1],[-2,1]].forEach(([x,z],i)=>{
    S.box(2.2,.1,1.1,x,1.0,z,K.wood);S.box(.1,1.0,1,x-1,0,z,K.woodD);S.box(.1,1.0,1,x+1,0,z,K.woodD);
    S.box(.9,.55,.05,x,1.3,z-.3,K.ink);G.box(.8,.45,.02,x,1.35,z-.27,K.mint,true);S.box(.2,.3,.1,x,1.1,z-.3,K.ink);
    Kit.chairZ(S,x,z+1.0,1);A['desk'+(i+1)]={x,z:z+1.0,yaw:Math.PI,sit:true};
  });
  /* boss desk + meeting table */
  S.box(2.6,.12,1.2,3.6,1.0,-3.8,K.woodD);S.box(.12,1,1.1,2.4,0,-3.8,K.fd);S.box(.12,1,1.1,4.8,0,-3.8,K.fd);S.box(1,.6,.05,3.6,1.35,-4.1,K.ink);G.box(.9,.5,.02,3.6,1.4,-4.07,K.mint,true);Kit.chairZ(S,3.6,-2.8,1,K.f);A.boss_desk={x:3.6,z:-2.8,yaw:Math.PI,sit:true};
  S.box(3.2,.12,1.6,4.8,.9,2.4,K.wood);S.box(.2,.9,.2,4.8,0,2.4,K.woodD);
  [[3.9,1.3,0],[5.7,1.3,0],[3.9,3.5,Math.PI],[5.7,3.5,Math.PI]].forEach(([x,z,yaw],i)=>{Kit.chairZ(S,x,z,yaw?-1:1);A['meeting'+(i+1)]={x,z,yaw:yaw?0:Math.PI,sit:true};});
  S.box(.7,1.4,.7,8,0,-3.8,0xDDE7E3);S.box(.5,.5,.5,8,1.4,-3.8,0x7DB8E8);
  Kit.plant(S,-8.2,-5,1.2,K.fd);Kit.plant(S,8.4,3,1,K.danger);
  Kit.pendant(S,G,-4,3.2,-1,0xE9ECE6);Kit.pendant(S,G,4.8,3.2,2.4,0xE9ECE6);
  const mS=S.mesh(),mG=G.mesh(true);mG.material=new THREE.MeshBasicMaterial({color:0xDDEBE4});mG.castShadow=false;scene.add(mS,mG);
  return {anchors:A,lampScale:.9,shadowBox:14,shots:{
    wide:{p:[0,6.6,12.5],l:[0,1.1,-1.5],pp:[0,11,11],pl:[0,.5,-1.5]},desks:{p:[-4,3.4,6],l:[-4,1.2,-1]},board:{p:[3,3,2],l:[5.6,1.6,-5.9]},boss:{p:[1,3,.6],l:[3.6,1.2,-3.8]},
    meeting:{p:[8.5,3.4,6],l:[4.8,1,2.4]},top:{p:[0,15,3],l:[0,0,-1.5]},low:{p:[-3,1.1,6],l:[-3,1.4,-1]},door:{p:[-2,3,8],l:[-8,1.3,4]}}};
};
SETS['office'].shadowBox=14;

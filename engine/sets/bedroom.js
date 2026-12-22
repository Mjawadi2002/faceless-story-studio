/* set: bedroom. Cut-away room: bed, desk, window, wardrobe, rug, lamp. Night-friendly (lampScale 1.3).
   Anchors: door, bed_side, bed (sit on the bed edge), pillow (lie: use state "sleep", y set by the anchor), desk_seat (sit), window, wardrobe, mid */
SETS['bedroom']=function(ctx){
  const {scene,VX}=ctx,{K,Bld}=VX;const S=new Bld(),G=new Bld();
  S.box(60,.3,40,0,-.3,0,K.stone,true);
  for(let i=-6;i<6;i++)for(let j=-5;j<4;j++)S.box(1,.1,1,i+.5,0,j+.5,(i+j)&1?0xC99A62:0xBB8C55,true);
  S.box(12.4,4.4,.4,0,0,-5.2,K.cream);S.box(12.4,.5,.44,0,0,-5.18,K.woodD);
  S.box(.4,4.4,9.6,-6.2,0,-.4,K.cream);S.box(.4,4.4,9.6,6.2,0,-.4,K.cream);
  Kit.window(S,G,-2.6,2.2,-4.92,2.6,1.8);
  /* moon / sun disc seen through the window */
  G.box(.6,.6,.05,-2.2,2.6,-4.9,0xFFF6E3,true);
  /* bed */
  S.box(2.6,.5,3.4,2.6,0,-3,K.woodD);S.box(2.4,.35,3.2,2.6,.5,-3,K.bone);S.box(2.4,.38,2.0,2.6,.7,-2.4,K.f);S.box(1.5,.2,.7,2.6,.85,-4.3,K.bone);S.box(2.6,1.3,.2,2.6,0,-4.8,K.woodD);
  /* nightstand + lamp */
  S.box(.8,.7,.7,.9,0,-4.4,K.wood);Kit.pendant(S,G,.9,3.4,-4.4,K.am);
  S.box(.14,.5,.14,.9,.7,-4.4,K.ink);G.box(.4,.3,.4,.9,1.2,-4.4,0xFFE9B8,true);
  /* desk + chair + laptop */
  S.box(2.4,.1,.9,-3.6,1.0,-4.4,K.wood);S.box(.1,1.0,.8,-4.7,0,-4.4,K.woodD);S.box(.1,1.0,.8,-2.5,0,-4.4,K.woodD);
  S.box(.8,.04,.55,-3.6,1.1,-4.3,K.ink);S.box(.8,.55,.04,-3.6,1.12,-4.6,K.ink);G.box(.7,.45,.02,-3.6,1.18,-4.57,K.mint,true);
  Kit.chairZ(S,-3.6,-3.4,1);
  /* wardrobe, rug, plant, shelf */
  S.box(2.2,3.4,.9,5,0,-.2,K.woodD);S.box(.04,3,.02,5,.2,.28,K.ink);S.box(.12,.4,.1,4.8,1.6,.3,K.am);S.box(.12,.4,.1,5.2,1.6,.3,K.am);
  Kit.rug(S,0,.5,4.2,3,K.f,K.cream);Kit.plant(S,-5.4,-1,.9,K.danger);
  S.box(2,.1,.5,-5.8,2.4,-3,K.woodD);for(let i=0;i<5;i++)S.box(.22,.4,.3,-6.2+i*.3,2.5,-3,[K.am,K.mint,K.f,K.danger,K.bone][i]);
  const mS=S.mesh(),mG=G.mesh(true);mG.material=ctx.winMat;mG.castShadow=false;scene.add(mS,mG);
  const A={door:[-5.4,3.2,Math.PI/2],mid:[0,1.2,Math.PI],bed_side:[.8,-2.4,-Math.PI/2],bed:{x:2.6,z:-1.5,yaw:Math.PI,sit:true},pillow:{x:2.6,z:-3.0,yaw:0,y:.85},desk_seat:{x:-3.6,z:-3.4,yaw:Math.PI,sit:true},window:[-2.6,-3.8,Math.PI],wardrobe:[5,1.2,Math.PI],front:[0,3,Math.PI]};
  return {anchors:A,lampScale:1.3,shadowBox:14,shots:{
    wide:{p:[0,6.2,12],l:[0,1.2,-1.8],pp:[0,9.5,10],pl:[0,.5,-1.8]},
    bed:{p:[6,4,3.5],l:[2.6,.9,-3]},desk:{p:[-1,3.4,2.4],l:[-3.6,1.3,-4.3]},window:{p:[-.4,3,0],l:[-2.6,2.2,-4.9]},
    top:{p:[0,14,3],l:[0,0,-1.5]},door:{p:[-2,3,6],l:[-5.4,1.4,3]},low:{p:[1,1.2,5],l:[2.6,1,-3]}}};
};
SETS['bedroom'].shadowBox=14;

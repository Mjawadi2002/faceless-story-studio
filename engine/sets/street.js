/* set: street. A small street seen from the pavement: three shop fronts at the back, road in front, bench, trees, lamp posts, a car.
   Options: { "shops": ["BAKERY","COFFEE","BOOKS"] }  Anchors: left, mid, right, bench (seat), curb, door1..door3, road_l, road_r, crosswalk */
SETS['street']=function(ctx){
  const {scene,VX,opts}=ctx,{K,Bld,signTex,plane}=VX;
  const S=new Bld(),G=new Bld();
  S.box(120,.3,60,0,-.3,0,K.stone,true);
  S.box(120,.04,7,0,0,9,K.asph,true);for(let x=-56;x<56;x+=4)S.box(1.8,.02,.22,x,.04,9,K.bone,true);
  S.box(120,.16,.34,0,0,5.4,K.bone,true);S.box(120,.16,.34,0,0,12.6,K.stone,true);
  for(let i=-10;i<10;i++)for(let j=0;j<4;j++)if((i+j)%2)S.box(2,.02,.95,i*2+1,0,-1+j*.95+.45,0xE7EBE2,true);
  for(let j=0;j<7;j++)S.box(.9,.02,5.6,-4+j*1.4,.05,9,K.bone,true);
  const names=opts.shops||['BAKERY','COFFEE','BOOKS'],cols=[K.am,K.f,K.danger],walls=[K.sand,K.mint,K.cream],A={};
  names.forEach((nm,i)=>{
    const cx=-8+i*8;
    S.box(7.2,6+(i%2),5,cx,0,-6.5,walls[i%3]);S.box(7.2,.9,.2,cx,0,-3.95,K.f);
    G.box(4.6,1.7,.1,cx+.9,1.4,-3.93,0xBFE3D4,true);S.box(.12,1.7,.16,cx+.9,1.4,-3.9,K.woodD);
    S.box(1.2,2.4,.2,cx-2.2,0,-3.95,K.woodD);G.box(.7,1.6,.1,cx-2.2,.4,-3.85,0xBFE3D4,true);
    Kit.awning(S,cx-3.6,2.9,-3.3,12,.6,1.5,cols[i%3],K.bone);
    [3.6,4.8].forEach(y=>[-2.2,0,2.2].forEach(x=>{G.box(1,.9,.1,cx+x,y+.6,-3.93,0xBFE3D4,true);S.box(1.2,.1,.2,cx+x,y+.5,-3.9,K.woodD);}));
    scene.add(plane(signTex(nm,cols[i%3],cols[i%3]===K.am?K.ink:K.bone),3.2,.8,cx,3.35,-3.7));
    A['door'+(i+1)]=[cx-2.2,-2.6,Math.PI];A['shop'+(i+1)]=[cx,-1.6,Math.PI];
  });
  Kit.lampPost(S,G,-12,5.8);Kit.lampPost(S,G,12,5.8);Kit.lampPost(S,G,0,5.8);
  Kit.bench(S,-1.5,3.6);Kit.tree(S,-14,4.4,1.1);Kit.tree(S,15,4.4,1.1);Kit.tree(S,-5.5,4.6,.9);
  S.box(.7,1.2,.55,6.6,0,4.2,K.am);S.box(.76,.2,.6,6.6,1.2,4.2,K.ink);
  S.box(1.6,.5,1.6,10,0,3.4,K.wood);S.box(1.4,.9,.1,10,.5,3.4,K.leaf);
  for(let x=-50;x<50;x+=1.8)S.box(1.4,1.1,1.1,x,0,16,K.leaf,true);
  /* far buildings behind the road, silhouettes */
  [[-30,9],[-18,7],[20,8],[34,10]].forEach(([x,h])=>S.box(9,h,6,x,0,-12,x<0?K.stone:K.mint));
  /* parked car + moving car */
  const car=new Bld();car.box(3,.7,1.5,0,.3,0,K.f);car.box(1.7,.6,1.4,-.1,1,0,K.f);car.box(1.5,.4,1.42,-.1,1.05,0,0xffffff,true);car.box(.1,.2,.4,1.5,.5,.5,0xFFE9B8,true);car.box(.1,.2,.4,1.5,.5,-.5,0xFFE9B8,true);[[-1,.78],[1,.78],[-1,-.78],[1,-.78]].forEach(p=>car.box(.55,.55,.2,p[0],0,p[1],K.ink));
  const cm=car.mesh();cm.position.set(-60,0,10.4);scene.add(cm);
  const cm2=car.mesh();cm2.position.set(14,0,7.6);cm2.rotation.y=Math.PI;scene.add(cm2);
  const mS=S.mesh(),mG=G.mesh(true);mG.material=ctx.winMat;mG.castShadow=false;scene.add(mS,mG);
  Object.assign(A,{left:[-14,2.6,Math.PI/2],mid:[0,2.6,Math.PI],right:[14,2.6,-Math.PI/2],bench:{x:-1.5,z:3.6,yaw:Math.PI,sit:true},curb:[0,5.8,Math.PI],road_l:[-20,9,0],road_r:[20,9,0],crosswalk:[0,9,0],front:[0,7,0]});
  return {anchors:A,lampScale:.9,shadowBox:24,
    tick(t){cm.position.x=((t*6+60)%130)-65;},
    shots:{
      wide:{p:[0,7.4,20],l:[0,1.6,-1],pp:[0,12,19],pl:[0,1,0]},
      far:{p:[0,12,32],l:[0,2,-2]},
      shop1:{p:[-12,3.6,6],l:[-8,1.8,-3.8]},shop2:{p:[-4,3.6,6],l:[0,1.8,-3.8]},shop3:{p:[4,3.6,6],l:[8,1.8,-3.8]},
      bench:{p:[2.4,2.8,8],l:[-1.5,1.1,3.6]},
      low:{p:[-6,1.1,10],l:[0,1.6,0]},
      top:{p:[0,20,10],l:[0,0,0]},
      walk:{p:[-9,3.0,8],l:[-2,1.4,2.6]}
    }};
};
SETS['street'].shadowBox=24;

/* set: souk. A covered market street: stalls with striped awnings, arches, hanging lanterns, pottery, carpets, a small fountain.
   Options: { "stalls": ["SPICES","CARPETS","POTTERY"] }  Anchors: entrance, exit, stall1 stall2 stall3 (customer side), keeper1.. (behind counter), fountain, bench (sit), mid, far */
SETS['souk']=function(ctx){
  const {scene,VX,opts}=ctx,{K,Bld,signTex,plane}=VX;const S=new Bld(),G=new Bld();
  S.box(60,.3,40,0,-.3,0,K.sand,true);
  for(let i=-14;i<14;i++)for(let j=-4;j<8;j++)if((i+j)&1)S.box(1,.02,1,i+.5,.0,j+.5,0xDCCB9E,true);
  /* back wall with arches */
  S.box(40,6,.8,0,0,-9,K.cream);for(let i=0;i<6;i++){const x=-16+i*6.4;S.box(2.6,3,.2,x,0,-8.55,K.fd);S.box(2.6,.5,.2,x,3,-8.55,K.fd);S.box(1.6,.5,.2,x,3.5,-8.55,K.fd);}
  S.box(.8,6,16,-14,0,-1,K.cream);S.box(.8,6,16,14,0,-1,K.cream);
  const names=opts.stalls||['SPICES','CARPETS','POTTERY'],cols=[K.danger,K.f,K.am],A={};
  names.forEach((nm,i)=>{
    const cx=-8+i*8;
    S.box(4.4,1,1.4,cx,0,-4.4,K.woodD);S.box(4.6,.12,1.6,cx,1,-4.4,K.wood);
    S.box(.2,3.6,.2,cx-2.1,0,-5.2,K.woodD);S.box(.2,3.6,.2,cx+2.1,0,-5.2,K.woodD);
    Kit.awning(S,cx-2.4,3.4,-4.4,8,.6,2.4,cols[i%3],K.bone);
    if(i==0){[[0xC2452D,-1.6],[K.am,-.8],[0x8E5A2B,0],[0x6B8E23,.8],[K.danger,1.6]].forEach(([c,x])=>{S.box(.6,.35,.6,cx+x,1.1,-4.4,c);S.box(.4,.2,.4,cx+x,1.45,-4.4,c);});}
    if(i==1){S.box(3.4,.1,1.2,cx,1.1,-4.4,K.danger);S.box(3,.12,1,cx,1.18,-4.4,K.cream);S.box(2.4,.14,.8,cx,1.24,-4.4,K.f);for(let k=0;k<4;k++)S.box(1.4,2.2,.06,cx-2+k*1.3,.6,-7,[K.danger,K.f,K.am,K.pink][k]);}
    if(i==2){[[-1.6,0xC2452D],[-.6,K.am],[.6,0x2E8B5E],[1.6,0xC2452D]].forEach(([x,c],k)=>{S.box(.6,.7,.6,cx+x,1.1,-4.4,c);S.box(.34,.3,.34,cx+x,1.8,-4.4,c);S.box(.5,.1,.5,cx+x,2.1,-4.4,K.ink);});}
    scene.add(plane(signTex(nm,cols[i%3],K.bone),2.8,.7,cx,3.9,-3.1));
    A['stall'+(i+1)]=[cx,-2.8,Math.PI];A['keeper'+(i+1)]=[cx,-5.4,0];
  });
  /* lanterns */
  for(let i=0;i<16;i++){const x=-13+i*1.8,y=4.6-Math.abs(Math.sin(i*.8))*.5,z=-2+Math.sin(i*1.3)*2;S.box(.03,6-y,.03,x,y,z,K.ink);G.box(.3,.4,.3,x,y-.4,z,[0xFFE9B8,0xFFC060,0xFF9A5A][i%3],true);S.box(.36,.06,.36,x,y,z,K.ink);}
  /* fountain */
  S.box(2.6,.5,2.6,0,0,2.2,0xD8D2C0);S.box(2.2,.1,2.2,0,.5,2.2,0x5FA8C8);S.box(.4,1.2,.4,0,.5,2.2,0xD8D2C0);S.box(1,.2,1,0,1.7,2.2,0xD8D2C0);G.box(.14,.5,.14,0,1.9,2.2,0xBFE3D4,true);
  S.box(2.2,.5,.6,6.5,0,3.6,K.woodD);S.box(2.2,.5,.1,6.5,.5,3.35,K.woodD);
  Kit.plant(S,-12,4,1.1,K.danger);Kit.plant(S,12.4,4,1.1,0xC9803C);
  const mS=S.mesh(),mG=G.mesh(true);mG.material=ctx.lampMat;mG.castShadow=false;scene.add(mS,mG);
  Object.assign(A,{entrance:[-12.5,7,Math.PI],exit:[12.5,7,Math.PI],fountain:[0,4.4,Math.PI],bench:{x:6.5,z:3.6,yaw:Math.PI,sit:true},mid:[0,6,Math.PI],far:[0,9,Math.PI],front:[0,8,Math.PI]});
  return {anchors:A,lampScale:1.1,shadowBox:20,sky:{color:0xE8C98F,fog:0xE8C98F},shots:{
    wide:{p:[0,6.6,15.5],l:[0,1.4,-2.5],pp:[0,11,14],pl:[0,.8,-2.5]},stall1:{p:[-8,3.2,3.2],l:[-8,1.6,-4.6]},stall2:{p:[0,3.2,3.2],l:[0,1.6,-4.6]},stall3:{p:[8,3.2,3.2],l:[8,1.6,-4.6]},
    fountain:{p:[3.4,3.2,7.5],l:[0,1.1,2.2]},low:{p:[-5,1.1,9],l:[0,1.5,0]},top:{p:[0,16,6],l:[0,0,-2]},far:{p:[0,9,24],l:[0,1.5,-3]}}};
};
SETS['souk'].shadowBox=20;

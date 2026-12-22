/* set: forest. Clearing with a path, river and bridge, campfire, tent, log seats, pines and rocks. Campfire flickers (tick).
   Anchors: path_start, path_end, fire (centre), log1 log2 log3 (sit), tent, bridge, river_bank, clearing, edge_l, edge_r */
SETS['forest']=function(ctx){
  const {scene,VX}=ctx,{K,Bld}=VX;const S=new Bld(),G=new Bld();
  S.box(120,.3,90,0,-.3,0,0x6FA467,true);
  for(let i=0;i<22;i++)S.box(1.5,.02,1.2,-10+i*1.05+Math.sin(i*.9)*.6,.03,6-i*.9,K.sand,true);       /* path */
  S.box(120,.05,3.4,0,.0,-12,0x5FA8C8,true);S.box(120,.2,.4,0,0,-10.3,0x9AA39B,true);S.box(120,.2,.4,0,0,-13.7,0x9AA39B,true);   /* river */
  S.box(3.2,.2,3.6,6,.15,-12,K.wood);for(let i=0;i<7;i++)S.box(3.2,.06,.4,6,.34,-13.4+i*.46,K.woodD);S.box(.12,.8,3.6,4.5,.2,-12,K.woodD);S.box(.12,.8,3.6,7.5,.2,-12,K.woodD);
  /* trees, deterministic scatter, kept away from the clearing */
  for(let i=0;i<70;i++){const x=(Kit.h(i,1)-.5)*70,z=(Kit.h(i,2)-.5)*40-3;if((Math.abs(x)<9&&z>-8&&z<10)||(z>-15&&z<-9)||(Math.abs(x-6)<3&&z<-8))continue;if(Kit.h(i,3)>.35)Kit.pine(S,x,z,.8+Kit.h(i,4)*.9);else Kit.tree(S,x,z,.9+Kit.h(i,4)*.8);}
  for(let i=0;i<14;i++)Kit.rock(S,(Kit.h(i,7)-.5)*40,(Kit.h(i,8)-.5)*16+2,.5+Kit.h(i,9)*.7);
  /* campfire */
  S.box(1.4,.12,1.4,0,.0,0,0x6B6B66);for(let i=0;i<6;i++){const a=i*Math.PI/3;S.box(.34,.2,.34,Math.cos(a)*.7,0,Math.sin(a)*.7,0x9AA39B);}
  S.box(.9,.12,.12,0,.14,0,K.woodD);S.box(.12,.12,.9,0,.26,0,K.woodD);
  const fl=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:[0xE8A33D,0xF5C979,0xC2452D][i]}));m.position.set(0,.5,0);scene.add(m);return m;});
  const fire=new THREE.PointLight(0xFF9A3C,1.2,12,2);fire.position.set(0,1,0);scene.add(fire);
  /* log seats + tent */
  [[-2.4,.8,Math.PI/2],[2.4,.8,-Math.PI/2],[0,3,Math.PI]].forEach(([x,z],i)=>{S.box(.5,.5,2,x,0,z,K.woodD);if(i==2)S.box(2,.5,.5,x,0,z,K.woodD);});
  S.box(3,.15,3,-7,0,-3,K.cream);S.box(3,2,.2,-7,0,-4.5,K.f);for(let i=0;i<5;i++){S.box(3-i*.6,.4,.2,-7,2+i*.4,-4.5,K.f);}
  [[-1,1],[1,-1]].forEach(([d,s])=>{for(let i=0;i<5;i++)S.box(.2,.45,3,-7+d*(1.45-i*.28),.2+i*.4,-3,K.leaf);});
  const mS=S.mesh();scene.add(mS);
  const A={path_start:[-9,7,Math.PI],path_end:[8,-8,Math.PI],fire:[0,0],log1:{x:-2.4,z:.8,yaw:Math.PI/2,sit:true},log2:{x:2.4,z:.8,yaw:-Math.PI/2,sit:true},log3:{x:0,z:3,yaw:Math.PI,sit:true},tent:[-7,-1.5,Math.PI],bridge:[6,-12,Math.PI],river_bank:[6,-9,Math.PI],clearing:[0,2,Math.PI],edge_l:[-14,2,Math.PI/2],edge_r:[14,2,-Math.PI/2],front:[0,8,Math.PI]};
  return {anchors:A,lampScale:.5,shadowBox:22,sky:{color:null},
    tick(t){fl.forEach((m,i)=>{const k=1+Math.sin(t*(14+i*3)+i)*.2;m.scale.set(.34-i*.08,(.7-i*.15)*k,.34-i*.08);m.position.y=.35+i*.18;});fire.intensity=1+Math.sin(t*17)*.25;},
    shots:{
      wide:{p:[0,7,16],l:[0,1,-1],pp:[0,12,14],pl:[0,.5,-1]},fire:{p:[0,2.6,6.4],l:[0,.9,0],pp:[0,3.6,6.6],pl:[0,1,0]},
      tent:{p:[-3,3,4],l:[-7,1,-3.5]},bridge:{p:[2,3,-5],l:[6,.8,-12]},path:{p:[-12,3.4,12],l:[-4,1.2,2]},
      top:{p:[0,18,8],l:[0,0,-2]},low:{p:[-3,1,7],l:[0,1.2,0]},far:{p:[0,10,28],l:[0,1,-3]}}};
};
SETS['forest'].shadowBox=22;

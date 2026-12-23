/* set: stage. Dark turnaround stage for concept sheets. Anchors a1..a5 (x = -4..4, z=0, facing camera), s1..s3 single mark.
   Shots: sheet (wide, 5 across), single, three (3 across), close */
SETS['stage']=function(ctx){
  const {scene,VX}=ctx,{K,Bld}=VX;const S=new Bld();
  S.box(40,.3,24,0,-.3,0,0x1A1D26,true);
  S.box(11,.08,3.4,0,0,0,0x262B38,true);S.box(10.4,.02,3.0,0,.08,0,0x2F3546,true);
  for(let i=-5;i<=5;i++)S.box(.03,.01,3.0,i,.1,0,0x3A4256,true);
  S.box(60,18,.4,0,-.3,-4,0x12141C,true);
  scene.add(S.mesh());
  const key=new THREE.PointLight(0xFFD9A8,1.1,24,1.6);key.position.set(-3,5,6);scene.add(key);
  const rim=new THREE.PointLight(0x7FA6FF,1.4,20,1.5);rim.position.set(4,3.5,-3);scene.add(rim);
  const A={a1:[-4,0,0],a2:[-2,0,0],a3:[0,0,0],a4:[2,0,0],a5:[4,0,0],s1:[0,0,0],l1:[-2,0,0],l2:[0,0,0],l3:[2,0,0]};
  return {anchors:A,lampScale:.5,shadowBox:14,sky:{color:0x0E1017,fog:0x0E1017},
    shots:{sheet:{p:[0,1.2,8.2],l:[0,1.0,0],pp:[0,1.5,14],pl:[0,1.0,0]},single:{p:[0,1.5,5.6],l:[0,1.1,0],pp:[0,1.5,8],pl:[0,1.05,0]},
      three:{p:[0,1.4,7.4],l:[0,1.15,0],pp:[0,1.8,12.5],pl:[0,1.05,0]},close:{p:[0,1.7,3.6],l:[0,1.5,0],pp:[0,1.7,5],pl:[0,1.5,0]},
      tall:{p:[0,2.0,12.5],l:[0,1.5,0],pp:[0,2.2,19],pl:[0,1.4,0]},high:{p:[0,3.4,7],l:[0,1.1,0],pp:[0,3.8,10],pl:[0,1.1,0]}}};
};
SETS['stage'].shadowBox=14;

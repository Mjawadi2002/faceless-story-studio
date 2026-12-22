/* set: coffee-shop. A cut-away diorama (no front wall) so the camera sees in. Ported and simplified from the Tawelti world.
   Options (story.setOptions): { "name": "LUNA COFFEE", "sub": "Coffee and pastries" }
   Anchors: door, door_out, counter_front, barista, window, t1..t5 (table centres), t1.L t1.R ... t5.L t5.R (seats), sofa, shelf, back */
SETS['coffee-shop']=function(ctx){
  const {scene,VX,opts}=ctx,{K,Bld,signTex,plane,mb}=VX;
  const S=new Bld(),G=new Bld();
  /* ground, sidewalk and street in front */
  S.box(90,.3,50,0,-.3,6,K.stone,true);
  S.box(90,.04,7,0,0,14,K.asph,true);for(let x=-40;x<40;x+=4)S.box(1.8,.02,.22,x,.04,14,K.bone,true);
  S.box(90,.16,.34,0,0,10.4,K.bone,true);
  for(let i=-15;i<15;i++)for(let j=0;j<3;j++)if((i+j)%2)S.box(2,.02,.95,i*2+1,0,4.6+j*.95+.45,0xE7EBE2,true);
  /* shell: back + sides, floor tiles, low front curb with a door gap */
  S.box(19.8,4.4,.4,0,0,-7.9,K.bone);S.box(19.8,1.1,.44,0,0,-7.88,K.f);
  S.box(.4,4.4,11.7,-9.8,0,-2.25,K.bone);S.box(.44,1.1,11.7,-9.78,0,-2.25,K.f);
  S.box(.4,4.4,11.7,9.8,0,-2.25,K.bone);S.box(.44,1.1,11.7,9.78,0,-2.25,K.f);
  for(let i=-9;i<9;i++)for(let j=-7;j<4;j++)S.box(1,.1,1,i+.5,0,j+.5,(i+j)&1?K.tileA:K.tileB,true);
  S.box(8.2,.5,.3,-5.9,0,3.7,K.f);S.box(8.2,.5,.3,5.9,0,3.7,K.f);S.box(3.2,.5,.3,0,0,3.7,K.f);   /* curb with two door gaps at x -5 and +5 */
  /* windows and shelf on the back wall */
  Kit.window(S,G,-5,1.8,-7.62,3.2,1.6);Kit.window(S,G,2.6,1.8,-7.62,2.4,1.6);
  S.box(2.4,.1,.5,-1.6,2.3,-7.5,K.woodD);for(let i=0;i<7;i++)S.box(.25,.4,.25,-2.6+i*.35,2.4,-7.5,[K.am,K.mint,K.f,K.danger,K.bone][i%5]);
  /* counter */
  S.box(6.8,1,1.4,6.8,0,-6.1,K.f);S.box(7,.12,1.6,6.8,1,-6.1,K.bone);S.box(.1,.6,1.2,3.5,.35,-6.1,K.am);
  S.box(1.6,.65,.8,4.9,1.12,-6.2,K.stone);G.box(1.5,.5,.7,4.9,1.18,-6.2,0xBFE3D4,true);for(let i=0;i<4;i++)S.box(.32,.14,.3,4.35+i*.38,1.2,-6.2,i&1?K.am:0xD59A3C);
  S.box(1,.7,.6,8,1.12,-6.3,K.ink);S.box(.9,.1,.5,8,1.82,-6.3,K.am);S.box(.5,.35,.4,7.0,1.12,-6.3,0x2D3A34);
  S.box(.7,.04,.5,5.9,1.12,-5.65,K.ink);S.box(.62,.5,.04,5.9,1.14,-5.7,K.ink);G.box(.54,.4,.02,5.9,1.2,-5.67,K.mint,true);
  /* menu board over the counter */
  const board=opts.board||[['Coffee','4.500'],['Tea','3.500'],['Croissant','3.000']];
  const bt=VX.tex(512,256,(x,w,h)=>{x.fillStyle=VX.hex(K.fd);VX.rr(x,0,0,w,h,18);x.fill();x.strokeStyle=VX.hex(K.woodD);x.lineWidth=10;x.stroke();
    x.fillStyle=VX.hex(K.am);x.font='400 40px "Bagel Fat One",sans-serif';x.textAlign='left';x.fillText('Menu',28,60);
    board.slice(0,4).forEach((l,i)=>{x.fillStyle=VX.hex(K.bone);x.font='500 30px Outfit,sans-serif';x.textAlign='left';x.fillText(l[0],28,118+i*42);x.fillStyle=VX.hex(K.am);x.textAlign='right';x.font='700 28px "JetBrains Mono",monospace';x.fillText(l[1]+' DT',w-28,118+i*42);});});
  scene.add(plane(bt,3.4,1.7,6.8,3.0,-7.66));
  /* lounge corner */
  S.box(1.2,.45,2.6,-8.5,0,-1.2,K.f);S.box(.35,.95,2.6,-9.15,.2,-1.2,K.fd);S.box(1.2,.2,.9,-8.5,.45,-1.9,K.am);S.box(1.2,.2,.9,-8.5,.45,-.6,0xD59A3C);S.box(.9,.4,.9,-8.1,0,.7,K.wood);
  Kit.rug(S,-7.8,-.5,2.6,3.4,K.danger,K.cream);
  S.box(.5,2.6,2.4,-9.4,0,1.3,K.woodD);for(let r=0;r<3;r++)for(let i=0;i<6;i++)S.box(.3,.5,.22,-9.1,.35+r*.8,.4+i*.35,[K.am,K.f,K.mint,K.danger,K.bone,K.am][(i+r)%6]);
  Kit.plant(S,8.6,2.3,1,K.danger);Kit.plant(S,-8.6,3.0,1,K.ok);Kit.plant(S,9.1,-3.2,1,K.danger);
  /* tables */
  const T=[{id:1,x:-4.4,z:-1.4},{id:2,x:-2.4,z:-4.6},{id:3,x:.6,z:-1.4},{id:4,x:2.2,z:-4.6},{id:5,x:5.4,z:-1.4}];
  const A={door:[-5,4.6,Math.PI],door_out:[-5,6.6,0],door2:[5,4.6,Math.PI],counter_front:[6.8,-4.6,Math.PI],barista:[6.8,-6.9,0],window:[-5,-6.6,Math.PI],sofa:{x:-8.5,z:-1.2,yaw:Math.PI/2,sit:true},shelf:[-8.2,1.6,-Math.PI/2],back:[0,-6,Math.PI],mid:[0,1.5,Math.PI]};
  T.forEach(t=>{
    Kit.table(S,t.x,t.z,t.id===2?K.cream:K.wood);Kit.chair(S,t.x-1.05,t.z,1);Kit.chair(S,t.x+1.05,t.z,-1);
    Kit.pendant(S,G,t.x,2.9,t.z,K.f);
    A['t'+t.id]=[t.x,t.z+1.1,Math.PI];A['t'+t.id+'.L']={x:t.x-1.05,z:t.z,yaw:Math.PI/2,sit:true};A['t'+t.id+'.R']={x:t.x+1.05,z:t.z,yaw:-Math.PI/2,sit:true};
    A['t'+t.id+'.top']=[t.x,t.z];
  });
  /* sign above the entrance: story option "name" */
  scene.add(plane(signTex((opts.name||'COFFEE SHOP').toUpperCase(),K.am,K.ink,opts.sub||'Coffee and pastries'),3.6,1.1,-1.2,3.55,-7.62));
  const mS=S.mesh(),mG=G.mesh(true);mG.material=ctx.winMat;mG.castShadow=false;scene.add(mS,mG);
  /* bulbs glow brighter at night */
  const wide={p:[0,6.8,14.2],l:[0,.9,-2.2],pp:[0,11.5,12.5],pl:[0,0,-2.6]};
  return {
    anchors:A,tables:T,lampScale:1,shadowBox:16,
    shots:{
      wide,
      far:{p:[0,10,22],l:[0,.5,-2]},
      top:{p:[0,17,4],l:[0,0,-2]},
      door:{p:[-10,3.4,10],l:[-5,1.4,3]},
      counter:{p:[2.4,3.6,-1.0],l:[6.8,1.4,-5.8],pp:[3.0,4.4,0.6],pl:[6.8,1.3,-5.6]},
      counter_close:{p:[4.0,2.7,-2.4],l:[6.8,1.45,-5.9],pp:[3.6,3.4,-.6],pl:[6.8,1.4,-5.8]},
      table3:{p:[3.4,3.6,3.4],l:[.4,1.4,-1.4]},
      table5:{p:[8.6,3.4,2.6],l:[5.4,1.2,-1.4]},
      table1:{p:[-1.2,3.6,3.4],l:[-4.4,1.4,-1.4]},
      table2:{p:[-.2,3.8,-.6],l:[-2.4,1.2,-4.6]},
      sofa:{p:[-4.6,3.2,3.4],l:[-8.5,1.0,-1.2]},
      window:{p:[-3,2.6,-2],l:[-5,1.8,-7.6]},
      low:{p:[-2,1.1,7],l:[0,1.4,-2]},
      street:{p:[-14,3.6,16],l:[-5,1.4,4]}
    }
  };
};
SETS['coffee-shop'].shadowBox=16;

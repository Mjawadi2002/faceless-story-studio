/* set: showcase. Bright block meadow for character, creature and prop sheets: grass platform, trees behind, flowers, dusk-purple sky, warm key + cool rim. */
SETS['showcase']=function(ctx){
  const {scene}=ctx;const W=new PX.BlockWorld(),H=(a,b)=>Kit.h(a,b);
  for(let x=-22;x<=22;x++)for(let z=-20;z<=12;z++){W.b(H(x,z)>.85?'grass':'grassLush',x,-1,z);if(z<-6||Math.abs(x)>14){W.b('dirt',x,-2,z);}}
  for(let x=-21;x<=21;x+=4){const z=-15-(H(x,1)*3|0),th=4+(H(x,2)*2|0),pine=H(x,3)>.6;for(let y=0;y<th;y++)W.b('log',x,y,z);
    if(pine){for(let y=2;y<=th+1;y++){const r=Math.max(0,Math.round((th+1-y)*.42));for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(Math.abs(dx)+Math.abs(dz)<=r&&!(dx===0&&dz===0&&y<th))W.b('pine',x+dx,y,z+dz);}}
    else{[[th-2,2],[th-1,2],[th,1],[th+1,0]].forEach(([dy,r])=>{for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){if(r===0&&Math.abs(dx)+Math.abs(dz)>1)continue;if(Math.abs(dx)>r||Math.abs(dz)>r)continue;if(dx===0&&dz===0&&dy<th)continue;W.b(H(x,dz)>.8?'leavesAut':'leaves',x+dx,dy,z+dz);}});}}
  for(let i=0;i<120;i++){const x=(H(i,5)-.5)*40,z=-6+H(i,6)*14;if(Math.abs(z)<2.2&&Math.abs(x)<9)continue;const r=H(i,7);
    if(r<.4)W.b(['flowerRed','flowerYellow','flowerBlue','flowerWhite'][i%4],x,0,z,.24,.42,.24);else W.b('tuft',x,0,z,.34,.24,.34);}
  W.build(scene);
  const key=new THREE.DirectionalLight(0xFFE6C4,.75);key.position.set(-6,9,12);scene.add(key);
  const rim=new THREE.DirectionalLight(0xA9B8FF,.55);rim.position.set(8,6,-10);scene.add(rim);
  const A={a1:[-4,0,0],a2:[-2,0,0],a3:[0,0,0],a4:[2,0,0],a5:[4,0,0],s1:[0,0,0]};
  return {anchors:A,lampScale:.3,shadowBox:16,sky:{color:0x7A68B0,fog:0x9A86C8},
    shots:{line:{p:[.6,1.9,11],l:[.6,1.25,0]},turn:{p:[0,1.5,7.2],l:[0,1.0,0]},close:{p:[0,1.55,4.6],l:[0,1.35,0]}}};
};
SETS['showcase'].shadowBox=16;SETS['showcase'].pbr=true;

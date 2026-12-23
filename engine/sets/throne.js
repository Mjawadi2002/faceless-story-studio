/* set: throne. The Hollow King's throne hall inside the fortress: basalt floor with a blood-red runner, lava channels along both sides,
   rows of hellbrick pillars with glowing rune strips, ribbed arches, a stepped dais, a horned obsidian throne, and on the back wall a giant
   broken sun (Aldric's pendant, corrupted). Braziers, banners, embers. Throne seat anchor: 'throne' (sit). */
SETS['throne']=function(ctx){
  const {scene}=ctx,o=ctx.opts||{};const W=new PX.BlockWorld(),H=(a,b)=>Kit.h(a,b);
  const ZB=-44; /* back wall */
  /* floor + runner + lava channels */
  W.big('basalt',0,-1,-20,24,1,52);
  W.big('clothBloodPlain',0,0,-17,3.2,.04,34);[-1,1].forEach(s=>W.big('darkiron',s*1.7,0,-17,.2,.05,34));
  [-1,1].forEach(s=>{W.big('lava',s*6.6,-.15,-18,1.6,.12,38);W.big('magma',s*5.55,-.5,-18,.5,.55,38);W.big('magma',s*7.65,-.5,-18,.5,.55,38);});
  /* walls */
  [-1,1].forEach(s=>W.big('hellbrickDark',s*12,0,-20,1,20,52));W.big('hellbrickDark',0,0,ZB-.5,24,20,1);
  /* pillars with rune strips, ribbed arches between them */
  const PZ=[-2,-8,-14,-20,-26,-32];
  PZ.forEach((z,i)=>[-1,1].forEach(s=>{const x=s*8.8;W.big('hellbrick',x,0,z,2,15,2);W.big('darkiron',x,0,z,2.5,.6,2.5);W.big('darkiron',x,14.4,z,2.6,.8,2.6);
    W.b('redglass',x-s*1.03,2.2,z,.06,9.5,.36);for(let k=0;k<5;k++)W.b('lava',x-s*1.04,2.8+k*1.9,z,.04,.3,.6);
    for(let k=0;k<8;k++){const u=k/7,y=15.2+Math.sin(u*Math.PI)*3.2;W.b('hellbrickDark',x-s*u*8.8,y,z,1.3,.9,1.1);}
    if(i<PZ.length-1)W.big('clothBloodPlain',s*11.4,6,z-3,2,8,.06);}));
  [-1,1].forEach(s=>PZ.slice(0,-1).forEach(z=>W.b('clothBlood',s*11.4,12.2,z-3+.03*s,1.7,1.7,.06)));
  /* dais: five steps up to the throne platform */
  for(let i=0;i<5;i++)W.big(i%2?'hellbrickDark':'hellbrick',0,0,-33.6-i*.9-((4-i)*.0),14-i*1.6,.5*(i+1),1+(4-i)*.9+.0);
  W.big('hellbrickDark',0,0,-40.6,9,2.5,6.8);
  /* the throne: obsidian seat, tall spiked back, curling horns, blood cushion */
  const TY=2.5,TZ=-40.2;
  W.big('obsidian',0,TY,TZ,2.4,.9,2.0);W.b('clothRed',0,TY+.9,TZ+.1,1.8,.12,1.5);
  [-1,1].forEach(s=>{W.big('obsidian',s*1.35,TY,TZ,.5,1.7,2.0);W.b('horn',s*1.35,TY+1.7,TZ+.7,.5,.25,.6);});
  W.big('obsidian',0,TY+.9,TZ-1.15,2.8,5.4,.5);W.b('lava',0,TY+4.6,TZ-.88,.5,.5,.06);
  [[-1.1,1.4],[-.55,2.1],[0,2.8],[.55,2.1],[1.1,1.4]].forEach(([x,h])=>{W.b('horn',x,TY+6.3,TZ-1.15,.36,h,.36);W.b('lava',x,TY+6.3+h,TZ-1.15,.18,.3,.18);});
  [-1,1].forEach(s=>{const N=10;for(let i=0;i<N;i++){const u=i/(N-1),x=s*(1.7+Math.sin(u*2.4)*1.6),y=TY+2+u*4.4,sz=.7-u*.45;W.b(i===N-1?'lava':'horn',x,y,TZ-1.0-u*.3,sz,sz*1.2,sz,s*u*.8);}});
  /* the broken sun on the back wall (Aldric's pendant, corrupted) */
  {const cx=0,cy=12.6,cz=ZB+.1;for(let i=0;i<8;i++){if(i===2||i===5)continue;const a=i*Math.PI/4;const g=new THREE.Mesh(new THREE.BoxGeometry(1.1,4.2,.3),new THREE.MeshBasicMaterial({map:PX.B.lava()}));
      g.position.set(cx+Math.sin(a)*6.2,cy+Math.cos(a)*6.2,cz);g.rotation.z=-a;scene.add(g);}
    for(let i=0;i<16;i++){if(i===3||i===4||i===11)continue;const a=i*Math.PI*2/16;W.b('lava',cx+Math.sin(a)*3.4,cy-.6+Math.cos(a)*3.4,cz,1.2,1.2,.3);}
    W.b('obsidian',cx,cy-1.4,cz,3.2,3.2,.2);}
  /* braziers */
  const braz=(x,y,z,h)=>{W.big('hellbrick',x,y,z,1.2,h,1.2);W.b('darkiron',x,y+h,z,1.6,.35,1.6);W.b('flame',x,y+h+.35,z,.8,1.0,.8);W.b('flame',x,y+h+1.2,z,.4,.6,.4);};
  [-1,1].forEach(s=>{braz(s*4.2,2.5,-38.2,1.2);braz(s*6.4,0,-31.4,2.2);braz(s*4.4,0,-6,1.8);});
  /* doorway behind the camera end */
  W.big('hellbrickDark',0,0,4.5,24,20,1);W.big('obsidian',0,0,4.2,5,8,.4);
  W.build(scene);
  scene.fog.near=o.fogNear??10;scene.fog.far=o.fogFar??70;
  /* light: lava + fire, nothing cold */
  const L=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d,1.6);l.position.set(x,y,z);scene.add(l);return l;};
  const lights=[L(0xFF4A1E,4.2,30,0,10,-37),L(0xFF6A2A,3,18,-6.6,1.4,-6),L(0xFF6A2A,3,18,6.6,1.4,-6),L(0xFF6A2A,3,18,-6.6,1.4,-18),L(0xFF6A2A,3,18,6.6,1.4,-18),L(0xFF6A2A,3,18,-6.6,1.4,-30),L(0xFF6A2A,3,18,6.6,1.4,-30),L(0xFFB060,2.4,14,0,5,-33),L(0xFF8A50,1.6,20,0,6,-14)];
  const spot=new THREE.SpotLight(0xFFE8D8,1.0,40,.32,.5,1.2);spot.position.set(0,15,-27);spot.target.position.set(0,3.6,-40.2);scene.add(spot);scene.add(spot.target);
  const key=new THREE.DirectionalLight(0xFF8A5A,.25);key.position.set(4,10,6);scene.add(key);
  const A={throne:{x:0,z:TZ+.15,yaw:0,y:TY+.3,sit:true},dais:[0,-31.5,0],hall1:[0,-12,0],hall2:[0,-20,0],k1:[-2,-22,0],k2:[2,-22,0]};
  return {anchors:A,lampScale:.2,shadowBox:22,sky:{color:0x0E0505,fog:0x1A0707},
    tick(t){lights.forEach((l,i)=>{l.intensity=l.userData.i0??(l.userData.i0=l.intensity);l.intensity=l.userData.i0*(1+Math.sin(t*(5+i)+i)*.08);});},
    shots:{hall:{p:[0,4.2,2.5],l:[0,4.6,-40]},throne:{p:[0,4.4,-27],l:[0,4.6,-40]}}};
};
SETS['throne'].shadowBox=22;SETS['throne'].pbr=true;

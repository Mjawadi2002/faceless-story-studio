/* kit.js: shared voxel furniture for the sets. Every helper adds boxes to a Bld (VX.Bld) and returns nothing.
   Add your own here and reuse them in several sets. */
(function(){
const {K}=VX;
const Kit={
  /* chair facing +x when face=1, -x when face=-1 */
  chair(B,x,z,face,col){col=col||K.wood;B.box(.5,.1,.5,x,.42,z,col);[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].forEach(p=>B.box(.07,.42,.07,x+p[0],0,z+p[1],K.woodD));B.box(.1,.6,.5,x-face*.21,.52,z,K.woodD);},
  /* chair facing +z (towards camera) or -z */
  chairZ(B,x,z,face,col){col=col||K.wood;B.box(.5,.1,.5,x,.42,z,col);[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].forEach(p=>B.box(.07,.42,.07,x+p[0],0,z+p[1],K.woodD));B.box(.5,.6,.1,x,.52,z-face*.21,K.woodD);},
  table(B,x,z,col,w){w=w||1.3;B.box(w,.12,w,x,.78,z,col||K.wood);B.box(.14,.78,.14,x,0,z,K.woodD);B.box(.62,.06,.62,x,0,z,K.woodD);},
  plant(B,x,z,s,pot){s=s||1;B.box(.6*s,.55*s,.6*s,x,0,z,pot||K.danger);B.box(.5*s,.9*s,.5*s,x,.55*s,z,K.leaf);B.box(.7*s,.7*s,.7*s,x,1.1*s,z,K.leaf2);B.box(.4*s,.5*s,.4*s,x,1.7*s,z,0x7DB874);},
  tree(B,x,z,s,leaf,leaf2){s=s||1;B.box(.3*s,1.3*s,.3*s,x,0,z,K.woodD);B.box(1.7*s,.9*s,1.7*s,x,1.2*s,z,leaf||K.leaf);B.box(1.2*s,.8*s,1.2*s,x,2*s,z,leaf2||K.leaf2);B.box(.7*s,.5*s,.7*s,x,2.6*s,z,0x7DB874);},
  pine(B,x,z,s){s=s||1;B.box(.3*s,.8*s,.3*s,x,0,z,K.woodD);[[1.7,.7,.7],[1.3,.7,1.35],[.9,.7,2.0],[.5,.6,2.65]].forEach(l=>B.box(l[0]*s,l[1]*s,l[0]*s,x,l[2]*s,z,l[2]>1.9?0x2F6B45:K.leaf));},
  rock(B,x,z,s,col){s=s||1;B.box(.9*s,.5*s,.7*s,x,0,z,col||0x9AA39B);B.box(.6*s,.4*s,.5*s,x+.1*s,.4*s,z,0xB4BCB4);},
  lampPost(B,G,x,z,h){h=h||3.4;B.box(.12,h,.12,x,0,z,K.ink);B.box(.5,.1,.1,x+.2,h-.1,z,K.ink);G.box(.4,.28,.4,x+.4,h-.3,z,0xFFE9B8,true);},
  bench(B,x,z,rot){B.box(2.2,.1,.55,x,.55,z,K.wood);B.box(2.2,.5,.1,x,.65,z-.25,K.woodD);B.box(.12,.55,.5,x-.9,0,z,K.ink);B.box(.12,.55,.5,x+.9,0,z,K.ink);},
  pendant(B,G,x,y,z,col){B.box(.04,1.2,.04,x,y,z,K.ink);B.box(.6,.28,.6,x,y-.3,z,col||K.f);B.box(.62,.06,.62,x,y-.02,z,K.am);G.box(.3,.16,.3,x,y-.38,z,0xFFE9B8,true);},
  crate(B,x,z,s,col){s=s||1;B.box(.6*s,.5*s,.6*s,x,0,z,col||K.wood);B.box(.62*s,.06*s,.62*s,x,.5*s,z,K.woodD);},
  window(B,G,x,y,z,w,h,frame){B.box(w+.3,h+.3,.12,x,y-.15,z,frame||K.woodD);G.box(w,h,.14,x,y,z+.02,0xBFE3D4,true);B.box(.08,h,.16,x,y,z+.02,frame||K.woodD);B.box(w,.08,.16,x,y+h/2-.04,z+.02,frame||K.woodD);},
  rug(B,x,z,w,d,c1,c2){B.box(w,.03,d,x,.1,z,c1);B.box(w-.4,.04,d-.4,x,.1,z,c2);B.box(w-1,.05,d-1,x,.1,z,c1);},
  /* striped awning, n stripes of width sw along x */
  awning(B,x0,y,z,n,sw,d,c1,c2){for(let i=0;i<n;i++)B.box(sw,.12,d,x0+i*sw+sw/2,y,z,i&1?c1:c2);},
  /* hash noise in [0,1), deterministic */
  h(a,b){const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);}
};
window.Kit=Kit;
})();

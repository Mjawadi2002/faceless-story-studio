/* looks.js: named character looks. A look is the option object of VX.makeChar (see voxel.js) plus `scale`.
   Add your own to LOOKS2 or pass an inline object in story.json: "look": { "top": "0xE8A33D", ... } (hex strings or numbers). */
(function(){
const {K,SKIN,LOOKS}=VX;
window.LOOKS2=Object.assign({},LOOKS,{
  guest:   {skin:SKIN[0],top:K.am,sleeve:K.am,bot:0x3C4F7A,hair:0x3A2416,style:'short'},
  hero:    {skin:SKIN[1],top:K.f,sleeve:K.f,bot:0x2B3A55,hair:0x1A120C,style:'short'},
  heroine: {skin:SKIN[1],top:K.pink,sleeve:K.pink,bot:0x3C4F7A,hair:0x2A1A12,style:'long'},
  kid:     {skin:SKIN[2],top:K.am,sleeve:K.am,bot:0x3C4F7A,hair:0x1A120C,style:'curly',scale:.72},
  grandma: {skin:SKIN[0],top:0x8E5A7A,sleeve:0x8E5A7A,bot:0x4A3B52,hair:0xD8D8D8,style:'bun',glasses:true},
  grandpa: {skin:SKIN[1],top:0x5C6B62,sleeve:0x5C6B62,bot:K.ink,hair:0xD8D8D8,style:'short',glasses:true},
  baker:   {skin:SKIN[1],top:K.bone,sleeve:K.bone,bot:K.ink,hair:0x15110F,style:'cap',capc:K.bone,apron:0xE8DCC0},
  barista: {skin:SKIN[2],top:K.f,sleeve:K.f,bot:K.ink,hair:0x15110F,style:'short',apron:0x1B2B24,tag:true},
  merchant:{skin:SKIN[2],top:0xC2452D,sleeve:0xC2452D,bot:0x3B2F26,hair:0x15110F,style:'cap',capc:0xF1E3BF},
  veil:    {skin:SKIN[1],top:0x2A9D6F,sleeve:0x2A9D6F,bot:0x2B3A55,style:'hijab',scarf:0xF6F7F4},
  student: {skin:SKIN[3],top:0x5C6B62,sleeve:0x5C6B62,bot:0x2B3A55,hair:0x15110F,style:'short',glasses:true,hold:'phone'},
  traveller:{skin:SKIN[0],top:0x7B5033,sleeve:0x7B5033,bot:0x3B2F26,hair:0x6B4528,style:'cap',capc:0x1E4D3B},
  stranger:{skin:SKIN[1],top:0x1B2B24,sleeve:0x1B2B24,bot:K.ink,hair:0x15110F,style:'cap',capc:K.ink},
  boss:    {skin:SKIN[0],top:0x2B3A55,sleeve:0x2B3A55,bot:K.ink,hair:0x3A2416,style:'short',tie:true,shirt:K.bone},
  /* fantasy cast (costume fields: hat, ears, beard, cape, robe, armor, horns, glowEyes, weapon, shield; see references/04) */
  witch:   {skin:SKIN[0],top:0x4B2D6B,sleeve:0x4B2D6B,bot:0x2A1B3D,hair:0xC2452D,style:'long',hat:'witch',hatc:0x2A1B3D,band:0xB57BFF,robe:0x4B2D6B,weapon:'staff',glow:0xC9A0FF,shoe:0x1A1220},
  elf:     {skin:SKIN[0],top:0x3F7D4F,sleeve:0x2F5E3B,bot:0x5C4A32,hair:0xF2DC8C,style:'long',ears:'elf',cape:0x2F5E3B,weapon:'bow',shoe:0x5C4A32},
  knight:  {skin:SKIN[1],top:0xB9C2C9,sleeve:0x9AA3AA,bot:0x6E767C,hair:0x3A2416,style:'short',hat:'helm',metal:0xC4CCD2,plume:0xC2452D,armor:0x9AA3AA,cape:0x1E4D3B,weapon:'sword',shield:0x1E4D3B,shieldMark:0xE8B23D,shoe:0x4A4F54},
  dwarf:   {skin:SKIN[1],top:0x8E4A2E,sleeve:0x6B4528,bot:0x4A3426,hair:0xB5562A,style:'short',hat:'horned',beard:0xB5562A,armor:0x7C8288,weapon:'axe',scale:.74,shoe:0x2E2A26},
  healer:  {skin:SKIN[1],top:0xEDE3CC,sleeve:0xEDE3CC,bot:0x8A7A64,hair:0x2A1A12,style:'short',robe:0xEDE3CC,cape:0x5A0E12,shoe:0x4A3426},
  devilking:{skin:0x4A1C1E,top:0x151012,sleeve:0x151012,bot:0x151012,hair:0x0E0A0A,style:'short',hat:'crown',horns:0xD8CBB0,glowEyes:true,cape:0x5A0E12,armor:0x2B2224,scale:1.6,shoe:0x0E0A0A}
});

/* ---- pixel looks (px:true): code-drawn pixel skins, faces, costume details. The Fifth Seat cast is the worked example:
   vera (mage), sael (elf archer), brokk (dwarf), edric (knight), aldric (priest), hsoldier (the King's soldiers); animals use mob:'...' ---- */
Object.assign(window.LOOKS2,{
  vera:{px:true,skin:0xF2CDA8,hair:0x3A2218,style:'long',eyec:0x2E6FD0,brow:0x2A1810,top:0x34466E,pat:'stars',trim:0xD9A93F,belt:0x5A3A22,buckle:0xE8C060,emblem:'star',emblemc:0xFFE08A,collar:0x2C3A5C,
    sleeve:0x34466E,cuff:0xD9A93F,bot:0x23304D,shoe:0x2A1E16,robe:0x34466E,hat:'witch',hatc:0x3B2E6E,band:0xD9A93F,cape:0x2C3A5C,capeTrim:0xD9A93F,weapon:'staff',glow:0x7FC4FF,
    acc:[['body',.14,.2,.07,0x7A2E22,.3,.5,.13],['body',.12,.16,.075,0xF1E6C8,.3,.52,.13],['head',.1,.1,.03,0xFFE08A,0,.6,.285,0,0,true]]},
  sael:{px:true,skin:0xF2D2B0,hair:0xF2DC8C,style:'long',freckles:true,eyec:0x2E8A4A,brow:0xC9A860,top:0x4F8A4A,pat:'leather',strap:0x6B4528,belt:0x5A3A22,buckle:0xC9A24A,collar:0x2F5E3B,
    sleeve:0x3E6E3B,cuff:0x6B5236,bot:0x6B5236,shoe:0x4A3426,ears:'elf',cape:0x2F5E3B,weapon:'bow',
    acc:[['body',.18,.52,.16,0x6B4528,.16,.66,-.25,.35],['body',.05,.14,.05,0xF4F1EA,.27,1.14,-.25,.35],['body',.05,.14,.05,0xF4F1EA,.21,1.16,-.27,.35],['body',.05,.12,.05,0xC2452D,.33,1.1,-.23,.35],['body',.62,.12,.32,0x2F5E3B,0,1.08,-.08]]},
  brokk:{px:true,blush:false,browTilt:.1,skin:0xD9A77A,hair:0xC2622E,style:'short',eyec:0x2A1E14,brow:0xA84E22,top:0x8C939A,pat:'chain',belt:0x5A3A22,buckle:0xE8C060,collar:0x7A5A3A,emblem:'anvil',emblemc:0xC9A24A,
    sleeve:0x6B4528,cuff:0x8C939A,bot:0x4A3426,shoe:0x2E2A26,hat:'horned',beard:0xC2622E,armor:0x8C939A,weapon:'axe',scale:.74,
    acc:[['head',.09,.18,.09,0xC2622E,-.11,-.44,.22],['head',.09,.18,.09,0xC2622E,.11,-.44,.22],['head',.1,.05,.1,0xE8C060,-.11,-.5,.22],['head',.1,.05,.1,0xE8C060,.11,-.5,.22],['body',.16,.16,.1,0x6B4528,-.2,.5,.18],['body',.7,.14,.4,0x7A5A3A,0,1.06,0]]},
  edric:{px:true,blush:false,browTilt:.06,skin:0xE8B890,hair:0x6B4528,style:'short',eyec:0x3A5A8A,brow:0x5A3A22,stubble:0xB08A6A,top:0xB9C2C9,pat:'plate',tabard:0x2E4D8C,emblem:'tower',emblemc:0xE8C060,trim:0xE8C060,belt:0x4A3426,buckle:0xD9E0E5,
    sleeve:0x9AA3AA,cuff:0x6E767C,bot:0x5E676E,shoe:0x4A4F54,hat:'helm',metal:0xC4CCD2,plume:0x2E5FB0,armor:0x9AA3AA,cape:0x2E4D8C,capeTrim:0xE8C060,weapon:'sword',shield:0x2E4D8C,shieldMark:0xE8C060},
  aldric:{px:true,skin:0xEBC29C,hair:0x5A3A22,style:'short',eyec:0x7A4A22,brow:0x5A3A22,browTilt:-.06,stubble:0x9A7454,top:0xEFE6CF,stole:0xD9A93F,belt:0xC9B48A,buckle:0xC9B48A,collar:0xE6D7AE,
    sleeve:0xEFE6CF,cuff:0xD9A93F,bot:0xB8A98A,shoe:0x6B4E34,robe:0xEFE6CF,trim:0xD9A93F,hat:'hood',hatc:0xE6D7AE,void:'open',band:0xD9A93F,pendant:0xE8B23D,weapon:'sunstaff',glow:0xFFE08A,
    acc:[['body',.12,.16,.12,0xD9A93F,.31,.44,.12],['body',.07,.09,.07,0xFFC060,.31,.47,.13,0,0,true],['body',.16,.22,.07,0x7A2E22,-.31,.48,.13],['body',.13,.18,.075,0xF1E6C8,-.31,.5,.13]]},
  hsoldier:{px:true,noFace:true,skin:0xC9C0D6,top:0x2E2A36,pat:'plate',tabard:0x3A2A52,emblem:'sunbroken',emblemc:0x8E6BFF,belt:0x1A1622,buckle:0x5A5470,sleeve:0x2E2A36,cuff:0x1A1622,bot:0x221E2A,shoe:0x15121A,
    hat:'greathelm',metal:0x3A3644,band:0x2A2634,slit:0xB79BFF,crest:0x4A3868,cape:0x2A2238,torn:true,armor:0x3A3644,weapon:'sword'},
  wolf:{mob:'wolf'},
  shadowwolf:{mob:'wolf',fur:0x1C1617,belly:0x2E2224,ruff:0x2A1D1F,streak:0xC2321A,glowEyes:true,glowc:0xFF3A1A},
  pony:{mob:'pony'},deer:{mob:'deer'},rabbit:{mob:'rabbit'},raven:{mob:'raven'},owl:{mob:'owl'}
});

/* the Hollow King, redesigned: Brother Aldric's body taken over by the demon. Same hood, robe, stole, rope belt and sun pendant as Aldric (the hints),
   burnt black, torn and broken; demon horns through the hood, ember eyes in the dark where his face was, glowing cracks, a broken sun-halo, a red candle. */
Object.assign(window.LOOKS2,{
  hollow:{px:true,glowEyes:true,glowc:0xFF3A1A,skin:0x8A7E78,top:0xBFB5A5,pat:'cloth',collar:0x2A2022,stole:0x221A1C,stoleSun:0xE0501E,belt:0x4A3A2A,buckle:0x4A3A2A,
    sleeve:0xBFB5A5,cuff:0x1A1214,bot:0xA49A8A,shoe:0x0A0808,robe:0xB3A999,trim:0x1A1214,torn:true,cape:0x0E0A0B,capeTrim:0x8A1A10,
    hat:'hood',hatc:0xA89E8E,void:0x050304,band:0x2A2018,pendant:0xFF4A1E,pendantBroken:true,halo:0xFF5A1E,haloBroken:true,haloScale:1.35,haloY:.78,haloZ:-.42,
    hold:'candle',candlec:0xFF3A1A,scale:1.5,
    acc:[['head',.15,.26,.15,0xE6DCC6,-0.27,.66,-.04,0.32],['head',.13,.24,.13,0xCFC2A8,-0.39,.86,-.07,0.66],['head',.11,.22,.11,0x8A7A66,-0.55,1.0,-.1,1.0],['head',.08,.17,.08,0x3A2E2A,-0.71,1.07,-.12,1.35],['head',.06,.12,.06,0xFF5A1E,-0.83,1.09,-.13,1.6,0,true],['body',.28,.15,.38,0x1E1819,-0.38,1.04,0],['body',.07,.26,.07,0x2A2224,-0.43,1.21,-.06,0.35],['body',.06,.2,.06,0x2A2224,-0.42,1.17,.1,0.35],['body',.05,.1,.05,0xFF5A1E,-0.48,1.35,-.08,0.35,0,true],['head',.15,.26,.15,0xE6DCC6,0.27,.66,-.04,-0.32],['head',.13,.24,.13,0xCFC2A8,0.39,.86,-.07,-0.66],['head',.11,.22,.11,0x8A7A66,0.55,1.0,-.1,-1.0],['head',.08,.17,.08,0x3A2E2A,0.71,1.07,-.12,-1.35],['head',.06,.12,.06,0xFF5A1E,0.83,1.09,-.13,-1.6,0,true],['body',.28,.15,.38,0x1E1819,0.38,1.04,0],['body',.07,.26,.07,0x2A2224,0.43,1.21,-.06,-0.35],['body',.06,.2,.06,0x2A2224,0.42,1.17,.1,-0.35],['body',.05,.1,.05,0xFF5A1E,0.48,1.35,-.08,-0.35,0,true],['body',.025,.24,.02,0xFF4A1E,.12,.64,.165,.5,0,true],['body',.025,.16,.02,0xFF4A1E,.18,.48,.165,-.35,0,true],['body',.025,.2,.02,0xFF4A1E,-.13,.72,.165,-.45,0,true],['body',.02,.12,.02,0xFF4A1E,-.19,.56,.165,.3,0,true],['armL',.025,.26,.02,0xFF4A1E,0,-.42,.1,.2,0,true],['armR',.025,.22,.02,0xFF4A1E,.02,-.48,.1,-.25,0,true],['body',.16,.06,.16,0x4A3A2A,-.31,.44,.12],['body',.06,.1,.06,0x5A4632,-.31,.36,.12]]},
  hsoldier:Object.assign({},window.LOOKS2.hsoldier,{emblemc:0xFF4A1E,slit:0xFF4A1E,glowc:0xFF4A1E,crest:0x7A1C12,tabard:0x2E1A1C,cape:0x2A1618,buckle:0x6A4A3A})
});
window.resolveLook=function(l){
  const base=typeof l==='string'?LOOKS2[l]:Object.assign({},l.base?LOOKS2[l.base]:{},l);
  if(!base)throw new Error('unknown look: '+l);
  const o={};for(const k in base){const v=base[k];o[k]=(typeof v==='string'&&/^(0x|#)[0-9a-f]{6}$/i.test(v))?parseInt(v.replace('#','0x'),16):v;}
  return o;
};
})();

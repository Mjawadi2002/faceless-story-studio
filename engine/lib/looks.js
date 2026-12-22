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
window.resolveLook=function(l){
  const base=typeof l==='string'?LOOKS2[l]:Object.assign({},l.base?LOOKS2[l.base]:{},l);
  if(!base)throw new Error('unknown look: '+l);
  const o={};for(const k in base){const v=base[k];o[k]=(typeof v==='string'&&/^(0x|#)[0-9a-f]{6}$/i.test(v))?parseInt(v.replace('#','0x'),16):v;}
  return o;
};
})();

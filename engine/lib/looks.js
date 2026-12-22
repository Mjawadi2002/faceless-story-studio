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
  boss:    {skin:SKIN[0],top:0x2B3A55,sleeve:0x2B3A55,bot:K.ink,hair:0x3A2416,style:'short',tie:true,shirt:K.bone}
});
window.resolveLook=function(l){
  const base=typeof l==='string'?LOOKS2[l]:Object.assign({},l.base?LOOKS2[l.base]:{},l);
  if(!base)throw new Error('unknown look: '+l);
  const o={};for(const k in base){const v=base[k];o[k]=(typeof v==='string'&&/^(0x|#)[0-9a-f]{6}$/i.test(v))?parseInt(v.replace('#','0x'),16):v;}
  return o;
};
})();

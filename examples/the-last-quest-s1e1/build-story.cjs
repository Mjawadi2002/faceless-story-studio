// Generates story.json for S1E1 "The Fifth Bedroll". Edit the beats here, then run: node build-story.cjs
const fs=require('fs');
const PI=180;
const cut=(t,shot,ease)=>[{t:+(t-0.03).toFixed(2),shot:null},{t,shot,...(ease?{ease}:{})}];
const L=(id,who,t,text)=>({id,who,t,text});
const story={
  title:"The Last Quest · Episode 1 · The Fifth Bedroll",slug:"the-last-quest-s1e1",fps:30,duration:60,set:"realm",handle:"",
  fades:{in:0.4,out:0.6},
  tod:[[0,1],[13.58,1],[13.6,0.12],[20.18,0.12],[20.2,0.04],[30.58,0.04],[30.6,0.3],[37.88,0.3],[37.9,0.55],[60,0.55]],
  sky:[{t0:0,t1:13.6,color:"0x121829"},{t0:13.6,t1:20.2,color:"0xEBD3A8"},{t0:20.2,t1:30.6,color:"0xDDB39A"},{t0:30.6,t1:37.9,color:"0xC9A27E"}],
  grade:[{t0:13.6,t1:20.2,fade:0.25,sepia:0.55,saturate:0.8,brightness:1.06,contrast:0.94}],
  setOptions:{camp:true,clear:[[-9,9,-34,-18]],fireFlare:[9.4],bed5Until:20.2},
  cast:{
    maren:{look:"witch",at:"camp1"},ilo:{look:"elf",at:"camp2"},oswin:{look:"knight",at:"camp3"},bran:{look:"dwarf",at:"camp4"},
    corin:{look:"healer",at:"line3",state:"stand"},
    king:{look:"devilking",at:"gate",state:"stand"}
  },
  acts:[
    {who:"corin",t:0,hide:true},{who:"king",t:0,hide:true},
    // Bran smooths the fifth bedroll, then back on his log
    {who:"bran",t:5.6,at:"bed5",state:"tend"},
    {who:"bran",t:9.2,at:"camp4",state:"sit"},
    {who:"maren",t:9.2,state:"hand"},{who:"maren",t:10.6,state:"sit"},
    {who:"ilo",t:11.7,state:"chat"},{who:"ilo",t:13.2,state:"sit"},
    // FLASHBACK: five friends, Corin in the middle; then Corin walks away alone
    {who:"maren",t:13.6,at:"line1",state:"stand"},{who:"ilo",t:13.6,at:"line2",state:"stand"},
    {who:"oswin",t:13.6,at:"line4",state:"stand"},{who:"bran",t:13.6,at:"line5",state:"stand"},
    {who:"corin",t:13.6,show:true},
    {who:"maren",t:17.0,hide:true},{who:"ilo",t:17.0,hide:true},{who:"oswin",t:17.0,hide:true},{who:"bran",t:17.0,hide:true},
    {who:"corin",t:17.0,go:[0.3,-10],move:"walk",speed:1.6},
    {who:"corin",t:20.2,hide:true},
    // DAWN: the four stand, packed
    {who:"maren",t:20.2,show:true},{who:"ilo",t:20.2,show:true},{who:"oswin",t:20.2,show:true},{who:"bran",t:20.2,show:true},
    {who:"maren",t:20.2,at:"stand1",state:"stand"},{who:"ilo",t:20.2,at:"stand2",state:"stand"},
    {who:"oswin",t:20.2,at:"stand3",state:"stand"},{who:"bran",t:20.2,at:"stand4",state:"carry"},
    {who:"ilo",t:23.0,state:"chat"},{who:"ilo",t:24.9,state:"stand"},
    // THE ROAD: over the bridge in a column, Oswin first, Bran last with the red bedroll
    {who:"oswin",t:30.6,at:[0.4,-8.5,PI]},{who:"maren",t:30.6,at:[0.4,-7.3,PI]},{who:"ilo",t:30.6,at:[0.4,-6.1,PI]},{who:"bran",t:30.6,at:[0.4,-4.9,PI]},
    {who:"oswin",t:30.7,go:"q4",move:"march",speed:2.2},{who:"maren",t:30.7,go:"q3",move:"march",speed:2.2},
    {who:"ilo",t:30.7,go:"q2",move:"march",speed:2.2},{who:"bran",t:30.7,go:"q1",move:"march",speed:2.2},
    // THE PLAIN: fortress ahead, Ilo draws
    {who:"maren",t:37.9,at:"p1",state:"stand"},{who:"ilo",t:37.9,at:"p2",state:"stand"},{who:"oswin",t:37.9,at:"p3",state:"stand"},{who:"bran",t:37.9,at:"p4",state:"carry"},
    {who:"ilo",t:40.2,go:"p2+0,-1.6",face:180},{who:"ilo",t:40.9,state:"aim"},
    // THE GATE: the king waits, speaks, turns and walks into the fire
    {who:"king",t:43.2,show:true},
    {who:"king",t:49.7,face:180},{who:"king",t:50.0,go:"gate_back",move:"walk",speed:1.1}
  ],
  props:[{id:"roll",kind:"bedroll",at:[0,-5,0],from:20.2,to:60,attach:{actor:"bran",from:20.2,to:60}}],
  camera:[
    {t:0,shot:"camp_beds"},{t:3.6,shot:"camp_beds2",ease:"out"},
    ...cut(3.65,"camp_wide"),
    ...cut(5.6,"camp_bran"),
    ...cut(9.2,"camp_two"),
    ...cut(13.6,"lineup"),
    ...cut(17.0,"corin_walk"),{t:20.17,shot:"corin_walk"},
    ...cut(20.2,"camp_dawn"),
    ...cut(22.9,"camp_ilo"),
    ...cut(25.0,"camp_oswin"),
    ...cut(27.5,"camp_pack"),
    ...cut(30.6,"bridge_a"),{t:33.37,shot:"bridge_a"},
    ...cut(33.4,"bridge_b"),{t:37.87,shot:"bridge_b"},
    ...cut(37.9,"plain"),
    ...cut(40.85,"ilo_plain"),
    ...cut(43.2,"gate"),{t:44.6,shot:"gate"},{t:47.3,shot:"gate_close",ease:"inout"},
    ...cut(47.35,"bran_plain"),{t:49.65,shot:"bran_plain"},
    ...cut(49.7,"gate"),{t:60,shot:"gate"}
  ],
  shake:[{t:44.85,d:0.5,amp:0.05}],
  titleStyle:"tale",
  titles:[
    {t0:51.65,t1:56.4,kicker:"Episode 1",text:"The Last *Quest*",sub:"The Fifth Bedroll",y:30},
    {t0:56.6,t1:60.3,kicker:"Next episode",text:"The Village That *Waves*",y:30}
  ],
  speakers:{
    narrator:{narrator:true,color:"#E8C77A"},
    maren:{name:"Maren",color:"#C3A6F2"},
    ilo:{name:"Ilo",color:"#9BD98F"},
    oswin:{name:"Sir Oswin",color:"#A9C4E6"},
    bran:{name:"Bran",color:"#EBA26A"},
    corin:{name:"The King",color:"#E0584F"}
  },
  voice:{provider:"files",voiceId:"JBFqnCBsd6RMkjVDRZzb",model:"eleven_v4"},
  captions:{style:"tale",yp:74},
  lines:[
    L("n1","narrator",0.4,"[quiet, warm] Every night, they lay out five bedrolls."),
    L("n2","narrator",3.75,"[quiet] There are only four of them."),
    L("o1","oswin",5.95,"[tired, gentle] Leave it, Bran."),
    L("b1","bran",7.95,"[flat, stubborn] No."),
    L("m1","maren",9.35,"[dry, a little sad] He'd have had the tea on by now."),
    L("i1","ilo",11.75,"He'd have burned it."),
    L("n3","narrator",13.9,"[warm, remembering] Ten years ago, five friends saved this valley."),
    L("n4","narrator",17.6,"Only four came home."),
    L("o2","oswin",20.8,"We end it. Today."),
    L("i2","ilo",23.0,"You said that last spring."),
    L("o3","oswin",25.1,"And I meant it last spring."),
    L("n5","narrator",27.6,"Bran packs the fifth bedroll anyway."),
    L("m2","maren",31.0,"If he asks for me..."),
    L("o4","oswin",33.5,"He won't."),
    L("m3","maren",34.75,"If he does, tell him I'm still angry."),
    L("n6","narrator",38.2,"Three days to the Devil King's gate."),
    L("i3","ilo",41.2,"Someone's watching."),
    L("c1","corin",45.0,"[softly, almost fond] You still carry my bedroll."),
    L("n7","narrator",47.6,"They never said he died.")
  ],
  music:{file:"audio/music-edit.wav",gain:0.5},
  sfx:[
    {t:0,file:"audio/sfx/crackle.mp3",gain:0.22,dur:13.6},
    {t:9.35,file:"audio/sfx/flare.mp3",gain:0.55},
    {t:40.85,file:"audio/sfx/bow.mp3",gain:0.5},
    {t:44.8,file:"audio/sfx/boom.mp3",gain:0.7},
    {t:49.7,file:"audio/sfx/roar.mp3",gain:0.45,dur:3.2}
  ]
};
// strip the null placeholder shots: a cut is "previous shot held to t-0.03, then jump"
const cam=[];story.camera.forEach(k=>{if(k.shot===null){const prev=cam[cam.length-1];cam.push({t:k.t,shot:prev.shot});}else cam.push(k);});
story.camera=cam;
fs.writeFileSync(__dirname+'/story.json',JSON.stringify(story,null,1));console.log('story.json written',cam.length,'camera keys');

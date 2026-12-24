/* overlay.js: captions + title cards drawn as HTML on top of the 3D picture, as a pure function of time.
   Overlay.init(story, captions, aspect) then Overlay.update(t). captions = { style, rtl, words:[{w,t0,t1}] } (made by scripts/captions.mjs). */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const back=x=>{x=clamp(x,0,1)-1;return 1+2.9*x*x*x+1.9*x*x;};
const smooth=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const MAXW={pop:3,marker:5,karaoke:8,clean:9,tale:7,quest:5};
const O={};
O.init=function(story,caps,W,H){
  const root=document.getElementById('ov');root.innerHTML='';
  O.root=root;O.story=story;O.W=W;O.H=H;O.por=H>W;
  const u=Math.min(W,H)/1080;root.style.setProperty('--u',u+'px');
  const cs=story.captions||{};O.cs=cs;O.style=(caps&&caps.style)||cs.style||'marker';
  O.rtl=!!(caps&&caps.rtl)||cs.rtl||false;
  const fs=(cs.size||(O.por?96:84))*u*(O.style==='clean'?.62:1);
  O.fs=fs;
  /* phrases */
  O.phr=[];
  if(caps&&caps.words&&caps.words.length){
    const max=cs.maxWords||MAXW[O.style]||5;let cur=[];
    caps.words.forEach((w,i)=>{
      cur.push(w);const nx=caps.words[i+1];
      /* words left in this sentence after w: don't strand 1-2 of them on their own screen */
      let left=0;for(let j=i+1;j<caps.words.length;j++){const a=caps.words[j];if(a.who!==w.who||a.t0-caps.words[j-1].t1>.45)break;left++;if(/[.!?؟…:;]$/.test(a.w))break;}
      const full=cur.length>=max&&!(left>0&&left<=2&&cur.length+left<=max+2);
      const end=/[.!?؟…:;]$/.test(w.w)||(/[,،]$/.test(w.w)&&cur.length>=2)||full||!nx||(nx.t0-w.t1>.45)||(nx.who!==w.who);   /* a new speaker always starts a new phrase */
      if(end){O.phr.push({t0:cur[0].t0,t1:cur[cur.length-1].t1,words:cur,who:w.who});cur=[];}
    });
  }
  O.capEl=document.createElement('div');O.capEl.className='ov-cap s-'+O.style;O.capEl.style.setProperty('--fs',fs+'px');if(O.rtl)O.capEl.setAttribute('dir','rtl');
  const y=O.por?(cs.yp??cs.y??66):(cs.yl??cs.y??84);O.capY=y;O.capEl.style.top=y+'%';O.capEl.style.transform='translateY(-50%)';
  root.appendChild(O.capEl);O.curPhrase=-2;
  /* cards */
  O.cards=(story.titles||[]).map(c=>{
    const el=document.createElement('div');el.className='ov-card'+((c.style||story.titleStyle)==='tale'?' tale':'');el.style.display='none';
    el.style.setProperty('--hs',((c.size||(O.por?150:130))*u)+'px');el.style.setProperty('--cy',(c.y||(O.por?40:46))+'%');
    if(O.rtl||c.rtl)el.setAttribute('dir','rtl');
    const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
    el.innerHTML=(c.kicker?'<div class="k">'+esc(c.kicker)+'</div><br>':'')+'<div class="h">'+esc(c.text).replace(/\*(.+?)\*/g,'<em>$1</em>')+'</div>'+(c.sub?'<br><div class="s">'+esc(c.sub)+'</div>':'');
    root.appendChild(el);return {c,el};
  });
  if(story.vignette!==false){const v=document.createElement('div');v.className='ov-vignette';root.appendChild(v);}
  if(story.progress){O.bar=document.createElement('div');O.bar.className='ov-bar';root.appendChild(O.bar);}
  if(story.handle){const h=document.createElement('div');h.className='ov-handle';h.textContent=story.handle;h.style.right=(40*u)+'px';h.style.top=(O.por?(150*u):(36*u))+'px';root.appendChild(h);}
  O.fade=document.createElement('div');O.fade.className='ov-fade';O.fade.style.opacity=0;root.appendChild(O.fade);
};
O.update=function(t){
  if(!O.root)return;
  /* captions */
  let pi=-1;for(let i=0;i<O.phr.length;i++){const p=O.phr[i];if(t>=p.t0-.04&&t<=p.t1+.3){pi=i;break;}}
  if(pi!==O.curPhrase){
    O.curPhrase=pi;O.capEl.innerHTML='';O.ws=[];
    if(pi>=0){
      /* captions.place: [{t0,t1,yp,yl}] moves every phrase that STARTS inside [t0,t1) (a close-up whose eyes sit where the caption goes).
         render.mjs --check prints the place entries it needs. */
      const pl=(O.cs.place||[]).find(q=>O.phr[pi].t0>=q.t0&&O.phr[pi].t0<q.t1),py=pl&&(O.por?pl.yp:pl.yl);
      O.capEl.style.top=(py!=null?py:O.capY)+'%';
      const ph=O.phr[pi],sp=(O.story.speakers||{})[ph.who]||null;let host=O.capEl;
      if(O.style==='tale'||O.style==='quest'){
        O.capEl.classList.toggle('narr',!sp||!!sp.narrator);O.capEl.style.setProperty('--sc',(sp&&sp.color)||'#E8C77A');
        if(sp&&sp.name&&!sp.narrator){const n=document.createElement('div');n.className='ov-name';n.textContent=sp.name;O.capEl.appendChild(n);}
        host=document.createElement('div');host.className='ov-row';O.capEl.appendChild(host);
      }
      ph.words.forEach(w=>{const s=document.createElement('span');s.className='ov-w';s.textContent=w.w;host.appendChild(s);O.ws.push({w,s});});
    }
  }
  if(pi>=0){
    const p=O.phr[pi],age=t-p.t0;
    const sc=.9+.1*back(age/.18);O.capEl.style.opacity=String(clamp(age/.08+.2,0,1)*clamp((p.t1+.3-t)/.15,0,1));
    O.capEl.style.transform='translateY(-50%) scale('+sc.toFixed(3)+')';
    O.ws.forEach(({w,s})=>{
      const live=t>=w.t0&&t<w.t1+.02,past=t>=w.t1+.02,on=t>=w.t0;
      s.className='ov-w'+(on?' on':'')+(live?' cur':'')+(past?' past':'');
      if(O.style==='quest'&&live){s.style.transform='translateY('+(-.04*(1-clamp((t-w.t0)/.16,0,1))).toFixed(3)+'em) scale('+(1+.09*(1-clamp((t-w.t0)/.2,0,1))*back(clamp((t-w.t0)/.08,0,1))).toFixed(3)+')';}
      else if(O.style==='pop'&&live){s.style.transform='scale('+(1+.16*back((t-w.t0)/.12)).toFixed(3)+')';}else s.style.transform='';
    });
  }else O.capEl.style.opacity='0';
  /* title cards */
  O.cards.forEach(({c,el})=>{
    if(t<c.t0||t>c.t1){el.style.display='none';return;}
    const age=t-c.t0,left=c.t1-t,k=Math.min(1,left/.3);
    el.style.display='';el.style.opacity=String(Math.min(1,age/.12,k));
    el.style.transform='translate(-50%,-50%) scale('+(back(age/.35)*(.94+.06*k)).toFixed(3)+')';
  });
  /* colour grade on the 3D picture: story.grade = [{t0,t1,fade,sepia,saturate,brightness,contrast}] (e.g. a flashback) */
  if(O.story.grade&&O.story.grade.length){
    const cv=document.getElementById('c');let flt='';
    O.story.grade.forEach(g=>{const fd=g.fade||.3;if(t<g.t0-fd||t>g.t1+fd)return;const w=smooth(Math.min((t-(g.t0-fd))/fd,((g.t1+fd)-t)/fd,1));
      flt='sepia('+((g.sepia||0)*w).toFixed(3)+') saturate('+(1+((g.saturate??1)-1)*w).toFixed(3)+') brightness('+(1+((g.brightness??1)-1)*w).toFixed(3)+') contrast('+(1+((g.contrast??1)-1)*w).toFixed(3)+')';});
    cv.style.filter=flt;
  }
  if(O.bar)O.bar.style.width=(clamp(t/O.story.duration,0,1)*100)+'%';
  /* fades: story.fades = {in:.4,out:.6} */
  const f=O.story.fades||{in:.3,out:.5};let o=0;
  if(f.in&&t<f.in)o=1-t/f.in;const d=O.story.duration;if(f.out&&t>d-f.out)o=Math.max(o,(t-(d-f.out))/f.out);
  O.fade.style.opacity=String(clamp(o,0,1));
};
window.Overlay=O;
})();

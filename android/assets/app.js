/* ============ الطريق — engine ============ */
(function(){
'use strict';
var SAVE_KEY='tariq_save_v11';
var $=function(id){return document.getElementById(id)};

function surv(){return !!(S&&(S.bg==='ocean'||S.bg==='zombie'));}
function mfl(){return surv()?0:-500;}
function mu(){return surv()?'':' ج';}
var CREWDEF=(window.V11&&V11.CREW)||{};
var S={name:'طه',lvl:1,m:0,e:70,r:50,f:60,s:20,k:50,bg:'workshop',seed:1,q:[],log:[],voice:true,music:true,vib:true,started:false};
var V=window.V11, TOTAL=V.TOTAL, CHAPS=null;
function total(){ var b=V.BGS[(S&&S.bg)||'workshop']; return (b&&b.total)||TOTAL; }
(function(){ STORY.levels.forEach(function(l){ (l.choices||[]).forEach(function(c){ if(c.eff&&c.eff.k===undefined){ var v=Math.round((c.eff.r||0)*0.9+(c.eff.m>=200&&(c.eff.r||0)<0?-3:0)); c.eff.k=Math.max(-12,Math.min(12,v)); if(!c.eff.k) delete c.eff.k; } }); }); })();

/* ---------- helpers ---------- */
function num(n){ n=Math.round(n); var s=String(Math.abs(n)); var out=''; for(var i=0;i<s.length;i++){ if(i>0 && (s.length-i)%3===0) out+=','; out+=s[i]; } return (n<0?'-':'')+out; }
function NW(){ return window.Bank? Bank.net(S) : S.m; }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function strip(t){ return String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,'').replace(/[*_]/g,'').trim(); }
function toast(msg){ var t=$('toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(t._t); t._t=setTimeout(function(){t.classList.remove('on')},1800); }
function vib(ms){ if(!S.vib) return; try{ if(window.Android&&Android.vibrate) Android.vibrate(ms); else if(navigator.vibrate) navigator.vibrate(ms);}catch(e){} }

/* ---------- audio ---------- */
var sfx={};
function mkSfx(name,vol){ try{ var a=new Audio('sfx/'+name+'.mp3'); a.preload='auto'; a.volume=vol; sfx[name]=a; }catch(e){} }
['tap','choose','coin','level'].forEach(function(n){ mkSfx(n, n==='tap'?0.25:0.45); });
function play(name){ var a=sfx[name]; if(!a) return; try{ a.currentTime=0; a.play().catch(function(){}); }catch(e){} }
var musicEl=null, musicOn=false;
function musicStart(){ if(!S.music) return; try{ if(!musicEl){ musicEl=new Audio('sfx/ambient.mp3'); musicEl.loop=true; musicEl.volume=0.22; } musicEl.play().then(function(){musicOn=true}).catch(function(){}); }catch(e){} }
function musicStop(){ try{ if(musicEl){ musicEl.pause(); musicOn=false; } }catch(e){} }

/* ---------- tts ---------- */
var CHARS=STORY.chars;
function voiceOf(key){ var c=CHARS[key]||{}; return {p:c.pitch||1.0, r:c.rate||1.0, v:(c.vi===undefined?0:c.vi)}; }
function speak(text,key){
  if(!S.voice) return;
  var t=strip(text); if(!t) return;
  var v=voiceOf(key);
  try{
    if(window.Android && Android.speak){ if(Android.speak2) Android.speak2(t, v.p, v.r, v.v); else Android.speak(t, v.p, v.r); return; }
    if(window.speechSynthesis){
      var u=new SpeechSynthesisUtterance(t); u.lang='ar-EG'; u.pitch=v.p; u.rate=v.r;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    }
  }catch(e){}
}
function hash5(s){var h=5381;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))|0;}return (h>>>0).toString(36);}
var VNAMES={'كيرا':'كيرا','kira':'كيرا','Kira':'كيرا','KIRA':'كيرا'};
function vname(){ return VNAMES[(S.name||'').trim()]||''; }
function voiceFix(t){ var w=words(), nm=vname(); return strip(String(t).replace(/يا \{name\}/g,nm?('يا '+nm):'يا صاحبي').replace(/\{name\}/g,nm).replace(/\{biz\}/g,w.biz).replace(/\{mentor\}/g,w.mentor).replace(/\{partner\}/g,w.partner).replace(/\{wife\}/g,w.wife).replace(/\{rival\}/g,w.rival).replace(/\{official\}/g,w.official)); }
var vEl=null;
function setSpeaking(on){ var p=$('portrait'); if(p) p.classList.toggle('speaking',!!on); }
function stopVoice(){ try{ if(vEl){ vEl.onended=null; vEl.pause(); vEl=null; } }catch(e){} setSpeaking(false); }
function playLine(ln){
  stopVoice(); stopSpeakTTS();
  if(!S.voice) return;
  var h=hash5(ln[0]+'|'+voiceFix(ln[1]));
  if(window.VOICE && window.VOICE[h]){
    try{ vEl=new Audio('voice/'+h+'.mp3'); vEl.volume=1; vEl.onplay=function(){setSpeaking(true)}; vEl.onended=function(){setSpeaking(false)}; vEl.onerror=function(){ setSpeaking(false); speak(nameFix(ln[1]),ln[0]); }; var pr=vEl.play(); if(pr&&pr.catch) pr.catch(function(){ setSpeaking(false); }); }catch(e){}
    return;
  }
  speak(nameFix(ln[1]),ln[0]);
}
function playText(raw){ stopVoice(); stopSpeakTTS(); if(!S.voice) return; var h=hash5('narr|'+voiceFix(raw)); if(window.VOICE&&window.VOICE[h]){ try{ vEl=new Audio('voice/'+h+'.mp3'); vEl.volume=1; var pr=vEl.play(); if(pr&&pr.catch) pr.catch(function(){}); }catch(e){} } }
function stopSpeakTTS(){ try{ if(window.Android&&Android.stopSpeak) Android.stopSpeak(); else if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){} }
function stopSpeak(){ stopVoice(); try{ if(window.Android&&Android.stopSpeak) Android.stopSpeak(); else if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){} }

/* ---------- screens ---------- */
var current='scr-splash', prevScreen='scr-splash';
function show(id){ if(id===current) return; var els=document.querySelectorAll('.screen'); for(var i=0;i<els.length;i++) els[i].classList.remove('on'); $(id).classList.add('on'); prevScreen=current; current=id; }
function hud(on){ $('hud').classList.toggle('hide',!on); }

/* ---------- background ---------- */
var bgFlip=false, lastArt='';
function setBG(art){
  if(!art) return;
  if(S&&S.started&&{workshop:1,warehouse:1,merchant:1,street:1}[S.bg]) art='art2/bg_'+S.bg+'.jpg'; else if(art==='street'&&!(S&&S.started)) art='art2/bg_street.jpg';
  if(S&&S.started&&S.bg==='ocean'&&window.V11&&V11.OCEANBG&&V11.OCEANBG[art]) art='art2/bg_ocean_'+V11.OCEANBG[art]+'.jpg';
  var src=(art.indexOf('/')>=0)?art:'art/'+art+'.svg';
  if(src===lastArt) return;
  lastArt=src;
  var next=bgFlip? $('bg1') : $('bg2');
  var prev=bgFlip? $('bg2') : $('bg1');
  next.onload=function(){ next.classList.add('on'); prev.classList.remove('on'); };
  next.onerror=function(){};
  next.src=src;
  bgFlip=!bgFlip;
}

/* ---------- HUD ---------- */
function refreshHUD(){ if($('btnBank')){ $('btnBank').textContent=surv()?'👥':'🏦'; $('btnBank').setAttribute('aria-label',surv()?'الفريق':'البنك'); }
  $('hudLvl').textContent=S.lvl; if($('hudTot')) $('hudTot').textContent='/ '+total();
  $('hudMoney').textContent=num(S.m)+mu(); if($('hudDay')) $('hudDay').textContent='يوم '+(S.day||0);
  $('barE').style.width=clamp(S.e,0,100)+'%';
  $('barR').style.width=clamp(S.r,0,100)+'%';
  $('barF').style.width=clamp(S.f,0,100)+'%';
  $('barS').style.width=clamp(S.s,0,100)+'%';
  $('barK').style.width=clamp(S.k,0,100)+'%';
}

/* ---------- save ---------- */
function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} }
function load(){ try{ var raw=localStorage.getItem(SAVE_KEY); if(!raw) return null; var o=JSON.parse(raw); if(!o||!o.started) return null; return o; }catch(e){ return null; } }

/* ---------- chapter ---------- */
function chaps(){ if(!CHAPS||CHAPS.bg!==S.bg){ CHAPS=V.chaptersFor(S.bg); CHAPS.bg=S.bg; } return CHAPS; }
function chapterOf(n){ var c=chaps(); for(var i=0;i<c.length;i++){ if(n>=c[i].span[0]&&n<=c[i].span[1]) return c[i]; } return c[c.length-1]; }
function levelData(n){
  if(n>total()) return null;
  var od=V.odd&&V.odd(n); if(od) return od;
  if((S.bg||'workshop')==='workshop' && (S.fp||0)<60){
    var pre=(n>=3&&(S.preRun||0)<2)? V.getLevel(S,n) : null;
    if(pre && pre.cons) return pre;
    if(pre && pre.n===n && S.q && S.q.some(function(x){return x.lvl===n;})) return pre;
    for(var i=0;i<STORY.levels.length;i++) if(STORY.levels[i].n===(S.fp||0)+1){ STORY.levels[i].fixed=true; return STORY.levels[i]; }
    return null;
  }
  return V.getLevel(S,n);
}
function words(){ return (V.BGS[S.bg||'workshop']||V.BGS.workshop).words; }
function nameFix(t){ var w=words(); return String(t).replace(/\{name\}/g,S.name||'طه').replace(/\{biz\}/g,w.biz).replace(/\{mentor\}/g,w.mentor).replace(/\{partner\}/g,w.partner).replace(/\{wife\}/g,w.wife).replace(/\{rival\}/g,w.rival).replace(/\{official\}/g,w.official); }
function avFor(key){ var b=V.BGS[S.bg||'workshop']; if(b&&b.av&&b.av[key]) return b.av[key]; return (CHARS[key]||{}).av; }
function castName(key){ var b=V.BGS[S.bg||'workshop']; if(b&&b.cast&&b.cast[key]) return b.cast[key]; return (CHARS[key]||{}).name; }
var KL={m:'فلوس',e:'طاقة',r:'سمعة',f:'عيلة',s:'مهارة',k:'ضمير'};
function fxText(eff){ var a=[]; KL.m=surv()?'موارد':'فلوس'; for(var k in eff){ var v=eff[k]; if(!v) continue; a.push(KL[k]+' '+(v>0?'+':'−')+num(Math.abs(v))+(k==='m'?mu():'')); } return a.length?a.join(' · '):'من غير تغيير في الأرقام'; }

/* ---------- flow ---------- */
var cur=null, lineI=0;

var pendingBG='workshop';
function newGame(name){
  var b=V.BGS[pendingBG], st=b.start;
  S={name:name||'طه',bg:pendingBG,seed:1+Math.floor(Math.random()*99999),q:[],lvl:1,m:st.m,e:st.e,r:st.r,f:st.f,s:st.s,k:st.k,log:[],fl:{},used:{},plan:{},failed:{},day:0,fp:0,preRun:0,voice:S.voice,music:S.music,vib:S.vib,started:true}; CHAPS=null; if(window.Bank&&!surv()) Bank.init(S); if(surv()) S.crew=[];
  save(); musicStart(); startLevel(1,true);
}

function startLevel(n,forceChapter){
  var lv=levelData(n); if(!lv){ return ending(); }
  S.lvl=n; save(); refreshHUD(); hud(true);
  var ch=chapterOf(n);
  var isFirst=(ch.span[0]===n);
  if(isFirst || forceChapter){
    $('chNum').textContent=ch.num;
    $('chTitle').textContent=ch.title;
    $('chSub').textContent=ch.sub;
    setBG(ch.art);
    hud(false);
    show('scr-chapter');
    setTimeout(function(){ playText(ch.title+'. '+ch.sub); },450);
    $('btnChGo').onclick=function(){ play('tap'); openScene(lv,ch); };
    return;
  }
  openScene(lv,ch);
}

function openScene(lv,ch){
  cur=lv; lineI=0; hud(true);
  setBG(lv.art||ch.art);
  $('sceneKicker').textContent=ch.num+' · المستوى '+lv.n;
  $('sceneTitle').textContent=nameFix(lv.title);
  $('choices').style.display='none';
  $('choices').innerHTML='';
  $('dlg').style.display='block';
  show('scr-scene');
  renderLine();
}

function renderLine(){
  var lv=cur; var ln=lv.lines[lineI];
  if(!ln){ return renderChoices(); }
  var key=ln[0], text=nameFix(ln[1]);
  var isNarr=(key==='narr');
  var ch=CHARS[key]||{};
  var av=$('avaImg');
  $('dlgText').className='line'+(isNarr?' narr':'');
  $('dlgText').textContent=text;
  $('dlgHint').textContent=isNarr?'اضغط للتالي':'اضغط للتالي';
  if(isNarr){ figShow(null); av.classList.add('hidden'); $('whoName').textContent='الراوي'; $('btnSpeak').style.visibility='visible'; showPortrait('narr','الراوي'); playLine(ln); }
  else{
    av.classList.remove('hidden');
    
    $('whoName').textContent=(key==='me'?(S.name||'طه'):castName(key));
    $('btnSpeak').style.visibility='visible';
    showPortrait(survImg(key)||avFor(key)||'ta7a',(key==='me'?(S.name||'طه'):castName(key)));
    figShow(key,text);
    playLine(ln);
  }
  $('nextDot').style.visibility='visible';
}

var FIGMAP={me:'st_hero',ragab:'st_hosnein',khaled:'st_walid',nour:'st_layla',sayed:'st_zakaria',fat7i:'st_fathi'}, figTimer=null, figFlip=0;
function figEl(){ var f=document.getElementById('fig'); if(!f){ f=document.createElement('img'); f.id='fig'; f.alt=''; var sc=document.getElementById('scr-scene'); sc.insertBefore(f,sc.firstChild); } return f; }
function figShow(key,text){
  var f=figEl(), p=$('portrait'); clearInterval(figTimer);
  if(!key||S.bg!=='street'||!FIGMAP[key]){ f.style.display='none'; document.body.classList.remove('hasfig'); if(p) p.classList.remove('hidefig'); return; }
  var base='art2/'+FIGMAP[key]; document.body.classList.add('hasfig'); f.style.display='block'; f.className=(key==='me'?'fig left':'fig right'); f.src=base+'_p1.webp'; if(p) p.classList.add('hidefig');
  var t=0, dur=Math.min(9000,Math.max(1500,String(text||'').length*70));
  figTimer=setInterval(function(){ t+=420; figFlip^=1; f.src=base+(figFlip?'_p2':'_p1')+'.webp'; if(t>=dur){ clearInterval(figTimer); f.src=base+'_p1.webp'; } },420);
}
var SURVMAP={ocean:{ragab:'awad',khaled:'zizo',nour:'maryam',sayed:'shaker',fat7i:'officer'},zombie:{ragab:'medhat',khaled:'yasin',nour:'dina',sayed:'amr',fat7i:'wagdy'}};
function survImg(key){ if(!surv()) return null; var id=(SURVMAP[S.bg]||{})[key]; return (id&&window.V11&&V11.CREWIMG&&V11.CREWIMG[id])?'art2/crew_'+id+'.jpg':null; }
function showPortrait(av,name){ $('pImg').classList.toggle('crewph',av.indexOf('crew_')>=0); var p=$('portrait'); p.classList.remove('off'); var im=$('pImg'); var src=(av.indexOf('/')>=0)?av:'avatars/'+av+'.svg'; p.classList.toggle('mini',!!(cur&&cur.img)); if(im.getAttribute('src')!==src) im.src=src; $('pName').textContent=name; }
function advance(){
  if(current!=='scr-scene') return;
  if($('choices').style.display==='flex') return;
  play('tap');
  lineI++;
  if(lineI<cur.lines.length) renderLine();
  else renderChoices();
}

function canPick(c){
  if(!c.req) return {ok:true};
  for(var k in c.req){
    var need=c.req[k], have=({m:S.m,e:S.e,r:S.r,f:S.f,s:S.s,k:S.k})[k];
    if(have<need) return {ok:false,why:c.lock||('محتاج '+(k==='m'?num(need)+' جنيه':k==='s'?'مهارة '+need:k==='r'?'سمعة '+need:k==='e'?'طاقة '+need:'عيلة '+need))};
  }
  return {ok:true};
}

function renderChoices(){
  stopSpeak(); $('portrait').classList.add('off');
  $('dlg').style.display='none';
  var box=$('choices'); box.innerHTML=''; box.style.display='flex';
  var gs=cur.choices.map(function(c){ var g=canPick(c); if(g.ok){ var pj=S.m+((c.eff&&c.eff.m)||0); if(pj<mfl()){ g={ok:false,floor:true,short:Math.ceil(mfl()-pj),why:(surv()?'موارد مش كفاية: ناقص '+num(Math.ceil(mfl()-pj)):'ناقص '+num(Math.ceil(mfl()-pj))+' ج · 🏦 اطلب قرض')}; } } return g; });
  var anyOK=gs.some(function(g){return g.ok;}), canLoan=gs.some(function(g){return g.floor && window.Bank && !surv() && Bank.avail(S)>=g.short;});
  if(!anyOK && !canLoan){ var bi=-1,bm=-1e12; cur.choices.forEach(function(c,i){ if(gs[i].floor && ((c.eff&&c.eff.m)||0)>bm){bm=(c.eff&&c.eff.m)||0;bi=i;} }); if(bi>=0) gs[bi]={ok:true,forced:true}; }
  cur.choices.forEach(function(c,i){
    var b=document.createElement('button');
    b.className='choice';
    b.style.animationDelay=(i*60)+'ms';
    var g=gs[i];
    if(!g.ok) b.classList.add('locked');
    var html='<span>'+nameFix(c.t)+'</span>';
    var hint=fxText(c.eff||{})||c.cx||'';
    if(g.forced) hint+=surv()?' · ⚠️ الموارد مش كفاية، القرار ده هيصفّر مخزونك':' · ⚠️ مفيش قرض متاح، القرار ده هيوصلك للحد الأدنى';
    if(!g.ok) hint='🔒 '+(g.why||'مش متاح');
    if(hint) html+='<span class="cx">'+hint+'</span>';
    b.innerHTML=html;
    b.onclick=function(){
      if(!g.ok){ play('tap'); if(g.floor && window.Bank && !surv()){ Bank.open({need:g.short,cb:renderChoices}); } else toast(g.why||'مش متاح'); return; }
      pick(c);
    };
    box.appendChild(b);
  });
  $('nextDot').style.visibility='hidden';
}

function crewList(){ return (S.crew||[]).map(function(id){var h=CREW()[id]; if(h) h.id=id; return h;}).filter(Boolean); }
function CREW(){ return (window.V11&&V11.CREW)||{}; }
function crewStep(c){
  var notes=[]; if(!surv()) return notes; S.crew=S.crew||[];
  if(c.crew && CREW()[c.crew] && S.crew.indexOf(c.crew)<0){ S.crew.push(c.crew); var h=CREW()[c.crew]; notes.push({k:'x',v:0,label:'🤝 انضم لفريقك: '+h.name+' ('+h.skill+')'}); }
  if(!cur.crisis && !c.crew){ crewList().forEach(function(h){ if(S.lvl%2===1||!h.alt){ var g=h.gift; for(var k in g){ S[k]=S[k]+g[k]; notes.push({k:k,v:g[k],label:'من '+h.name}); } } });
    var L=crewList(); if(L.length){ var h2=L[(S.lvl*7+S.seed)%L.length]; if(h2.say&&h2.say.length){ notes.push({k:'x',v:0,label:h2.icon+' '+h2.name+': «'+h2.say[(S.lvl+S.seed)%h2.say.length]+'»'}); } } }
  S.e=clamp(S.e,0,100); S.r=clamp(S.r,0,100); S.f=clamp(S.f,0,100); S.s=clamp(S.s,0,100); S.k=clamp(S.k,0,100);
  S.crewNotes=notes; return notes;
}
function pick(c){
  play('choose'); vib(18);
  var before={};
  var eff=c.eff||{};
  for(var k in eff){ S[k]=S[k]+eff[k]; }
  S.e=clamp(S.e,0,100); S.r=clamp(S.r,0,100); S.f=clamp(S.f,0,100); S.s=clamp(S.s,0,100); S.k=clamp(S.k,0,100); if(S.m<mfl()) S.m=mfl();
  S.fl=S.fl||{}; S.used=S.used||{}; S.fl[cur.title+'#'+cur.choices.indexOf(c)]=S.lvl; S.used[cur.title]=1; if(cur.fixed){ S.fp=(S.fp||0)+1; S.preRun=0; } else if(cur.cons){ S.preRun=(S.preRun||0)+1; }
  if(c.endKey) S.pendingEnd=c.endKey;
  var crewNote=crewStep(c);
  var bankNote=[];
  if(!cur.crisis){ S.day=(S.day||0)+10; if(window.Bank&&!surv()){ bankNote=Bank.tick(S); S.r=clamp(S.r,0,100); } }
  S.bankNote=bankNote;
  if(c.later){ S.q=S.q||[]; S.q.push({lvl:S.lvl+2+Math.floor(Math.random()*3),id:c.later.id}); }
  // living costs
  var ch=chapterOf(S.lvl);
  var extra=[];
  if(S.lvl%5===0 && ch.cost){
    var cost=((S.bg||'workshop')==='workshop'&&S.lvl<=60)?ch.cost:(surv()?Math.round((30+S.lvl*2)/10)*10:Math.round((80+S.lvl*5)/10)*10);
    cost=Math.max(0,Math.min(cost,S.m-mfl())); S.m-=cost;
    if(cost>0) extra.push({k:'m',v:-cost,label:'مصاريف المعيشة'});
    if(S.lvl>10){ var dr=S.lvl>60?5:2, df=S.lvl>60?6:3; S.r=clamp(S.r-dr,0,100); S.f=clamp(S.f-df,0,100); extra.push({k:'r',v:-dr,label:'الأيام بتاكل من السمعة'}); extra.push({k:'f',v:-df,label:'البعد عن العيلة'}); }
  }
  if(S.e>0 && S.e<15){ S.e=clamp(S.e+18,0,100); extra.push({k:'e',v:18,label:'ارتحت شوية'}); }
  S.log.push({lvl:S.lvl,title:nameFix(cur.title),choice:nameFix(c.t),out:nameFix(c.out||''),ch:ch.num});
  save();
  showResult(c, before, extra);
}

function showResult(c, before, extra){
  $('resKicker').textContent='المستوى '+S.lvl+' · النتيجة';
  $('resText').textContent=nameFix(c.out||'');
  var box=$('resDeltas'); box.innerHTML='';
  KL.m=surv()?'موارد':'فلوس'; var labels=KL;
  var eff=c.eff||{};
  for(var k in eff){
    var v=eff[k]; if(!v) continue;
    var d=document.createElement('span');
    d.className='d '+(v>0?'plus':'minus');
    d.textContent=(v>0?'+':'−')+num(Math.abs(v))+(k==='m'?mu():'')+' '+labels[k];
    box.appendChild(d);
  }
  extra.forEach(function(x){
    var d=document.createElement('span');
    d.className='d '+(x.v>0?'plus':'minus');
    d.textContent=(x.v>0?'+':'−')+num(Math.abs(x.v))+(x.k==='m'?mu():'')+' '+x.label;
    box.appendChild(d);
  });
  if(!box.children.length){ var d=document.createElement('span'); d.className='d'; d.textContent='مفيش تغيير في الأرقام'; box.appendChild(d); }
  if(surv()){ var cn=(S.crewNotes||[]); $('resBank').innerHTML=cn.length?('<b>👥 فريقك</b>'+cn.map(function(n){return n.k==='x'?n.label:(n.label+': '+(n.v>0?'+':'−')+Math.abs(n.v)+' '+KL[n.k]);}).join('<br>')):''; $('resBank').style.display=cn.length?'block':'none'; S.crewNotes=[]; } else {
  $('resBank').innerHTML=(S.bankNote&&S.bankNote.length)?('<b>🏦 البنك والسوق</b>'+S.bankNote.join('<br>')):''; $('resBank').style.display=(S.bankNote&&S.bankNote.length)?'block':'none'; }
  $('resWisdom').innerHTML='<b>حكمة</b>'+nameFix(c.wisdom||cur.wisdom||'');
  refreshHUD();
  play(S.lvl%10===0?'level':'coin');
  show('scr-result');
  setTimeout(function(){ playText(c.out||''); },450);
}

function nextLevel(){
  if(S.pendingEnd){ var pk=S.pendingEnd; S.pendingEnd=null; save(); return ending(pk); }
  var fk=V.failKey(S);
  if(fk){
    S.failed=S.failed||{};
    if(S.failed[fk]) return ending(fk);
    S.failed[fk]=1; save();
    var sc=JSON.parse(JSON.stringify((V.FAILSBG&&V.FAILSBG[S.bg]&&V.FAILSBG[S.bg][fk])||V.FAILS[fk])); sc.crisis=true; sc.n=S.lvl;
    hud(true); setBG(sc.art); openScene(sc,chapterOf(S.lvl)); return;
  }
  var n=S.lvl+1;
  if(n>total()) return ending();
  startLevel(n);
}

/* ---------- ending ---------- */
function ending(fk){
  var e=(S.bg&&S.bg!=='workshop'&&V.ENDINGS[S.bg])||STORY.endings;
  var mScore=clamp(NW()/12000,0,1)*100;
  var score=S.r*0.28+S.f*0.28+S.s*0.22+mScore*0.22;
  var pickId='wise';
  if(NW()>=9000 && (S.f<45||S.r<45)) pickId='money';
  else if(S.f>=70 && S.r>=65 && NW()<4000) pickId='heart';
  else if(S.k>=70 && S.f>=60 && NW()<6000) pickId='heart';
  else if(score>=68) pickId='built';
  else if(score<42) pickId='learn';
  var end=e[pickId]||e.wise; if(fk&&V.FAILEND[fk]) end=(V.FAILENDBG&&V.FAILENDBG[S.bg]&&V.FAILENDBG[S.bg][fk])||V.FAILEND[fk];
  $('endTitle').textContent=end.title;
  $('endBody').textContent=nameFix(end.body);
  var st=$('endStats'); st.innerHTML='';
  [['الأيام',num(S.day||0)+' يوم'],['صافي الثروة',num(NW())+' جنيه'],['الضمير',Math.round(S.k)+' من 100'],['السمعة',Math.round(S.r)+' من 100'],['العيلة',Math.round(S.f)+' من 100'],['المهارة',Math.round(S.s)+' من 100']].forEach(function(p){
    var d=document.createElement('div'); d.className='st'; d.innerHTML='<span>'+p[0]+'</span><b>'+p[1]+'</b>'; st.appendChild(d);
  });
  S.started=true; S.finished=true; save();
  musicStop(); play('level'); hud(false);
  show('scr-ending');
  setTimeout(function(){ playText(end.title+'. '+end.body); },900);
}

/* ---------- journal ---------- */
function openJournal(){
  var list=$('journalList'); list.innerHTML='';
  if(!S.log.length){ list.innerHTML='<div class="empty">لسه مفيش حاجة في الدفتر. كل اختيار بتاخده هيتكتب هنا.</div>'; }
  else{
    S.log.slice().reverse().forEach(function(r){
      var d=document.createElement('div'); d.className='jrow';
      d.innerHTML='<div class="jl">'+r.ch+' · المستوى '+r.lvl+' — '+r.title+'</div>'+
                  '<div class="jt">'+r.choice+'</div>'+
                  '<div class="jc">'+r.out+'</div>';
      list.appendChild(d);
    });
  }
  show('scr-journal');
}


/* ---------- in-app confirm (WebView has no native dialogs) ---------- */
function askConfirm(msg, onYes, yesLabel, noLabel){
  var old=document.getElementById('askwrap'); if(old) old.parentNode.removeChild(old);
  var w=document.createElement('div'); w.id='askwrap';
  w.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(4,12,14,.72);display:flex;align-items:center;justify-content:center;padding:24px';
  var c=document.createElement('div');
  c.style.cssText='background:linear-gradient(180deg,#F4E9D3,#E4D4B8);color:#1b2b2c;border-radius:20px;padding:20px;max-width:330px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.5)';
  c.innerHTML='<div style="font-size:15px;line-height:1.8;margin-bottom:16px">'+msg+'</div>';
  var row=document.createElement('div'); row.style.cssText='display:flex;gap:8px';
  var y=document.createElement('button'); y.textContent=yesLabel||'أيوه'; y.className='btn'; y.style.cssText='flex:1;padding:12px;font-size:14.5px';
  var n=document.createElement('button'); n.textContent=noLabel||'لأ'; n.className='btn ghost'; n.style.cssText='flex:1;padding:12px;font-size:14.5px;background:rgba(27,43,44,.08);color:#1b2b2c;border:1px solid rgba(27,43,44,.2)';
  y.onclick=function(ev){ ev.stopPropagation(); w.parentNode.removeChild(w); if(onYes) onYes(); };
  n.onclick=function(ev){ ev.stopPropagation(); w.parentNode.removeChild(w); };
  row.appendChild(y); row.appendChild(n); c.appendChild(row); w.appendChild(c); document.body.appendChild(w);
}

/* ---------- background select ---------- */
function openBG(){
  var box=$('bgList'); box.innerHTML='';
  ['workshop','warehouse','merchant','street','ocean','zombie'].forEach(function(id){
    var b=V.BGS[id]; var d=document.createElement('button'); d.className='bgopt';
    d.innerHTML='<span class="bgi">'+b.icon+'</span><span class="bgt"><b>'+b.name+'</b><small>'+b.blurb+'</small></span>';
    d.onclick=function(){ play('tap'); pendingBG=id; show('scr-name'); $('inpName').focus(); };
    box.appendChild(d);
  });
  show('scr-bg');
}
window.__ttsState=function(ready,ar){ if(!ar){ window.__noAr=true; try{ toast('مفيش صوت عربي على الموبايل: ثبّت Google Text-to-Speech واختار العربي من الإعدادات'); }catch(e){} var b=$('ttsHelp'); if(b) b.style.display='block'; } };
/* ---------- boot ---------- */
function boot(){
  var sv=load();
  if(sv){
    S=sv; if(!S.bg) S.bg='workshop'; if(S.k===undefined) S.k=50; if(!S.q) S.q=[]; if(!S.seed) S.seed=1; if(!S.fl) S.fl={}; if(!S.used) S.used={}; if(!S.plan) S.plan={}; if(!S.failed) S.failed={}; if(S.day===undefined) S.day=0; if(window.Bank&&!surv()) Bank.init(S); if(surv()) S.crew=[];
    $('btnContinue').style.display='block';
    $('btnContinue').textContent='كمّل من المستوى '+S.lvl;
  }
  $('togVoice').classList.toggle('on',!!S.voice);
  $('togMusic').classList.toggle('on',!!S.music);
  $('togVib').classList.toggle('on',!!S.vib);
  setBG('street');
}

$('btnStart').onclick=function(){ play('tap'); if(load()){ askConfirm('في تقدم محفوظ. تبدأ من الأول؟', function(){ openBG(); }); return; } openBG(); };
$('btnContinue').onclick=function(){ play('tap'); musicStart(); hud(true); refreshHUD(); startLevel(S.lvl); };
$('btnNameGo').onclick=function(){
  var v=($('inpName').value||'').trim(); if(!v) v='طه';
  play('tap'); newGame(v);
};
$('btnNext').onclick=function(){ play('tap'); nextLevel(); };
$('btnSpeak').onclick=function(ev){ ev.stopPropagation(); var ln=cur&&cur.lines[lineI]; if(ln) playLine(ln); };
$('scr-scene').addEventListener('click',function(ev){
  if(ev.target.closest('.choice')) return;
  if(ev.target.closest('#btnSpeak')) return;
  advance();
});
if($('btnBank')) $('btnBank').onclick=function(){ play('tap'); if(surv()){ crewOpen(); return; } if(window.Bank) Bank.open(); };
function crewOpen(){
  var p=document.getElementById('crewPanel'); if(!p){ p=document.createElement('div'); p.id='crewPanel'; p.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:18px'; document.body.appendChild(p); }
  var L=crewList(); var h='<div style="background:#12302f;border:1px solid #c9a24a;border-radius:16px;padding:16px;max-width:420px;width:100%;max-height:80vh;overflow:auto;direction:rtl;color:#f3e9cf"><h3 style="margin:0 0 8px">👥 فريقك'+(L.length?' ('+L.length+')':'')+'</h3>';
  if(!L.length) h+='<p style="opacity:.85;line-height:1.7">إنت الناجي الوحيد لسه. اتعرف على ناس في الطريق وهتلاقي حد يساعدك. كل مساعد له مهارة وشخصية وبيجيب موارد.</p>';
  L.forEach(function(x){ var g=[]; for(var k in x.gift) g.push(KL[k]+' +'+x.gift[k]); var ci=(window.V11&&V11.CREWIMG&&V11.CREWIMG[x.id])?'<img src="art2/crew_'+x.id+'.jpg" style="width:64px;height:64px;border-radius:50%;object-fit:cover;object-position:50% 18%;float:right;margin-left:10px;border:2px solid #c9a24a">':''; h+='<div style="margin:8px 0;padding:8px;background:rgba(255,255,255,.06);border-radius:10px;line-height:1.6">'+ci+'<b>'+x.icon+' '+x.name+'</b> · '+x.skill+'<br><span style="opacity:.85">'+x.persona+'</span><br><span style="color:#e6c36a">بيجيب: '+g.join(' · ')+(x.alt?' (كل مستوى تاني)':' (كل مستوى)')+'</span></div>'; });
  h+='<button class="btn" id="crewX" style="margin-top:10px">تمام</button></div>'; p.innerHTML=h; p.style.display='flex'; document.getElementById('crewX').onclick=function(){p.style.display='none';};
}
$('btnMenu').onclick=function(){ play('tap'); show('scr-menu'); };
$('btnMClose').onclick=function(){ play('tap'); show(prevScreen==='scr-menu'?'scr-splash':prevScreen); };
$('btnJournal0').onclick=function(){ play('tap'); openJournal(); };
$('btnJClose').onclick=function(){ play('tap'); show(prevScreen==='scr-journal'?'scr-splash':prevScreen); };
$('btnEndJournal').onclick=function(){ play('tap'); openJournal(); };
$('btnEndAgain').onclick=function(){ askConfirm('نمسح التقدم ونبدأ من الأول؟', function(){ try{localStorage.removeItem(SAVE_KEY)}catch(e){} S.started=false; $('btnContinue').style.display='none'; show('scr-splash'); }); };
$('togVoice').onclick=function(){ S.voice=!S.voice; this.classList.toggle('on',S.voice); save(); if(!S.voice) stopSpeak(); };
$('togMusic').onclick=function(){ S.music=!S.music; this.classList.toggle('on',S.music); save(); if(S.music) musicStart(); else musicStop(); };
var th=$('ttsHelpBtn'); if(th) th.onclick=function(){ try{ if(window.Android&&Android.openTtsSettings) Android.openTtsSettings(); }catch(e){} };
$('togVib').onclick=function(){ S.vib=!S.vib; this.classList.toggle('on',S.vib); save(); };
$('btnReset').onclick=function(){ askConfirm('هتمسح كل التقدم. متأكد؟', function(){ try{localStorage.removeItem(SAVE_KEY)}catch(e){} location.reload(); }); };

window.__onBack=function(){
  if(current==='scr-menu'||current==='scr-journal'){ show(S.started?'scr-scene':'scr-splash'); return true; }
  if(current==='scr-scene'){ show('scr-menu'); return true; }
  if(current==='scr-ending'){ return true; }
  return false;
};
window.__ttsState=function(ready,arabic){ window.__TTS={ready:ready,arabic:arabic}; };
window.__onSpeakEnd=function(){};


/* dev hooks (no effect in app: index.html loads without a query string) */
function devBoot(){
  var q=location.search||'';
  if(q.indexOf('dev=')<0) return false;
  var m=/lvl=(\d+)/.exec(q); var n=m?parseInt(m[1],10):4;
  S={name:'طه',lvl:n,m:2450,e:62,r:64,f:71,s:47,log:[],voice:false,music:false,vib:false,started:true};
  hud(true); refreshHUD(); cur=levelData(n); lineI=0;
  setBG(cur.art||chapterOf(n).art);
  document.getElementById('sceneKicker').textContent=chapterOf(n).num+' · المستوى '+n;
  document.getElementById('sceneTitle').textContent=nameFix(cur.title);
  show('scr-scene'); renderLine();
  if(q.indexOf('choices')>=0){ lineI=cur.lines.length; renderChoices(); }
  if(q.indexOf('result')>=0){ pick(cur.choices[0]); }
  if(q.indexOf('ending')>=0){ S.m=12400;S.r=78;S.f=74;S.s=82; S.log=[{lvl:1,title:'آخر يوم',choice:'أنزل السوق',out:'لفيت على عشر ورش',ch:'الفصل الأول'}]; ending(); }
  if(q.indexOf('chapter')>=0){ startLevel(1,true); }
  if(q.indexOf('auto')>=0){
    var errs=[]; var seenLevels=0;
    for(var n=1;n<=60;n++){
      var L=levelData(n); if(!L){ errs.push('missing '+n); continue; }
      seenLevels++;
      for(var ci=0;ci<L.choices.length;ci++){
        try{ S.lvl=n; cur=L; lineI=0; pick(L.choices[ci]); }catch(e){ errs.push(n+'.'+ci+':'+e.message); }
      }
      try{ S.lvl=n; cur=L; nextLevel(); }catch(e){ errs.push('next'+n+':'+e.message); }
    }
    try{ S.m=20000; S.r=70; S.f=70; S.s=70; ending(); }catch(e){ errs.push('end:'+e.message); }
    document.body.setAttribute('data-test', seenLevels+' levels, errors: '+(errs.length?errs.join(' | '):'NONE'));
    return true;
  }
  if(q.indexOf('journal')>=0){ S.log=[{lvl:1,title:'آخر يوم',choice:'أنزل السوق وأدور على شغل',out:'لفيت على عشر ورش. واحد بس قال تعالى بكرة.',ch:'الفصل الأول'},{lvl:2,title:'خمسين جنيه',choice:'أقول لسيد لأ',out:'مشيت، ولقيت عمك بيطلب واحد يساعده.',ch:'الفصل الأول'}]; openJournal(); }
  return true;
}

window.__G={vf:function(w,t){return hash5(w+"|"+voiceFix(t));},S:function(){return S},save:save,refreshHUD:refreshHUD,num:num,clamp:clamp,toast:toast,play:play};
document.addEventListener('DOMContentLoaded',function(){ if(!devBoot()) boot(); });
if(document.readyState!=='loading'){ if(!devBoot()) boot(); }
})();

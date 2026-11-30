global.window={Bank:{}};global.document={};var fs=require('fs');var A='/home/sandbox/game/android/assets/';
eval(fs.readFileSync(A+'story.js','utf8').replace('var STORY','window.STORY'));eval(fs.readFileSync(A+'story2.js','utf8'));eval(fs.readFileSync(A+'story3.js','utf8'));
['story4w.js','story4m.js','story4s.js','story4av.js','story5.js','story6s.js','story6w.js','story6wh.js','story6m.js','story6st.js','story7a.js','story7b.js','story7c.js','story7d.js','story8st.js','story8st2.js','story9a.js','story9o1.js','story9z1.js','story9c.js','story9d.js','story9r.js','intro.js','story8me2.js','story8wh2.js','story8w1.js','story8me1.js','story8wh1.js','story8st4.js','story8st3.js'].forEach(function(f){eval(fs.readFileSync(A+f,'utf8'));});
var V=window.V11,STORY=window.STORY;
function hash(s){var h=5381;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))|0;}return (h>>>0).toString(36);}
function strip(t){return String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,'').replace(/[*_]/g,'').trim();}
function fix(t,w){return String(t).replace(/يا \{name\}/g,'يا صاحبي').replace(/\{name\}/g,'').replace(/\{biz\}/g,w.biz).replace(/\{mentor\}/g,w.mentor).replace(/\{partner\}/g,w.partner).replace(/\{wife\}/g,w.wife).replace(/\{rival\}/g,w.rival).replace(/\{official\}/g,w.official);}
var out={};
function addT(who,raw,w){ if(!raw) return; var t=strip(fix(raw,w)); if(!t) return; out[who+'|'+t]={who:who,text:t,h:hash(who+'|'+t)}; }
function add(l,w){ (l.lines||[]).forEach(function(ln){addT(ln[0],ln[1],w)}); (l.choices||[]).forEach(function(c){addT('narr',c.out,w)}); }
Object.keys(V.BGS).forEach(function(b){ var w=V.BGS[b].words;
 if(b==='workshop') STORY.levels.forEach(function(l){add(l,w)});
 else (V.ARC[b]||[]).forEach(function(l){add(l,w)});
 V.EV.forEach(function(l){add(l,w)}); (V.BGEV&&V.BGEV[b]||[]).forEach(function(l){add(l,w)}); Object.keys(V.LATER).forEach(function(i){add(V.LATER[i],w)});
 V.chaptersFor(b).forEach(function(c){addT('narr',c.title+'. '+c.sub,w)});
 var e=(b!=='workshop'&&V.ENDINGS[b])||STORY.endings; Object.keys(e).forEach(function(k){addT('narr',e[k].title+'. '+e[k].body,w)});
});
V.ODD.forEach(function(l){add(l,V.BGS.workshop.words)});
Object.keys(V.BGS).forEach(function(b){var w=V.BGS[b].words;
 (V.CONS[b]||[]).forEach(function(l){add(l,w)});
 Object.keys(V.FAILS).forEach(function(k){add(V.FAILS[k],w);var e=V.FAILEND[k];addT('narr',e.title+'. '+e.body,w)});});
['ocean','zombie'].forEach(function(b){(V.ODDSURV&&V.ODDSURV[b]||[]).forEach(function(l){add(l,V.BGS[b].words);});});
Object.keys(window.V11INTRO||{}).forEach(function(b){window.V11INTRO[b].forEach(function(d){addT('narr',d[1],V.BGS[b].words);});});
['redmoon'].forEach(function(b){var w=V.BGS[b].words; var fb=(V.FAILSBG&&V.FAILSBG[b])||{}; Object.keys(fb).forEach(function(k){add(fb[k],w);}); var fe=(V.FAILENDBG&&V.FAILENDBG[b])||{}; Object.keys(fe).forEach(function(k){addT('narr',fe[k].title+'. '+fe[k].body,w);});});
var arr=Object.keys(out).map(function(k){return out[k]});
fs.writeFileSync('lines.json',JSON.stringify(arr));
var ex=0;arr.forEach(function(a){if(fs.existsSync('mp3/'+a.h+'.mp3'))ex++});
console.log(arr.length,'existing',ex,'chars',arr.reduce(function(s,a){return s+a.text.length},0));

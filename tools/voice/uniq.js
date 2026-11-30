global.window={Bank:{}};global.document={};var fs=require('fs');var A='/home/sandbox/game/android/assets/';
eval(fs.readFileSync(A+'story.js','utf8').replace('var STORY','window.STORY'));
['story2.js','story3.js','story4w.js','story4m.js','story4s.js','story4av.js','story5.js','story6s.js','story6w.js','story6wh.js','story6m.js','story6st.js','story7a.js','story7b.js','story7c.js','story7d.js','story8st.js','story8st2.js','story9a.js','story9o1.js','story9z1.js','story9c.js','story9d.js','story8me2.js','story8wh2.js','story8w1.js','story8me1.js','story8wh1.js','story8st4.js','story8st3.js'].forEach(function(f){eval(fs.readFileSync(A+f,'utf8'));});
var V=window.V11,STORY=window.STORY;
function norm(l){var t=(l.lines||[]).map(function(x){return x[1]}).join(' ');return t.replace(/\{[a-z]+\}/g,'').replace(/[\u064B-\u065F]/g,'').replace(/[0-9٠-٩]+/g,'#').replace(/[^\u0600-\u06FFa-z#]+/g,' ').trim();}
var rep={};
Object.keys(V.BGS).forEach(function(b){
 var pool=[].concat(b==='workshop'?STORY.levels:(V.ARC[b]||[]),V.EV,(V.BGEV&&V.BGEV[b]||[]),V.ODD,V.CONS[b]||[],Object.keys(V.LATER).map(function(k){return V.LATER[k]}));
 var T={},N={};pool.forEach(function(l){T[l.title]=(T[l.title]||0)+1;var n=norm(l);N[n]=(N[n]||0)+1;});
 var dt=Object.keys(T).filter(function(k){return T[k]>1}), dn=Object.keys(N).filter(function(k){return N[k]>1});
 console.log(b,'scenes',pool.length,'uniqueTitles',Object.keys(T).length,'uniqueText',Object.keys(N).length,'dupTitles',dt.length,'dupText',dn.length, 'arc',(b==='workshop'?STORY.levels:V.ARC[b]||[]).length,'EV',V.EV.length,'ODD',V.ODD.length,'CONS',(V.CONS[b]||[]).length,'LATER',Object.keys(V.LATER).length);
});

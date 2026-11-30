global.window={};var fs=require('fs');var A='/home/sandbox/game/android/assets/';
eval(fs.readFileSync(A+'story.js','utf8').replace('var STORY','window.STORY'));eval(fs.readFileSync(A+'story2.js','utf8'));eval(fs.readFileSync(A+'story3.js','utf8'));
var V=window.V11,STORY=window.STORY;
var n=0,len=0,seen={};
function add(l,w){ (l.choices||[]).forEach(function(c){ var t=c.out||''; if(t&&!seen[t]){seen[t]=1;n++;len+=t.length;} }); }
Object.keys(V.BGS).forEach(function(b){ var w=V.BGS[b].words;
 if(b==='workshop') STORY.levels.forEach(function(l){add(l,w)});
 else (V.ARC[b]||[]).forEach(function(l){add(l,w)});
 V.EV.forEach(function(l){add(l,w)}); Object.keys(V.LATER).forEach(function(i){add(V.LATER[i],w)});
});
V.ODD.forEach(function(l){add(l)});
console.log('outs',n,len);

global.window={};var fs=require('fs');var A='/home/sandbox/game/android/assets/';
eval(fs.readFileSync(A+'story.js','utf8').replace('var STORY','window.STORY'));eval(fs.readFileSync(A+'story2.js','utf8'));eval(fs.readFileSync(A+'story3.js','utf8'));
['story4w.js','story4m.js','story4s.js'].forEach(function(f){eval(fs.readFileSync(A+f,'utf8'));});
var V=window.V11,S=window.STORY;
function pr(l){return l.title+' | '+l.choices.map(function(c,i){return i+':'+c.t.slice(0,28)}).join(' / ')}
console.log('## WORKSHOP');S.levels.forEach(function(l){console.log(l.n+' '+pr(l))});
console.log('## wh');V.ARC.warehouse.forEach(function(l,i){console.log((i+1)+' '+pr(l))});
console.log('## EV');V.EV.forEach(function(l,i){console.log(i+' '+l.title)});
console.log('## ODD');V.ODD.forEach(function(l,i){console.log(i+' '+l.title)});

global.window={};var fs=require('fs');var A='/home/sandbox/game/android/assets/';
eval(fs.readFileSync(A+'story.js','utf8').replace('var STORY','window.STORY'));eval(fs.readFileSync(A+'story2.js','utf8'));eval(fs.readFileSync(A+'story3.js','utf8'));
var V=window.V11,STORY=window.STORY;
function hash(s){var h=5381;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))|0;}return (h>>>0).toString(36);}
function strip(t){return String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,'').replace(/[*_]/g,'').trim();}
function fix(t,w){return String(t).replace(/يا \{name\}/g,'يا صاحبي').replace(/\{name\}/g,'').replace(/\{biz\}/g,w.biz).replace(/\{mentor\}/g,w.mentor).replace(/\{partner\}/g,w.partner).replace(/\{wife\}/g,w.wife).replace(/\{rival\}/g,w.rival).replace(/\{official\}/g,w.official);}
var out={};
function add(l,w){ l.lines.forEach(function(ln){ var t=strip(fix(ln[1],w)); var k=ln[0]+'|'+t; out[k]={who:ln[0],text:t,h:hash(ln[0]+'|'+t)}; }); }
Object.keys(V.BGS).forEach(function(b){ var w=V.BGS[b].words;
 if(b==='workshop') STORY.levels.forEach(function(l){add(l,w)});
 else (V.ARC[b]||[]).forEach(function(l){add(l,w)});
 V.EV.forEach(function(l){add(l,w)}); Object.keys(V.LATER).forEach(function(i){add(V.LATER[i],w)});
});
V.ODD.forEach(function(l){add(l,V.BGS.workshop.words)});
var arr=Object.keys(out).map(function(k){return out[k]});
fs.writeFileSync('lines.json',JSON.stringify(arr));
var chars={};arr.forEach(function(a){chars[a.who]=(chars[a.who]||0)+1});
console.log(arr.length,JSON.stringify(chars),arr.reduce(function(s,a){return s+a.text.length},0));

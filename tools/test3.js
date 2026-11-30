(function(){
var res=[],errs=[],voiceMiss=[];window.onerror=function(m,u,l){errs.push(m+'@'+l)};
function $(i){return document.getElementById(i)}
function run(bgIdx,policy){
  try{localStorage.clear()}catch(e){}
  $('btnStart').click();
  var opts=document.querySelectorAll('.bgopt'); opts[bgIdx].click(); $('inpName').value='كيرا'; $('btnNameGo').click(); var __sk=document.getElementById('introSkip'); if(__sk) __sk.click();
  var steps=0,levels=0,crisis=[],bankOps=0,minM=0,floorSeen=0,floorFixed=0,forced=0;
  Bank.open(); Bank.close();
  (function(){ var V=window.V11,b=__G.S().bg,miss=0,tot=0; var pool=[].concat(b==='workshop'?window.STORY.levels:(V.ARC[b]||[]),V.EV,(V.BGEV&&V.BGEV[b]||[]),V.ODD,V.CONS[b]||[],Object.keys(V.LATER).map(function(k){return V.LATER[k]}),Object.keys(V.FAILS).map(function(k){return V.FAILS[k]}));
   pool.forEach(function(l){ (l.lines||[]).forEach(function(ln){ tot++; if(!window.VOICE[__G.vf(ln[0],ln[1])]) miss++; }); (l.choices||[]).forEach(function(c){ if(c.out){ tot++; if(!window.VOICE[__G.vf('narr',c.out)]) miss++; } }); });
   voiceMiss.push(b+':'+miss+'/'+tot); })();
  while(steps++<9000){
    var on=document.querySelector('.screen.on'); var id=on.id; var S=__G.S();
    if(id==='scr-ending'){ if(bgIdx>=4) console.log('CREW',bgIdx,policy,JSON.stringify(S.crew)); var T=S.log.map(function(l){return l.title}); var seen={},dup=0; T.forEach(function(t){ if(seen[t]) dup++; seen[t]=1; });
      if(dup>0) errs.push('REPEATS bg'+bgIdx+' '+policy+' dup='+dup+' lvls='+levels); var dl=Object.keys(seen).filter(function(k){return T.filter(function(x){return x===k}).length>1}); if(dl.length) errs.push('DUPT bg'+bgIdx+policy+': '+dl.join(' / '));  res.push({minM:Math.round(minM),floorSeen:floorSeen,floorFixed:floorFixed,forced:forced,bg:bgIdx,pol:policy,levels:levels,end:$('endTitle').textContent.slice(0,22),day:S.day,uniq:Object.keys(seen).length,dup:dup,crisis:Object.keys(S.failed||{}).join(','),net:Math.round(Bank.net(S)),crew:(S.crew||[]).length,bk:JSON.stringify(S.bk).slice(0,90)}); return; }
    if(id==='scr-chapter'){ $('btnChGo').click(); continue; }
    if(id==='scr-result'){ $('btnNext').click(); continue; }
    if(id==='scr-scene'){
      if($('choices').style.display==='flex'){
        var cs=[].slice.call(document.querySelectorAll('.choice'));
        var fl=cs.filter(function(c){return c.classList.contains('locked')&&c.textContent.indexOf('اطلب قرض')>=0});
        if(cs.some(function(c){return c.textContent.indexOf('مفيش قرض متاح')>=0})) forced++;
        if(fl.length && window.__tried!==S.lvl+'_'+policy+bgIdx){ window.__tried=S.lvl+'_'+policy+bgIdx; floorSeen++; if(true){ var before=S.m; fl[0].click(); var modal=document.getElementById('bankModal'); if(!modal||!modal.classList.contains('on')) errs.push('loan modal not open'); else { var hint=modal.textContent.indexOf('أقل من −500')>=0; if(!hint) errs.push('no hint'); try{ Bank._act('loan',1);}catch(e){errs.push('loan '+e.message);} Bank.close(); var cs2=[].slice.call(document.querySelectorAll('.choice')); if(cs2.length&&cs2.some(function(c){return !c.classList.contains('locked')&&fl.length})) floorFixed++; } continue; } } var ok=cs.filter(function(c){return !c.classList.contains('locked')});
        if(!ok.length){errs.push('no unlocked choice lvl '+S.lvl);return;}
        if(cs.some(function(c){return !c.querySelector('.cx')||!c.querySelector('.cx').textContent.trim()})) errs.push('choice without cost lvl '+S.lvl);
        var ttl=document.getElementById('sceneTitle'); 
        if(S.lvl>0 && cs.length && (cs[0].textContent.indexOf('تسلّم')>=0)) {}
        var sc=function(c){return 0}; var cx=window.__lastCur; var pick= policy==='good'? ok.map(function(e){return {e:e,v:(function(){var m=e.querySelector('.cx').textContent; function g(k){var r=new RegExp(k+' ([+−])([\\d,]+)').exec(m); return r? (r[1]==='+'?1:-1)*parseInt(r[2].replace(/,/g,''),10):0;} return g('سمعة')+g('عيلة')+g('ضمير')+g('طاقة')*0.7+g('مهارة')*0.5+g('فلوس')/60;})()};}).sort(function(a,b){return b.v-a.v})[0].e: policy==='bad'? ok[ok.length-1]: ok[Math.floor(Math.random()*ok.length)];
        if(policy==='bank' ){ pick=ok[Math.floor(Math.random()*ok.length)]; }
        if(policy==='bank' && levels%6===0){ try{ Bank.open(); Bank._sel(Math.max(0,Math.floor(S.m*0.4))); Bank._act('dep',1); Bank._sel(3000); Bank._act('loan',1); Bank._sel(1500); Bank._act('inv',1,['g','s','x'][levels%3]); Bank._sel(2000); Bank._act('loan',-1); Bank.close(); bankOps++; }catch(e){ errs.push('bank '+e.message); } }
        levels++; pick.click(); if(__G.S().m<minM) minM=__G.S().m; if(__G.S().m<-500) errs.push('below floor '+__G.S().m);
      } else { $('scr-scene').click(); }
      continue;
    }
    errs.push('stuck on '+id); return;
  }
  errs.push('step limit');
}
setTimeout(function(){
  for(var b=0;b<6;b++){ ['good','bad','rand','bank'].forEach(function(p){ run(b,p); }); }
  var bad=[]; var V=window.V11;
  Object.keys(V.CONS).forEach(function(bg){ V.CONS[bg].forEach(function(sc){ sc.need.concat(sc.not).forEach(function(t){ if(/^[mefrskldiw][<>]/.test(t)||/^[CNT]:/.test(t)||t.indexOf('bank:')===0) return; var i=t.lastIndexOf('#'); var title=t.slice(0,i), ix=+t.slice(i+1); var pool=(bg==='workshop'?window.STORY.levels:[]).concat(V.ARC[bg]||[]).concat(V.EV).concat(V.CONS[bg]).concat(V.ODD).concat(Object.keys(V.LATER).map(function(k){return V.LATER[k]})); var f=pool.filter(function(x){return x.title===title})[0]; if(!f||!f.choices[ix]) bad.push(bg+':'+sc.title+' -> '+t); }); }); });
  var d=document.createElement('pre');d.id='out';d.textContent=JSON.stringify({res:res,errs:errs.slice(0,15),badRefs:bad.slice(0,30),voice:voiceMiss,cons:Object.keys(V.CONS).map(function(k){return k+':'+V.CONS[k].length})});document.body.appendChild(d);
},300);
})();

/* v2.1: البنك والاستثمار والزمن */
(function(){
var ASSETS=[
 {id:'g',name:'ذهب',icon:'🥇',risk:'أمان عالي',mu:0.008,sd:0.025,note:'بطيء وثابت'},
 {id:'s',name:'حصة في مشروع',icon:'🏭',risk:'مخاطرة متوسطة',mu:0.015,sd:0.08,note:'ممكن يخسر شهور'},
 {id:'x',name:'مضاربة',icon:'🎲',risk:'مخاطرة عالية',mu:0.02,sd:0.22,note:'ممكن يضاعف أو يتبخر'}
];
var DEP_RATE=0.01, LOAN_RATE=0.03, FEE=0.01;
function num(n){ n=Math.round(n); var s=String(Math.abs(n)),o=''; for(var i=0;i<s.length;i++){ if(i>0&&(s.length-i)%3===0)o+=','; o+=s[i]; } return (n<0?'-':'')+o; }
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gauss(seed,mon,ai){ var r=rng((seed*7919+mon*104729+ai*1299709)|0); r();r(); var u=Math.max(1e-9,r()),v=r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function ret(S,mon,ai){ var a=ASSETS[ai], z=gauss(S.seed||1,mon,ai); var rr=a.mu+a.sd*z; if(a.id==='x' && z<-1.9) rr=-0.6; return Math.max(-0.9,Math.min(1.0,rr)); }
function init(S){ if(!S.bk) S.bk={dep:0,loan:0,inv:{g:0,s:0,x:0},mon:0,hist:{g:0,s:0,x:0},paidInt:0}; }
function invTotal(S){ var b=S.bk; return b.inv.g+b.inv.s+b.inv.x; }
function net(S){ init(S); return S.m+S.bk.dep+invTotal(S)-S.bk.loan; }
function val(S,c){ init(S); var b=S.bk; return c==='l'?b.loan : c==='d'?b.dep : c==='i'?invTotal(S) : c==='w'?net(S) : 0; }
function limit(S){ init(S); return Math.max(0,Math.round((2500+S.r*80+0.25*(S.bk.dep+invTotal(S)))/100)*100); }
function avail(S){ return Math.max(0,limit(S)-S.bk.loan); }
function tick(S){
 init(S); var b=S.bk, notes=[], m=Math.floor((S.day||0)/30);
 while(b.mon<m){
  b.mon++;
  if(b.dep>0){ var gi=b.dep*DEP_RATE; b.dep+=gi; notes.push('فايدة الوديعة +'+num(gi)+' ج'); }
  if(b.loan>0){ var li=b.loan*LOAN_RATE; b.loan+=li; b.paidInt+=li; notes.push('فايدة القرض +'+num(li)+' ج على دينك'); 
    if(b.loan>25000){ S.r=Math.max(0,S.r-3); notes.push('البنك بيضغط: السمعة −3'); }
    else if(b.loan>5000){ S.r=Math.max(0,S.r-1); notes.push('القرض كبير: السمعة −1'); } }
  ASSETS.forEach(function(a,ai){ if(b.inv[a.id]>0 || true){ var r=ret(S,b.mon,ai); b.hist[a.id]=r; if(b.inv[a.id]>0){ var d=b.inv[a.id]*r; b.inv[a.id]+=d; notes.push(a.icon+' '+a.name+' '+(r>=0?'+':'−')+Math.abs(Math.round(r*1000)/10)+'% ('+(d>=0?'+':'−')+num(Math.abs(d))+' ج)'); } } });
 }
 return notes;
}
function estimate(kind,amt,months,S){
 if(kind==='dep') return {exp:amt*Math.pow(1+DEP_RATE,months),lo:amt*Math.pow(1+DEP_RATE,months),hi:amt*Math.pow(1+DEP_RATE,months)};
 if(kind==='loan'){ var v=amt*Math.pow(1+LOAN_RATE,months); return {exp:v,lo:v,hi:v}; }
 var a=ASSETS.filter(function(x){return x.id===kind})[0]; if(!a) return null;
 var exp=amt*Math.pow(1+a.mu,months), lo=amt*Math.pow(Math.max(0.05,1+a.mu-a.sd*1.5),months), hi=amt*Math.pow(1+a.mu+a.sd*1.5,months);
 return {exp:exp,lo:lo,hi:hi};
}
/* ---------- UI ---------- */
var G=function(){return window.__G;};
function $(i){return document.getElementById(i);}
function ensureModal(){
 if($('bankModal')) return;
 var d=document.createElement('div'); d.id='bankModal'; d.innerHTML='<div class="bk-card"><div class="scr-head"><h2>🏦 البنك والاستثمار</h2><button class="iconbtn" id="bkClose">✕</button></div><div id="bkBody"></div></div>';
 document.body.appendChild(d); $('bkClose').onclick=close;
}
var selAmt=1000, calc={kind:'dep',amt:1000,months:12};
var hintO=null;
function open(o){ hintO=o||null; ensureModal(); if(o&&o.need){ selAmt=Math.max(100,Math.ceil(o.need/100)*100); } render(); $('bankModal').classList.add('on'); }
function close(){ var m=$('bankModal'); if(m) m.classList.remove('on'); G().refreshHUD(); G().save(); var o=hintO; hintO=null; if(o&&o.cb) o.cb(); }
function say(t){ G().toast(t); }
function act(kind,dir,id){
 var S=G().S(); init(S); var b=S.bk; var a=Math.max(0,Math.round(selAmt));
 if(!a){ say('اكتب مبلغ الأول'); return; }
 if(kind==='dep'){
  if(dir>0){ if(S.m<a){ say('الكاش مش كفاية'); return; } S.m-=a; b.dep+=a; S.fl['bank:dep']=S.fl['bank:dep']===undefined?S.lvl:S.fl['bank:dep']; }
  else { a=Math.min(a,b.dep); if(!a){say('مفيش وديعة');return;} b.dep-=a; S.m+=a; }
 } else if(kind==='loan'){
  if(dir>0){ a=Math.min(a,avail(S)); if(a<=0){ say('وصلت للحد المسموح لك'); return; } b.loan+=a; S.m+=a; S.fl['bank:loan']=S.fl['bank:loan']===undefined?S.lvl:S.fl['bank:loan']; }
  else { a=Math.min(a,b.loan,Math.max(0,S.m)); if(a<=0){ say(b.loan?'مفيش كاش تسدد بيه':'مفيش قرض'); return; } b.loan-=a; S.m-=a; if(b.loan<1) b.loan=0; }
 } else if(kind==='inv'){
  if(dir>0){ if(S.m<a){ say('الكاش مش كفاية'); return; } S.m-=a; b.inv[id]+=a; var k='bank:inv:'+id; if(S.fl[k]===undefined) S.fl[k]=S.lvl; if(S.fl['bank:inv']===undefined) S.fl['bank:inv']=S.lvl; }
  else { a=Math.min(a,b.inv[id]); if(!a){ say('مفيش استثمار هنا'); return; } b.inv[id]-=a; S.m+=a*(1-FEE); }
 }
 G().play('coin'); G().refreshHUD(); G().save(); render();
}
function render(){
 var S=G().S(); init(S); var b=S.bk, h='';
 var mon=Math.floor((S.day||0)/30), dm=30-((S.day||0)%30);
 h+='<div class="bk-sum"><div><span>كاش</span><b>'+num(S.m)+' ج</b></div><div><span>وديعة</span><b>'+num(b.dep)+' ج</b></div><div><span>استثمارات</span><b>'+num(invTotal(S))+' ج</b></div><div class="neg"><span>قرض</span><b>'+num(b.loan)+' ج</b></div><div class="net"><span>صافي ثروتك</span><b>'+num(net(S))+' ج</b></div></div>';
 if(hintO&&hintO.need){ var nd=Math.max(100,Math.ceil(hintO.need/100)*100), av=avail(S); h+='<div class="bk-sec" style="border:1px solid #c9a24a"><h3>🔒 القرار ده يوصلك لأقل من −500 ج</h3><small>ناقص '+num(hintO.need)+' ج. '+(av>=hintO.need?'خد قرض '+num(nd)+' ج: الفايدة '+(LOAN_RATE*100)+'٪ كل شهر، يعني بعد ١٢ شهر هتدين '+num(nd*Math.pow(1+LOAN_RATE,12))+' ج. المتاح لك: '+num(av)+' ج.':'المتاح لك من القروض '+num(av)+' ج بس، مش كفاية لده.')+'</small></div>'; }
 h+='<div class="bk-time">يوم '+(S.day||0)+' · الشهر '+(mon+1)+' · الفايدة والسوق بيتحدثوا بعد '+dm+' يوم</div>';
 h+='<div class="bk-amt"><label>المبلغ</label><input id="bkAmt" type="number" inputmode="numeric" value="'+selAmt+'"><div class="bk-pre">'+[500,1000,5000,20000].map(function(v){return '<button data-v="'+v+'">'+num(v)+'</button>';}).join('')+'<button data-v="max">كل الكاش</button></div></div>';
 h+='<div class="bk-sec"><h3>💰 الوديعة <small>فايدة ثابتة '+(DEP_RATE*100)+'٪ كل شهر، من غير مخاطرة</small></h3><div class="bk-btns"><button data-a="dep+">إيداع</button><button data-a="dep-">سحب</button></div></div>';
 h+='<div class="bk-sec"><h3>🏦 القرض <small>فايدة '+(LOAN_RATE*100)+'٪ كل شهر على الدين. المتاح لك: '+num(avail(S))+' ج (حدّك '+num(limit(S))+' حسب سمعتك)</small></h3><div class="bk-btns"><button data-a="loan+">اقترض</button><button data-a="loan-">سدّد</button></div><div class="bk-warn">لو القرض كبر، البنك بيضغط على سمعتك. القرض فوق ٥٠٠٠ ج: السمعة −١ كل شهر. فوق ٢٥٠٠٠ ج: −٣.</div></div>';
 h+='<div class="bk-sec"><h3>📈 الاستثمار <small>البيع بيتخصم منه ١٪ عمولة</small></h3>';
 ASSETS.forEach(function(a){ var r=b.hist[a.id]||0; var rs=b.mon? ((r>=0?'+':'−')+Math.abs(Math.round(r*1000)/10)+'٪ آخر شهر'):'لسه ما اتحركش';
  h+='<div class="bk-asset"><div class="bk-an">'+a.icon+' <b>'+a.name+'</b> <em>'+a.risk+'</em><div class="bk-v">قيمتك: '+num(b.inv[a.id])+' ج · '+rs+'</div></div><div class="bk-btns"><button data-a="inv+'+a.id+'">اشتري</button><button data-a="inv-'+a.id+'">بيع</button></div></div>'; });
 h+='</div>';
 var es=estimate(calc.kind,calc.amt,calc.months,S);
 var opts=[['dep','وديعة'],['loan','قرض'],['g','ذهب'],['s','حصة في مشروع'],['x','مضاربة']].map(function(o){return '<option value="'+o[0]+'"'+(calc.kind===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('');
 h+='<div class="bk-sec"><h3>🧮 الحاسبة</h3><div class="bk-calc"><select id="cKind">'+opts+'</select><input id="cAmt" type="number" inputmode="numeric" value="'+calc.amt+'"><input id="cMon" type="number" inputmode="numeric" value="'+calc.months+'"><span>شهر</span></div><div class="bk-res" id="cRes">'+calcText(es)+'</div></div>';
 $('bkBody').innerHTML=h;
 $('bkAmt').oninput=function(){ selAmt=parseFloat(this.value)||0; };
 [].forEach.call(document.querySelectorAll('.bk-pre button'),function(x){ x.onclick=function(){ var v=x.getAttribute('data-v'); selAmt=v==='max'?Math.max(0,Math.floor(S.m)):parseInt(v,10); $('bkAmt').value=selAmt; }; });
 [].forEach.call(document.querySelectorAll('.bk-btns button'),function(x){ x.onclick=function(){ var a=x.getAttribute('data-a'); var dir=a.indexOf('+')>=0?1:-1; var p=a.split(dir>0?'+':'-'); act(p[0],dir,p[1]); }; });
 function rc(){ calc.kind=$('cKind').value; calc.amt=parseFloat($('cAmt').value)||0; calc.months=Math.max(0,Math.min(120,parseInt($('cMon').value,10)||0)); $('cRes').innerHTML=calcText(estimate(calc.kind,calc.amt,calc.months,S)); }
 $('cKind').onchange=rc; $('cAmt').oninput=rc; $('cMon').oninput=rc;
}
function calcText(e){ if(!e) return ''; var same=Math.round(e.lo)===Math.round(e.hi);
 if(same) return 'بعد المدة دي: <b>'+num(e.exp)+' ج</b> (محسوبة بالظبط)';
 return 'المتوقع: <b>'+num(e.exp)+' ج</b><br>أسوأ سيناريو معقول: '+num(e.lo)+' ج · أحسن: '+num(e.hi)+' ج<br><small>ده تقدير مش ضمان. السوق في اللعبة بيتحرك كل شهر.</small>'; }
window.Bank={init:init,tick:tick,net:net,val:val,open:open,close:close,limit:limit,avail:avail,estimate:estimate,ASSETS:ASSETS,_act:act,_sel:function(v){selAmt=v;}};
})();

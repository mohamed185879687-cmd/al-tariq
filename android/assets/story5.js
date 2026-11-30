/* v2.1: محرك الأسباب والنتائج (flags) + حالات الفشل */
(function(){
var V=window.V11;
function P(s){var o={};s.split(' ').forEach(function(t){if(!t)return;o[t[0]]=parseInt(t.slice(1),10);});return o;}
function mk(title,art,lines,chs){return {title:title,art:art,
 lines:lines.map(function(l){var i=l.indexOf('|');return [l.slice(0,i),l.slice(i+1)];}),
 choices:chs.map(function(c){var o={t:c[0],eff:P(c[1]),out:c[2]};if(c[3])o.wisdom=c[3];if(c[4])o.later=c[4];if(c[5])o.req=c[5];if(c[6])o.endKey=c[6];return o;})};}
function cl(o){return JSON.parse(JSON.stringify(o));}
var CONS={workshop:[],warehouse:[],merchant:[],street:[]};
V.CONS=CONS;
/* spec: {need:['title#i','k<35'], not:[...], gap:[a,b], pri:n} */
V.cons=function(bg,spec,title,art,lines,chs){var s=mk(title,art,lines,chs);s.need=spec.need||[];s.not=spec.not||[];s.gap=spec.gap||[2,6];s.pri=spec.pri||0;CONS[bg].push(s);return s;};
/* الأحداث العجيبة (ODD) بتاخد خانة من غير ما تاكل مشهد أساسي */
function isOdd(n){ return n>=8 && (n-8)%9===0 && (n-8)/9<V.ODD.length; }
function seq(n){ var c=0; for(var i=8;i<=n;i+=9){ if(isOdd(i)) c++; } return isOdd(n)? n : n-c; }
V.seq=seq;
function sval(S,c){ if('mefrsk'.indexOf(c)>=0) return S[c]; return window.Bank? Bank.val(S,c):0; }
function statOK(S,t){ var m=/^([mefrskldiw])([<>])(-?\d+)$/.exec(t); if(!m) return null; var v=sval(S,m[1]); return m[2]==='<'? v<parseInt(m[3],10) : v>parseInt(m[3],10); }
function eligible(S,n,sc){
 var i,t,L,fl=S.fl||{},mx=0;
 if(S.used[sc.title]) return false;
 for(i=0;i<sc.need.length;i++){ t=sc.need[i]; var so=statOK(S,t); if(so!==null){ if(!so) return false; continue; }
  if(fl[t]===undefined) return false; L=fl[t]+sc.gap[0]; if(L>mx) mx=L; }
 for(i=0;i<sc.not.length;i++){ t=sc.not[i]; var so2=statOK(S,t); if(so2!==null){ if(so2) return false; continue; } if(fl[t]!==undefined) return false; }
 return n>=mx;
}
function dueOf(S,sc){ var d=0,fl=S.fl||{}; sc.need.forEach(function(t){ if(fl[t]!==undefined && fl[t]+sc.gap[1]>d) d=fl[t]+sc.gap[1]; }); return d; }
function scaleM(lv,sc){lv.choices.forEach(function(c){if(c.eff&&c.eff.m)c.eff.m=Math.round(c.eff.m*sc/10)*10;});}
function hasFlagNeed(sc){ return sc.need.some(function(t){ return !/^[mefrskldiw][<>]/.test(t); }); }
function pickCons(S,n,pre){
 var best=null,bd=0,bg=S.bg||'workshop';
 CONS[bg].forEach(function(sc){ if(!eligible(S,n,sc)) return; if(pre && !(hasFlagNeed(sc)||sc.pri>=2)) return; var d=dueOf(S,sc), over=(d>0&&n>d)?1:0;
   var score=over*1000+sc.pri*10+(d>0?(100-Math.min(d,100))/100:0); if(!best||score>bd){best=sc;bd=score;} });
 return best;
}
V.getLevel=function(S,n){
 S.fl=S.fl||{}; S.used=S.used||{}; S.plan=S.plan||{};
 var bg=S.bg||'workshop', fp=S.fp||0, i, l, b;
 if(S.q){for(i=0;i<S.q.length;i++){ if(S.q[i].lvl===n && !S.q[i].done && V.LATER[S.q[i].id] && !S.used[V.LATER[S.q[i].id].title]){ l=cl(V.LATER[S.q[i].id]); l.n=n; scaleM(l,1+n/60); return l; } }}
 if(n>=3 && (S.preRun||0)<2){ b=pickCons(S,n,true); if(b){ l=cl(b); l.n=n; l.cons=true; scaleM(l,1+n/55); return l; } }
 if(bg!=='workshop' && fp<V.ARC[bg].length){ l=cl(V.ARC[bg][fp]); l.n=n; l.fixed=true; return l; }
 b=pickCons(S,n,false);
 if(!b){
  var pb=(V.BGEV&&V.BGEV[bg]||[]).filter(function(e){return !S.used[e.title];}), pg=V.EV.filter(function(e){return !S.used[e.title];});
  var rr0=((S.seed||1)*7+n*13)%10; var pool2=(pb.length&&(rr0<7||!pg.length||bg==='ocean'||bg==='zombie'))?pb:pg;
  if(!pool2.length){ pool2=pb.length?pb:V.EV; }
  var r=(function(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})((S.seed||1)*131+n*17);
  b=pool2[Math.floor(r()*pool2.length)];
 }
 l=cl(b); l.n=n; if(CONS[bg].indexOf(b)>=0) l.cons=true; scaleM(l,1+n/55); return l;
};

/* ---------- حالات الفشل ---------- */
var FAILS={}, FAILEND={};
FAILS.r=mk('البلاغ','office',['narr|الاسم اللي كنت بتتحامى فيه ما بقاش يحميك. بلاغات بتتراكم ضدك والناس بتتكلم من غير ما تسمع منك.','narr|العربية البيضا وقفت قدام {biz} ومعاها ضابط هادي: «محتاجين نتكلم يا أستاذ. تعالى معانا».','fat7i|أنا مش جاي أضرك. بس السمعة لما بتقع بتجر وراها ورق.'],[
 ['أروح معاهم بهدوء وأقول كل حاجة','r+20 k+6 m-800 e-10','قعدت ست ساعات في المحضر. الراجل اللي في الحقيقة كان سامع. دفعت كفالة وخرجت بشرط: تقفل الملفات القديمة كلها. الفرصة دي مش بتتكرر.','اللي بيواجه بيخرج. واللي بيهرب بيتحبس.'],
 ['أتصل بحد يتوسط وأتهرب','r+8 m-600 k-6','التوسط ما نفعش. بقيت متابَع. والاسم اتحط على القايمة.','الواسطة بتأجل مش بتلغي.'],
 ['أقاوم وأرفض أروح معاهم','','العربية فضلت مستنية. والقضية اتقيدت باسمك. ومن هنا الطريق اتغير.','',null,null,'r']]);
FAILEND.r={title:'القبض',body:'السمعة وقعت لحد الصفر، والبلاغات وصلت للنيابة. اتحبست أيام، وبعدين سنين اتحسب فيها كل قرار إنت اخدته بالشكل ده. {biz} اتقفلت، واللي كان فاكرك بيقول: «كنت متوقع». بس في زنزانة هادية قعدت تحسب: أنهي قرار بالظبط كان أول خطوة؟ عمرك لسه طويل... وفيه صفحة جديدة بتتكتب، بس من الأول.'};
FAILS.k=mk('المراية','home',['narr|مفيش حد بيلومك. ده اللي وجعك أكتر. الفلوس موجودة والناس بتصفق، لكن في الليل بتبص في المراية ومش عارف الراجل اللي فيها.','am|يا {name}... ماتبصليش كده. أنا مش عارفاك.','me|أنا... أنا عملت اللي لازم.'],[
 ['أعترف لأمي بكل حاجة وأرجّع اللي أقدر عليه','k+30 m-1200 f+6 r+4','أمك قعدت تبكي ساعة، وبعدين مسكت إيدك وقالت: «لسه ابني». رجّعت اللي قدرت عليه. التمن غالي، بس لأول مرة من شهور نمت.','الضمير لما بيرجع بيرجع بتمنه.'],
 ['أقنع نفسي إن كل الناس بتعمل كده','k+6 e-6','النوم جه بالعافية. والمراية فضلت بتسألك.','اللي بتبرره النهارده بيسأل عنه الليل.'],
 ['أقفل الباب وأكمل زي ما أنا','','عدّى شهر وسنة. والفلوس كبرت. بس مفيش حد بقى يعرف إنت مين.','',null,null,'k']]);
FAILEND.k={title:'الراجل اللي في المراية',body:'ضميرك وصل للصفر. كسبت وكبرت واتعودت تقول «ده الشغل». الناس حواليك بقوا بيجاملوك مش بيحبوك. وفي يوم قعدت لوحدك ولقيت إن مفيش حد تكلمه. {biz} واقفة، والاسم لسه معاك... بس المعنى راح. لسه ينفع ترجع، بس لازم تبدأ من الاعتراف.'};
FAILS.e=mk('الدوخة','hospital',['narr|الدنيا لفت فجأة. آخر حاجة فاكرها إنك كنت ماسك الشغل بإيدين بترتعش، وبعدين أرضية بارده.','narr|صحيت في مستشفى. دكتور صغير بيبص في الورقة.','me|أنا كويس. محتاج أرجع {biz}...','narr|الدكتور: «لو رجعت بالطريقة دي مش هترجع تاني».'],[
 ['أسمع كلام الدكتور وأرتاح أسبوعين','e+60 m-600 f+8 r-4','أسبوعين في السرير. الدنيا كمّلت من غيرك، بس لقيت ناس اتمسكت بيك: أمك ما فارقتش الكرسي اللي جنبك. وده غير حاجات كتير.','الجسم بيفلس قبل الجيب.'],
 ['أمضي على خروج بمسؤوليتي','e+25 m-200 k-3','خرجت. والتعب رجع في أسبوع. بس عرفت إن جسمك بيحسب.','اللي بيهرب من الراحة بيتأجّل له الحساب.'],
 ['أصر أكمل وأقفل الباب','','قمت على رجلك بالعافية. وبعد يومين وقعت تاني. المرة دي مفيش حد كان جنبك.','',null,null,'e']]);
FAILEND.e={title:'الجسم قال كفاية',body:'طاقتك خلصت. كنت فاكر إن الشغل أهم، لحد ما الجسم قرر هو. قضيت شهور في العلاج، و{biz} اتأخرت وخسرت اللي خسرته. بس لما رجعت قدرت تحسب: الصحة هي رأس المال اللي مش بيتشترى. لو بدأت تاني، هتبدأ بالنوم.'};
FAILS.f=mk('البيت الفاضي','home',['narr|رجعت متأخر تاني. البيت ساكت. ورقة صغيرة على الترابيزة بخط أمك.','am|يا {name}... أنا مش زعلانة. بس مش قادرة أعيش جنب حد بيعدي علينا زي الضيف. هروح عند خالتك كام يوم.','narr|{wife} واقفة عند الباب بشنطة صغيرة وعنيها مش بتبص لك.'],[
 ['أقفل كل حاجة النهارده وأقعد معاهم','f+35 m-700 e+10 r-3','قعدت. أول مرة من سنين تسمع من غير ما تعلّق. اللي اتكسر مش هيتصلح كله بس بدأ.','الغياب بيتحاسب بالحضور.'],
 ['أوعدهم وأرجع للشغل بكرة','f+8 m+200 k-4','الوعد اتصدّق مرة واحدة. والبيت لسه بارد.','الوعد من غير فعل بيبقى دين.'],
 ['أقول: الشغل هو اللي بيأكلكم','','محدش رد. وبعد أسبوع لقيت البيت بجد فاضي.','',null,null,'f']]);
FAILEND.f={title:'البيت الفاضي',body:'العيلة وصلت للصفر. {wife} مشيت، وأمك راحت عند خالتك، والبيت بقى ساكت بطريقة بتوجع. {biz} كبرت ورا ضهرك والأرقام حلوة، بس كل ما تسأل «لمين؟» مفيش رد. لسه ممكن ترجع وتعمل أول خطوة... لازم تبدأ بالاعتذار مش بالفلوس.'};
FAILS.m=mk('الحجز','office',['narr|الدين عدّى كل الحدود. الظرف الأحمر وصل ومعاه موظف ومحضر.','fat7i|الحجز هيبدأ بالمعدات وبعدين الحاجات اللي في {biz}.','narr|الناس في الشارع بتتفرج، وقلبك بيتقل.'],[
 ['أبيع كل حاجة وأسدد وأبدأ من الصفر','m+1500 r-6 e-8 s+6','بعت كل حاجة. دفعت. وفضلت ماسك الورقة الأخيرة. من الصفر، بس بدون دين. أول مرة تنام من غير رقم في دماغك.','أخف حاجة تشيلها: دين متسدد.'],
 ['أروح للدائنين أطلب جدولة','m+600 r-3 k+3','وافقوا على جدولة ثقيلة. الأقساط هتاكل نص دخلك سنتين.','الجدولة بتشتري وقت بتمن.'],
 ['أهرب وأسيب كل حاجة','','قفلت التليفون. والورقة لحقت بيك في كل مكان. والاسم بقى قصة.','',null,null,'m']]);
FAILEND.m={title:'الإفلاس',body:'الفلوس عدّت في السالب لحد ما مفيش مخرج. {biz} اتحجز عليها، والأدوات اتباعت، وبقيت تسمع «الراجل اللي فلّس». بس الحكاية مخلصتش: اللي بيفلس وهو لسه أمين بيرجع. وإنت لسه عندك إيدين وخبرة وناس لسه فاكرة. ابدأ بحاجة صغيرة ونضيفة.'};
V.FAILS=FAILS; V.FAILEND=FAILEND;
V.failKey=function(S){
 if(S.lvl<4) return null;
 if(S.r<=0) return 'r'; if(S.k<=0) return 'k'; if(S.e<=0) return 'e'; if(S.f<=0) return 'f'; if((window.Bank?Bank.net(S):S.m)<=-(5000+500*S.lvl)) return 'm'; if(S.lvl>=12 && S.m<=-500 && window.Bank && Bank.avail(S)<=0) return 'm';
 return null;
};
})();

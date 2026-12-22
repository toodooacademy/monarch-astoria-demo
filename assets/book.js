(function(){
'use strict';
var D=window.MA_DATA,X=MA.x,S=(MA.settings?MA.settings.services():D.services).filter(function(s){return s.on!==false}),P=D.providers,IC=D.icons,V=document.getElementById('bkView');
var bar=document.getElementById('bkBar'),stepL=document.getElementById('bkStep'),back=document.getElementById('bkBack');
// steps: 1 details+service+practitioner, 2 date&time, 3 deposit/review, 4 confirmation
var st={step:1,service:null,services:[],flip:{},provider:null,date:null,time:null,name:'',email:'',phone:'',note:'',cardName:'',confirmed:false};
var draftId='B'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
var DEP=X.get('deposit');
var BI={cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',wallet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 10h18"/></svg>',lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>',clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5M9 11l2 2 4-4M9 17h6"/></svg>',crown:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 10H4.8z"/></svg>',tag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>',bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/></svg>',gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8s-1-5-4-5a2.2 2.2 0 0 0 0 5M12 8s1-5 4-5a2.2 2.2 0 0 1 0 5"/></svg>',check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>'};

var SVCIMG={botox:'botox',filler:'filler',peel:'peel',weight:'consult',skin:'skin'};
function provPics(pref,assigned,cls){cls=cls||'';
  if(pref==='any')return '<span class="pp-duo '+cls+'"><img src="../assets/img/rory.jpg" alt="Rory Skopek, NP"><img src="../assets/img/tam.jpg" alt="Tam Skopek, NP"></span>';
  var id=assigned||pref;return '<span class="pp-one '+cls+'"><img src="../assets/img/'+(id==='rory'?'rory':'tam')+'.jpg" alt="'+esc(prov(id)?prov(id).name:'')+'"></span>'}
function svcCard(s){var sel=st.services.indexOf(s.id)>=0,fl=!!st.flip[s.id],inf=INFO[s.id]||{t:s.sub||'',c:[]},nm=esc(s.name);
  return '<div class="svc-card'+(sel?' sel':'')+(fl?' flipped':'')+'" data-card="'+s.id+'">'+
  '<div class="svc-in">'+
  '<div class="svc-face svc-front"'+(fl?' aria-hidden="true"':'')+'>'+
    '<button type="button" class="svc-hit" data-flip="'+s.id+'" aria-label="'+nm+' details" aria-expanded="'+fl+'"'+(fl?' tabindex="-1"':'')+'><span class="svc-ph"><img src="../assets/img/'+(SVCIMG[s.id]||'consult')+'.jpg" alt="" loading="lazy"></span><span class="svc-bd"><span class="svc-ic">'+(IC[s.ic||'sparkle']||'')+'</span><b>'+nm+'</b></span><span class="svc-addrow" aria-hidden="true"></span></button>'+
    '<span class="svc-flip-hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>Details</span>'+
    '<button type="button" class="svc-add'+(sel?' on':'')+'" data-add="'+s.id+'" aria-pressed="'+sel+'" aria-label="'+(sel?'Remove ':'Add ')+nm+'"'+(fl?' tabindex="-1"':'')+'>'+(sel?BI.check+'Added':'+ Add')+'</button>'+
    (sel?'<span class="svc-ck" aria-hidden="true">'+BI.check+'</span>':'')+
  '</div>'+
  '<div class="svc-face svc-back" data-back="'+s.id+'"'+(fl?'':' aria-hidden="true"')+'>'+
    (sel?'<span class="svc-ck" aria-hidden="true">'+BI.check+'</span>':'')+
    '<div class="sb-top"><span class="svc-ic">'+(IC[s.ic||'sparkle']||'')+'</span><b>'+nm+'</b></div>'+
    '<p class="sb-t">'+esc(inf.t)+'</p>'+
    '<div class="sb-chips">'+inf.c.map(function(c,i){return '<span>'+CHIPIC[i%3]+esc(c)+'</span>'}).join('')+'</div>'+
    '<div class="sb-acts"><button type="button" class="sb-add'+(sel?' on':'')+'" data-add="'+s.id+'" aria-pressed="'+sel+'"'+(fl?'':' tabindex="-1"')+'>'+(sel?BI.check+'Selected':'+ Add to visit')+'</button>'+
    '<button type="button" class="sb-flip" data-flip="'+s.id+'" aria-label="Flip '+nm+' back"'+(fl?'':' tabindex="-1"')+'>↻</button></div>'+
  '</div></div></div>'}
function svcSummary(){var n=st.services.length;if(!n)return '<div class="svc-sum empty" id="svcSum" aria-live="polite"><span class="ss-n">Tap <b>+ Add</b> to choose</span></div>';
  return '<div class="svc-sum" id="svcSum" aria-live="polite"><span class="ss-n"><b>'+n+' selected:</b></span><span class="ss-chips">'+st.services.map(function(id){var s=svc(id);return '<span class="ss-chip">'+esc(s?s.name:id)+(n>1?'<button type="button" class="ss-x" data-rm="'+id+'" aria-label="Remove '+esc(s?s.name:id)+'">×</button>':'')+'</span>'}).join('')+'</span></div>'+(keepNote?'<div class="svc-keep" role="status">Keep at least one service selected</div>':'')}
function refreshSvc(focusSel){var y=window.scrollY,ae=document.activeElement,fid=null;
  if(!focusSel&&ae&&V.contains(ae)){var c=ae.closest('[data-card]');if(c)fid=c.dataset.card}
  grab();render();window.scrollTo(0,y);
  var f=focusSel?V.querySelector(focusSel):null;if(f)try{f.focus({preventScroll:true})}catch(e){}}
function bindSvc(){
  V.querySelectorAll('[data-flip]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var id=b.dataset.flip;st.flip[id]=!st.flip[id];refreshSvc('[data-card="'+id+'"] '+(st.flip[id]?'.sb-flip':'.svc-hit'))}});
  V.querySelectorAll('.svc-back[data-back]').forEach(function(b){b.onclick=function(e){if(e.target.closest('[data-add]'))return;var id=b.dataset.back;st.flip[id]=false;refreshSvc('[data-card="'+id+'"] .svc-hit')}});
  V.querySelectorAll('[data-add]').forEach(function(b){b.onclick=function(e){e.stopPropagation();e.preventDefault();toggleSvc(b.dataset.add);document.getElementById('svcErr').classList.remove('show');refreshSvc('[data-add="'+b.dataset.add+'"]'+(b.classList.contains('sb-add')?'.sb-add':'.svc-add'))}});
  V.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(e){e.stopPropagation();toggleSvc(b.dataset.rm);refreshSvc()}});
}
function provLabel(pref,assigned){if(pref==='any')return 'Tam or Rory Skopek, NP';var id=assigned||pref;return 'Your provider · '+prov(id).name+', NP'}
function ring(pct,label,sub){var r=34,c=2*Math.PI*r;return '<div class="ring" role="img" aria-label="'+esc(label+(sub?' '+sub:''))+'"><svg viewBox="0 0 80 80"><circle class="rg-bg" cx="40" cy="40" r="'+r+'"/><circle class="rg-fg" cx="40" cy="40" r="'+r+'" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-pct/100)).toFixed(1)+'"/></svg><div class="rg-t"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div></div>'}
function sparkles(){var out='',pos=[[6,30,10],[14,8,7],[30,-2,12],[62,-4,8],[84,6,11],[94,32,7],[2,70,6],[97,66,8],[22,92,7],[78,94,9],[48,-8,6],[90,86,6]];
  for(var i=0;i<pos.length;i++)out+='<i class="spk" style="left:'+pos[i][0]+'%;top:'+pos[i][1]+'%;--s:'+pos[i][2]+'px;--d:'+(i*0.09).toFixed(2)+'s"></i>';
  var cols=['#d9b36a','#f1d79b','#bf8d2f','#e8c98a','#c9a45a'];
  for(var j=0;j<18;j++){var a=(j/18)*Math.PI*2,dx=Math.round(Math.cos(a)*(90+(j%3)*30)),dy=Math.round(Math.sin(a)*(70+(j%4)*22))-20;
    out+='<b class="cf" style="--dx:'+dx+'px;--dy:'+dy+'px;--r:'+(j*47)+'deg;--d:'+(0.25+j*0.03).toFixed(2)+'s;background:'+cols[j%5]+'"></b>'}
  return '<div class="cel-fx" aria-hidden="true">'+out+'</div>'}
function esc(s){return X.esc(s)}
function svc(id){for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i]}
function svcIds(){return st.services.slice()}
function svcNames(){return st.services.map(function(id){var s=svc(id);return s?s.name:id})}
function svcJoin(){return svcNames().join(' + ')}
function setServices(a){st.services=a.filter(function(id,i){return svc(id)&&a.indexOf(id)===i});st.service=st.services[0]||null}
var keepNote=false;
function toggleSvc(id){var a=st.services.slice(),i=a.indexOf(id);keepNote=false;
  if(i>=0){if(a.length===1){keepNote=true}else a.splice(i,1)}else a.push(id);
  setServices(a)}
function resolveSvc(v){v=String(v||'').trim().toLowerCase();if(!v)return null;for(var i=0;i<S.length;i++){var s=S[i];if(s.id.toLowerCase()===v||s.name.toLowerCase()===v)return s.id}
  var al={chemicalpeel:'peel','chemical peel':'peel',vipeel:'peel','dermal filler':'filler',fillers:'filler','weight management':'weight','skin & peptides':'skin',peptides:'skin',skinpeptides:'skin'};return al[v]&&svc(al[v])?al[v]:null}
var INFO={botox:{t:'Softens expression lines on forehead, frown lines & crow’s feet',c:['Wrinkle relaxer','Natural-looking','NP-performed']},
 filler:{t:'Restores natural volume & contour to lips, cheeks & jawline',c:['Dermal filler','Tailored plan','NP-performed']},
 peel:{t:'VI Peel & medical-grade resurfacing for tone, texture & glow',c:['VI Peel','Tone & texture','All skin tones']},
 weight:{t:'NP-guided medical weight wellness & personalized follow-up',c:['Medical program','Personalized plan','Ongoing support']},
 skin:{t:'Targeted skin rejuvenation, collagen support & medical skincare',c:['Prescriptive care','Skin analysis','Peptide therapies']}};
var CHIPIC=[BI.tag,BI.shield,BI.check];
function prov(id){for(var i=0;i<P.length;i++)if(P[i].id===id)return P[i]}
function suggested(sid){for(var i=0;i<P.length;i++)if(P[i].for.indexOf(sid)>=0)return P[i].id;return 'tam'}
function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function fmtT(t){var h=+t.slice(0,2),m=t.slice(3);return ((h+11)%12+1)+':'+m+(h<12?' AM':' PM')}
function fmtD(s,long){return parse(s).toLocaleDateString('en-US',long?{weekday:'long',month:'long',day:'numeric'}:{weekday:'short',month:'short',day:'numeric'})}
var HRS=MA.settings.hours();
function isOpen(d){return MA.settings.isOpenDay(d,HRS)}
function mins(t){return (+t.slice(0,2))*60+(+t.slice(3))}
function hm(x){return pad(Math.floor(x/60))+':'+pad(x%60)}
function booked(){var d=MA.load();return (d.bookings||[]).filter(function(b){return b.status!=='cancelled'})}
function slotsFor(day){var out=[],now=new Date(),bk=booked();
  var step=+HRS.slot||30,closedDay=(HRS.closed||[]).indexOf(day)>=0;
  for(var x=mins(HRS.start);x<mins(HRS.end);x+=step){var t=hm(x),dt=parse(day);dt.setHours(Math.floor(x/60),x%60);
    var taken=function(pid){return bk.some(function(b){return b.date===day&&b.time===t&&b.provider===pid})};
    var ok=!closedDay&&dt>now&&(st.provider==='any'||!st.provider?(!taken('tam')||!taken('rory')):!taken(st.provider));
    out.push({t:t,ok:ok})}
  return out}
function openDays(){var out=[],d=new Date();d.setHours(0,0,0,0);for(var i=0;i<90&&out.length<24;i++){var x=new Date(d);x.setDate(d.getDate()+i);if(isOpen(x)&&slotsFor(ymd(x)).some(function(s){return s.ok}))out.push(x)}return out}
function mask(c){if(c.indexOf('@')>0){var p=c.split('@');return p[0].slice(0,2)+'•••@'+p[1]}var dg=c.replace(/\D/g,'');return '•••-•••-'+dg.slice(-4)}
function track(){try{grab()}catch(e){}try{var d=MA.load();d.dropped=d.dropped||[];var i=-1;d.dropped.forEach(function(x,j){if(x.id===draftId)i=j});
  if(st.confirmed||(st.step===1&&!st.services.length&&!st.name)){if(i>=0){d.dropped.splice(i,1);MA.save(d)}return}
  var c=st.email||st.phone;var rec={id:draftId,t:Date.now(),step:st.step,stepName:['','Your details','Date & time','Deposit','Confirmation'][st.step],service:st.service,services:svcIds(),serviceLabel:svcJoin(),provider:st.provider,date:st.date,time:st.time,name:st.name?st.name.split(' ')[0]:'',contact:c?mask(c):'',status:'open',src:'Website booking',fullName:st.name||'',phone:st.phone||'',email:st.email||'',note:st.note||''};
  if(i>=0){rec.status=d.dropped[i].status||'open';d.dropped[i]=rec}else d.dropped.unshift(rec);MA.save(d)}catch(e){}}
function go(n){st.step=n;render();window.scrollTo({top:0,behavior:'smooth'})}
function head(h,sub){return '<div class="eyebrow">Book a visit</div><h1 class="bk-h">'+h+'</h1>'+(sub?'<p class="bk-sub">'+sub+'</p>':'')}
function money(v){return X.money(v)||'$0'}
function validDetails(){return st.name.length>1&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email)&&st.phone.replace(/\D/g,'').length>=10&&st.services.length>0&&st.provider}
function render(){
  var n=st.step;bar.style.width=(Math.min(n,3)/3*100)+'%';stepL.textContent=n<=3?n+' of 3':'Done';
  back.style.visibility=n>3?'hidden':'visible';
  var h='';
  if(n===1){
    h=head('Book your visit','Takes about a minute.')+
    '<form id="df" class="form" novalidate><div class="field"><label for="b-name">Full name</label><input id="b-name" name="name" autocomplete="name" value="'+esc(st.name)+'"><div class="err">Please add your name</div></div>'+
    '<div class="row2"><div class="field"><label for="b-email">Email</label><input id="b-email" name="email" type="email" inputmode="email" autocomplete="email" value="'+esc(st.email)+'"><div class="err">Please add a valid email</div></div>'+
    '<div class="field"><label for="b-phone">Phone</label><input id="b-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(st.phone)+'"><div class="err">Please add a 10-digit phone</div></div></div></form>'+
    '<div class="bk-lbl-row"><h2 class="bk-lbl">Choose services</h2><span class="bk-hint">Select one or more · tap a card for details</span></div><div class="svc-grid" id="svcOpts" role="group" aria-label="Services">'+S.map(svcCard).join('')+'</div>'+svcSummary()+'<div class="err blk" id="svcErr">Please choose at least one service</div>'+
    '<h2 class="bk-lbl">Choose your practitioner</h2><div class="pr-grid" id="prOpts">'+P.map(function(p){return '<button type="button" class="pr-card'+(st.provider===p.id?' sel':'')+'" data-p="'+p.id+'"><span class="pr-ph"><img src="../assets/img/'+p.img+'.jpg" alt="'+esc(p.name)+', NP"></span><b>'+esc(p.name)+'</b><small>NP · '+esc(p.cred)+'</small>'+(st.service&&p.id===suggested(st.service)?'<span class="badge">Suggested</span>':'')+'<span class="svc-ck">'+BI.check+'</span></button>'}).join('')+
    '<button type="button" class="pr-card'+(st.provider==='any'?' sel':'')+'" data-p="any"><span class="pr-ph duo"><img src="../assets/img/rory.jpg" alt="Rory Skopek, NP"><img src="../assets/img/tam.jpg" alt="Tam Skopek, NP"></span><b>First available</b><small>Tam or Rory</small><span class="svc-ck">'+BI.check+'</span></button></div>'+
    '<div class="err blk" id="prErr">Please choose a practitioner</div>'+
    '<div class="field" style="margin-top:16px"><label for="b-note">Anything we should know? (optional)</label><textarea id="b-note" placeholder="Your goals or questions">'+esc(st.note)+'</textarea></div>'+
    '<button class="btn btn-gold next" id="toTime">Continue to date &amp; time</button>';
  }
  if(n===2){var days=openDays();if(!st.date||!days.some(function(d){return ymd(d)===st.date}))st.date=days.length?ymd(days[0]):null;
    h=head('Pick a date &amp; time',esc(svcJoin()));
    if(!days.length){h+='<div class="empty">No openings in the next few weeks.</div>'}else{
    h+='<div class="dates" id="dates">'+days.map(function(d){var k=ymd(d);return '<button class="dchip'+(k===st.date?' sel':'')+'" data-d="'+k+'"><span>'+d.toLocaleDateString('en-US',{weekday:'short'})+'</span><b>'+d.getDate()+'</b><span>'+d.toLocaleDateString('en-US',{month:'short'})+'</span></button>'}).join('')+'</div>';
    var sl=slotsFor(st.date),am=sl.filter(function(s){return +s.t.slice(0,2)<12}),pm=sl.filter(function(s){return +s.t.slice(0,2)>=12});
    var TC=window.MA&&MA.tiers,tcfg=TC?TC.cfg():null,vipOn=!!(tcfg&&tcfg.t3.priority),vipWho=false;
    if(vipOn){var em=st.email;try{em=em||sessionStorage.getItem('ma_portal_session')||''}catch(e){}vipWho=TC.isVip(em)}
    var isPri=function(s){return vipOn&&s.t<(tcfg.priorityBefore||'10:00')};
    var b=function(a){return a.map(function(s){var pri=isPri(s),locked=pri&&!vipWho;return '<button class="slot'+(st.time===s.t?' sel':'')+(pri&&vipWho?' vip-pri':'')+(locked?' vip-lock':'')+'" data-t="'+s.t+'"'+(s.ok&&!locked?'':' disabled')+(locked?' title="Reserved for VIP members"':'')+'>'+fmtT(s.t).replace(' AM','').replace(' PM','')+(pri&&vipWho?'<em class="vip-tag">♛ VIP Priority</em>':'')+(locked?'<em class="vip-tag lock">♛ VIP</em>':'')+'</button>'}).join('')};
    if(vipOn&&vipWho)h+='<div class="vip-note">♛ <b>VIP Priority booking</b><span>Early slots reserved for you</span></div>';if(am.length)h+='<div class="slot-h">Morning</div><div class="slots">'+b(am)+'</div>';
    if(pm.length)h+='<div class="slot-h">Afternoon</div><div class="slots">'+b(pm)+'</div>'}
    h+='<button class="btn btn-gold next" id="nx"'+(st.time?'':' disabled')+'>Continue</button>'}
  if(n===3){
    h=head(DEP.on?'Reserve your visit':'Review &amp; confirm','')+summary()+
    (DEP.on?'<div class="dep dep-v"><div class="dep-ic">'+BI.wallet+'</div><div class="dep-amt"><span>'+esc(money(DEP.amount))+' Refundable Deposit</span></div>'+
      '<div class="trust"><span>'+BI.check+'Applied to treatment</span><span>'+BI.check+'100% refundable</span><span>'+BI.lock+'Encrypted · never stored on site</span></div></div>'+
      '<div class="pay"><div class="field"><label for="c-name">Cardholder name</label><input id="c-name" autocomplete="cc-name" value="'+esc(st.cardName||st.name)+'"></div>'+
      '<div class="err blk" id="cardErr">Please add the cardholder name</div>'+cardEntry()+'</div>':'')+
    '<button class="btn btn-gold next" id="cf">'+(DEP.on?'Reserve my appointment':'Confirm booking')+'</button>'}
  if(n===4){
    var s2=svc(st.service),prof=X.profile(st.email),pct=X.profilePct(prof),extra=X.get('profile').extraPct;
    var M=X.memberships(),first=esc(st.name.split(' ')[0]);
    var img=st.provider==='any'?'':(st.assigned==='rory'?'rory':'tam');
    h='<div class="done done-v">'+
    '<ol class="jrail" aria-label="Next steps"><li class="ok"><span class="jr-ic">'+BI.check+'</span><b>Booked</b></li><li class="'+(prof&&prof.pwHash?'ok':'cur')+'"><span class="jr-ic">'+(prof&&prof.pwHash?BI.check:BI.lock)+'</span><b>Set Password</b></li><li><span class="jr-ic">'+BI.clip+'</span><b>Pre-Visit Forms</b></li></ol>'+
    '<div class="cel">'+sparkles()+'<div class="cel-pics">'+provPics(st.provider,st.assigned,'lg')+'<span class="cel-check">'+BI.check+'</span></div>'+
    '<div class="prov-badge">'+esc(provLabel(st.provider,st.assigned))+'</div>'+
    '<h1 class="bk-h">You’re booked, '+first+'!</h1>'+(st.mailNote?'<p class="mail-note" id="mailNote">'+st.mailNote+'</p>':'<p class="mail-note" id="mailNote" hidden></p>')+'</div>'+
    '<div class="appt"><div class="appt-ph"><img src="../assets/img/'+(SVCIMG[st.service]||'consult')+'.jpg" alt="'+esc(svcJoin())+' at Monarch Astoria">'+'<span class="appt-ref">'+esc(st.ref)+'</span></div>'+
    '<div class="appt-stats"><div class="stat"><span class="st-ic">'+((IC[(s2||{}).ic||'sparkle'])||'')+'</span><small>'+(st.services.length>1?'Services · '+st.services.length:'Service')+'</small><b>'+esc(svcJoin())+'</b><em>'+esc(prov(st.assigned).name)+', NP</em></div>'+
    '<div class="stat"><span class="st-ic">'+BI.cal+'</span><small>Date &amp; Time</small><b>'+fmtD(st.date)+'</b><em>'+fmtT(st.time)+'</em></div>'+
    '<div class="stat"><span class="st-ic">'+BI.pin+'</span><small>Location</small><b>La Mesa, CA</b><em>8055 La Mesa Blvd</em></div>'+
    (DEP.on?'<div class="stat"><span class="st-ic">'+BI.wallet+'</span><small>Deposit</small><b>'+esc(money(DEP.amount))+' Refundable</b><em>'+esc(st.cardMask||'Card on file')+' · applied to visit</em></div>':'<div class="stat"><span class="st-ic">'+BI.shield+'</span><small>Practitioner</small><b>'+esc(prov(st.assigned).name)+', NP</b></div>')+
    '</div></div>'+
    '<div class="bridge activate act-v" id="activateBox">'+activateHtml(pct,extra)+'</div>'+
    (M.length?'<div class="vip-strip"><span class="vs-t">'+BI.crown+'VIP Membership</span><div class="vs-pills"><span>'+BI.tag+'Member Pricing</span><span>'+BI.bolt+'Priority Booking</span><span>'+BI.gift+'VIP Perks</span></div></div>':'')+
    '<div class="acts"><button class="btn btn-gold" id="ics">Add to Calendar</button><a class="btn btn-ghost" href="../portal/?email='+encodeURIComponent(st.email)+'">Open Portal</a><a class="btn btn-ghost" href="../">Home</a></div></div>'}
  V.innerHTML='<div class="pane">'+h+'</div>';bind();track();
  if(n===2){var sel=V.querySelector('.dchip.sel');if(sel&&sel.scrollIntoView)sel.parentNode.scrollLeft=sel.offsetLeft-sel.parentNode.offsetLeft-8}
}
var activated=false;
function activateHtml(pct,extra){
  var p=X.profile(st.email)||{};
  var perks='<div class="perk-row"><div class="perk"><span class="pk-ic pct">%</span><b>Extra '+esc(extra||5)+'% Off</b></div><div class="perk"><span class="pk-ic">'+BI.crown+'</span><b>VIP Pricing</b></div><div class="perk"><span class="pk-ic">'+BI.clip+'</span><b>Pre-Visit Forms</b></div></div>';
  var top='<div class="act-top">'+ring(pct,pct+'%','Profile')+'<h2>Activate your portal</h2></div>';
  if(p.pwHash&&!activated){
    return top+perks+'<a class="btn btn-gold" id="finishProfile" href="../portal/?email='+encodeURIComponent(st.email)+'">Sign in to Portal</a>'}
  if(activated){
    return '<div class="act-top">'+ring(pct,'✓','Password set')+'<h2>Portal activated</h2></div>'+perks+'<a class="btn btn-gold" id="finishProfile" href="../portal/">Open Pre-Visit Forms →</a>'}
  return top+perks+
   '<form id="pwForm" class="pw-form" novalidate><div class="row2"><div class="field"><label for="pw1">Create password</label><input id="pw1" type="password" autocomplete="new-password" placeholder="6+ characters"></div>'+
   '<div class="field"><label for="pw2">Confirm password</label><input id="pw2" type="password" autocomplete="new-password"></div></div><div class="err blk" id="pwErr"></div>'+
   '<button class="btn btn-gold" type="submit" id="mkPw">Create Portal Password</button></form>'+
   '<a class="pw-later" href="../portal/?email='+encodeURIComponent(st.email)+'">Set later</a>'}
function vipCard(m){return '<div class="vip-card"><div><b>'+esc(m.name)+'</b>'+(m.price!==''&&m.price!=null?'<small>'+esc(X.money(m.price))+' / month</small>':'<small>Ask us about membership</small>')+'</div>'+(m.discount!==''&&m.discount!=null?'<span class="vip-disc">'+esc(m.discount)+'% member savings</span>':'')+'<ul>'+String(m.perks||'').split('\n').filter(Boolean).map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul></div>'}
function summary(){var pr=st.provider==='any'?'any':st.provider;return '<div class="rv-strip"><span class="rv-ph">'+provPics(pr,st.provider,'sm')+'</span><span class="rv-it"><span class="st-ic">'+(IC[(svc(st.service)||{}).ic||'sparkle']||'')+'</span><b>'+esc(svcJoin())+'</b></span><span class="rv-it"><span class="st-ic">'+BI.cal+'</span><b>'+fmtD(st.date)+' · '+fmtT(st.time)+'</b></span><span class="rv-it who"><b>'+esc(st.provider==='any'?'First available':prov(st.provider).name+', NP')+'</b></span><a href="#" data-j="1" class="rv-edit">Edit</a></div>'}
function grab(){var f=document.getElementById('df');if(!f)return;st.name=f.name.value.trim();st.email=f.email.value.trim();st.phone=f.phone.value.trim();var nt=document.getElementById('b-note');if(nt)st.note=nt.value.trim()}
function bind(){
  var f=document.getElementById('df');
  if(f){['name','email','phone'].forEach(function(k){f[k].addEventListener('input',function(){st[k]=f[k].value.trim()})})}
  var nt=document.getElementById('b-note');if(nt)nt.addEventListener('input',function(){st.note=nt.value.trim()});
  bindSvc();
  V.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){grab();if(st.provider!==b.dataset.p)st.time=null;st.provider=b.dataset.p;render()}});
  var tt=document.getElementById('toTime');
  if(tt)tt.onclick=function(){grab();var ok=true;
    var chk=function(k,good){var w=f[k].closest('.field');w.classList.toggle('bad',!good);if(!good)ok=false};
    chk('name',st.name.length>1);chk('email',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email));chk('phone',st.phone.replace(/\D/g,'').length>=10);
    document.getElementById('svcErr').classList.toggle('show',!st.services.length);document.getElementById('prErr').classList.toggle('show',!st.provider);
    if(!st.services.length||!st.provider)ok=false;
    if(ok)go(2)};
  V.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){st.date=b.dataset.d;st.time=null;var x=V.querySelector('#dates').scrollLeft;render();V.querySelector('#dates').scrollLeft=x}});
  V.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){st.time=b.dataset.t;V.querySelectorAll('.slot').forEach(function(x){x.classList.toggle('sel',x===b)});document.getElementById('nx').disabled=false}});
  var nx=document.getElementById('nx');if(nx)nx.onclick=function(){if(st.time)go(3)};
  V.querySelectorAll('[data-j]').forEach(function(a){a.onclick=function(e){e.preventDefault();go(+a.dataset.j)}});
  var cf=document.getElementById('cf');if(cf)cf.onclick=confirmBooking;
  bindCard();
  var ic=document.getElementById('ics');if(ic)ic.onclick=ics;
  var pwf=document.getElementById('pwForm');
  if(pwf)pwf.onsubmit=function(e){e.preventDefault();var a=document.getElementById('pw1').value,b=document.getElementById('pw2').value,err=document.getElementById('pwErr');
    function bad(m){err.textContent=m;err.classList.add('show')}
    if(a.length<6)return bad('Please use at least 6 characters.');
    if(a!==b)return bad('The passwords don’t match.');
    X.sha256(a).then(function(hx){X.saveProfile(st.email,{pwHash:hx,activatedAt:Date.now()});activated=true;if(window.MAMail)MAMail.send('signup',st.email,{name:st.name,email:st.email});try{sessionStorage.setItem('ma_portal_session',X.norm(st.email))}catch(e){}render()})};
}
function cardBrand(n){n=String(n||'').replace(/\D/g,'');
  if(/^4/.test(n))return 'Visa';if(/^(5[1-5]|2[2-7])/.test(n))return 'Mastercard';if(/^3[47]/.test(n))return 'Amex';if(/^(6011|65|64[4-9])/.test(n))return 'Discover';return ''}
function cardEntry(){var brands=['Visa','Mastercard','Amex','Apple Pay'];
  return '<div class="cc" id="ccBox"><div class="cc-head"><span class="cc-lock">'+BI.lock+'Secure deposit hold</span><span class="cc-brands" id="ccBrands">'+brands.map(function(b){return '<span class="cc-brand" data-b="'+b+'">'+b+'</span>'}).join('')+'</span></div>'+
  '<div class="field cc-num"><label for="c-num">Card number</label><div class="cc-in"><input id="c-num" inputmode="numeric" autocomplete="cc-number" placeholder="•••• •••• •••• ••••" maxlength="23"><span class="cc-det" id="ccDet" hidden></span></div></div>'+
  '<div class="cc-row"><div class="field"><label for="c-exp">Expiration</label><input id="c-exp" inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY" maxlength="7"></div>'+
  '<div class="field"><label for="c-cvc">CVC</label><input id="c-cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="•••" maxlength="4"></div>'+
  '<div class="field"><label for="c-zip">ZIP</label><input id="c-zip" inputmode="numeric" autocomplete="postal-code" placeholder="ZIP" maxlength="10"></div></div></div>'}
function bindCard(){var n=document.getElementById('c-num');if(!n)return;
  var det=document.getElementById('ccDet');
  n.addEventListener('input',function(){var amex=cardBrand(n.value)==='Amex';var d=n.value.replace(/\D/g,'').slice(0,amex?15:16);
    n.value=amex?d.replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/,function(_,a,b,c){return [a,b,c].filter(Boolean).join(' ')}):d.replace(/(\d{4})(?=\d)/g,'$1 ');
    var b=cardBrand(d);det.hidden=!b;det.textContent=b;
    document.querySelectorAll('#ccBrands .cc-brand').forEach(function(x){x.classList.toggle('on',!!b&&x.dataset.b===b);x.classList.toggle('dim',!!b&&x.dataset.b!==b)})});
  var e=document.getElementById('c-exp');e.addEventListener('input',function(){var d=e.value.replace(/\D/g,'').slice(0,4);if(d.length>=1&&+d[0]>1)d='0'+d;e.value=d.length>2?d.slice(0,2)+' / '+d.slice(2):d});
  var c=document.getElementById('c-cvc');c.addEventListener('input',function(){c.value=c.value.replace(/\D/g,'').slice(0,4)});
  var z=document.getElementById('c-zip');z.addEventListener('input',function(){z.value=z.value.replace(/[^\d-]/g,'').slice(0,10)})}
// Only a harmless masked label is kept (e.g. "Visa •••• 4242"). Full number, expiry, CVC and ZIP never leave the inputs.
function cardMask(){var n=document.getElementById('c-num');if(!n)return '';var d=n.value.replace(/\D/g,'');if(d.length<4)return '';var b=cardBrand(d);return (b?b+' ':'Card ') +'•••• '+d.slice(-4)}
function clearCard(){['c-num','c-exp','c-cvc','c-zip'].forEach(function(id){var x=document.getElementById(id);if(x)x.value=''})}
var congratsShown=false;
function showCongrats(done){var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var first=esc(st.name.split(' ')[0]);
  var o=document.createElement('div');o.className='cg'+(reduce?' reduce':'');o.id='cgOverlay';o.setAttribute('role','status');o.setAttribute('aria-live','polite');
  o.innerHTML='<div class="cg-card">'+sparkles()+'<div class="cg-pics">'+provPics(st.provider,st.assigned,'lg')+'<span class="cg-ring"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26"/></svg>'+BI.check+'</span></div>'+
   '<h2 class="cg-h">Congrats, '+first+'!</h2><p class="cg-s">Your Monarch Astoria visit is officially reserved. We can’t wait to take care of you.</p>'+
   '<button type="button" class="cg-skip" id="cgSkip">Continue</button></div>';
  document.body.appendChild(o);document.body.classList.add('cg-open');
  var ended=false;function end(){if(ended)return;ended=true;o.classList.add('out');setTimeout(function(){o.remove();document.body.classList.remove('cg-open');done&&done()},reduce?50:420)}
  o.querySelector('#cgSkip').onclick=end;o.addEventListener('click',function(e){if(!e.target.closest('.cg-skip'))end()});
  setTimeout(end,reduce?900:1900)}
function confirmBooking(){
  if(DEP.on){var cn=document.getElementById('c-name');st.cardName=cn.value.trim()||st.name;st.cardMask=cardMask();clearCard()}
  var bk=booked(),pid=st.provider;
  if(pid==='any'){var sg=suggested(st.service),other=sg==='tam'?'rory':'tam';var free=function(p){return !bk.some(function(b){return b.date===st.date&&b.time===st.time&&b.provider===p})};pid=free(sg)?sg:other}
  st.assigned=pid;st.ref='MA-'+Math.random().toString(36).slice(2,7).toUpperCase();
  var d=MA.load();d.bookings=d.bookings||[];
  d.bookings.push({id:st.ref,t:Date.now(),service:st.service,services:svcIds(),serviceLabel:svcJoin(),provider:pid,pref:st.provider,date:st.date,time:st.time,name:st.name,email:st.email,phone:st.phone,note:st.note,status:'requested',src:'Website',deposit:DEP.on?{amount:+DEP.amount||0,status:'hold',cardName:st.cardName,card:st.cardMask||'Card on file'}:null});
  MA.save(d);
  // half-complete the client profile
  var ex=X.profile(st.email)||{};
  X.saveProfile(st.email,{name:st.name,phone:st.phone,lastBooking:st.ref,treatment:st.service,treatments:svcIds(),practitioner:pid,date:st.date,time:st.time,half:true});
  st.confirmed=true;st.mailNote='';congratsShown=false;showCongrats();go(4);
  if(window.MAMail){var dep=DEP.on?money(DEP.amount)+' refundable deposit (applied to your visit or refunded)':'';
    MAMail.send('booking',st.email,{name:st.name,service:svcJoin(),services:svcNames(),practitioner:prov(st.assigned).name+', NP',date:fmtD(st.date,true),time:fmtT(st.time),deposit:dep,email:st.email}).then(function(r){
      st.mailNote=r.ok?'<span aria-hidden="true">✓</span> Confirmation email sent to '+esc(st.email):'';
      var n=document.getElementById('mailNote');if(n&&r.ok){n.innerHTML=st.mailNote;n.hidden=false}})}
}
function ics(){var dt=parse(st.date),h=+st.time.slice(0,2),m=+st.time.slice(3);dt.setHours(h,m);var e=new Date(dt.getTime()+(+HRS.slot||30)*60000);
  var f=function(x){return x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00'};
  var txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Monarch Astoria//Booking//EN','BEGIN:VEVENT','UID:'+st.ref+'@monarchastoria','DTSTAMP:'+f(new Date()),'DTSTART:'+f(dt),'DTEND:'+f(e),'SUMMARY:'+(svcJoin()||'Visit')+' · Monarch Astoria Aesthetics','LOCATION:8055 La Mesa Blvd Suite 101\\, La Mesa\\, CA 91942','END:VEVENT','END:VCALENDAR'].join('\r\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='monarch-astoria-'+st.ref+'.ics';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
back.addEventListener('click',function(e){if(st.step>1&&st.step<4){e.preventDefault();go(st.step-1)}else if(st.step===1){e.preventDefault();location.href='../'}});
window.addEventListener('pagehide',track);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')track()});
(function(){var sp=new URLSearchParams(location.search),qs=sp.getAll('service').concat(sp.getAll('services')),a=[];qs.forEach(function(q){String(q).split(/[,+|;]/).forEach(function(v){var id=resolveSvc(v);if(id&&a.indexOf(id)<0)a.push(id)})});if(a.length)setServices(a)})();
render();
})();

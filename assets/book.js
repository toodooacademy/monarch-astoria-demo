(function(){
'use strict';
var D=window.MA_DATA,X=MA.x,S=(MA.settings?MA.settings.services():D.services).filter(function(s){return s.on!==false}),P=D.providers,IC=D.icons,V=document.getElementById('bkView');
var bar=document.getElementById('bkBar'),stepL=document.getElementById('bkStep'),back=document.getElementById('bkBack');
// steps: 1 details+service+practitioner, 2 date&time, 3 deposit/review, 4 confirmation
var st={step:1,service:null,provider:null,date:null,time:null,name:'',email:'',phone:'',note:'',cardName:'',confirmed:false};
var draftId='B'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
var DEP=X.get('deposit');
function esc(s){return X.esc(s)}
function svc(id){for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i]}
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
function track(){try{var d=MA.load();d.dropped=d.dropped||[];var i=-1;d.dropped.forEach(function(x,j){if(x.id===draftId)i=j});
  if(st.confirmed||(st.step===1&&!st.service&&!st.name)){if(i>=0){d.dropped.splice(i,1);MA.save(d)}return}
  var c=st.email||st.phone;var rec={id:draftId,t:Date.now(),step:st.step,stepName:['','Your details','Date & time','Deposit','Confirmation'][st.step],service:st.service,provider:st.provider,date:st.date,time:st.time,name:st.name?st.name.split(' ')[0]:'',contact:c?mask(c):'',status:'open',src:'Website booking'};
  if(i>=0)d.dropped[i]=rec;else d.dropped.unshift(rec);MA.save(d)}catch(e){}}
function go(n){st.step=n;render();window.scrollTo({top:0,behavior:'smooth'})}
function head(h,sub){return '<div class="eyebrow">Book a visit</div><h1 class="bk-h">'+h+'</h1>'+(sub?'<p class="bk-sub">'+sub+'</p>':'')}
function money(v){return X.money(v)||'$0'}
function validDetails(){return st.name.length>1&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email)&&st.phone.replace(/\D/g,'').length>=10&&st.service&&st.provider}
function render(){
  var n=st.step;bar.style.width=(Math.min(n,3)/3*100)+'%';stepL.textContent=n<=3?n+' of 3':'Done';
  back.style.visibility=n>3?'hidden':'visible';
  var h='';
  if(n===1){
    h=head('Book your visit','Takes about a minute.')+
    '<form id="df" class="form" novalidate><div class="field"><label for="b-name">Full name</label><input id="b-name" name="name" autocomplete="name" value="'+esc(st.name)+'"><div class="err">Please add your name</div></div>'+
    '<div class="row2"><div class="field"><label for="b-email">Email</label><input id="b-email" name="email" type="email" inputmode="email" autocomplete="email" value="'+esc(st.email)+'"><div class="err">Please add a valid email</div></div>'+
    '<div class="field"><label for="b-phone">Phone</label><input id="b-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(st.phone)+'"><div class="err">Please add a 10-digit phone</div></div></div></form>'+
    '<h2 class="bk-lbl">Choose a service</h2><div class="opts two" id="svcOpts">'+S.map(function(s){return '<button type="button" class="opt compact'+(st.service===s.id?' sel':'')+'" data-s="'+s.id+'"><div class="ic">'+IC[s.ic||'sparkle']+'</div><div><b>'+esc(s.name)+'</b><small>'+esc(s.note||s.sub||'')+'</small></div></button>'}).join('')+'</div><div class="err blk" id="svcErr">Please choose a service</div>'+
    '<h2 class="bk-lbl">Choose your practitioner</h2><div class="opts" id="prOpts">'+P.map(function(p){return '<button type="button" class="opt'+(st.provider===p.id?' sel':'')+'" data-p="'+p.id+'"><img class="av" src="../assets/img/'+p.img+'.jpg" alt=""><div><b>'+esc(p.name)+', NP</b><small>'+esc(p.cred)+' · Family Nurse Practitioner</small></div>'+(st.service&&p.id===suggested(st.service)?'<span class="badge">Suggested</span>':'')+'</button>'}).join('')+
    '<button type="button" class="opt'+(st.provider==='any'?' sel':'')+'" data-p="any"><div class="ic">'+IC.sparkle+'</div><div><b>First available</b><small>Tam or Rory, whoever is open</small></div></button></div><div class="err blk" id="prErr">Please choose a practitioner</div>'+
    '<div class="field" style="margin-top:16px"><label for="b-note">Anything we should know? (optional)</label><textarea id="b-note" placeholder="Your goals or questions">'+esc(st.note)+'</textarea></div>'+
    '<button class="btn btn-gold next" id="toTime">Continue to date &amp; time</button>';
  }
  if(n===2){var days=openDays();if(!st.date||!days.some(function(d){return ymd(d)===st.date}))st.date=days.length?ymd(days[0]):null;
    h=head('Pick a date &amp; time',esc(svc(st.service)?svc(st.service).name:''));
    if(!days.length){h+='<div class="empty">No openings in the next few weeks.</div>'}else{
    h+='<div class="dates" id="dates">'+days.map(function(d){var k=ymd(d);return '<button class="dchip'+(k===st.date?' sel':'')+'" data-d="'+k+'"><span>'+d.toLocaleDateString('en-US',{weekday:'short'})+'</span><b>'+d.getDate()+'</b><span>'+d.toLocaleDateString('en-US',{month:'short'})+'</span></button>'}).join('')+'</div>';
    var sl=slotsFor(st.date),am=sl.filter(function(s){return +s.t.slice(0,2)<12}),pm=sl.filter(function(s){return +s.t.slice(0,2)>=12});
    var b=function(a){return a.map(function(s){return '<button class="slot'+(st.time===s.t?' sel':'')+'" data-t="'+s.t+'"'+(s.ok?'':' disabled')+'>'+fmtT(s.t).replace(' AM','').replace(' PM','')+'</button>'}).join('')};
    if(am.length)h+='<div class="slot-h">Morning</div><div class="slots">'+b(am)+'</div>';
    if(pm.length)h+='<div class="slot-h">Afternoon</div><div class="slots">'+b(pm)+'</div>'}
    h+='<button class="btn btn-gold next" id="nx"'+(st.time?'':' disabled')+'>Continue</button>'}
  if(n===3){
    h=head(DEP.on?'Reserve with a refundable deposit':'Review &amp; confirm','')+summary()+
    (DEP.on?'<div class="dep"><div class="dep-amt"><span>Refundable deposit</span><b>'+esc(money(DEP.amount))+'</b></div><p>'+esc(DEP.policy)+'</p></div>'+
      '<div class="pay"><h2 class="bk-lbl" style="margin-top:0">Deposit hold</h2><p class="pay-note">This places a hold for your appointment deposit. It is a reservation, not a treatment charge.</p>'+
      '<div class="field"><label for="c-name">Cardholder name</label><input id="c-name" autocomplete="cc-name" value="'+esc(st.cardName||st.name)+'"></div>'+
      '<div class="pay-sum"><div><span>Payment method</span><b>Card · deposit hold</b></div><div><span>Amount held</span><b>'+esc(money(DEP.amount))+'</b></div><div><span>Status</span><b>Refundable</b></div></div>'+
      '<div class="err blk" id="cardErr">Please add the cardholder name</div></div>':'')+
    '<button class="btn btn-gold next" id="cf">'+(DEP.on?'Reserve my appointment':'Confirm booking')+'</button>'}
  if(n===4){
    var s2=svc(st.service),prof=X.profile(st.email),pct=X.profilePct(prof),extra=X.get('profile').extraPct;
    var M=X.memberships();
    h='<div class="done"><div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h1 class="bk-h">You’re booked.</h1><p class="bk-sub">See you soon, '+esc(st.name.split(' ')[0])+'.</p>'+
    '<div class="sum"><div><span>Service</span><b>'+esc(s2?s2.name:'')+'</b></div><div><span>Practitioner</span><b>'+esc(prov(st.assigned).name)+', NP</b></div><div><span>When</span><b>'+fmtD(st.date,true)+', '+fmtT(st.time)+'</b></div><div><span>Where</span><b>8055 La Mesa Blvd, Suite 101<br>La Mesa, CA 91942</b></div><div><span>Confirmation</span><b>'+esc(st.ref)+'</b></div>'+
    (DEP.on?'<div><span>Refundable deposit</span><b>'+esc(money(DEP.amount))+' · hold</b></div>':'')+'</div>'+
    (DEP.on?'<p class="demo-note">'+esc(DEP.policy)+'</p>':'')+
    '<div class="bridge activate" id="activateBox">'+activateHtml(pct,extra)+'</div>'+
    (M.length?'<div class="vip-mini"><h2>VIP membership</h2>'+M.map(vipCard).join('')+'</div>':'')+
    '<div class="acts"><button class="btn btn-gold" id="ics">Add to calendar</button><a class="btn btn-ghost" href="../portal/?email='+encodeURIComponent(st.email)+'">Open client portal</a><a class="btn btn-ghost" href="../">Back home</a></div>'+
    '<p class="demo-note">We’ll confirm your appointment by email or phone. Pricing is discussed at your consultation.</p></div>'}
  V.innerHTML='<div class="pane">'+h+'</div>';bind();track();
  if(n===2){var sel=V.querySelector('.dchip.sel');if(sel&&sel.scrollIntoView)sel.parentNode.scrollLeft=sel.offsetLeft-sel.parentNode.offsetLeft-8}
}
var activated=false;
function activateHtml(pct,extra){
  var p=X.profile(st.email)||{}, when=fmtD(st.date,true);
  var h='<div class="bp-top"><b>Your profile is '+pct+'% complete</b><span>'+(pct>=100?'All set':'Almost there')+'</span></div><div class="bp"><i style="width:'+pct+'%"></i></div>';
  if(p.pwHash&&!activated){
    return h+'<p><b>Next step before your '+esc(when)+':</b> sign in to your client portal to finish your profile'+(extra?' for an extra '+esc(extra)+'% off':'')+', see VIP pricing, and complete your pre-visit medical forms.</p><a class="btn btn-gold" id="finishProfile" href="../portal/?email='+encodeURIComponent(st.email)+'">Sign in to Client Portal →</a>'}
  if(activated){
    return h+'<div class="act-ok">✓ Your portal password is set.</div><p>Next, complete your pre-visit medical forms before your '+esc(when)+' appointment.</p><a class="btn btn-gold" id="finishProfile" href="../portal/">Open Client Portal &amp; Pre-Visit Forms →</a>'}
  h+='<p class="next-step"><b>Next step before your '+esc(when)+':</b> set your portal password to unlock your extra discount, VIP pricing, and pre-visit medical forms.</p>'+
   '<div class="prefill"><div><span>Name</span><b>'+esc(st.name)+'</b></div><div><span>Email</span><b>'+esc(st.email)+'</b></div><div><span>Phone</span><b>'+esc(st.phone)+'</b></div><div><span>Appointment</span><b>'+esc(svc(st.service)?svc(st.service).name:'')+' · '+esc(when)+', '+fmtT(st.time)+'</b></div></div>'+
   '<form id="pwForm" class="pw-form" novalidate><div class="row2"><div class="field"><label for="pw1">Create password</label><input id="pw1" type="password" autocomplete="new-password" placeholder="At least 6 characters"></div>'+
   '<div class="field"><label for="pw2">Confirm password</label><input id="pw2" type="password" autocomplete="new-password"></div></div><div class="err blk" id="pwErr"></div>'+
   '<button class="btn btn-gold" type="submit" id="mkPw">Create Portal Password</button></form>'+
   '<a class="pw-later" href="../portal/?email='+encodeURIComponent(st.email)+'">I’ll set my password later in the client portal</a>';
  return h}
function vipCard(m){return '<div class="vip-card"><div><b>'+esc(m.name)+'</b>'+(m.price!==''&&m.price!=null?'<small>'+esc(X.money(m.price))+' / month</small>':'<small>Ask us about membership</small>')+'</div>'+(m.discount!==''&&m.discount!=null?'<span class="vip-disc">'+esc(m.discount)+'% member savings</span>':'')+'<ul>'+String(m.perks||'').split('\n').filter(Boolean).map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul></div>'}
function summary(){return '<div class="sum bk-sum"><div><span>Name</span><b>'+esc(st.name)+' <a href="#" data-j="1">Edit</a></b></div><div><span>Contact</span><b>'+esc(st.email)+'<br>'+esc(st.phone)+'</b></div><div><span>Service</span><b>'+esc(svc(st.service)?svc(st.service).name:'')+' <a href="#" data-j="1">Edit</a></b></div><div><span>Practitioner</span><b>'+esc(st.provider==='any'?'First available':prov(st.provider).name+', NP')+'</b></div><div><span>When</span><b>'+fmtD(st.date,true)+', '+fmtT(st.time)+' <a href="#" data-j="2">Edit</a></b></div></div>'}
function grab(){var f=document.getElementById('df');if(!f)return;st.name=f.name.value.trim();st.email=f.email.value.trim();st.phone=f.phone.value.trim();var nt=document.getElementById('b-note');if(nt)st.note=nt.value.trim()}
function bind(){
  var f=document.getElementById('df');
  if(f){['name','email','phone'].forEach(function(k){f[k].addEventListener('input',function(){st[k]=f[k].value.trim()})})}
  var nt=document.getElementById('b-note');if(nt)nt.addEventListener('input',function(){st.note=nt.value.trim()});
  V.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){grab();st.service=b.dataset.s;render()}});
  V.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){grab();if(st.provider!==b.dataset.p)st.time=null;st.provider=b.dataset.p;render()}});
  var tt=document.getElementById('toTime');
  if(tt)tt.onclick=function(){grab();var ok=true;
    var chk=function(k,good){var w=f[k].closest('.field');w.classList.toggle('bad',!good);if(!good)ok=false};
    chk('name',st.name.length>1);chk('email',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email));chk('phone',st.phone.replace(/\D/g,'').length>=10);
    document.getElementById('svcErr').classList.toggle('show',!st.service);document.getElementById('prErr').classList.toggle('show',!st.provider);
    if(!st.service||!st.provider)ok=false;
    if(ok)go(2)};
  V.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){st.date=b.dataset.d;st.time=null;var x=V.querySelector('#dates').scrollLeft;render();V.querySelector('#dates').scrollLeft=x}});
  V.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){st.time=b.dataset.t;V.querySelectorAll('.slot').forEach(function(x){x.classList.toggle('sel',x===b)});document.getElementById('nx').disabled=false}});
  var nx=document.getElementById('nx');if(nx)nx.onclick=function(){if(st.time)go(3)};
  V.querySelectorAll('[data-j]').forEach(function(a){a.onclick=function(e){e.preventDefault();go(+a.dataset.j)}});
  var cf=document.getElementById('cf');if(cf)cf.onclick=confirmBooking;
  var ic=document.getElementById('ics');if(ic)ic.onclick=ics;
  var pwf=document.getElementById('pwForm');
  if(pwf)pwf.onsubmit=function(e){e.preventDefault();var a=document.getElementById('pw1').value,b=document.getElementById('pw2').value,err=document.getElementById('pwErr');
    function bad(m){err.textContent=m;err.classList.add('show')}
    if(a.length<6)return bad('Please use at least 6 characters.');
    if(a!==b)return bad('The passwords don’t match.');
    X.sha256(a).then(function(hx){X.saveProfile(st.email,{pwHash:hx,activatedAt:Date.now()});activated=true;try{sessionStorage.setItem('ma_portal_session',X.norm(st.email))}catch(e){}render()})};
}
function confirmBooking(){
  if(DEP.on){var cn=document.getElementById('c-name');st.cardName=cn.value.trim();document.getElementById('cardErr').classList.toggle('show',!st.cardName);if(!st.cardName)return}
  var bk=booked(),pid=st.provider;
  if(pid==='any'){var sg=suggested(st.service),other=sg==='tam'?'rory':'tam';var free=function(p){return !bk.some(function(b){return b.date===st.date&&b.time===st.time&&b.provider===p})};pid=free(sg)?sg:other}
  st.assigned=pid;st.ref='MA-'+Math.random().toString(36).slice(2,7).toUpperCase();
  var d=MA.load();d.bookings=d.bookings||[];
  d.bookings.push({id:st.ref,t:Date.now(),service:st.service,provider:pid,pref:st.provider,date:st.date,time:st.time,name:st.name,email:st.email,phone:st.phone,note:st.note,status:'requested',src:'Website',deposit:DEP.on?{amount:+DEP.amount||0,status:'hold',cardName:st.cardName}:null});
  MA.save(d);
  // half-complete the client profile
  var ex=X.profile(st.email)||{};
  X.saveProfile(st.email,{name:st.name,phone:st.phone,lastBooking:st.ref,treatment:st.service,practitioner:pid,date:st.date,time:st.time,half:true});
  st.confirmed=true;go(4)}
function ics(){var dt=parse(st.date),h=+st.time.slice(0,2),m=+st.time.slice(3);dt.setHours(h,m);var e=new Date(dt.getTime()+(+HRS.slot||30)*60000);
  var f=function(x){return x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00'};
  var txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Monarch Astoria//Booking//EN','BEGIN:VEVENT','UID:'+st.ref+'@monarchastoria','DTSTAMP:'+f(new Date()),'DTSTART:'+f(dt),'DTEND:'+f(e),'SUMMARY:'+(svc(st.service)?svc(st.service).name:'Visit')+' · Monarch Astoria Aesthetics','LOCATION:8055 La Mesa Blvd Suite 101\\, La Mesa\\, CA 91942','END:VEVENT','END:VCALENDAR'].join('\r\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='monarch-astoria-'+st.ref+'.ics';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
back.addEventListener('click',function(e){if(st.step>1&&st.step<4){e.preventDefault();go(st.step-1)}else if(st.step===1){e.preventDefault();location.href='../'}});
window.addEventListener('pagehide',track);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')track()});
var q=new URLSearchParams(location.search).get('service');if(q&&svc(q))st.service=q;
render();
})();

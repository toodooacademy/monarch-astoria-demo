(function(){
var D=window.MA_DATA,S=D.services,P=D.providers,IC=D.icons,V=document.getElementById('bkView');
var bar=document.getElementById('bkBar'),stepL=document.getElementById('bkStep'),back=document.getElementById('bkBack');
var st={step:1,service:null,provider:null,date:null,time:null,name:'',email:'',phone:'',ctype:'new',note:'',confirmed:false};
var draftId='B'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function svc(id){for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i]}
function prov(id){for(var i=0;i<P.length;i++)if(P[i].id===id)return P[i]}
function suggested(sid){for(var i=0;i<P.length;i++)if(P[i].for.indexOf(sid)>=0)return P[i].id;return 'tam'}
function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function fmtT(t){var h=+t.slice(0,2),m=t.slice(3);return ((h+11)%12+1)+':'+m+(h<12?' AM':' PM')}
function fmtD(s,long){return parse(s).toLocaleDateString('en-US',long?{weekday:'long',month:'long',day:'numeric'}:{weekday:'short',month:'short',day:'numeric'})}
function isOpen(d){var w=d.getDay();if(w===1||w===5)return true;if(w===6){var n=d.getDate();return n>=22&&n<=28}return false}
function openDays(){var out=[],d=new Date();d.setHours(0,0,0,0);for(var i=0;i<90&&out.length<24;i++){var x=new Date(d);x.setDate(d.getDate()+i);if(isOpen(x)&&slotsFor(ymd(x)).some(function(s){return s.ok}))out.push(x)}return out}
function booked(){var d=MA.load();return (d.bookings||[]).filter(function(b){return b.status!=='cancelled'})}
function slotsFor(day){var out=[],now=new Date(),bk=booked();
  for(var h=9;h<15;h++){for(var m=0;m<60;m+=30){var t=pad(h)+':'+pad(m),dt=parse(day);dt.setHours(h,m);
    var taken=function(pid){return bk.some(function(b){return b.date===day&&b.time===t&&b.provider===pid})};
    var ok=dt>now&&(st.provider==='any'?(!taken('tam')||!taken('rory')):!taken(st.provider));
    out.push({t:t,ok:ok})}}return out}
function track(){try{var d=MA.load();d.dropped=d.dropped||[];var i=-1;d.dropped.forEach(function(x,j){if(x.id===draftId)i=j});
  if(st.confirmed||st.step<2&&!st.service){if(i>=0){d.dropped.splice(i,1);MA.save(d)}return}
  var c=st.email||st.phone;var rec={id:draftId,t:Date.now(),step:st.step,stepName:['','Service','Provider','Date & time','Your details','Review'][st.step],service:st.service,provider:st.provider,date:st.date,time:st.time,name:st.name?st.name.split(' ')[0]:'',contact:c?mask(c):'',status:'open',src:'Website booking'};
  if(i>=0)d.dropped[i]=rec;else d.dropped.unshift(rec);MA.save(d)}catch(e){}}
function mask(c){if(c.indexOf('@')>0){var p=c.split('@');return p[0].slice(0,2)+'•••@'+p[1]}var dg=c.replace(/\D/g,'');return '•••-•••-'+dg.slice(-4)}
function go(n){st.step=n;render();window.scrollTo({top:0,behavior:'smooth'});
  try{history.replaceState(null,'',location.pathname+(st.service?'?service='+st.service:''))}catch(e){}}
function head(h,sub){return '<div class="eyebrow">Book a visit</div><h1 class="bk-h">'+h+'</h1>'+(sub?'<p class="bk-sub">'+sub+'</p>':'')}
function render(){
  var n=st.step;bar.style.width=(Math.min(n,5)/5*100)+'%';stepL.textContent=n<=5?n+' of 5':'Done';
  back.style.visibility=n>5?'hidden':'visible';
  var h='';
  if(n===1){h=head('Choose a service','Free consults available.')+'<div class="opts">'+S.map(function(s){return '<button class="opt'+(st.service===s.id?' sel':'')+'" data-s="'+s.id+'"><div class="ic">'+IC[s.ic]+'</div><div><b>'+s.name+'</b><small>'+(s.note||s.sub)+'</small></div><span class="chev">›</span></button>'}).join('')+'</div>'}
  if(n===2){var sg=suggested(st.service);h=head('Choose your provider',esc(svc(st.service).name))+'<div class="opts">'+P.map(function(p){return '<button class="opt'+(st.provider===p.id?' sel':'')+'" data-p="'+p.id+'"><img class="av" src="../assets/img/'+p.img+'.jpg" alt=""><div><b>'+p.name+'</b><small>'+p.cred+' · Family Nurse Practitioner</small></div>'+(p.id===sg?'<span class="badge">Suggested</span>':'')+'</button>'}).join('')+'<button class="opt'+(st.provider==='any'?' sel':'')+'" data-p="any"><div class="ic">'+IC.sparkle+'</div><div><b>No preference</b><small>First available provider</small></div></button></div>'}
  if(n===3){var days=openDays();if(!st.date||!days.some(function(d){return ymd(d)===st.date}))st.date=days.length?ymd(days[0]):null;
    h=head('Pick a date &amp; time','Mondays, Fridays &amp; the 4th Saturday · 9 AM – 3 PM');
    if(!days.length){h+='<div class="empty">No openings in the next few weeks.</div>'}else{
    h+='<div class="dates" id="dates">'+days.map(function(d){var k=ymd(d);return '<button class="dchip'+(k===st.date?' sel':'')+'" data-d="'+k+'"><span>'+d.toLocaleDateString('en-US',{weekday:'short'})+'</span><b>'+d.getDate()+'</b><span>'+d.toLocaleDateString('en-US',{month:'short'})+'</span></button>'}).join('')+'</div>';
    var sl=slotsFor(st.date);var am=sl.filter(function(s){return +s.t.slice(0,2)<12}),pm=sl.filter(function(s){return +s.t.slice(0,2)>=12});
    var b=function(a){return a.map(function(s){return '<button class="slot'+(st.time===s.t?' sel':'')+'" data-t="'+s.t+'"'+(s.ok?'':' disabled')+'>'+fmtT(s.t).replace(' AM','').replace(' PM','')+'</button>'}).join('')};
    h+='<div class="slot-h">Morning</div><div class="slots">'+b(am)+'</div><div class="slot-h">Afternoon</div><div class="slots">'+b(pm)+'</div>'}
    h+='<button class="btn btn-gold next" id="nx"'+(st.time?'':' disabled')+'>Continue</button>'}
  if(n===4){h=head('Your details','So we can confirm your visit.')+
    '<form class="form" id="df" novalidate><div class="seg" role="group"><button type="button" data-c="new" class="'+(st.ctype==='new'?'on':'')+'">New client</button><button type="button" data-c="returning" class="'+(st.ctype==='returning'?'on':'')+'">Returning</button></div>'+
    '<div class="field"><label for="b-name">Full name</label><input id="b-name" name="name" autocomplete="name" value="'+esc(st.name)+'"><div class="err">Please add your name</div></div>'+
    '<div class="row2"><div class="field"><label for="b-email">Email</label><input id="b-email" name="email" type="email" inputmode="email" autocomplete="email" value="'+esc(st.email)+'"><div class="err">Please add a valid email</div></div>'+
    '<div class="field"><label for="b-phone">Mobile</label><input id="b-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(st.phone)+'"><div class="err">Please add a 10-digit phone</div></div></div>'+
    '<div class="field"><label for="b-note">Anything we should know? (optional)</label><textarea id="b-note" name="note" placeholder="Your goals or questions">'+esc(st.note)+'</textarea></div>'+
    '<button class="btn btn-gold next" type="submit">Review booking</button></form>'}
  if(n===5){var s=svc(st.service);h=head('Review &amp; confirm','')+'<div class="sum">'+
    '<div><span>Service</span><b>'+s.name+' <a href="#" data-j="1">Edit</a></b></div>'+
    '<div><span>Provider</span><b>'+provName()+' <a href="#" data-j="2">Edit</a></b></div>'+
    '<div><span>When</span><b>'+fmtD(st.date,true)+', '+fmtT(st.time)+' <a href="#" data-j="3">Edit</a></b></div>'+
    '<div><span>Name</span><b>'+esc(st.name)+' <a href="#" data-j="4">Edit</a></b></div>'+
    '<div><span>Contact</span><b>'+esc(st.email)+'<br>'+esc(st.phone)+'</b></div>'+
    '<div><span>Client</span><b>'+(st.ctype==='new'?'New client':'Returning client')+'</b></div></div>'+
    '<p class="demo-note">Pricing is discussed at your consultation. Self-pay practice.</p>'+
    '<button class="btn btn-gold next" id="cf">Confirm booking</button>'}
  if(n===6){var s2=svc(st.service);h='<div class="done"><div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h1 class="bk-h">You’re booked.</h1><p class="bk-sub">See you soon, '+esc(st.name.split(' ')[0])+'.</p>'+
    '<div class="sum"><div><span>Service</span><b>'+s2.name+'</b></div><div><span>Provider</span><b>'+esc(prov(st.assigned).name)+', FNP-C</b></div><div><span>When</span><b>'+fmtD(st.date,true)+', '+fmtT(st.time)+'</b></div><div><span>Where</span><b>8055 La Mesa Blvd, Suite 101<br>La Mesa, CA 91942</b></div><div><span>Confirmation</span><b>'+st.ref+'</b></div></div>'+
    '<div class="acts"><button class="btn btn-gold" id="ics">Add to calendar</button><a class="btn btn-ghost" href="../portal/">Sign in to your portal</a><a class="btn btn-ghost" href="../">Back home</a></div>'+
    '<p class="demo-note">Demo booking. Saved to the owner dashboard in this browser. No email, text or payment was sent.</p></div>'}
  V.innerHTML='<div class="pane">'+h+'</div>';bind();track();
  if(n===3){var sel=V.querySelector('.dchip.sel');if(sel&&sel.scrollIntoView)sel.parentNode.scrollLeft=sel.offsetLeft-sel.parentNode.offsetLeft-8}
}
function provName(){return st.provider==='any'?'No preference':prov(st.provider).name}
function bind(){
  V.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){if(st.service!==b.dataset.s){st.provider=null;st.time=null}st.service=b.dataset.s;go(2)}});
  V.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){if(st.provider!==b.dataset.p)st.time=null;st.provider=b.dataset.p;go(3)}});
  V.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){st.date=b.dataset.d;st.time=null;var x=V.querySelector('#dates').scrollLeft;render();V.querySelector('#dates').scrollLeft=x}});
  V.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){st.time=b.dataset.t;V.querySelectorAll('.slot').forEach(function(x){x.classList.toggle('sel',x===b)});document.getElementById('nx').disabled=false;track()}});
  var nx=document.getElementById('nx');if(nx)nx.onclick=function(){if(st.time)go(4)};
  V.querySelectorAll('[data-j]').forEach(function(a){a.onclick=function(e){e.preventDefault();go(+a.dataset.j)}});
  V.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){st.ctype=b.dataset.c;V.querySelectorAll('[data-c]').forEach(function(x){x.classList.toggle('on',x===b)})}});
  var f=document.getElementById('df');
  if(f){['name','email','phone','note'].forEach(function(k){f[k].addEventListener('input',function(){st[k]=f[k].value.trim()});f[k].addEventListener('change',track)});
    f.onsubmit=function(e){e.preventDefault();var ok=true;
      var chk=function(k,good){var w=f[k].closest('.field');w.classList.toggle('bad',!good);if(!good)ok=false};
      chk('name',st.name.length>1);chk('email',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email));chk('phone',st.phone.replace(/\D/g,'').length>=10);
      if(ok)go(5);else{var b=f.querySelector('.bad input');if(b)b.focus()}}}
  var cf=document.getElementById('cf');if(cf)cf.onclick=confirm;
  var ic=document.getElementById('ics');if(ic)ic.onclick=ics;
}
function confirm(){
  var bk=booked(),pid=st.provider;
  if(pid==='any'){var sg=suggested(st.service),other=sg==='tam'?'rory':'tam';var free=function(p){return !bk.some(function(b){return b.date===st.date&&b.time===st.time&&b.provider===p})};pid=free(sg)?sg:other}
  st.assigned=pid;st.ref='MA-'+Math.random().toString(36).slice(2,7).toUpperCase();
  var d=MA.load();d.bookings=d.bookings||[];
  d.bookings.push({id:st.ref,t:Date.now(),service:st.service,provider:pid,pref:st.provider,date:st.date,time:st.time,name:st.name,email:st.email,phone:st.phone,ctype:st.ctype,note:st.note,status:'requested',src:'Website'});
  d.leads=d.leads||[];d.leads.unshift({id:'L'+Date.now(),t:Date.now(),name:st.name,contact:st.email,topic:svc(st.service).name,msg:'Booked online for '+fmtD(st.date)+' at '+fmtT(st.time)+(st.note?' · "'+st.note+'"':''),status:'booked',src:'Online booking'});
  MA.save(d);st.confirmed=true;go(6)}
function ics(){var dt=parse(st.date),h=+st.time.slice(0,2),m=+st.time.slice(3);dt.setHours(h,m);var e=new Date(dt.getTime()+30*60000);
  var f=function(x){return x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00'};
  var txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Monarch Astoria//Booking//EN','BEGIN:VEVENT','UID:'+st.ref+'@monarchastoria','DTSTAMP:'+f(new Date()),'DTSTART:'+f(dt),'DTEND:'+f(e),'SUMMARY:'+svc(st.service).name+' · Monarch Astoria Aesthetics','LOCATION:8055 La Mesa Blvd Suite 101\\, La Mesa\\, CA 91942','END:VEVENT','END:VCALENDAR'].join('\r\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='monarch-astoria-'+st.ref+'.ics';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
back.addEventListener('click',function(e){if(st.step>1&&st.step<6){e.preventDefault();go(st.step-1)}});
window.addEventListener('pagehide',track);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')track()});
var q=new URLSearchParams(location.search).get('service');if(q&&svc(q)){st.service=q;st.step=2}
render();
})();

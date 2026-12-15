(function(){
var P=window.MA_PORTAL,D=window.MA_DATA,S=D.services;
var AK='ma_portal_auth',UK='ma_portal_ui';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function fmtT(t){var h=+t.slice(0,2),m=t.slice(3);return ((h+11)%12+1)+':'+m+(h<12?' AM':' PM')}
function fmtD(s,long){return parse(s).toLocaleDateString('en-US',long?{weekday:'long',month:'long',day:'numeric',year:'numeric'}:{weekday:'short',month:'short',day:'numeric'})}
function dt(a){var d=parse(a.date);d.setHours(+a.time.slice(0,2),+a.time.slice(3));return d}
function svc(id){for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i];return {id:id,name:id,ic:'sparkle'}}
function pname(id){return id==='tam'?'Tam Skopek, FNP-C':id==='rory'?'Rory Skopek, FNP-C':'First available provider'}
function isOpen(d){var w=d.getDay();if(w===1||w===5)return true;if(w===6){var n=d.getDate();return n>=22&&n<=28}return false}
function ago(t){var m=Math.round((Date.now()-t)/60000);if(m<1)return 'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';return Math.round(h/24)+' d ago'}
var IC={
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>',
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
 chat:D.icons.chat,cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/><path d="M12 8S10.5 3 8 4s-1 4 4 4zm0 0s1.500-5 4-4 1 4-4 4z"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
 wallet:D.icons.wallet,shield:D.icons.shield,clock:D.icons.clock,pin:D.icons.pin,sparkle:D.icons.sparkle,
 heart:D.icons.heart};
function ic(k,cls){return '<div class="ic'+(cls?' '+cls:'')+'">'+(IC[k]||D.icons[k]||IC.sparkle)+'</div>'}
function sic(s){return '<div class="ic">'+D.icons[svc(s).ic]+'</div>'}
var ST='<span class="sample-tag">Sample</span>',LV='<span class="live-tag">Your booking</span>';
function db(){var d=MA.load();d.bookings=d.bookings||[];d.messages=d.messages||[];d.pt=d.pt||{};var t=d.pt;t.forms=t.forms||{};t.prefs=t.prefs||{sms:true,email:true,rebook:true,aftercare:true};t.profile=t.profile||{name:P.patient.name,email:P.patient.email,phone:P.patient.phone,provider:'any'};t.apx=t.apx||{};t.chk=t.chk||{};t.snooze=t.snooze||{};return d}
function toast(m){var t=document.createElement('div');t.className='toastp';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2200)}
var ui={tab:'home',open:null};try{ui.tab=sessionStorage.getItem(UK)||'home'}catch(e){}
var root=document.getElementById('ptApp'),login=document.getElementById('ptLogin'),view=document.getElementById('ptView'),tabsEl=document.getElementById('ptTabs');
var TABS=[['home','Overview'],['appts','Appointments'],['treat','Treatments'],['care','Aftercare'],['forms','Forms'],['msgs','Messages'],['wallet','Wallet'],['profile','Profile'],['refer','Refer a friend']];
// ---------- data ----------
function allAppts(){var d=db(),o=[];
 d.bookings.forEach(function(b){o.push({id:b.id,live:true,date:b.date,time:b.time,service:b.service,provider:b.provider,status:b.status,note:b.note})});
 P.upcoming().forEach(function(u){var x=d.pt.apx[u.id]||{};o.push({id:u.id,sample:true,date:x.date||u.date,time:x.time||u.time,service:u.service,provider:u.provider,status:x.status||u.status})});
 P.history().forEach(function(v){o.push({id:v.id,sample:true,visit:true,date:v.date,time:v.time,service:v.service,provider:v.provider,status:'completed'})});
 return o}
function upcoming(){var n=new Date();return allAppts().filter(function(a){return !a.visit&&a.status!=='cancelled'&&a.status!=='completed'&&dt(a)>=n}).sort(function(a,b){return dt(a)-dt(b)})}
function past(){var n=new Date();return allAppts().filter(function(a){return a.visit||a.status==='cancelled'||a.status==='completed'||dt(a)<n}).sort(function(a,b){return dt(b)-dt(a)})}
function unreadMsgs(){var d=db();return d.messages.filter(function(m){return m.pid==='sample-patient'&&m.from==='clinic'&&!m.pread}).length}
function formsLeft(){var f=db().pt.forms;return P.forms.filter(function(x){return !(f[x.id]&&f[x.id].done)}).length}
function lastVisit(sid){var v=P.history().filter(function(x){return x.service===sid}).sort(function(a,b){return a.date<b.date?1:-1});return v[0]}
function addMonths(s,m){var d=parse(s);d.setMonth(d.getMonth()+m);return d}
function reminders(){var out=[],d=db();Object.keys(P.cadence).forEach(function(sid){var lv=lastVisit(sid);if(!lv)return;var c=P.cadence[sid],a=addMonths(lv.date,c.minMonths),b=addMonths(lv.date,c.maxMonths),n=new Date();n.setHours(0,0,0,0);
  var span=b-parse(lv.date),pct=Math.max(5,Math.min(100,Math.round((n-parse(lv.date))/span*100)));var st=n>=a?(n>b?'Past due window':'Due now'):'Due in '+Math.ceil((a-n)/86400000)+' days';
  var booked=upcoming().some(function(u){return u.service===sid});out.push({sid:sid,c:c,last:lv,from:a,to:b,pct:pct,st:booked?'Booked':st,due:n>=a&&!booked,snooze:!!d.pt.snooze[sid]})});return out}
// ---------- auth ----------
function show(){login.hidden=true;root.hidden=false;renderAll()}
document.getElementById('plf').onsubmit=function(e){e.preventDefault();var f=e.target;if(f.email.value.trim().toLowerCase()===P.patient.email&&f.pw.value===P.patient.pw){sessionStorage.setItem(AK,'1');show()}else document.getElementById('plerr').classList.add('show')};
// ---------- shell ----------
function renderTabs(){var um=unreadMsgs(),fl=formsLeft();tabsEl.innerHTML='<div class="in" role="tablist">'+TABS.map(function(t){var n=t[0]==='msgs'&&um?um:t[0]==='forms'&&fl?fl:'';return '<button class="pt-tab'+(ui.tab===t[0]?' on':'')+'" data-tab="'+t[0]+'" role="tab">'+t[1]+'<span class="n">'+n+'</span></button>'}).join('')+'</div>';var on=tabsEl.querySelector('.pt-tab.on'),sc=tabsEl.querySelector('.in');if(on&&sc)sc.scrollLeft=Math.max(0,on.offsetLeft-20)}
function renderAll(){renderTabs();view.innerHTML='<div class="pane">'+V[ui.tab]()+'</div>';try{sessionStorage.setItem(UK,ui.tab)}catch(e){}
 if(ui.tab==='msgs'){var c=document.getElementById('chat');if(c)c.scrollTop=c.scrollHeight;markRead()}}
function go(t,keep){ui.tab=t;renderAll();if(!keep)window.scrollTo({top:0,behavior:'smooth'})}
var V={};
// ---------- overview ----------
V.home=function(){var u=upcoming(),nx=u[0],rm=reminders()[0],fl=formsLeft(),um=unreadMsgs(),h='';
 h+='<div class="pt-grid c4">';
 h+='<button class="pt-card btnlike" data-go="appts">'+ic('cal')+'<small>Next appointment</small><span class="big">'+(nx?fmtD(nx.date):'None')+'</span><small>'+(nx?svc(nx.service).name+' · '+fmtT(nx.time):'Book your next visit')+'</small></button>';
 h+='<button class="pt-card btnlike" data-go="appts">'+ic('bell')+'<small>Rebooking</small><span class="big">'+(rm?rm.st:'—')+'</span><small>'+(rm?rm.c.label:'')+'</small></button>';
 h+='<button class="pt-card btnlike" data-go="forms">'+ic('doc')+'<small>Forms</small><span class="big">'+(fl?fl+' to complete':'All done')+'</span><small>Medical history &amp; consents</small></button>';
 h+='<button class="pt-card btnlike" data-go="msgs">'+ic('chat')+'<small>Messages</small><span class="big">'+(um?um+' unread':'No new')+'</span><small>From your clinic</small></button></div>';
 h+='<div class="pt-two" style="margin-top:16px"><div>';
 h+='<div class="pt-card" style="margin-bottom:12px"><h2>Next up</h2>'+(nx?apptCard(nx,true):'<div class="empty">No upcoming appointments. <a class="gold" href="../book/"><b>Book now</b></a></div>')+'</div>';
 var last=P.history().sort(function(a,b){return a.date<b.date?1:-1})[0];
 h+='<div class="pt-card"><h2>Latest treatment '+ST+'</h2><div class="ap-card">'+sicBox(last.service)+'<div class="ap-body"><h3>'+svc(last.service).name+'</h3><small>'+fmtD(last.date,true)+' · '+esc(pname(last.provider))+'</small><div class="ap-acts"><button class="btn btn-gold btn-sm" data-go="treat">Full details</button><button class="btn btn-line btn-sm" data-go="care">Aftercare</button></div></div></div></div></div>';
 h+='<div><div class="pt-card" style="margin-bottom:12px"><h2>To do</h2>'+todo()+'</div>';
 h+='<div class="pt-card"><h2>Your care team</h2>'+['tam','rory'].map(function(p){return '<div class="frow"><img src="../assets/img/'+p+'.jpg" alt="" style="width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:50% 15%"><div class="t"><b>'+pname(p)+'</b><small class="mut">'+(p==='tam'?'Aesthetics':'Weight management')+'</small></div><button class="btn btn-line btn-sm" data-go="msgs">Message</button></div>'}).join('')+'</div></div></div>';
 h+='<h2 class="pt-sec">Also in your portal</h2><div class="pt-grid c4">'+[['treat','cam','Photo timeline'],['wallet','wallet','Receipts &amp; wallet'],['refer','gift','Refer a friend'],['profile','user','Profile &amp; reminders']].map(function(x){return '<button class="pt-card btnlike" data-go="'+x[0]+'">'+ic(x[1])+'<h3>'+x[2]+'</h3></button>'}).join('')+'</div>';
 return h};
function sicBox(s){return '<div class="ic" style="flex:none;width:54px;height:54px;border-radius:18px">'+D.icons[svc(s).ic]+'</div>'}
function todo(){var rows=[],fl=formsLeft(),um=unreadMsgs(),rm=reminders()[0];
 if(rm&&rm.due)rows.push('<div class="frow"><span class="pill due">Due</span><div class="t"><b>'+rm.c.label+'</b><small class="mut">Typically around 3 to 4 months</small></div><a class="btn btn-gold btn-sm" href="../book/?service='+rm.sid+'">Book</a></div>');
 if(fl)rows.push('<div class="frow"><span class="pill todo">'+fl+' open</span><div class="t"><b>Complete your forms</b><small class="mut">Medical history and consents</small></div><button class="btn btn-line btn-sm" data-go="forms">Open</button></div>');
 if(um)rows.push('<div class="frow"><span class="pill new">New</span><div class="t"><b>'+um+' unread message'+(um>1?'s':'')+'</b></div><button class="btn btn-line btn-sm" data-go="msgs">Read</button></div>');
 return rows.join('')||'<div class="empty">You’re all caught up.</div>'}
// ---------- appointments ----------
function apptCard(a,compact){var d=parse(a.date),isUp=!a.visit&&a.status!=='cancelled'&&a.status!=='completed'&&dt(a)>=new Date();
 var st=a.status==='cancelled'?'cancelled':a.visit||a.status==='completed'?'completed':a.status;
 var h='<div class="ap-card"><div class="ap-date"><span>'+d.toLocaleDateString('en-US',{month:'short'})+'</span><b>'+d.getDate()+'</b><span>'+d.toLocaleDateString('en-US',{weekday:'short'})+'</span></div><div class="ap-body"><h3>'+svc(a.service).name+' '+(a.live?LV:ST)+'</h3><small class="mut">'+fmtT(a.time)+' · '+esc(pname(a.provider))+'</small><div style="margin-top:6px"><span class="pill '+st+'">'+({requested:'Requested',confirmed:'Confirmed',cancelled:'Cancelled',completed:'Completed'}[st]||st)+'</span></div>';
 h+='<div class="ap-acts">';
 if(isUp)h+='<button class="btn btn-gold btn-sm" data-resched="'+a.id+'">Reschedule</button><button class="btn btn-line btn-sm" data-ics="'+a.id+'">Add to calendar</button><button class="btn btn-line btn-sm" data-cancel="'+a.id+'">Cancel</button>';
 else if(a.visit)h+='<button class="btn btn-line btn-sm" data-visit="'+a.id+'">View details</button><a class="btn btn-line btn-sm" href="../book/?service='+a.service+'">Book again</a>';
 else h+='<a class="btn btn-line btn-sm" href="../book/?service='+a.service+'">Rebook</a>';
 return h+'</div></div></div>'}
V.appts=function(){var u=upcoming(),p=past(),h='';
 h+='<h2 class="pt-sec" style="margin-top:6px">Upcoming</h2><div class="pt-stack">'+(u.length?u.map(function(a){return '<div class="pt-card">'+apptCard(a)+'</div>'}).join(''):'<div class="empty">No upcoming appointments.</div>')+'</div><a class="btn btn-gold" href="../book/">Book an appointment</a>';
 h+=reminderCards();
 h+='<h2 class="pt-sec">Past &amp; cancelled</h2><div class="pt-stack">'+p.map(function(a){return '<div class="pt-card">'+apptCard(a)+'</div>'}).join('')+'</div><p class="mut" style="font-size:.85rem">Appointments marked “Your booking” were booked on this site in this browser. Sample appointments are labeled.</p>';
 return h};
function reminderCards(){var r=reminders();if(!r.length)return '';return '<h2 class="pt-sec">Rebooking reminders</h2><div class="pt-stack">'+r.map(function(x){return '<div class="pt-card"><div class="rem"><div class="ring" style="--p:'+x.pct+'%"><i>'+Math.min(100,x.pct)+'%</i></div><div style="flex:1"><h3>'+x.c.label+' <span class="pill '+(x.due?'due':'later')+'">'+x.st+'</span> '+ST+'</h3><small class="mut">Typically due around '+x.c.minMonths+' to '+x.c.maxMonths+' months after your last visit ('+fmtD(x.last.date)+'). Window: '+x.from.toLocaleDateString('en-US',{month:'short',day:'numeric'})+' – '+x.to.toLocaleDateString('en-US',{month:'short',day:'numeric'})+'.</small></div></div><div class="notebox">Sample cadence. Your clinic sets the timing that is right for you.</div><div class="ap-acts"><a class="btn btn-gold btn-sm" href="../book/?service='+x.sid+'">Book touch-up</a><button class="btn btn-line btn-sm" data-snooze="'+x.sid+'">'+(x.snooze?'Reminder on hold':'Remind me later')+'</button></div></div>'}).join('')+'</div>'}
// ---------- treatments ----------
V.treat=function(){var H=P.history().sort(function(a,b){return a.date<b.date?1:-1}),h='<p class="mut" style="margin-bottom:14px">Your visits at Monarch Astoria, newest first. '+ST+' All details below are sample values.</p><div>';
 H.forEach(function(v,i){h+='<details class="acc" id="visit-'+v.id+'"'+((ui.open===v.id||(!ui.open&&i===0))?' open':'')+'><summary>'+sicBox(v.service)+'<div><b>'+svc(v.service).name+'</b> '+ST+'<br><small class="mut">'+fmtD(v.date,true)+'</small></div></summary><div class="bd">'+visitDetail(v)+'</div></details>'});
 h+='</div><h2 class="pt-sec">Before &amp; after timeline</h2><p class="mut">Photo frames are placeholders. Your clinic adds photos here after your visits.</p><div class="tl">'+H.slice().reverse().map(function(v){return '<div class="tl-n"><b>'+fmtD(v.date)+'</b> · '+svc(v.service).name+'<div class="frames"><div class="frame"><div>'+IC.cam+'Before<br>photo frame</div></div><div class="frame"><div>'+IC.cam+'Day 14<br>photo frame</div></div><div class="frame"><div>'+IC.cam+'Follow-up<br>photo frame</div></div></div></div>'}).join('')+'</div>';
 h+='<div class="ap-acts"><button class="btn btn-line btn-sm" data-dl="1">Download my visit summary</button></div>';return h};
function visitDetail(v){return '<div class="kvs"><span>Date</span><b>'+fmtD(v.date,true)+', '+fmtT(v.time)+'</b><span>Provider</span><b>'+esc(pname(v.provider))+'</b><span>Service</span><b>'+svc(v.service).name+'</b><span>Areas</span><div class="chips" style="margin:0">'+v.areas.map(function(a){return '<span class="chip">'+esc(a)+'</span>'}).join('')+'</div></div>'+
 '<table class="pt-t"><tr><th>Product</th><th>Units / amount</th></tr>'+v.products.map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+esc(p.amount)+'</td></tr>'}).join('')+'</table><div class="notebox">'+esc(v.notes)+'</div><div class="ap-acts"><button class="btn btn-gold btn-sm" data-careof="'+v.id+'">Aftercare &amp; follow-up</button><a class="btn btn-line btn-sm" href="../book/?service='+v.service+'">Book again</a></div>'}
// ---------- aftercare ----------
V.care=function(){var H=P.history().sort(function(a,b){return a.date<b.date?1:-1}),d=db(),h='<div class="warn">'+P.generic+'. These are sample instructions for the demo.</div>';
 H.forEach(function(v,i){var c=P.care[v.service];h+='<details class="acc" id="care-'+v.id+'"'+((ui.open===v.id||(!ui.open&&i===0))?' open':'')+'><summary>'+sicBox(v.service)+'<div><b>'+c.title+'</b> '+ST+'<br><small class="mut">'+fmtD(v.date)+' visit</small></div></summary><div class="bd"><p class="mut" style="font-size:.85rem;margin-bottom:8px">'+P.generic+'</p><ul class="care">'+c.items.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><h3 style="margin:14px 0 4px">Follow-up checklist</h3>'+c.follow.map(function(f,j){var k=v.id+'_'+j;return '<label class="chk"><input type="checkbox" data-chk="'+k+'"'+(d.pt.chk[k]?' checked':'')+'><span>'+esc(f)+'</span></label>'}).join('')+'<div class="ap-acts"><button class="btn btn-line btn-sm" data-go="msgs">Ask the clinic</button><button class="btn btn-line btn-sm" data-visit="'+v.id+'">View treatment details</button></div></div></details>'});
 return h};
// ---------- forms ----------
V.forms=function(){var f=db().pt.forms,h='<div class="warn">Demo only. Please don’t enter real health information. Nothing is sent anywhere; answers stay in this browser.</div><div class="pt-card">';
 P.forms.forEach(function(x){var s=f[x.id];h+='<div class="frow"><div class="ic" style="margin:0">'+IC[x.kind==='form'?'doc':'shield']+'</div><div class="t"><b>'+x.title+'</b><small class="mut">'+(s&&s.done?'Completed '+new Date(s.t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):x.sub)+'</small></div><span class="pill '+(s&&s.done?'done':'todo')+'">'+(s&&s.done?'Complete':'To do')+'</span><button class="btn '+(s&&s.done?'btn-line':'btn-gold')+' btn-sm" data-form="'+x.id+'">'+(s&&s.done?'View':'Start')+'</button></div>'});
 return h+'</div><p class="mut" style="margin-top:12px;font-size:.85rem">Form layouts are samples. Your clinic provides its own forms.</p>'};
var CONDS=['Heart condition','High blood pressure','Diabetes','Skin condition','Bleeding or clotting concern','Autoimmune condition','Thyroid condition','None of these'];
function openForm(id){var x=P.forms.filter(function(q){return q.id===id})[0],s=db().pt.forms[id]||{},dd=s.data||{},h='<h3>'+x.title+'</h3><div class="warn">Demo only. Please don’t enter real health information.</div><form class="form-grid" id="ff" data-id="'+id+'" novalidate>';
 if(x.kind==='form'){h+='<div class="fld"><label for="q1">Allergies</label><textarea id="q1" name="allergies" placeholder="Sample: none">'+esc(dd.allergies||'')+'</textarea></div><div class="fld"><label for="q2">Current medications</label><textarea id="q2" name="meds">'+esc(dd.meds||'')+'</textarea></div><div class="fld"><div class="lb">Do any of these apply?</div><div class="checks">'+CONDS.map(function(c,i){return '<label><input type="checkbox" name="cond" value="'+esc(c)+'"'+((dd.cond||[]).indexOf(c)>=0?' checked':'')+'>'+c+'</label>'}).join('')+'</div></div><div class="fld"><label for="q3">Pregnant or nursing?</label><select id="q3" name="preg"><option value="">Choose</option>'+['No','Yes','Not applicable'].map(function(o){return '<option'+(dd.preg===o?' selected':'')+'>'+o+'</option>'}).join('')+'</select><div class="e">Please choose one</div></div><div class="fld"><label for="q4">Previous aesthetic treatments</label><textarea id="q4" name="prior">'+esc(dd.prior||'')+'</textarea></div><div class="fld"><label class="chk" style="font-weight:400;border:0;padding:0"><input type="checkbox" name="ok"'+(s.done?' checked':'')+'><span>These answers are accurate to the best of my knowledge.</span></label><div class="e">Please confirm</div></div>'}
 else{h+='<div class="notebox">Sample consent text — your clinic provides its own forms.<br><br>'+esc(x.text)+'</div><div class="fld"><label class="chk" style="font-weight:400;border:0;padding:0"><input type="checkbox" name="ok"'+(s.done?' checked':'')+'><span>I have read and agree.</span></label><div class="e">Please check to agree</div></div><div class="fld"><label for="sg">Type your full name to sign</label><input type="text" id="sg" name="sig" autocomplete="name" value="'+esc(dd.sig||'')+'"><div class="e">Please type your name</div></div>'}
 h+='<div class="acts"><button class="btn btn-gold" type="submit">Save &amp; mark complete</button><button class="btn btn-line" type="button" data-close>Close</button></div></form>';modal(h)}
function saveForm(f){var id=f.dataset.id,x=P.forms.filter(function(q){return q.id===id})[0],ok=true,data={};
 function bad(n,b){var w=f.querySelector('[name='+n+']');w=w&&w.closest('.fld');if(w)w.classList.toggle('bad',b);if(b)ok=false}
 if(x.kind==='form'){data={allergies:f.allergies.value.trim(),meds:f.meds.value.trim(),cond:[].map.call(f.querySelectorAll('[name=cond]:checked'),function(c){return c.value}),preg:f.preg.value,prior:f.prior.value.trim()};bad('preg',!data.preg)}
 else{data={sig:f.sig.value.trim()};bad('sig',data.sig.length<2)}
 bad('ok',!f.ok.checked);if(!ok)return;
 var d=db();d.pt.forms[id]={done:true,t:Date.now(),data:data};MA.save(d);closeModal();toast(x.title+' saved');renderAll()}
// ---------- messages ----------
function thread(){var d=db();return P.seedMessages().concat(d.messages.filter(function(m){return m.pid==='sample-patient'})).sort(function(a,b){return a.t-b.t})}
function markRead(){var d=db(),ch=false;d.messages.forEach(function(m){if(m.pid==='sample-patient'&&m.from==='clinic'&&!m.pread){m.pread=true;ch=true}});if(ch){MA.save(d);renderTabs()}}
V.msgs=function(){var T=thread(),h='<div class="pt-card"><h2>Messages with Monarch Astoria '+ST+'</h2><div class="chat" id="chat">'+T.map(function(m){return '<div class="msg '+(m.from==='patient'?'me':'cl')+'">'+(m.topic&&m.from==='patient'?'<small style="margin:0 0 4px;font-weight:700">'+esc(m.topic)+'</small>':'')+esc(m.body)+'<small>'+(m.from==='patient'?'You':'Clinic')+(m.sample?' · Sample message':'')+' · '+ago(m.t)+'</small></div>'}).join('')+'</div>'+
 '<form class="compose" id="mf"><div class="r"><select name="topic" aria-label="Topic"><option>General</option><option>Aftercare question</option><option>Appointment</option><option>Billing</option></select></div><div class="r"><textarea name="body" rows="2" placeholder="Write a message" aria-label="Message"></textarea><button class="btn btn-gold" type="submit">Send</button></div><small class="mut">Saved in this browser for the demo. Nothing is sent. Please don’t include real health details.</small></form></div>';return h};
// ---------- wallet ----------
V.wallet=function(){var H=P.history().sort(function(a,b){return a.date<b.date?1:-1});
 return '<div class="pt-two"><div><div class="wallet"><img src="../assets/img/butterfly.png" alt=""><div><b>Patient wallet</b><br><small>No payment method saved yet</small></div></div><p class="mut" style="font-size:.85rem;margin-top:8px">Placeholder wallet. Payment details are not collected in this demo.</p></div>'+
 '<div class="pt-card"><h2>Membership '+ST+'</h2><div class="empty">No membership yet.<br>Your clinic can offer membership perks here.</div></div></div>'+
 '<h2 class="pt-sec">Receipts '+ST+'</h2><div class="pt-card">'+H.map(function(v){return '<div class="frow"><div class="ic" style="margin:0">'+IC.doc+'</div><div class="t"><b>Receipt · '+svc(v.service).name+'</b><small class="mut">'+fmtD(v.date)+' · amount set by your clinic</small></div><button class="btn btn-line btn-sm" data-receipt="'+v.id+'">View</button></div>'}).join('')+'</div>'};
// ---------- profile ----------
V.profile=function(){var d=db(),p=d.pt.profile,pr=d.pt.prefs;
 function tg(k,t,s){return '<div class="tg"><div class="t"><b>'+t+'</b><small class="mut">'+s+'</small></div><label class="sw"><input type="checkbox" data-pref="'+k+'"'+(pr[k]?' checked':'')+' aria-label="'+t+'"><i></i></label></div>'}
 return '<div class="pt-two"><div class="pt-card"><h2>Contact details '+ST+'</h2><form class="form-grid" id="pf" novalidate><div class="fld"><label for="pn">Name</label><input type="text" id="pn" name="name" value="'+esc(p.name)+'" autocomplete="name"></div><div class="fld"><label for="pe">Email</label><input type="email" id="pe" name="email" value="'+esc(p.email)+'" autocomplete="email"></div><div class="fld"><label for="pp">Mobile</label><input type="tel" id="pp" name="phone" value="'+esc(p.phone)+'" autocomplete="tel"></div><div class="fld"><label for="pv">Preferred provider</label><select id="pv" name="provider">'+[['any','No preference'],['tam','Tam Skopek'],['rory','Rory Skopek']].map(function(o){return '<option value="'+o[0]+'"'+(p.provider===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div><button class="btn btn-gold" type="submit">Save</button></form></div>'+
 '<div class="pt-card"><h2>Reminders</h2>'+tg('sms','Text reminders','Appointments and follow-ups')+tg('email','Email reminders','Appointments and receipts')+tg('rebook','Rebooking reminders','When a touch-up may be due')+tg('aftercare','Aftercare check-ins','After each treatment')+'<p class="mut" style="font-size:.8rem;margin-top:10px">Preferences are saved in this browser. No messages are sent in the demo.</p></div></div>'+
 '<div class="ap-acts"><button class="btn btn-line btn-sm" data-dl="1">Download my visit summary</button><button class="btn btn-line btn-sm" id="so">Sign out</button></div>'};
// ---------- refer ----------
function refLink(){return location.origin+location.pathname.replace(/portal\/?$/,'')+'?ref=SAMPLE-PATIENT'}
V.refer=function(){return '<div class="pt-card"><h2>Refer a friend '+ST+'</h2><p class="mut" style="margin-bottom:12px">Share your personal link. Your clinic sets any thank-you for referrals.</p><div class="refbox"><code id="rl">'+esc(refLink())+'</code><button class="btn btn-gold btn-sm" data-copy="1">Copy</button></div><div class="ap-acts"><button class="btn btn-line btn-sm" data-share="1">Share</button></div><div class="pt-grid" style="margin-top:16px"><div class="pt-card" style="background:var(--cream);border:0"><small>Friends referred</small><span class="big">0</span><small>Sample</small></div><div class="pt-card" style="background:var(--cream);border:0"><small>Reward</small><span class="big" style="font-size:1.1rem">Set by clinic</span></div></div></div>'};
// ---------- modal ----------
function modal(h){var m=document.getElementById('pm');document.getElementById('pc').innerHTML=h;m.hidden=false}
function closeModal(){document.getElementById('pm').hidden=true;document.getElementById('pc').innerHTML=''}
// reschedule
var rs=null;
function takenBy(date,time,prov,exceptId){return db().bookings.some(function(b){return b.id!==exceptId&&b.status!=='cancelled'&&b.date===date&&b.time===time&&b.provider===prov})}
function slots(day,prov,id){var out=[],n=new Date();for(var h=9;h<15;h++)for(var m=0;m<60;m+=30){var t=pad(h)+':'+pad(m),x=parse(day);x.setHours(h,m);out.push({t:t,ok:x>n&&!takenBy(day,t,prov,id)})}return out}
function resDays(a){var out=[],d=new Date();d.setHours(0,0,0,0);for(var i=0;i<75&&out.length<14;i++){var x=new Date(d);x.setDate(d.getDate()+i);if(isOpen(x)&&slots(ymd(x),a.provider,a.id).some(function(s){return s.ok}))out.push(ymd(x))}return out}
function openResched(id){var a=allAppts().filter(function(x){return x.id===id})[0];if(!a)return;var days=resDays(a);rs={a:a,date:days[0],time:null,days:days};drawResched()}
function drawResched(){var a=rs.a,sl=slots(rs.date,a.provider,a.id);
 modal('<h3>Reschedule</h3><p class="mut">'+svc(a.service).name+' · '+esc(pname(a.provider))+'<br>Currently '+fmtD(a.date)+', '+fmtT(a.time)+'</p><div class="dates">'+rs.days.map(function(k){var d=parse(k);return '<button class="dchip'+(k===rs.date?' sel':'')+'" data-rd="'+k+'"><span>'+d.toLocaleDateString('en-US',{weekday:'short'})+'</span><b>'+d.getDate()+'</b><span>'+d.toLocaleDateString('en-US',{month:'short'})+'</span></button>'}).join('')+'</div><div class="slots">'+sl.map(function(s){return '<button class="slot'+(rs.time===s.t?' sel':'')+'" data-rt="'+s.t+'"'+(s.ok?'':' disabled')+'>'+fmtT(s.t).replace(' AM','').replace(' PM','')+'</button>'}).join('')+'</div><div class="acts"><button class="btn btn-gold" data-rsave'+(rs.time?'':' disabled')+'>Confirm new time</button><button class="btn btn-line" data-close>Keep current</button></div>')}
function applyAppt(id,o){var d=db(),b=d.bookings.filter(function(x){return x.id===id})[0];if(b)Object.assign(b,o);else d.pt.apx[id]=Object.assign(d.pt.apx[id]||{},o);MA.save(d)}
function icsFor(a){var s=dt(a),e=new Date(s.getTime()+1800000);function f(x){return x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00'}
 var t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Monarch Astoria//Portal//EN','BEGIN:VEVENT','UID:'+a.id+'@monarchastoria','DTSTAMP:'+f(new Date()),'DTSTART:'+f(s),'DTEND:'+f(e),'SUMMARY:'+svc(a.service).name+' · Monarch Astoria Aesthetics','LOCATION:8055 La Mesa Blvd Suite 101\\, La Mesa\\, CA 91942','END:VEVENT','END:VCALENDAR'].join('\r\n');
 dl('monarch-astoria-'+a.id+'.ics',t,'text/calendar')}
function dl(name,txt,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:type||'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
function summary(){var L=['Monarch Astoria Aesthetics · Visit summary (sample data)','Patient: '+db().pt.profile.name,''];P.history().sort(function(a,b){return a.date<b.date?1:-1}).forEach(function(v){L.push(fmtD(v.date,true)+' · '+svc(v.service).name+' · '+pname(v.provider));L.push('  Areas: '+v.areas.join(', '));v.products.forEach(function(p){L.push('  '+p.name+': '+p.amount)});L.push('  '+v.notes);L.push('')});L.push('Demo by TOP Consulting. Sample data.');return L.join('\n')}
// ---------- events ----------
document.addEventListener('click',function(e){var t=e.target.closest('[data-tab],[data-go],[data-resched],[data-cancel],[data-ics],[data-visit],[data-careof],[data-form],[data-close],[data-rd],[data-rt],[data-rsave],[data-snooze],[data-receipt],[data-copy],[data-share],[data-dl],[data-cx],#so');if(!t){var m=document.getElementById('pm');if(e.target===m)closeModal();return}
 var ds=t.dataset;
 if(ds.tab){go(ds.tab);return}
 if(ds.go){go(ds.go);return}
 if(ds.visit){ui.open=ds.visit;go('treat',true);var el=document.getElementById('visit-'+ds.visit);if(el){el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'})}closeModal();return}
 if(ds.careof!==undefined){ui.open=ds.careof;go('care');return}
 if(ds.resched){openResched(ds.resched);return}
 if(ds.rd){rs.date=ds.rd;rs.time=null;drawResched();return}
 if(ds.rt){rs.time=ds.rt;drawResched();return}
 if(t.hasAttribute('data-rsave')){applyAppt(rs.a.id,{date:rs.date,time:rs.time,status:'requested'});closeModal();toast('Moved to '+fmtD(rs.date)+', '+fmtT(rs.time));renderAll();return}
 if(ds.cancel){var a=allAppts().filter(function(x){return x.id===ds.cancel})[0];modal('<h3>Cancel this appointment?</h3><p class="mut">'+svc(a.service).name+' · '+fmtD(a.date)+', '+fmtT(a.time)+'</p><div class="acts"><button class="btn btn-gold" data-cx="'+a.id+'">Yes, cancel it</button><button class="btn btn-line" data-close>Keep it</button></div>');return}
 if(ds.cx){applyAppt(ds.cx,{status:'cancelled'});closeModal();toast('Appointment cancelled');renderAll();return}
 if(ds.ics){icsFor(allAppts().filter(function(x){return x.id===ds.ics})[0]);return}
 if(ds.form){openForm(ds.form);return}
 if(t.hasAttribute('data-close')){closeModal();return}
 if(ds.snooze){var d=db();d.pt.snooze[ds.snooze]=!d.pt.snooze[ds.snooze];MA.save(d);toast(d.pt.snooze[ds.snooze]?'We’ll hold this reminder':'Reminder back on');renderAll();return}
 if(ds.receipt){var v=P.history().filter(function(x){return x.id===ds.receipt})[0];modal('<h3>Receipt '+ST+'</h3><div class="kvs"><span>Visit</span><b>'+svc(v.service).name+'</b><span>Date</span><b>'+fmtD(v.date,true)+'</b><span>Provider</span><b>'+esc(pname(v.provider))+'</b><span>Amount</span><b>Shown here by your clinic</b></div><div class="notebox">Placeholder receipt. Amounts are not published and are not shown in this demo.</div><div class="acts"><button class="btn btn-line" data-close>Close</button></div>');return}
 if(ds.copy){var l=refLink();if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(l).then(function(){toast('Link copied')},function(){toast('Press and hold the link to copy')})}else toast('Press and hold the link to copy');return}
 if(ds.share){var l2=refLink();if(navigator.share){navigator.share({title:'Monarch Astoria Aesthetics',url:l2}).catch(function(){})}else toast('Sharing isn’t available here. Use Copy.');return}
 if(ds.dl){dl('monarch-astoria-visit-summary-sample.txt',summary());return}
 if(t.id==='so'){sessionStorage.removeItem(AK);location.reload()}
});
document.addEventListener('change',function(e){var t=e.target;
 if(t.dataset&&t.dataset.chk){var d=db();d.pt.chk[t.dataset.chk]=t.checked;MA.save(d)}
 if(t.dataset&&t.dataset.pref){var d2=db();d2.pt.prefs[t.dataset.pref]=t.checked;MA.save(d2);toast('Preference saved')}});
document.addEventListener('submit',function(e){var f=e.target;
 if(f.id==='ff'){e.preventDefault();saveForm(f)}
 if(f.id==='mf'){e.preventDefault();var b=f.body.value.trim();if(!b)return;var d=db();d.messages.push({id:'M'+Date.now(),pid:'sample-patient',from:'patient',t:Date.now(),topic:f.topic.value,body:b,read:false,pread:true});MA.save(d);renderAll();toast('Message saved')}
 if(f.id==='pf'){e.preventDefault();var d2=db();d2.pt.profile={name:f.name.value.trim()||P.patient.name,email:f.email.value.trim(),phone:f.phone.value.trim(),provider:f.provider.value};MA.save(d2);toast('Profile saved')}});
if(sessionStorage.getItem(AK)==='1')show();
})();

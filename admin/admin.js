(function(){
'use strict';
var KEY='ma_demo_v1';
function load(){var d=window.MA?MA.load():{};d.bookings=d.bookings||[];d.leads=d.leads||[];d.dropped=d.dropped||[];return d}
function save(d){MA.save(d)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pad(n){return (n<10?'0':'')+n}
function parse(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function fmtT(t){return MA.settings.t12(t)}
function fmtD(s,long){return parse(s).toLocaleDateString('en-US',long?{weekday:'long',month:'long',day:'numeric'}:{weekday:'short',month:'short',day:'numeric'})}
function ago(t){var m=Math.round((Date.now()-t)/60000);if(m<1)return 'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';return Math.round(h/24)+' d ago'}
function services(){return MA.settings.services()}
function svcName(id){var S=services();for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i].name;var D=(window.MA_DATA||{}).services||[];for(var j=0;j<D.length;j++)if(D[j].id===id)return D[j].name;return id||'—'}
function svcLabel(b){if(!b)return '—';if(Array.isArray(b.services)&&b.services.length)return b.services.map(svcName).join(' + ');return b.serviceLabel||svcName(b.service)}
function provName(id){return id==='tam'?'Tam Skopek':id==='rory'?'Rory Skopek':id==='any'?'First available':'—'}
function initials(n){return (n||'?').split(' ').map(function(x){return x[0]}).join('').slice(0,2).toUpperCase()}
function label(s){return {noshow:'No-show',requested:'New request',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled',new:'New',contacted:'Contacted',booked:'Booked',open:'Open',followed:'Followed up',recovered:'Recovered',lost:'Closed'}[s]||s}
function sortA(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1}
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2200)}
var ui={tab:'appts',filter:'upcoming',prov:'all',q:''};
var AP_PAGE=15,apShown=AP_PAGE,apKey='';
try{Object.assign(ui,JSON.parse(sessionStorage.getItem('ma_owner_ui'))||{})}catch(e){}
function saveUi(){try{sessionStorage.setItem('ma_owner_ui',JSON.stringify(ui))}catch(e){}}
var V=document.getElementById('view'),T=document.getElementById('title');
(function(){var mb=document.getElementById('mb');if(mb)mb.onclick=function(e){e.stopPropagation();document.getElementById('side').classList.toggle('open')}})();
var titles={appts:'Appointments',treat:'Treatments & services',hours:'Hours & availability',inq:'Client inquiries',drop:'Unfinished bookings'};
function today(){return MA.settings.ymd(new Date())}
function counts(){var d=load();
  document.getElementById('cAppt').textContent=d.bookings.filter(function(b){return b.status==='requested'}).length||'';
  document.getElementById('cInq').textContent=d.leads.filter(function(l){return l.status==='new'&&l.src!=='Online booking'}).length||'';
  document.getElementById('cDrop').textContent=d.dropped.filter(function(x){return x.status==='open'}).length||''}
function render(){if(!ui||typeof ui!=='object'||Array.isArray(ui))ui={tab:'appts',filter:'upcoming',prov:'all',q:''};if(typeof R[ui.tab]!=='function')ui.tab='appts';T.textContent=titles[ui.tab]||'Appointments';document.querySelectorAll('#tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===ui.tab)});try{counts()}catch(e){}
  try{V.innerHTML=R[ui.tab]();bind()}
  catch(e){try{console.warn('Admin view recovered',e)}catch(x){}
    if(ui.tab!=='appts'){ui.tab='appts';try{T.textContent='Appointments';V.innerHTML=R.appts();bind();saveUi();return}catch(e2){}}
    if(!V.innerHTML)V.innerHTML='<div class="panel"><h2>Appointments</h2><p class="mut">This view could not be loaded. Please refresh the page.</p></div>'}
  saveUi()}
var R={};

/* ---------- Appointments ---------- */
function apptsFiltered(){var d=load(),t=today(),A=d.bookings.slice();
  if(['requests','upcoming','past','all'].indexOf(ui.filter)<0)ui.filter='upcoming';
  if(ui.filter==='requests')A=A.filter(function(b){return b.status==='requested'});
  else if(ui.filter==='upcoming')A=A.filter(function(b){return b.date>=t&&b.status!=='cancelled'&&b.status!=='completed'});
  else if(ui.filter==='past')A=A.filter(function(b){return b.date<t||b.status==='completed'||b.status==='cancelled'});
  if(ui.prov!=='all')A=A.filter(function(b){return b.provider===ui.prov});
  if(ui.q){var q=ui.q.toLowerCase();A=A.filter(function(b){return ((b.name||'')+' '+(b.email||'')+' '+(b.phone||'')+' '+svcLabel(b)).toLowerCase().indexOf(q)>=0})}
  A.sort(sortA);if(ui.filter==='past')A.reverse();return A}
function kpi(a,b,c){return '<div class="kpi"><span>'+a+'</span><b>'+b+'</b><small>'+c+'</small></div>'}
R.appts=function(){var d=load(),t=today(),B=d.bookings;
  var req=B.filter(function(b){return b.status==='requested'}).length;
  var up=B.filter(function(b){return b.date>=t&&b.status!=='cancelled'&&b.status!=='completed'}).length;
  var conf=B.filter(function(b){return b.status==='confirmed'&&b.date>=t}).length;
  var done=B.filter(function(b){return b.status==='completed'}).length;
  var h='<div class="kpis">'+kpi('New requests',req,'waiting to confirm')+kpi('Upcoming',up,'appointments ahead')+kpi('Confirmed',conf,'coming up')+kpi('Completed',done,'all time')+'</div>';
  h+='<div class="panel"><div class="toolbar"><div class="chips">'+[['requests','New requests'],['upcoming','Upcoming'],['past','Past'],['all','All']].map(function(f){return '<button class="chip'+(ui.filter===f[0]?' on':'')+'" data-f="'+f[0]+'">'+f[1]+'</button>'}).join('')+'</div>'+
    '<div class="tb-r"><select class="ss" id="provF" aria-label="Provider"><option value="all">All providers</option><option value="tam"'+(ui.prov==='tam'?' selected':'')+'>Tam Skopek</option><option value="rory"'+(ui.prov==='rory'?' selected':'')+'>Rory Skopek</option></select><input class="search" id="q" type="search" placeholder="Search clients" value="'+esc(ui.q)+'"></div></div>';
  var A=apptsFiltered();
  // Past / All can hold 50+ visits: render the first 15 and reveal more on demand so mobile stays snappy.
  var key=ui.filter+'|'+ui.prov+'|'+ui.q;if(key!==apKey){apKey=key;apShown=AP_PAGE}
  var paged=(ui.filter==='past'||ui.filter==='all')&&A.length>AP_PAGE;
  var shown=paged?A.slice(0,apShown):A;
  h+='<div class="list">'+(shown.map(apRow).join('')||'<div class="empty">'+(B.length?'No appointments in this view.':'No appointments yet. Bookings made on the website appear here.')+'</div>')+'</div>';
  if(paged&&A.length>shown.length)h+='<div class="ap-more"><button type="button" class="btn sm" data-apmore>Show '+Math.min(AP_PAGE,A.length-shown.length)+' more</button><small class="mut">Showing '+shown.length+' of '+A.length+'</small></div>';
  else if(paged)h+='<div class="ap-more"><small class="mut">Showing all '+A.length+'</small></div>';
  h+='</div>';
  return h};
function apRow(b){return '<div class="ap" data-ap="'+esc(b.id)+'"><div class="tm">'+fmtT(b.time)+'<small>'+fmtD(b.date)+'</small></div><div class="av">'+esc(initials(b.name))+'</div>'+
  '<div class="bd"><b>'+esc(b.name)+'</b><small>'+esc(svcLabel(b))+' · '+provName(b.provider)+(b.pref==='any'?' (first available)':'')+'</small></div>'+
  '<span class="st '+esc(b.status)+'">'+label(b.status)+'</span>'+(X.profile(b.email)?'<span class="st rvb '+revCls(X.profile(b.email))+'">'+revLabel(X.profile(b.email))+'</span>':'')+
  '<div class="acts-r">'+(b.status==='requested'?'<button class="btn sm gold" data-st="confirmed" data-id="'+esc(b.id)+'">Confirm</button>':'')+
  (b.status==='confirmed'?'<button class="btn sm" data-st="completed" data-id="'+esc(b.id)+'">Complete</button>':'')+
  '<button class="btn sm" data-open="'+esc(b.id)+'">Details</button></div></div>'}
function setStatus(id,s){var d=load();d.bookings.forEach(function(b){if(b.id===id){b.status=s;b.updated=Date.now()}});save(d)}
function findB(id){var B=load().bookings;for(var i=0;i<B.length;i++)if(B[i].id===id)return B[i]}
var modal=document.getElementById('modal'),mcard=document.getElementById('mcard');
function closeModal(){modal.hidden=true;mcard.innerHTML=''}
function openAppt(id){var b=findB(id);if(!b)return;
  var H=MA.settings.hours();
  mcard.innerHTML='<div class="mh"><h2>'+esc(b.name)+'</h2><button class="mx" data-close aria-label="Close">×</button></div>'+
   '<div class="md"><span class="st '+esc(b.status)+'">'+label(b.status)+'</span><span class="mut">'+esc(b.id)+' · '+(b.ctype==='returning'?'Returning':'New')+' client</span></div>'+
   '<dl class="dl"><dt>Treatment</dt><dd>'+esc(svcLabel(b))+'</dd><dt>Provider</dt><dd>'+provName(b.provider)+(b.pref==='any'?' <span class="mut">(chose first available)</span>':'')+'</dd>'+
   '<dt>When</dt><dd>'+fmtD(b.date,true)+', '+fmtT(b.time)+'</dd><dt>Email</dt><dd><a href="mailto:'+esc(b.email)+'">'+esc(b.email)+'</a></dd><dt>Phone</dt><dd><a href="tel:'+esc(b.phone)+'">'+esc(b.phone)+'</a></dd>'+
   (b.note?'<dt>Notes</dt><dd>'+esc(b.note)+'</dd>':'')+'<dt>Requested</dt><dd>'+ago(b.t)+'</dd>'+(X.profile(b.email)?'<dt>Pre-visit forms</dt><dd><span class="st '+revCls(X.profile(b.email))+'">'+revLabel(X.profile(b.email))+'</span></dd>':'')+'</dl>'+
   (X.profile(b.email)?'<div class="macts" style="margin:-4px 0 10px"><button class="btn sm" data-review="'+esc(b.email)+'">Pre-Visit Chart &amp; Forms Review</button></div>':'')+
   '<div class="rsch" id="rsch" hidden><h3>Reschedule</h3><div class="fgrid"><label>Date<input type="date" id="rDate" value="'+esc(b.date)+'"></label><label>Time<input type="time" id="rTime" step="900" value="'+esc(b.time)+'"></label>'+
   '<label>Provider<select id="rProv"><option value="tam"'+(b.provider==='tam'?' selected':'')+'>Tam Skopek</option><option value="rory"'+(b.provider==='rory'?' selected':'')+'>Rory Skopek</option></select></label></div>'+
   '<p class="mut small" id="rWarn"></p><button class="btn gold sm" id="rSave">Save new time</button></div>'+
   '<div class="macts">'+(b.status!=='confirmed'&&b.status!=='completed'?'<button class="btn gold" data-st="confirmed" data-id="'+esc(b.id)+'">Confirm</button>':'')+
   (b.status!=='completed'?'<button class="btn" data-st="completed" data-id="'+esc(b.id)+'">Mark completed</button>':'')+
   '<button class="btn" id="rToggle">Reschedule</button>'+
   (b.status!=='cancelled'?'<button class="btn danger" data-st="cancelled" data-id="'+esc(b.id)+'">Cancel</button>':'<button class="btn" data-st="requested" data-id="'+esc(b.id)+'">Reopen</button>')+'</div>';
  modal.hidden=false;
  mcard.querySelector('[data-close]').onclick=closeModal;
  mcard.querySelectorAll('[data-st]').forEach(function(x){x.onclick=function(){setStatus(x.dataset.id,x.dataset.st);closeModal();toast(label(x.dataset.st));render()}});
  document.getElementById('rToggle').onclick=function(){var r=document.getElementById('rsch');r.hidden=!r.hidden};
  var warn=function(){var dd=document.getElementById('rDate').value;if(!dd)return;var w=document.getElementById('rWarn');w.textContent=MA.settings.isOpenDay(parse(dd),H)?'':'Note: this date is outside your usual open days.'};
  document.getElementById('rDate').onchange=warn;warn();
  document.getElementById('rSave').onclick=function(){var dd=document.getElementById('rDate').value,tt=document.getElementById('rTime').value,pp=document.getElementById('rProv').value;if(!dd||!tt)return;
    var d=load();d.bookings.forEach(function(x){if(x.id===id){x.prev={date:x.date,time:x.time};x.date=dd;x.time=tt.slice(0,5);x.provider=pp;x.updated=Date.now()}});save(d);closeModal();toast('Appointment rescheduled');render()};
}
modal.addEventListener('click',function(e){if(e.target===modal)closeModal()});

/* ---------- Treatments ---------- */
var editSvc=null;
function priceUnitLabel(s){var p=String(s.price||'').trim(),u=String(s.unit||'').trim();if(!p&&!u)return 'Consultation-based';if(p&&u)return p+' / '+u.replace(/^per\s+/i,'');return p||u}
R.treat=function(){var S=services();
  var h='<div class="panel"><h2>Treatments shown on your website and in booking</h2><div class="svc-list">'+S.map(function(s){
    if(editSvc===s.id)return '<div class="svc-edit" data-sid="'+esc(s.id)+'"><div class="fgrid"><label>Name<input data-k="name" value="'+esc(s.name)+'"></label><label>Short label<input data-k="sub" value="'+esc(s.sub||'')+'"></label></div>'+
      '<div class="fgrid pu-grid"><label>Price<input data-k="price" value="'+esc(s.price||'')+'" placeholder="e.g. $14 or Consultation"></label><label>Unit<input data-k="unit" value="'+esc(s.unit||'')+'" placeholder="e.g. per unit, per syringe, per session"></label></div>'+
      '<label class="fl">Note shown in booking (optional)<input data-k="note" value="'+esc(s.note||'')+'"></label>'+
      '<div class="macts"><button class="btn gold sm" data-ssave="'+esc(s.id)+'">Save</button><button class="btn sm" data-scancel="1">Cancel</button>'+(s.custom?'<button class="btn sm danger" data-sdel="'+esc(s.id)+'">Remove</button>':'')+'</div></div>';
    return '<div class="svc-row'+(s.on===false?' off':'')+'"><div class="bd"><b>'+esc(s.name)+'</b><small>'+esc(s.sub||'')+(s.note?' · '+esc(s.note):'')+'</small><span class="svc-price'+((s.price||s.unit)?'':' blank')+'">'+esc(priceUnitLabel(s))+'</span></div>'+
      '<label class="sw"><input type="checkbox" data-stoggle="'+esc(s.id)+'"'+(s.on===false?'':' checked')+'><span></span><em>'+(s.on===false?'Hidden':'Visible')+'</em></label>'+
      '<button class="btn sm" data-sedit="'+esc(s.id)+'">Edit</button></div>'}).join('')+'</div></div>';
  h+='<div class="panel"><h2>Add a treatment</h2><div class="fgrid"><label>Name<input id="nName" placeholder="Treatment name"></label><label>Short label<input id="nSub" placeholder="e.g. Skin treatment"></label></div><div class="fgrid pu-grid"><label>Price<input id="nPrice" placeholder="e.g. $14 or Consultation"></label><label>Unit<input id="nUnit" placeholder="e.g. per unit, per syringe, per session"></label></div><label class="fl">Note shown in booking (optional)<input id="nNote"></label><div class="macts"><button class="btn gold sm" id="nAdd">Add treatment</button></div></div>';
  h+='<p class="mut small">Price and unit are optional — add them to show on each treatment here in Admin. Leave them blank to keep a treatment consultation-based.</p>';
  return h};
function saveServices(S){var d=load();d.settings=d.settings||{};d.settings.services=S;save(d)}

/* ---------- Hours ---------- */
R.hours=function(){var H=MA.settings.hours(),DN=MA.settings.days;
  var h='<div class="grid2"><div class="panel"><h2>Open days</h2><div class="days">'+[1,2,3,4,5,6,0].map(function(w){return '<label class="day-t'+(H.days[w]?' on':'')+'"><input type="checkbox" data-day="'+w+'"'+(H.days[w]?' checked':'')+'><span>'+DN[w]+'</span></label>'}).join('')+'</div>'+
    '<label class="chk"><input type="checkbox" id="hFourth"'+(H.fourthSat?' checked':'')+'> Also open the 4th Saturday of each month</label></div>'+
    '<div class="panel"><h2>Hours &amp; time slots</h2><div class="fgrid"><label>Opens<input type="time" id="hStart" value="'+esc(H.start)+'"></label><label>Closes<input type="time" id="hEnd" value="'+esc(H.end)+'"></label>'+
    '<label>Appointment length<select id="hSlot">'+[15,20,30,45,60].map(function(n){return '<option value="'+n+'"'+(+H.slot===n?' selected':'')+'>'+n+' minutes</option>'}).join('')+'</select></label></div>'+
    '<p class="mut small">Clients see these days and times when booking online.</p></div></div>';
  h+='<div class="panel"><h2>Closed dates</h2><div class="closed-add"><input type="date" id="cDate" min="'+today()+'"><button class="btn sm" id="cAdd">Add closed date</button></div><div class="chips closed-list">'+
    ((H.closed||[]).slice().sort().map(function(c){return '<span class="chip on">'+fmtD(c)+' <button data-cdel="'+esc(c)+'" aria-label="Remove">×</button></span>'}).join('')||'<span class="mut small">No closed dates.</span>')+'</div></div>';
  h+='<div class="macts sticky-a"><button class="btn gold" id="hSave">Save hours</button><button class="btn" id="hReset">Reset to original hours</button></div>';
  return h};

/* ---------- Inquiries ---------- */
R.inq=function(){var L=load().leads.filter(function(l){return l.src!=='Online booking'});
  var h='<div class="panel"><h2>Messages from the contact form</h2><div class="list">'+(L.map(function(l){return '<div class="inq'+(l.status==='new'?' isnew':'')+'"><div class="av">'+esc(initials(l.name))+'</div><div class="bd"><b>'+esc(l.name)+'</b> <span class="mut small">· '+esc(l.topic||'General question')+' · '+ago(l.t)+'</span>'+
    '<div class="small"><a href="'+(String(l.contact).indexOf('@')>0?'mailto:':'tel:')+esc(l.contact)+'">'+esc(l.contact)+'</a></div>'+(l.msg?'<p>'+esc(l.msg)+'</p>':'')+
    '<label class="fl">Private note<input class="note" data-lnote="'+esc(l.id)+'" value="'+esc(l.note||'')+'"></label></div>'+
    '<div class="acts-r"><span class="st '+esc(l.status)+'">'+label(l.status)+'</span><select class="ss" data-lst="'+esc(l.id)+'">'+[['new','New'],['contacted','Contacted'],['booked','Booked'],['lost','Closed']].map(function(s){return '<option value="'+s[0]+'"'+(l.status===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select></div></div>'}).join('')||'<div class="empty">No inquiries yet. Messages sent from the contact page appear here.</div>')+'</div></div>';
  return h};

/* ---------- Unfinished bookings ---------- */
var dropOpen={};
function dropVal(v){return (v!=null&&String(v).trim()!=='')?'<span>'+esc(v)+'</span>':'<span class="dl-none">Not entered yet</span>'}
function dropDetails(x){
  var nm=x.fullName||x.name||'';
  var ph=x.phone||'', em=x.email||'';
  if(!ph&&!em&&x.contact&&String(x.contact).indexOf('\u2022')<0){if(String(x.contact).indexOf('@')>0)em=x.contact;else ph=x.contact}
  var maskedNote=(!ph&&!em&&x.contact)?'<div class="dl-mask">Contact saved as '+esc(x.contact)+' (partially hidden for this earlier visit)</div>':'';
  var when=(x.date?fmtD(x.date):'')+(x.date&&x.time?' · ':'')+(x.time?fmtT(x.time):'');
  var exact=x.t?new Date(x.t).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}):'';
  var tel=String(ph).replace(/[^\d+]/g,'');
  var acts='';
  if(tel)acts+='<a class="btn sm" href="tel:'+esc(tel)+'">Call</a><a class="btn sm" href="sms:'+esc(tel)+'">Text</a>';
  if(em)acts+='<a class="btn sm" href="mailto:'+esc(em)+'">Email</a>';
  if(x.status!=='followed')acts+='<button type="button" class="btn sm gold" data-dfollow="'+esc(x.id)+'">Mark followed up</button>';
  acts+='<button type="button" class="btn sm dl-rm" data-drm="'+esc(x.id)+'">Remove</button>';
  return '<div class="dl-panel" data-dpanel="'+esc(x.id)+'">'+
    '<div class="dl-grid">'+
      '<div class="dl-it"><small>Treatment(s)</small>'+((svcLabel(x)&&svcLabel(x)!=='—')?'<span>'+esc(svcLabel(x))+'</span>':'<span class="dl-none">Not picked yet</span>')+'</div>'+
      '<div class="dl-it"><small>Provider</small>'+(x.provider?'<span>'+esc(provName(x.provider))+'</span>':'<span class="dl-none">Not picked yet</span>')+'</div>'+
      '<div class="dl-it"><small>Preferred date &amp; time</small>'+(when?'<span>'+esc(when)+'</span>':'<span class="dl-none">Not picked yet</span>')+'</div>'+
      '<div class="dl-it"><small>Drop-off step</small><span>Stopped at '+esc(x.stepName||'—')+'</span></div>'+
      '<div class="dl-it dl-wide"><small>When they left</small><span>'+esc(exact)+(x.t?' <em class="dl-ago">· '+esc(ago(x.t))+'</em>':'')+'</span></div>'+
    '</div>'+
    '<div class="dl-contact"><div class="dl-h">Contact info entered</div>'+
      '<div class="dl-grid">'+
        '<div class="dl-it"><small>Name</small>'+dropVal(nm)+'</div>'+
        '<div class="dl-it"><small>Phone</small>'+dropVal(ph)+'</div>'+
        '<div class="dl-it dl-wide"><small>Email</small>'+dropVal(em)+'</div>'+
        '<div class="dl-it dl-wide"><small>Notes</small>'+dropVal(x.note)+'</div>'+
      '</div>'+maskedNote+
    '</div>'+
    '<div class="dl-acts">'+acts+'</div>'+
  '</div>';
}
R.drop=function(){var X=load().dropped;
  return '<div class="panel"><h2>Clients who started booking but didn’t finish</h2><div class="list dl-list">'+(X.map(function(x){
    var open=!!dropOpen[x.id];
    return '<div class="dl-card'+(open?' open':'')+'" data-dcard="'+esc(x.id)+'">'+
    '<div class="it dl-row" data-dtoggle="'+esc(x.id)+'" role="button" tabindex="0" aria-expanded="'+(open?'true':'false')+'"><div class="av">↺</div><div class="bd"><b>'+esc(x.fullName||x.name||'Visitor')+'</b><small>'+esc(svcLabel(x))+' · stopped at '+esc(x.stepName)+' · '+ago(x.t)+(x.contact?' · '+esc(x.contact):'')+'</small></div>'+
    '<select class="ss" data-dst="'+esc(x.id)+'" aria-label="Follow-up status">'+[['open','Open'],['followed','Followed up'],['recovered','Recovered'],['lost','Closed']].map(function(s){return '<option value="'+s[0]+'"'+(x.status===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select>'+
    '<span class="dl-chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg></span></div>'+
    (open?dropDetails(x):'')+'</div>'}).join('')||'<div class="empty">No unfinished bookings.</div>')+'</div></div>'};


/* ================= Kevin's additions: promotions, memberships, payments, client forms, reminders ================= */
var X=MA.x;
Object.assign(titles,{promos:'Promotions',member:'Memberships',pay:'Payments & deposits',forms:'Client forms',remind:'Form reminders'});
function sw(attr,on,txt){return '<label class="sw"><input type="checkbox" '+attr+(on?' checked':'')+'><span></span><em>'+(txt||(on?'On':'Off'))+'</em></label>'}
function fld(label,attr,val,type,ph){return '<label class="fl">'+label+'<input '+(type?'type="'+type+'" ':'')+attr+' value="'+esc(val==null?'':val)+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'></label>'}
function profilesList(){var P=X.profiles();return Object.keys(P).map(function(k){return P[k]})}
var _counts=counts;
counts=function(){_counts();var cf=document.getElementById('cForms');if(cf){cf.textContent=profilesList().filter(function(p){return !X.formsComplete(p)}).length||''}};

/* ---------- Promotions ---------- */
function promoCard(k,p,title){
  return '<div class="panel promo-edit" data-pk="'+k+'"><div class="pe-head"><h2>'+title+'</h2>'+sw('data-promo-on="'+k+'"',p.on,p.on?'Active':'Off')+'</div>'+
   '<div class="fgrid">'+fld('Headline','data-promo="'+k+'.headline"',p.headline)+fld('Discount %','data-promo="'+k+'.pct"',p.pct,'number')+fld('Promo code','data-promo="'+k+'.code"',p.code)+'</div>'+
   fld('Top banner text','data-promo="'+k+'.banner"',p.banner)+
   '<label class="fl">Email body note<textarea data-promo="'+k+'.note" rows="3">'+esc(p.note)+'</textarea></label>'+
   '<div class="pe-preview"><small class="mut">Top banner preview</small><div class="pv-bar"><span>✦</span> '+esc(p.banner)+' <b>Claim →</b></div></div>'+
   '<div class="macts"><a class="btn sm" target="_blank" rel="noopener" href="../?visitor='+k+'">Preview on homepage ↗</a></div></div>'}
R.promos=function(){var P=X.get('promos'),d=load(),C=d.promoClaims||[];
  var h='<div class="grid2">'+promoCard('first',P.first,'First-time visitor promo')+promoCard('returning',P.returning,'Returning visitor promo')+'</div>'+
   '<div class="macts" style="margin:-4px 0 16px"><button class="btn gold" id="promoSave">Save promotions</button><span class="mut small">Changes show on the homepage banner and popup right away.</span></div>';
  h+='<div class="panel"><h2>Claimed promo codes <span class="cnt2">'+C.length+'</span></h2><div class="list">'+(C.map(function(c){return '<div class="it"><div class="av">✦</div><div class="bd"><b>'+esc(c.email)+'</b><small>'+(c.kind==='first'?'First-time visitor':'Returning visitor')+' · '+ago(c.t)+'</small></div><span class="code-chip">'+esc(c.code)+'</span>'+(c.pct?'<span class="st confirmed">'+esc(c.pct)+'%</span>':'')+'</div>'}).join('')||'<div class="empty">No promo claims yet. Emails submitted in the homepage popup appear here.</div>')+'</div></div>';
  return h};

/* ---------- Memberships ---------- */
var editTier=null;
function tierForm(m){return '<div class="svc-edit" data-tier="'+esc(m.id||'')+'"><div class="fgrid">'+fld('Tier name','data-tk="name"',m.name)+fld('Monthly price ($)','data-tk="price"',m.price,'number','Set by you')+fld('Member discount %','data-tk="discount"',m.discount,'number')+'</div>'+
  '<label class="fl">Included perks (one per line)<textarea data-tk="perks" rows="3">'+esc(m.perks||'')+'</textarea></label>'+
  '<div class="macts"><button class="btn gold sm" data-tsave="'+(m.id?esc(m.id):'new')+'">Save tier</button><button class="btn sm" data-tcancel="1">Cancel</button>'+(m.id?'<button class="btn sm danger" data-tdel="'+esc(m.id)+'">Delete</button>':'')+'</div></div>'}
R.member=function(){var M=X.get('memberships'),PL=profilesList().filter(function(p){return p.vip});
  var h='<div class="panel"><h2>VIP membership tiers</h2><div class="svc-list">'+M.map(function(m){
    if(editTier===m.id)return tierForm(m);
    return '<div class="svc-row'+(m.on===false?' off':'')+'"><div class="bd"><b>'+esc(m.name)+'</b><small>'+(m.price!==''&&m.price!=null?esc(X.money(m.price))+' / month':'Price not set')+(m.discount!==''&&m.discount!=null?' · '+esc(m.discount)+'% member discount':'')+'</small><small>'+esc(String(m.perks||'').split('\n').filter(Boolean).join(' · '))+'</small></div>'+
    sw('data-mtoggle="'+esc(m.id)+'"',m.on!==false,m.on===false?'Hidden':'Active')+'<button class="btn sm" data-tedit="'+esc(m.id)+'">Edit</button></div>'}).join('')+(M.length?'':'<div class="empty">No tiers yet.</div>')+'</div>'+
    (editTier==='new'?tierForm({name:'',price:'',discount:'',perks:''}):'<div class="macts"><button class="btn sm" id="tNew">+ Add tier</button></div>')+'</div>';
  h+='<div class="panel"><h2>Enrolled VIP members <span class="cnt2">'+PL.length+'</span></h2><div class="list">'+(PL.map(function(p){var t=X.tier(p.tier);var stt=p.memberStatus||'interested';
    return '<div class="it"><div class="av">'+esc(initials(p.name))+'</div><div class="bd"><b>'+esc(p.name||p.email)+'</b><small>'+esc(p.email)+(t?' · '+esc(t.name):'')+'</small></div>'+
    '<select class="ss" data-mstat="'+esc(p.email)+'">'+[['interested','Interested'],['active','Active member'],['paused','Paused'],['cancelled','Cancelled']].map(function(s){return '<option value="'+s[0]+'"'+(stt===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select></div>'}).join('')||'<div class="empty">No VIP members yet. Clients who opt in from the portal appear here.</div>')+'</div></div>';
  var ex=X.get('profile').extraPct;
  h+='<div class="panel"><h2>Profile completion reward</h2><div class="fgrid" style="max-width:320px">'+fld('Extra discount for finishing profile (%)','id="extraPct"',ex,'number')+'</div><div class="macts"><button class="btn gold sm" id="extraSave">Save</button></div></div>';
  return h};

/* ---------- Payments & deposits ---------- */
R.pay=function(){var Dp=X.get('deposit'),Po=X.get('payout'),B=load().bookings.filter(function(b){return b.deposit});
  var h='<div class="grid2"><div class="panel"><div class="pe-head"><h2>Refundable appointment deposit</h2>'+sw('id="depOn"',Dp.on,Dp.on?'On':'Off')+'</div>'+
   '<div class="fgrid" style="max-width:260px">'+fld('Deposit amount ($)','id="depAmt"',Dp.amount,'number')+'</div>'+
   '<label class="fl">Refund policy text<textarea id="depPolicy" rows="3">'+esc(Dp.policy)+'</textarea></label>'+
   '<div class="macts"><button class="btn gold sm" id="depSave">Save deposit settings</button></div></div>'+
   '<div class="panel"><div class="pe-head"><h2>Card acceptance &amp; payouts</h2>'+sw('id="poOn"',Po.on,Po.on?'Active':'Inactive')+'</div>'+
   '<label class="fl">Payment processor<select id="poProc">'+[['','Choose…'],['stripe','Stripe'],['square','Square'],['bank','Bank account']].map(function(o){return '<option value="'+o[0]+'"'+(Po.processor===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'+
   fld('Business legal name','id="poName"',Po.legalName,'text','Monarch Astoria Aesthetic Nursing & Wellness Inc.')+
   '<div class="fgrid">'+fld('Settlement account / payout card (last 4)','id="poLast" inputmode="numeric" maxlength="4"',Po.last4,'text','••••')+
   '<label class="fl">Deposit routing status<select id="poStatus">'+['Not connected','Pending verification','Connected'].map(function(s){return '<option'+(Po.status===s?' selected':'')+'>'+s+'</option>'}).join('')+'</select></label></div>'+
   '<p class="mut small">Only the last 4 digits are kept. Never enter full account or card numbers here.</p>'+
   '<div class="macts"><button class="btn gold sm" id="poSave">Save payout setup</button></div></div></div>';
  h+='<div class="panel"><h2>Deposit holds <span class="cnt2">'+B.length+'</span></h2><div class="list">'+(B.slice().sort(sortA).reverse().map(function(b){var ds=(b.deposit&&b.deposit.status)||'hold';
    return '<div class="it"><div class="av">'+esc(initials(b.name))+'</div><div class="bd"><b>'+esc(b.name)+'</b><small>'+esc(svcLabel(b))+' · '+fmtD(b.date)+' · '+esc(X.money(b.deposit.amount))+(b.deposit.cardName?' · '+esc(b.deposit.cardName):'')+'</small></div>'+
    '<select class="ss" data-depst="'+esc(b.id)+'">'+[['hold','On hold'],['applied','Applied to treatment'],['refunded','Refunded']].map(function(s){return '<option value="'+s[0]+'"'+(ds===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select></div>'}).join('')||'<div class="empty">No deposit holds yet.</div>')+'</div></div>';
  return h};

/* ---------- Client forms ---------- */
function profByBooking(b){return X.profile(b.email)}
function revState(p){return X.reviewState(p)}
function revLabel(p){var st=revState(p);if(st==='reviewed')return 'Reviewed for Visit';if(st==='ready')return 'Ready for Review';return 'Forms Pending '+(p?X.formsDone(p):0)+'/'+(p?X.formsTotal(p):6)}
function revCls(p){var st=revState(p);return st==='reviewed'?'completed':st==='ready'?'confirmed':'open'}
R.forms=function(){var PL=profilesList().sort(function(a,b){return (b.updated||0)-(a.updated||0)});
  var h='<div class="panel"><h2>Client profiles &amp; pre-visit forms <span class="cnt2">'+PL.length+'</span></h2><div class="list">'+(PL.map(function(p){var pct=X.profilePct(p),pk=X.packet(p);
    return '<div class="cf clickable" data-review="'+esc(p.email)+'"><div class="av">'+esc(initials(p.name))+'</div><div class="bd"><b>'+esc(p.name||p.email)+'</b><small>'+esc(p.email)+(p.phone?' · '+esc(p.phone):'')+(p.pwHash?' · Portal activated':' · Portal not activated')+'</small>'+
    '<div class="chips mini">'+pk.map(function(f){var d=p.forms&&p.forms[f.id]&&p.forms[f.id].done;return '<span class="fchip'+(d?' ok':'')+'">'+(d?'✓ ':'')+esc(shortTitle(f.title))+'</span>'}).join('')+'</div>'+
    (p.review&&p.review.note?'<small>Provider note: '+esc(p.review.note)+'</small>':'')+'</div>'+
    '<div class="acts-r"><span class="st '+(pct>=100?'completed':'requested')+'">Profile '+pct+'%</span><span class="st '+revCls(p)+'">'+revLabel(p)+'</span>'+(p.vip?'<span class="st confirmed">VIP</span>':'')+'<button class="btn sm" data-review="'+esc(p.email)+'">Review forms</button></div></div>'}).join('')||'<div class="empty">No client profiles yet. Profiles are created when clients book online.</div>')+'</div></div>';
  return h};
function shortTitle(t){return t.replace('Patient Registration & Demographics','Registration').replace('Comprehensive Medical History & Aesthetic Questionnaire','Medical History').replace('HIPAA Notice of Privacy Practices & Financial / Cancellation Policy','HIPAA & Policy').replace('Clinical Photography & Media Consent','Photo Consent').replace(' Informed Consent','').replace(' / Chemical Peel Consent','').replace(' Intake & Consent','').replace('Good Faith Exam (GFE) & Telehealth Screening','GFE Screening')}
var RLBL={name:'Full name',dob:'Date of birth',email:'Email',phone:'Phone',address:'Street address',city:'City',zip:'ZIP',emergencyName:'Emergency contact name',emergencyPhone:'Emergency contact phone',preferredContact:'Preferred contact method',referral:'How did you hear about us',
 allergies:'Allergies',meds:'Current medications & supplements',blood:'Blood thinners',pregnant:'Pregnant / breastfeeding',autoimmune:'Autoimmune condition',neuro:'Neuromuscular disorder',coldsores:'History of cold sores',conditions:'Other medical conditions',conditionsNote:'Condition details',prior:'Prior aesthetic treatments',reactions:'Prior reactions',reactionsNote:'Reaction details',surgeries:'Recent surgeries',goals:'Goals',
 ackPrivacy:'Acknowledged privacy notice',ackPolicy:'Agreed to financial & cancellation policy',chartPhotos:'Clinical chart photos',marketing:'Marketing / social media photos (optional)',areas:'Areas',skincare:'Current skincare',sun:'Recent sun exposure',height:'Height',thyroid:'Thyroid history',pancreatitis:'Pancreatitis history',lifestyle:'Lifestyle & nutrition',
 concerns:'Would like to address',changes:'Health changes since booking',changesNote:'Change details',telehealth:'Telehealth screening option',questions:'Questions for provider',questionsNote:'Questions'};
var ALERTS={allergies:1,blood:1,pregnant:1,autoimmune:1,neuro:1,coldsores:1,reactions:1,thyroid:1,pancreatitis:1};
function fmtDT(t){return new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}
function alertBadges(p){var out=[],F=p.forms||{},h=F.history||{};
  function add(t,warn){out.push('<span class="alert'+(warn?' warn':'')+'">'+esc(t)+'</span>')}
  if(h.allergies&&!/^\s*(none|no|n\/a|nkda)\s*$/i.test(h.allergies))add('Allergies: '+h.allergies,true);
  [['blood','Blood thinners'],['pregnant','Pregnant / breastfeeding'],['autoimmune','Autoimmune condition'],['neuro','Neuromuscular disorder'],['coldsores','History of cold sores'],['reactions','Prior treatment reaction']].forEach(function(a){if(h[a[0]]==='yes')add(a[1],true)});
  var w=F.weight||{};if(w.thyroid==='yes')add('Thyroid history (MTC/MEN2)',true);if(w.pancreatitis==='yes')add('History of pancreatitis',true);if(w.pregnant==='yes'&&h.pregnant!=='yes')add('Pregnant / breastfeeding',true);
  if(h.conditions==='yes'&&h.conditionsNote)add('Conditions: '+h.conditionsNote,false);
  if(h.meds&&!/^\s*(none|no|n\/a)\s*$/i.test(h.meds))add('Medications: '+h.meds,false);
  return out.length?'<div class="alerts"><b>Medical alerts</b><div>'+out.join('')+'</div></div>':'<div class="alerts none"><b>Medical alerts</b><div><span class="alert ok">None flagged'+(F.history?'':' · medical history not submitted yet')+'</span></div></div>'}
function reviewForm(f,s){
  if(!s||!s.done)return '<details class="rf missing"><summary><span class="fi-n2">○</span>'+esc(f.title)+'<em>Not submitted</em></summary></details>';
  var rows=Object.keys(s).filter(function(k){return ['done','savedAt','signedAt','signature','date','agree','history','updated'].indexOf(k)<0});
  return '<details class="rf" open><summary><span class="fi-n2 ok">✓</span>'+esc(f.title)+'<em>Submitted '+fmtDT(s.savedAt)+'</em></summary><div class="rf-b"><dl class="vdl">'+rows.map(function(k){var v=s[k];if(Array.isArray(v))v=v.join(', ');if(v===true||v==='yes')v='Yes';if(v===false||v==='no')v='No';if(v===''||v==null)return '';
    var warn=ALERTS[k]&&(v==='Yes'||(k==='allergies'&&!/^\s*(none|no|n\/a|nkda)\s*$/i.test(v)));
    return '<dt>'+esc(RLBL[k]||k)+'</dt><dd'+(warn?' class="flag"':'')+'>'+esc(v)+'</dd>'}).join('')+'</dl>'+
    (s.signature?'<div class="sig-line"><span>Electronically signed by</span> <b class="sig">'+esc(s.signature)+'</b> <span>· '+esc(s.date||'')+'</span></div>':'')+'</div></details>'}
function openReview(email){var p=X.profile(email);if(!p)return;
  var t=today(),bk=(load().bookings||[]).filter(function(b){return X.norm(b.email)===X.norm(email)&&b.status!=='cancelled'}).sort(sortA);
  var up=bk.filter(function(b){return b.date>=t})[0]||bk[bk.length-1], pk=X.packet(p), fd=X.formsDone(p), rv=p.review||{};
  var missing=pk.filter(function(f){return !(p.forms&&p.forms[f.id]&&p.forms[f.id].done)});
  mcard.classList.add('wide');
  mcard.innerHTML='<div class="mh"><h2>Pre-Visit Chart &amp; Forms Review</h2><button class="mx" data-close aria-label="Close">×</button></div>'+
   '<div class="rv-top"><div class="av">'+esc(initials(p.name))+'</div><div class="bd"><b>'+esc(p.name||p.email)+'</b><small>'+esc(p.email)+(p.phone?' · '+esc(p.phone):'')+'</small>'+
   (up?'<small>'+esc(svcLabel(up))+' · '+fmtD(up.date,true)+', '+fmtT(up.time)+' · '+provName(up.provider)+'</small>':'<small>No upcoming appointment</small>')+'</div><span class="st '+revCls(p)+'" id="rvBadge">'+revLabel(p)+'</span></div>'+
   '<div class="rv-prog"><span>'+fd+'/'+pk.length+' Forms Completed'+(fd===pk.length?' · Ready for Visit':'')+'</span><div class="bp2"><i style="width:'+Math.round(fd/pk.length*100)+'%"></i></div></div>'+
   alertBadges(p)+
   '<div class="rf-list">'+pk.map(function(f){return reviewForm(f,p.forms&&p.forms[f.id])}).join('')+'</div>'+
   '<div class="rv-note"><label class="fl">Pre-Visit Provider Note<textarea id="rvNote" rows="3" placeholder="Notes for the visit">'+esc(rv.note||'')+'</textarea></label>'+
   (rv.reviewed&&rv.at?'<p class="mut small">Reviewed in advance · '+fmtDT(rv.at)+'</p>':rv.changedAfterReview?'<p class="mut small">A form was updated after the last review. Please review again.</p>':'')+'</div>'+
   '<div class="macts"><button class="btn" id="rvSaveNote">Save note</button>'+(fd===pk.length?'<button class="btn gold" id="rvMark">'+(rv.reviewed?'Reviewed ✓':'Mark Reviewed in Advance')+'</button>':'')+
   (missing.length&&up?'<button class="btn" id="rvRemind">Send Form Reminder</button>':'')+'</div>'+
   (missing.length?'<p class="mut small" style="margin-top:8px">Missing: '+missing.map(function(f){return esc(shortTitle(f.title))}).join(', ')+'</p>':'');
  modal.hidden=false;
  mcard.querySelector('[data-close]').onclick=closeModal;
  function saveNote(){var cur=X.profile(email)||{},r=Object.assign({},cur.review||{});r.note=document.getElementById('rvNote').value.trim();X.saveProfile(email,{review:r})}
  document.getElementById('rvSaveNote').onclick=function(){saveNote();toast('Note saved')};
  var mk=document.getElementById('rvMark');if(mk)mk.onclick=function(){saveNote();var cur=X.profile(email)||{},r=Object.assign({},cur.review||{});r.reviewed=true;r.at=Date.now();r.changedAfterReview=false;X.saveProfile(email,{review:r});toast('Marked reviewed in advance');openReview(email);render()};
  var rm=document.getElementById('rvRemind');if(rm)rm.onclick=function(){saveNote();logReminder(up.id,'');sendReminderEmail(up.id,rm)};
}
var _closeModal=closeModal;
closeModal=function(){_closeModal();mcard.classList.remove('wide')};

/* ---------- Form reminders ---------- */
var TL={'48':'48 hours before visit','24':'24 hours before visit','morning':'Morning of visit'};
R.remind=function(){var Rm=X.get('reminders'),t=today(),d=load();
  var h='<div class="panel"><h2>Automatic pre-visit reminders</h2><div class="fl">Send<select id="rmTiming" style="display:none"></select></div><div class="chips">'+Object.keys(TL).map(function(k){return '<label class="chip chk-chip'+((Rm.timing||[]).indexOf(k)>=0?' on':'')+'"><input type="checkbox" data-rt="'+k+'"'+((Rm.timing||[]).indexOf(k)>=0?' checked':'')+'>'+TL[k]+'</label>'}).join('')+'</div>'+
   '<div class="fgrid" style="max-width:320px"><label class="fl">Channel<select id="rmChannel">'+[['both','SMS + Email'],['email','Email'],['sms','SMS']].map(function(c){return '<option value="'+c[0]+'"'+(Rm.channel===c[0]?' selected':'')+'>'+c[1]+'</option>'}).join('')+'</select></label></div>'+
   '<label class="fl">Reminder message<textarea id="rmTpl" rows="3">'+esc(Rm.template)+'</textarea></label><p class="mut small">{first} = client first name, {link} = portal link.</p>'+
   '<div class="macts"><button class="btn gold sm" id="rmSave">Save reminder settings</button></div></div>';
  var up=d.bookings.filter(function(b){return b.date>=t&&b.status!=='cancelled'}).sort(sortA);
  var pend=up.filter(function(b){var p=profByBooking(b);return X.formsDone(p)<X.formsTotal(p)});
  h+='<div class="panel mail-prev mail-view"><div class="mail-prev-h mp-head"><h2><svg class="mp-eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Preview branded emails</h2><span class="mp-badge">Preview · Tap to view</span></div><p class="mp-cap">Tap any template below to preview how clients see it</p><div class="mail-prev-b">'+[['booking','Booking confirmation'],['promo','Promo · first visit'],['promo&audience=returning','Promo · welcome back'],['signup','Portal welcome'],['reminder','Form reminder']].map(function(x){return '<a class="btn sm mp-btn" target="_blank" rel="noopener" href="https://monarch-astoria-mail.toodoo-stories-app.workers.dev/preview?type='+x[0]+'"><svg class="mp-eye sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>'+x[1]+'</span></a>'}).join('')+'</div></div>';
  h+='<div class="panel"><h2>Upcoming visits &amp; form status</h2>'+(pend.length>1?'<div class="macts" style="margin:-4px 0 12px"><button class="btn sm gold" data-rall data-ids="'+esc(pend.map(function(b){return b.id}).join(','))+'">Send reminders to all pending ('+pend.length+')</button></div>':'')+'<div class="list">'+(up.map(function(b){var p=profByBooking(b),fd=X.formsDone(p);var log=(d.reminderLog||[]).filter(function(r){return r.booking===b.id});
    return '<div class="cf"><div class="tm2"><b>'+fmtD(b.date)+'</b><small>'+fmtT(b.time)+'</small></div><div class="bd"><b>'+esc(b.name)+'</b><small>'+esc(svcLabel(b))+' · '+provName(b.provider)+'</small>'+(log.length?'<small>Last reminder: '+(log[0].scheduledFor?'scheduled for '+esc(log[0].scheduledFor):(log[0].delivery==='emailed'?'emailed':'sent'))+' · '+ago(log[0].t)+'</small>':'')+'</div>'+
    '<span class="st '+revCls(profByBooking(b))+'">'+revLabel(profByBooking(b))+'</span>'+
    (fd<4?'<div class="acts-r"><button class="btn sm gold" data-rsend="'+esc(b.id)+'">Send Form Reminder</button><button class="btn sm" data-rsched="'+esc(b.id)+'">Schedule</button></div>':'')+'</div>'}).join('')||'<div class="empty">No upcoming visits.</div>')+'</div></div>';
  var L=(d.reminderLog||[]);
  h+='<div class="panel"><h2>Reminder log</h2><div class="list">'+(L.map(function(r){return '<div class="it"><div class="av">◔</div><div class="bd"><b>'+esc(r.name)+'</b><small>'+(r.scheduledFor?'Scheduled for '+esc(r.scheduledFor):'Sent')+' · '+esc(r.channel)+' · '+new Date(r.t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'</small><small>'+esc(r.message)+'</small></div></div>'}).join('')||'<div class="empty">No reminders yet.</div>')+'</div></div>';
  return h};
function sendReminderEmail(id,btn,after,quiet){
  var d=load(),b=null;d.bookings.forEach(function(x){if(x.id===id)b=x});
  if(!b||!window.MAMail){if(!quiet)toast('Form reminder logged');if(after)after();return Promise.resolve({ok:false})}
  var p=X.profile(b.email)||{email:b.email},pk=X.packet(p),pendingForms=pk.filter(function(f){return !(p.forms&&p.forms[f.id]&&p.forms[f.id].done)}).map(function(f){return f.title});
  var Rm=X.get('reminders'),custom=String(Rm.template||'').replace('{first}',(b.name||'').split(' ')[0]).replace('{link}','').trim();
  if(btn){btn.disabled=true;btn.textContent='Sending…'}
  return MAMail.send('reminder',b.email,{name:b.name,date:fmtD(b.date,true),time:fmtT(b.time),practitioner:(b.provider==='tam'||b.provider==='rory')?provName(b.provider)+', NP':provName(b.provider),pendingCount:pendingForms.length,totalForms:pk.length,pendingForms:pendingForms,email:b.email}).then(function(r){
    var dd=load();(dd.reminderLog||[]).forEach(function(x){if(x.booking===id&&!x.scheduledFor&&!x.delivery){x.delivery=r.ok?'emailed':'not delivered';x.mailId=r.id||''}});save(dd);
    if(!quiet)toast(r.ok?'Reminder emailed to '+b.email:'Form reminder logged · email not sent');
    if(after)after();return r})}
function logReminder(id,when){var d=load(),b=null;d.bookings.forEach(function(x){if(x.id===id)b=x});if(!b)return;var Rm=X.get('reminders');
  var msg=String(Rm.template||'').replace('{first}',(b.name||'').split(' ')[0]).replace('{link}',location.origin+location.pathname.replace(/admin\/.*$/,'')+'portal/?email='+encodeURIComponent(b.email));
  d.reminderLog=d.reminderLog||[];d.reminderLog.unshift({id:'R'+Date.now(),t:Date.now(),booking:id,name:b.name,email:b.email,channel:{both:'SMS + Email',email:'Email',sms:'SMS'}[Rm.channel]||Rm.channel,scheduledFor:when||'',message:msg});d.bookings.forEach(function(x){if(x.id===id){x.reminders=(x.reminders||0)+1}});save(d)}
function openSchedule(id){var b=findB(id);if(!b)return;
  mcard.innerHTML='<div class="mh"><h2>Schedule reminder</h2><button class="mx" data-close aria-label="Close">×</button></div><p class="mut" style="margin:6px 0 12px">For '+esc(b.name)+' · visit '+fmtD(b.date)+', '+fmtT(b.time)+'</p>'+
   '<div class="fgrid"><label>Date<input type="date" id="scDate" value="'+esc(b.date)+'"></label><label>Time<input type="time" id="scTime" value="09:00"></label></div><div class="macts"><button class="btn gold" id="scSave">Schedule reminder</button></div>';
  modal.hidden=false;mcard.querySelector('[data-close]').onclick=closeModal;
  document.getElementById('scSave').onclick=function(){var dd=document.getElementById('scDate').value,tt=document.getElementById('scTime').value;if(!dd)return;logReminder(id,fmtD(dd)+', '+fmtT(tt||'09:00'));closeModal();toast('Reminder scheduled');render()}}

/* ---------- bindings for new panels ---------- */
var _bind=bind;
bind=function(){_bind();
  var ps=document.getElementById('promoSave');if(ps)ps.onclick=function(){var P=X.get('promos');
    V.querySelectorAll('[data-promo]').forEach(function(i){var a=i.dataset.promo.split('.');P[a[0]][a[1]]=a[1]==='pct'?(i.value===''?'':+i.value):i.value.trim()});
    V.querySelectorAll('[data-promo-on]').forEach(function(c){P[c.dataset.promoOn].on=c.checked});
    X.set('promos',P);toast('Promotions saved');render()};
  V.querySelectorAll('[data-promo-on]').forEach(function(c){c.onchange=function(){var P=X.get('promos');P[c.dataset.promoOn].on=c.checked;X.set('promos',P);toast(c.checked?'Promotion active':'Promotion off');render()}});
  // memberships
  V.querySelectorAll('[data-tedit]').forEach(function(b){b.onclick=function(){editTier=b.dataset.tedit;render()}});
  V.querySelectorAll('[data-tcancel]').forEach(function(b){b.onclick=function(){editTier=null;render()}});
  var tn=document.getElementById('tNew');if(tn)tn.onclick=function(){editTier='new';render()};
  V.querySelectorAll('[data-tsave]').forEach(function(b){b.onclick=function(){var box=b.closest('.svc-edit'),o={};box.querySelectorAll('[data-tk]').forEach(function(i){o[i.dataset.tk]=i.value.trim()});if(!o.name){toast('Add a tier name');return}
    var M=X.get('memberships');if(b.dataset.tsave==='new'){o.id='t'+Date.now().toString(36);o.on=true;M.push(o)}else M.forEach(function(m){if(m.id===b.dataset.tsave)Object.assign(m,o)});
    X.set('memberships',M);editTier=null;toast('Tier saved');render()}});
  V.querySelectorAll('[data-tdel]').forEach(function(b){b.onclick=function(){if(!confirm('Delete this tier?'))return;X.set('memberships',X.get('memberships').filter(function(m){return m.id!==b.dataset.tdel}));editTier=null;render()}});
  V.querySelectorAll('[data-mtoggle]').forEach(function(c){c.onchange=function(){var M=X.get('memberships');M.forEach(function(m){if(m.id===c.dataset.mtoggle)m.on=c.checked});X.set('memberships',M);render()}});
  V.querySelectorAll('[data-mstat]').forEach(function(s){s.onchange=function(){X.saveProfile(s.dataset.mstat,{memberStatus:s.value});toast('Member updated');render()}});
  var es=document.getElementById('extraSave');if(es)es.onclick=function(){var v=document.getElementById('extraPct').value;X.set('profile',{extraPct:v===''?'':+v});toast('Reward saved')};
  // payments
  var ds=document.getElementById('depSave');if(ds)ds.onclick=function(){var Dp=X.get('deposit');Dp.on=document.getElementById('depOn').checked;var a=document.getElementById('depAmt').value;Dp.amount=a===''?0:+a;Dp.policy=document.getElementById('depPolicy').value.trim();X.set('deposit',Dp);toast('Deposit settings saved');render()};
  var pos=document.getElementById('poSave');if(pos)pos.onclick=function(){var Po=X.get('payout');Po.on=document.getElementById('poOn').checked;Po.processor=document.getElementById('poProc').value;Po.legalName=document.getElementById('poName').value.trim();
    var l4=document.getElementById('poLast').value.replace(/\D/g,'');Po.last4=l4.slice(-4);Po.status=document.getElementById('poStatus').value;X.set('payout',Po);toast('Payout setup saved');render()};
  V.querySelectorAll('[data-depst]').forEach(function(s){s.onchange=function(){var d=load();d.bookings.forEach(function(b){if(b.id===s.dataset.depst&&b.deposit)b.deposit.status=s.value});save(d);toast('Deposit updated')}});
  document.querySelectorAll('[data-review]').forEach(function(b){b.onclick=function(e){e.stopPropagation();openReview(b.dataset.review)}});
  // reminders
  var rs=document.getElementById('rmSave');if(rs)rs.onclick=function(){var Rm=X.get('reminders');Rm.timing=[];V.querySelectorAll('[data-rt]').forEach(function(c){if(c.checked)Rm.timing.push(c.dataset.rt)});Rm.channel=document.getElementById('rmChannel').value;Rm.template=document.getElementById('rmTpl').value.trim();X.set('reminders',Rm);toast('Reminder settings saved');render()};
  V.querySelectorAll('[data-rt]').forEach(function(c){c.onchange=function(){c.closest('.chk-chip').classList.toggle('on',c.checked)}});
  V.querySelectorAll('[data-rsend]').forEach(function(b){b.onclick=function(){logReminder(b.dataset.rsend,'');sendReminderEmail(b.dataset.rsend,b,render)}});
  V.querySelectorAll('[data-rall]').forEach(function(b){b.onclick=function(){
    var ids=(b.dataset.ids||'').split(',').filter(Boolean);if(!ids.length)return;
    b.disabled=true;b.textContent='Sending…';
    Promise.all(ids.map(function(id){logReminder(id,'');return sendReminderEmail(id,null,null,true)})).then(function(rs){
      var ok=rs.filter(function(r){return r&&r.ok}).length;
      toast(ok===ids.length?'Reminders emailed to '+ok+' client'+(ok===1?'':'s'):'Emailed '+ok+' of '+ids.length+' reminders');render()})}});
  V.querySelectorAll('[data-rsched]').forEach(function(b){b.onclick=function(){openSchedule(b.dataset.rsched)}});
};

var qTimer=null;
// Search: re-render only the results list (debounced) so the search box keeps focus and the keyboard never flickers.
function refreshApptList(){if(ui.tab!=='appts')return;var list=V.querySelector('.list');if(!list){render();return}
  var tmp=document.createElement('div');tmp.innerHTML=R.appts();
  list.innerHTML=tmp.querySelector('.list').innerHTML;
  var om=V.querySelector('.ap-more'),nm=tmp.querySelector('.ap-more');
  if(om)om.remove();if(nm)list.insertAdjacentHTML('afterend',nm.outerHTML);
  bind();if(window.MACRM&&MACRM.enhanceAppointments)MACRM.enhanceAppointments()}
function bind(){
  V.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){ui.filter=b.dataset.f;clearTimeout(qTimer);render()}});
  var pf=document.getElementById('provF');if(pf)pf.onchange=function(){ui.prov=pf.value;render()};
  var q=document.getElementById('q');if(q)q.oninput=function(){ui.q=q.value;clearTimeout(qTimer);qTimer=setTimeout(refreshApptList,140)};
  var mb2=V.querySelector('[data-apmore]');if(mb2)mb2.onclick=function(){apShown+=AP_PAGE;var y=window.scrollY;render();window.scrollTo(0,y)};
  V.querySelectorAll('[data-st]').forEach(function(b){b.onclick=function(e){e.stopPropagation();setStatus(b.dataset.id,b.dataset.st);toast(label(b.dataset.st));render()}});
  V.querySelectorAll('[data-open]').forEach(function(b){b.onclick=function(e){e.stopPropagation();openAppt(b.dataset.open)}});
  V.querySelectorAll('.ap').forEach(function(r){r.onclick=function(){openAppt(r.dataset.ap)}});
  // treatments
  V.querySelectorAll('[data-sedit]').forEach(function(b){b.onclick=function(){editSvc=b.dataset.sedit;render()}});
  V.querySelectorAll('[data-scancel]').forEach(function(b){b.onclick=function(){editSvc=null;render()}});
  V.querySelectorAll('[data-ssave]').forEach(function(b){b.onclick=function(){var box=b.closest('.svc-edit'),S=services();S.forEach(function(s){if(s.id===b.dataset.ssave){box.querySelectorAll('[data-k]').forEach(function(i){s[i.dataset.k]=i.value.trim()})}});saveServices(S);editSvc=null;toast('Treatment saved');render()}});
  V.querySelectorAll('[data-sdel]').forEach(function(b){b.onclick=function(){if(!confirm('Remove this treatment?'))return;saveServices(services().filter(function(s){return s.id!==b.dataset.sdel}));editSvc=null;toast('Treatment removed');render()}});
  V.querySelectorAll('[data-stoggle]').forEach(function(c){c.onchange=function(){var S=services();S.forEach(function(s){if(s.id===c.dataset.stoggle)s.on=c.checked});saveServices(S);toast(c.checked?'Visible on website':'Hidden from website');render()}});
  var na=document.getElementById('nAdd');if(na)na.onclick=function(){var n=document.getElementById('nName').value.trim();if(!n){toast('Add a name');return}var S=services();
    S.push({id:'c'+Date.now().toString(36),name:n,sub:document.getElementById('nSub').value.trim(),note:document.getElementById('nNote').value.trim(),price:document.getElementById('nPrice').value.trim(),unit:document.getElementById('nUnit').value.trim(),ic:'sparkle',custom:true,on:true});saveServices(S);toast('Treatment added');render()};
  // hours
  var hs=document.getElementById('hSave');if(hs)hs.onclick=function(){var d=load();d.settings=d.settings||{};var H=MA.settings.hours();
    V.querySelectorAll('[data-day]').forEach(function(c){H.days[+c.dataset.day]=c.checked});
    H.fourthSat=document.getElementById('hFourth').checked;var st=document.getElementById('hStart').value,en=document.getElementById('hEnd').value;
    if(st)H.start=st;if(en)H.end=en;H.slot=+document.getElementById('hSlot').value||30;
    if(H.start>=H.end){toast('Closing time must be after opening time');return}
    d.settings.hours=H;save(d);toast('Hours saved');render()};
  V.querySelectorAll('[data-day]').forEach(function(c){c.onchange=function(){c.closest('.day-t').classList.toggle('on',c.checked)}});
  var hr=document.getElementById('hReset');if(hr)hr.onclick=function(){var d=load();if(d.settings){delete d.settings.hours;save(d)}toast('Original hours restored');render()};
  var ca=document.getElementById('cAdd');if(ca)ca.onclick=function(){var v=document.getElementById('cDate').value;if(!v)return;var d=load();d.settings=d.settings||{};var H=MA.settings.hours();H.closed=H.closed||[];if(H.closed.indexOf(v)<0)H.closed.push(v);d.settings.hours=H;save(d);render()};
  V.querySelectorAll('[data-cdel]').forEach(function(b){b.onclick=function(){var d=load();d.settings=d.settings||{};var H=MA.settings.hours();H.closed=(H.closed||[]).filter(function(c){return c!==b.dataset.cdel});d.settings.hours=H;save(d);render()}});
  // inquiries
  V.querySelectorAll('[data-lst]').forEach(function(s){s.onchange=function(){var d=load();d.leads.forEach(function(l){if(l.id===s.dataset.lst)l.status=s.value});save(d);toast('Updated');render()}});
  V.querySelectorAll('[data-lnote]').forEach(function(i){i.onchange=function(){var d=load();d.leads.forEach(function(l){if(l.id===i.dataset.lnote)l.note=i.value});save(d);toast('Note saved')}});
  V.querySelectorAll('[data-dst]').forEach(function(s){s.onchange=function(){var d=load();d.dropped.forEach(function(x){if(x.id===s.dataset.dst)x.status=s.value});save(d);render()}});
  V.querySelectorAll('[data-dst]').forEach(function(s){s.onclick=function(e){e.stopPropagation()};s.onmousedown=function(e){e.stopPropagation()}});
  V.querySelectorAll('[data-dtoggle]').forEach(function(r){
    var tg=function(){var k=r.dataset.dtoggle;if(dropOpen[k])delete dropOpen[k];else dropOpen[k]=true;var y=window.scrollY;render();window.scrollTo(0,y)};
    r.onclick=function(e){if(e.target.closest&&e.target.closest('select'))return;tg()};
    r.onkeydown=function(e){if(e.target!==r)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();tg()}};
  });
  V.querySelectorAll('[data-dfollow]').forEach(function(btn){btn.onclick=function(e){e.stopPropagation();var d=load();d.dropped.forEach(function(x){if(x.id===btn.dataset.dfollow)x.status='followed'});save(d);toast('Marked followed up');render()}});
  V.querySelectorAll('[data-drm]').forEach(function(btn){btn.onclick=function(e){e.stopPropagation();if(!confirm('Remove this unfinished booking?'))return;var d=load();d.dropped=d.dropped.filter(function(x){return x.id!==btn.dataset.drm});save(d);delete dropOpen[btn.dataset.drm];toast('Removed');render()}});
  V.querySelectorAll('.dl-panel a').forEach(function(a){a.onclick=function(e){e.stopPropagation()}});
}
document.querySelectorAll('#tabs button').forEach(function(b){b.onclick=function(){ui.tab=b.dataset.tab;document.getElementById('side').classList.remove('open');render();window.scrollTo(0,0)}});

document.addEventListener('click',function(e){var s=document.getElementById('side');if(s.classList.contains('open')&&!s.contains(e.target))s.classList.remove('open')});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeModal()});
window.addEventListener('storage',function(){render();var c=null;try{c=sessionStorage.getItem('ma_admin_custom')}catch(e){}if(c&&window.MA&&MA.adminShow)MA.adminShow(c)});
window.addEventListener('ma-unlocked',function(){try{render()}catch(e){try{console.warn('Admin unlock render failed',e)}catch(x){}}});
if(!document.documentElement.classList.contains('auth-locked')){try{render()}catch(e){try{console.warn('Admin initial render failed',e)}catch(x){}}}
})();

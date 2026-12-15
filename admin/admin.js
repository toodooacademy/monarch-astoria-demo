(function(){
var D=window.MA_DATA,S=D.services,AK='ma_admin_auth',UK='ma_admin_ui';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function fmtT(t){var h=+t.slice(0,2),m=t.slice(3);return ((h+11)%12+1)+':'+m+(h<12?' AM':' PM')}
function fmtD(s){return parse(s).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}
function ago(t){var m=Math.round((Date.now()-t)/60000);if(m<1)return 'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';return Math.round(h/24)+' d ago'}
function svcName(id){for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i].name;return id||'—'}
function provName(id){return id==='tam'?'Tam Skopek':id==='rory'?'Rory Skopek':'No preference'}
function isOpen(d){var w=d.getDay();if(w===1||w===5)return true;if(w===6){var n=d.getDate();return n>=22&&n<=28}return false}
function initials(n){return (n||'?').split(' ').map(function(x){return x[0]}).join('').slice(0,2).toUpperCase()}
var SB='<span class="sample">SAMPLE</span>',LB='<span class="live">LIVE</span>';
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2200)}
// ---- sample data (clearly labeled) ----
function openDaysFrom(start,n){var out=[],d=new Date(start);d.setHours(0,0,0,0);for(var i=0;out.length<n&&i<120;i++){var x=new Date(d);x.setDate(d.getDate()+i);if(isOpen(x))out.push(ymd(x))}return out}
var SN=['Sample client A','Sample client B','Sample client C','Sample client D','Sample client E','Sample client F','Sample client G','Sample client H'];
function sampleAppts(){var mon=new Date();mon.setDate(mon.getDate()-((mon.getDay()+6)%7)-7);var days=openDaysFrom(mon,12),out=[],k=0;
  var plan=[['09:30','botox','tam'],['11:00','filler','tam'],['13:00','weight','rory'],['10:00','peel','tam'],['14:00','skin','tam'],['09:00','weight','rory']];
  days.forEach(function(d,i){var c=2+(i%3);for(var j=0;j<c;j++){var p=plan[(i+j)%plan.length];var past=parse(d)<new Date(new Date().setHours(0,0,0,0));
    out.push({id:'S'+(k++),sample:true,date:d,time:p[0],service:p[1],provider:p[2],name:SN[(i*2+j)%SN.length],email:'sample'+((i*2+j)%SN.length+1)+'@example.com',phone:'(555) 010-0'+pad((i*2+j)%SN.length+10),ctype:j%2?'returning':'new',status:past?(j===2?'noshow':'completed'):(j===0?'confirmed':'requested'),src:j%2?'Website':'Phone'})}});return out}
var SAMPLE_LEADS=[{id:'SL1',sample:true,t:Date.now()-3600e3*5,name:'Sample client J',contact:'sample10@example.com',topic:'Filler',msg:'Sample question about same-day filler treatment.',status:'new',src:'Contact form'},
 {id:'SL2',sample:true,t:Date.now()-3600e3*28,name:'Sample client K',contact:'(555) 010-0021',topic:'Weight Management',msg:'Sample question about when weight management consults open.',status:'contacted',src:'Contact form'},
 {id:'SL3',sample:true,t:Date.now()-3600e3*52,name:'Sample client L',contact:'sample12@example.com',topic:'General question',msg:'Sample question about insurance.',status:'new',src:'Contact form'}];
var SAMPLE_DROPS=[{id:'SD1',sample:true,t:Date.now()-3600e3*2,step:4,stepName:'Your details',service:'botox',provider:'tam',name:'Sample M',contact:'sa•••@example.com',status:'open',src:'Website booking'},
 {id:'SD2',sample:true,t:Date.now()-3600e3*20,step:3,stepName:'Date & time',service:'peel',provider:'any',name:'',contact:'',status:'open',src:'Website booking'},
 {id:'SD3',sample:true,t:Date.now()-3600e3*47,step:5,stepName:'Review',service:'filler',provider:'tam',name:'Sample N',contact:'•••-•••-0144',status:'followed',src:'Website booking'}];
var SV=[38,52,47,61,44,70,58,49,66,72,55,81,64,77];
// ---- state ----
function db(){var d=MA.load();d.bookings=d.bookings||[];d.leads=d.leads||[];d.dropped=d.dropped||[];d.visits=d.visits||[];d.sx=d.sx||{};return d}
function sx(id){return db().sx[id]||{}}
function setSx(id,o){var d=db();d.sx[id]=Object.assign(d.sx[id]||{},o);MA.save(d)}
function appts(){var d=db();return d.bookings.map(function(b){b.live=true;return b}).concat(sampleAppts().map(function(a){var o=d.sx[a.id];if(o&&o.status)a.status=o.status;return a}))}
function leads(){var d=db();return d.leads.map(function(l){l.live=true;return l}).concat(SAMPLE_LEADS.map(function(l){var o=d.sx[l.id]||{};var c=Object.assign({},l);if(o.status)c.status=o.status;if(o.note)c.note=o.note;return c}))}
function drops(){var d=db();return d.dropped.map(function(x){x.live=true;return x}).concat(SAMPLE_DROPS.map(function(x){var o=d.sx[x.id]||{};var c=Object.assign({},x);if(o.status)c.status=o.status;return c}))}
function saveLive(kind,id,o){var d=db();d[kind].forEach(function(x){if(x.id===id)Object.assign(x,o)});MA.save(d)}
var ui={tab:'dash',prov:'all',wk:0,q:''};try{Object.assign(ui,JSON.parse(sessionStorage.getItem(UK))||{})}catch(e){}
function saveUi(){try{sessionStorage.setItem(UK,JSON.stringify(ui))}catch(e){}}
var V=document.getElementById('view'),T=document.getElementById('title');
var titles={dash:'Dashboard',cal:'Calendar',clients:'Clients',msgs:'Messages',patient:'Patient',leads:'Leads inbox',dropped:'Dropped bookings',stats:'Visitor stats'};
function counts(){var cm=document.getElementById('cMsg');if(cm){var un=(db().messages||[]).filter(function(m){return m.from==='patient'&&!m.read}).length;cm.textContent=un||''}var nl=leads().filter(function(l){return l.status==='new'}).length,nd=drops().filter(function(x){return x.status==='open'}).length;document.getElementById('cLeads').textContent=nl||'';document.getElementById('cDrop').textContent=nd||''}
function render(){T.textContent=titles[ui.tab];document.querySelectorAll('#tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===(ui.tab==='patient'?'clients':ui.tab))});counts();V.innerHTML=R[ui.tab]();bind();saveUi()}
function apItem(a){return '<div class="it" data-ap="'+a.id+'"><div class="tm">'+fmtT(a.time)+'<small>'+fmtD(a.date)+'</small></div><div class="bd"><b>'+esc(a.name)+(a.sample?SB:LB)+'</b><small>'+svcName(a.service)+' · '+provName(a.provider)+'</small></div><span class="st '+a.status+'">'+label(a.status)+'</span></div>'}
function label(s){return {noshow:'No-show',requested:'Requested',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled',new:'New',contacted:'Contacted',booked:'Booked',open:'Open',followed:'Followed up',recovered:'Recovered',lost:'Closed'}[s]||s}
var R={};
R.dash=function(){var A=appts(),today=ymd(new Date()),up=A.filter(function(a){return a.date>=today&&a.status!=='cancelled'}).sort(sortA);
  var live=db().bookings.length,L=leads(),Dr=drops();
  var h='<div class="kpis">'+kpi('Upcoming appointments',up.length,live?live+' from website'+'':'includes sample')+kpi('New leads',L.filter(function(l){return l.status==='new'}).length,'inbox')+kpi('Dropped bookings',Dr.filter(function(x){return x.status==='open'}).length,'to follow up')+kpi('Site visits · 7 days',SV.slice(-7).reduce(function(a,b){return a+b},0),'Sample data')+'</div>';
  h+='<div class="grid2"><div class="panel"><h2>Next appointments <a class="r btn sm" href="#" data-go="cal">Calendar</a></h2><div class="list">'+(up.slice(0,7).map(apItem).join('')||'<div class="empty">No upcoming appointments</div>')+'</div></div>';
  h+='<div><div class="panel"><h2>Catch dropped bookings <a class="r btn sm" href="#" data-go="dropped">View all</a></h2><div class="list">'+Dr.filter(function(x){return x.status==='open'}).slice(0,3).map(dropItem).join('')+'</div></div>';
  h+='<div class="panel"><h2>Latest leads <a class="r btn sm" href="#" data-go="leads">Inbox</a></h2><div class="list">'+L.slice(0,3).map(function(l){return '<div class="it" data-go="leads"><div class="av">'+initials(l.name)+'</div><div class="bd"><b>'+esc(l.name)+(l.sample?SB:LB)+'</b><small>'+esc(l.topic)+' · '+ago(l.t)+'</small></div><span class="st '+l.status+'">'+label(l.status)+'</span></div>'}).join('')+'</div></div></div></div>';
  return h};
function kpi(a,b,c){return '<div class="kpi"><span>'+a+'</span><b>'+b+'</b><small>'+c+'</small></div>'}
function sortA(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1}
function dropItem(x){return '<div class="it" data-go="dropped"><div class="av">↺</div><div class="bd"><b>'+(x.name?esc(x.name):'Anonymous visitor')+(x.sample?SB:LB)+'</b><small>'+svcName(x.service)+' · left at '+esc(x.stepName)+' · '+ago(x.t)+'</small></div><span class="st '+x.status+'">'+label(x.status)+'</span></div>'}
R.cal=function(){var mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7)+ui.wk*7);var end=new Date(mon);end.setDate(mon.getDate()+5);
  var A=appts().filter(function(a){return ui.prov==='all'||a.provider===ui.prov});
  var h='<div class="chips">'+[['all','All providers'],['tam','Tam Skopek'],['rory','Rory Skopek']].map(function(p){return '<button class="chip'+(ui.prov===p[0]?' on':'')+'" data-prov="'+p[0]+'">'+p[1]+'</button>'}).join('')+'</div>';
  h+='<div class="wk"><button data-wk="-1" aria-label="Previous week">‹</button><b>'+mon.toLocaleDateString('en-US',{month:'short',day:'numeric'})+' – '+end.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+'</b><button data-wk="1" aria-label="Next week">›</button></div><div class="cal">';
  for(var i=0;i<6;i++){var d=new Date(mon);d.setDate(mon.getDate()+i);var k=ymd(d),op=isOpen(d);var list=A.filter(function(a){return a.date===k}).sort(sortA);
    h+='<div class="day'+(op?'':' closed')+(k===ymd(new Date())?' today':'')+'"><h3><span>'+d.toLocaleDateString('en-US',{weekday:'short',month:'numeric',day:'numeric'})+'</span><span class="mut">'+(op?list.length||'':'Closed')+'</span></h3>'+list.map(function(a){return '<button class="ap '+a.provider+' '+a.status+'" data-ap="'+a.id+'"><b>'+fmtT(a.time)+'</b>'+esc(a.name)+(a.sample?' ·S':'')+'<br><span class="mut">'+svcName(a.service)+'</span></button>'}).join('')+'</div>'}
  return h+'</div><p class="mut" style="margin-top:12px;font-size:.8rem">Gold: Tam · Blue: Rory · “·S” marks sample appointments. Open days: Mon, Fri, 4th Sat · 9 AM – 3 PM.</p>'};
R.clients=function(){var m={};appts().forEach(function(a){var k=(a.email||a.name).toLowerCase();var c=m[k]||(m[k]={key:k,name:a.name,email:a.email,phone:a.phone,sample:a.sample,visits:[],svcs:{}});c.visits.push(a);c.svcs[svcName(a.service)]=1});
  if(!m['sample-patient']){var spi=patientInfo('sample-patient'),pa=portalAppts();m['sample-patient']={key:'sample-patient',name:spi.name,email:spi.email,phone:spi.phone,sample:true,visits:pa,svcs:{}};pa.forEach(function(a){m['sample-patient'].svcs[svcName(a.service)]=1})}
  var today=ymd(new Date()),q=ui.q.toLowerCase();var rows=Object.keys(m).map(function(k){return m[k]}).filter(function(c){return !q||(c.name+c.email+c.phone).toLowerCase().indexOf(q)>=0});
  rows.sort(function(a,b){if(a.key==='sample-patient')return -1;if(b.key==='sample-patient')return 1;return (a.sample===b.sample)?a.name.localeCompare(b.name):(a.sample?1:-1)});
  return '<input class="search" id="q" placeholder="Search clients" value="'+esc(ui.q)+'"><div class="panel"><h2>'+rows.length+' clients</h2><table class="tbl"><thead><tr><th>Client</th><th>Contact</th><th>Last visit</th><th>Next appointment</th><th>Services</th></tr></thead><tbody>'+rows.map(function(c){
    var past=c.visits.filter(function(v){return v.date<today&&v.status==='completed'}).sort(sortA).pop(),next=c.visits.filter(function(v){return v.date>=today&&v.status!=='cancelled'}).sort(sortA)[0];
    return '<tr><td><a href="#" data-pt="'+esc(c.key)+'"><b>'+esc(c.name)+'</b></a>'+(c.sample?SB:LB)+'</td><td>'+esc(c.email)+'<br><span class="mut">'+esc(c.phone)+'</span></td><td>'+(past?fmtD(past.date):'—')+'</td><td>'+(next?'<a href="#" data-ap="'+next.id+'">'+fmtD(next.date)+', '+fmtT(next.time)+'</a>':'—')+'</td><td>'+Object.keys(c.svcs).join(', ')+'</td></tr>'}).join('')+'</tbody></table></div>'};
R.leads=function(){var L=leads();return '<div class="panel"><h2>Leads inbox <span class="mut" style="font-weight:400;font-size:.85rem">Contact form and online booking</span></h2>'+(L.length?L.map(function(l){
  return '<div class="it" style="cursor:default;align-items:flex-start"><div class="av">'+initials(l.name)+'</div><div class="bd"><b>'+esc(l.name)+(l.sample?SB:LB)+'</b><small>'+esc(l.contact)+' · '+esc(l.topic)+' · '+esc(l.src)+' · '+ago(l.t)+'</small><p style="margin-top:4px;font-size:.88rem">'+esc(l.msg||'')+'</p><input class="note" data-note="'+l.id+'" data-live="'+(l.live?1:0)+'" placeholder="Add a note" value="'+esc(l.note||'')+'"></div><select class="ss" data-ls="'+l.id+'" data-live="'+(l.live?1:0)+'">'+['new','contacted','booked'].map(function(s){return '<option value="'+s+'"'+(l.status===s?' selected':'')+'>'+label(s)+'</option>'}).join('')+'</select></div>'}).join(''):'<div class="empty">No leads yet</div>')+'</div>'};
R.dropped=function(){var Dr=drops();return '<div class="panel"><h2>Visitors who started booking but didn’t finish</h2><p class="mut" style="font-size:.85rem;margin:-6px 0 10px">Captured automatically from the booking page, with the step they reached.</p>'+(Dr.length?'<table class="tbl"><thead><tr><th>Visitor</th><th>Picked</th><th>Left at</th><th>When</th><th>Status</th><th></th></tr></thead><tbody>'+Dr.map(function(x){
  return '<tr><td><b>'+(x.name?esc(x.name):'Anonymous')+'</b>'+(x.sample?SB:LB)+'<br><span class="mut">'+(esc(x.contact)||'no contact yet')+'</span></td><td>'+svcName(x.service)+(x.provider?' · '+provName(x.provider):'')+(x.date?'<br><span class="mut">'+fmtD(x.date)+(x.time?', '+fmtT(x.time):'')+'</span>':'')+'</td><td>Step '+x.step+' · '+esc(x.stepName)+'</td><td>'+ago(x.t)+'</td><td><span class="st '+x.status+'">'+label(x.status)+'</span></td><td><div class="acts">'+(x.status==='open'?'<button class="btn sm gold" data-dr="'+x.id+'" data-s="followed" data-live="'+(x.live?1:0)+'">Follow up</button>':'')+(x.status!=='recovered'?'<button class="btn sm" data-dr="'+x.id+'" data-s="recovered" data-live="'+(x.live?1:0)+'">Recovered</button>':'')+'</div></td></tr>'}).join('')+'</tbody></table>':'<div class="empty">No dropped bookings</div>')+'</div>'};
R.stats=function(){var d=db(),v=d.visits,ses={},pages={};v.forEach(function(x){ses[x.s]=1;pages[x.p]=(pages[x.p]||0)+1});
  var starts=d.dropped.length+d.bookings.length,done=d.bookings.length;var ns=Object.keys(ses).length;
  var h='<div class="panel"><h2>This browser '+LB+'</h2><div class="kpis" style="margin:0">'+kpi('Page views',v.length,'tracked on this device')+kpi('Visits',ns,'sessions')+kpi('Booking starts',starts,'reached step 2+')+kpi('Bookings completed',done,starts?Math.round(done/starts*100)+'% of starts':'—')+'</div>';
  var top=Object.keys(pages).sort(function(a,b){return pages[b]-pages[a]}).slice(0,6);
  h+=top.length?'<div style="margin-top:14px">'+top.map(function(p){return '<div class="fn"><span>'+esc(p)+'</span><div class="tr"><i style="width:'+Math.round(pages[p]/pages[top[0]]*100)+'%"></i></div><b>'+pages[p]+'</b></div>'}).join('')+'</div>':'';
  h+='</div><div class="grid2"><div class="panel"><h2>Daily visits · last 14 days '+SB+'</h2><div class="bars">'+SV.map(function(n,i){var dt=new Date();dt.setDate(dt.getDate()-13+i);return '<div style="height:'+Math.round(n/90*100)+'%;animation-delay:'+(i*40)+'ms" title="'+n+' visits (sample)"><span>'+dt.getDate()+'</span></div>'}).join('')+'</div><p class="mut" style="margin-top:28px;font-size:.8rem">Sample data for illustration.</p></div>';
  var F=[['Visits',812],['Viewed a service',356],['Started booking',118],['Picked a time',74],['Booked',49]];
  h+='<div class="panel"><h2>Booking funnel '+SB+'</h2><div class="funnel">'+F.map(function(f){return '<div class="fn"><span>'+f[0]+'</span><div class="tr"><i style="width:'+Math.round(f[1]/F[0][1]*100)+'%"></i></div><b>'+f[1]+'</b></div>'}).join('')+'</div><p class="mut" style="margin-top:12px;font-size:.8rem">Sample data. 69 visitors left mid-booking; the dropped bookings list helps win them back.</p></div></div>';
  var TS=[['Botox',34],['Filler',27],['Chemical Peel',18],['Weight Management',13],['Skin & Peptides',8]];
  h+='<div class="panel"><h2>Most viewed services '+SB+'</h2><div class="funnel">'+TS.map(function(f){return '<div class="fn"><span>'+f[0]+'</span><div class="tr"><i style="width:'+Math.round(f[1]/34*100)+'%"></i></div><b>'+f[1]+'%</b></div>'}).join('')+'</div></div>';
  return h};
var P=window.MA_PORTAL;
function pforms(){var d=db();return (d.pt&&d.pt.forms)||{}}
function portalAppts(){var d=db(),ap=(d.pt&&d.pt.apx)||{},o=[];
 d.bookings.forEach(function(b){o.push({id:b.id,live:true,date:b.date,time:b.time,service:b.service,provider:b.provider,status:b.status})});
 P.upcoming().forEach(function(u){var x=ap[u.id]||{};o.push({id:u.id,sample:true,date:x.date||u.date,time:x.time||u.time,service:u.service,provider:u.provider,status:x.status||u.status})});
 P.history().forEach(function(v){o.push({id:v.id,sample:true,date:v.date,time:v.time,service:v.service,provider:v.provider,status:'completed'})});return o}
function patientInfo(key){if(key==='sample-patient'){var pr=(db().pt&&db().pt.profile)||{};return {key:key,name:pr.name||P.patient.name,email:pr.email||P.patient.email,phone:pr.phone||P.patient.phone,sample:true,portal:true}}
 var m=null;appts().forEach(function(a){if(!m&&(a.email||a.name).toLowerCase()===key)m={key:key,name:a.name,email:a.email,phone:a.phone,sample:a.sample}});return m}
function patientAppts(key){if(key==='sample-patient')return portalAppts();return appts().filter(function(a){return (a.email||a.name).toLowerCase()===key})}
function derive(a){var df=P.defaults[a.service]||P.defaults.botox;return {id:a.id,date:a.date,time:a.time,service:a.service,provider:a.provider,areas:df.areas,products:df.products,notes:df.notes,sample:true}}
function patientHistory(key){var h=key==='sample-patient'?P.history():patientAppts(key).filter(function(a){return a.status==='completed'}).map(derive);return h.sort(function(a,b){return a.date<b.date?1:-1})}
function threadMsgs(key){var m=(db().messages||[]).filter(function(x){return x.pid===key});if(key==='sample-patient')m=P.seedMessages().concat(m);return m.sort(function(a,b){return a.t-b.t})}
function unreadFromPatients(){return (db().messages||[]).filter(function(m){return m.from==='patient'&&!m.read}).length}
function markPatientRead(key){var d=db(),ch=false;(d.messages||[]).forEach(function(m){if(m.pid===key&&m.from==='patient'&&!m.read){m.read=true;ch=true}});if(ch)MA.save(d)}
function threadHtml(key){var T=threadMsgs(key);return '<div class="chatA">'+T.map(function(m){return '<div class="bub '+(m.from==='patient'?'p':'c')+'">'+(m.topic&&m.from==='patient'?'<b class="tp">'+esc(m.topic)+'</b>':'')+esc(m.body)+'<small>'+(m.from==='patient'?'Patient':'Clinic')+(m.sample?' · Sample':'')+' · '+ago(m.t)+'</small></div>'}).join('')+'</div><div class="rbox"><textarea data-rbox="'+key+'" rows="2" placeholder="Reply to patient"></textarea><button class="btn gold sm" data-send="'+key+'">Send reply</button></div><p class="mut" style="font-size:.78rem;margin-top:6px">Saved in this browser. Nothing is sent to a real patient.</p>'}
function visitHtml(v){return '<div class="visit"><div class="vh"><b>'+svcName(v.service)+'</b>'+SB+'<span class="mut">'+fmtD(v.date)+', '+fmtT(v.time)+' · '+provName(v.provider)+'</span></div><div class="vc">'+v.areas.map(function(a){return '<span class="vchip">'+esc(a)+'</span>'}).join('')+'</div><table class="tbl" style="margin:4px 0"><thead><tr><th>Product</th><th>Units / amount</th></tr></thead><tbody>'+v.products.map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+esc(p.amount)+'</td></tr>'}).join('')+'</tbody></table><p class="mut" style="font-size:.85rem">'+esc(v.notes)+'</p></div>'}
R.patient=function(){var key=ui.pid||'sample-patient',p=patientInfo(key);if(!p)return '<div class="empty">Patient not found.</div>';var unr=threadMsgs(key).filter(function(m){return m.from==='patient'&&!m.read}).length;markPatientRead(key);
 var A=patientAppts(key).sort(function(a,b){return (b.date+b.time)<(a.date+a.time)?-1:1}),H=patientHistory(key),F=pforms(),isP=key==='sample-patient',today=ymd(new Date());
 var up=A.filter(function(a){return a.date>=today&&a.status!=='cancelled'&&a.status!=='completed'}).length,done=isP?P.forms.filter(function(f){return F[f.id]&&F[f.id].done}).length:0;
 var h='<button class="btn sm" data-pback="1" style="margin-bottom:12px">‹ All clients</button><div class="panel"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="av" style="width:54px;height:54px;font-size:1.1rem">'+initials(p.name)+'</div><div style="flex:1;min-width:180px"><h2 style="margin:0">'+esc(p.name)+(p.sample?SB:LB)+(p.portal?'<span class="live">PORTAL DEMO PATIENT</span>':'')+'</h2><span class="mut">'+esc(p.email)+' · '+esc(p.phone)+'</span></div></div></div>';
 h+='<div class="kpis"><div class="kpi"><span>Visits</span><b>'+H.length+'</b><small>treatment history</small></div><div class="kpi"><span>Upcoming</span><b>'+up+'</b><small>appointments</small></div><div class="kpi"><span>Forms</span><b>'+done+'/'+P.forms.length+'</b><small>'+(isP?'complete':'not started (sample)')+'</small></div><div class="kpi"><span>New messages</span><b>'+unr+'</b><small>from patient</small></div></div>';
 h+='<div class="grid2"><div><div class="panel"><h2>Appointments</h2><div class="list">'+(A.map(function(a){return '<div class="it" style="cursor:default"><div class="tm">'+fmtT(a.time)+'<small>'+fmtD(a.date)+'</small></div><div class="bd"><b>'+svcName(a.service)+(a.live?LB:SB)+'</b><small>'+provName(a.provider)+'</small></div><span class="st '+a.status+'">'+label(a.status)+'</span></div>'}).join('')||'<div class="empty">No appointments</div>')+'</div></div>';
 h+='<div class="panel"><h2>Treatment history '+SB+'</h2>'+(H.map(visitHtml).join('')||'<div class="empty">No completed visits yet</div>')+'</div></div>';
 h+='<div><div class="panel"><h2>Forms status</h2>'+P.forms.map(function(f){var s=isP?F[f.id]:null,ok=s&&s.done;return '<div class="it" style="cursor:default"><div class="bd"><b>'+f.title+'</b><small>'+(ok?'Completed '+new Date(s.t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'Not started')+'</small></div><span class="st '+(ok?'completed':'requested')+'">'+(ok?'Complete':'Open')+'</span></div>'}).join('')+'</div>';
 h+='<div class="panel"><h2>Messages</h2>'+threadHtml(key)+'</div></div></div>';
 return h};
R.msgs=function(){var keys={'sample-patient':1};(db().messages||[]).forEach(function(m){keys[m.pid]=1});var h='';
 Object.keys(keys).forEach(function(k){var p=patientInfo(k)||{name:k};markPatientRead(k);h+='<div class="panel"><h2>'+esc(p.name)+(p.sample?SB:LB)+'<a href="#" class="r btn sm" data-pt="'+k+'">Open patient</a></h2>'+threadHtml(k)+'</div>'});return h};
function bindX(){
 V.querySelectorAll('[data-pt]').forEach(function(b){b.onclick=function(e){e.preventDefault();ui.pid=b.dataset.pt;ui.tab='patient';render();window.scrollTo(0,0)}});
 V.querySelectorAll('[data-pback]').forEach(function(b){b.onclick=function(){ui.tab='clients';render()}});
 V.querySelectorAll('[data-send]').forEach(function(b){b.onclick=function(){var k=b.dataset.send,ta=V.querySelector('[data-rbox="'+k+'"]'),t=ta.value.trim();if(!t)return;var d=db();d.messages=d.messages||[];d.messages.push({id:'M'+Date.now(),pid:k,from:'clinic',t:Date.now(),topic:'Reply',body:t,read:true,pread:false});MA.save(d);toast('Reply saved');render()}});
 counts()}
function openAp(id){var a=appts().filter(function(x){return x.id===id})[0];if(!a)return;var M=document.getElementById('modal');
  document.getElementById('mcard').innerHTML='<h3>'+esc(a.name)+(a.sample?SB:LB)+'</h3><div class="kv"><span>Service</span><b>'+svcName(a.service)+'</b><span>Provider</span><b>'+provName(a.provider)+(a.pref==='any'?' (no preference)':'')+'</b><span>When</span><b>'+fmtD(a.date)+', '+fmtT(a.time)+'</b><span>Email</span><b>'+esc(a.email)+'</b><span>Phone</span><b>'+esc(a.phone)+'</b><span>Client</span><b>'+(a.ctype==='returning'?'Returning':'New')+'</b><span>Source</span><b>'+esc(a.src||'')+'</b>'+(a.note?'<span>Note</span><b>'+esc(a.note)+'</b>':'')+'<span>Status</span><b><span class="st '+a.status+'">'+label(a.status)+'</span></b></div><div class="acts">'+
  [['confirmed','Confirm'],['completed','Completed'],['noshow','No-show'],['cancelled','Cancel']].map(function(s){return '<button class="btn sm'+(s[0]==='confirmed'?' gold':'')+'" data-as="'+s[0]+'">'+s[1]+'</button>'}).join('')+'<button class="btn sm" data-close style="margin-left:auto">Close</button></div>';
  M.hidden=false;M.onclick=function(e){if(e.target===M||e.target.hasAttribute('data-close'))M.hidden=true;var s=e.target.getAttribute('data-as');if(s){if(a.live)saveLive('bookings',a.id,{status:s});else setSx(a.id,{status:s});M.hidden=true;toast('Marked '+label(s).toLowerCase());render()}}}
function bind(){bind0();bindX()}
function bind0(){
  V.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(e){e.preventDefault();ui.tab=b.dataset.go;render()}});
  V.querySelectorAll('[data-ap]').forEach(function(b){b.onclick=function(e){e.preventDefault();e.stopPropagation();openAp(b.dataset.ap)}});
  V.querySelectorAll('[data-prov]').forEach(function(b){b.onclick=function(){ui.prov=b.dataset.prov;render()}});
  V.querySelectorAll('[data-wk]').forEach(function(b){b.onclick=function(){ui.wk+=+b.dataset.wk;render()}});
  var q=document.getElementById('q');if(q)q.oninput=function(){ui.q=q.value;var p=q.selectionStart;render();var n=document.getElementById('q');n.focus();n.setSelectionRange(p,p)};
  V.querySelectorAll('[data-ls]').forEach(function(s){s.onchange=function(){if(s.dataset.live==='1')saveLive('leads',s.dataset.ls,{status:s.value});else setSx(s.dataset.ls,{status:s.value});toast('Lead updated');counts()}});
  V.querySelectorAll('[data-note]').forEach(function(s){s.onchange=function(){if(s.dataset.live==='1')saveLive('leads',s.dataset.note,{note:s.value});else setSx(s.dataset.note,{note:s.value});toast('Note saved')}});
  V.querySelectorAll('[data-dr]').forEach(function(b){b.onclick=function(){if(b.dataset.live==='1')saveLive('dropped',b.dataset.dr,{status:b.dataset.s});else setSx(b.dataset.dr,{status:b.dataset.s});toast(b.dataset.s==='followed'?'Marked as followed up':'Marked as recovered');render()}});
}
document.querySelectorAll('#tabs button').forEach(function(b){b.onclick=function(){ui.tab=b.dataset.tab;document.getElementById('side').classList.remove('open');render();window.scrollTo(0,0)}});
document.getElementById('mb').onclick=function(e){e.stopPropagation();document.getElementById('side').classList.toggle('open')};
document.addEventListener('click',function(e){var s=document.getElementById('side');if(s.classList.contains('open')&&!s.contains(e.target))s.classList.remove('open')});
document.getElementById('reset').onclick=function(){if(window.confirm('Reset all demo bookings, leads and changes in this browser?')){localStorage.removeItem(MA.KEY);toast('Demo reset');render()}};
function show(){document.getElementById('login').hidden=true;document.getElementById('app').hidden=false;render()}
document.getElementById('out').onclick=function(){sessionStorage.removeItem(AK);location.reload()};
document.getElementById('lf').onsubmit=function(e){e.preventDefault();var f=e.target;if(f.email.value.trim().toLowerCase()==='admin@example.com'&&f.pw.value==='demo'){sessionStorage.setItem(AK,'1');show()}else document.getElementById('lerr').classList.add('show')};
if(sessionStorage.getItem(AK)==='1')show();
window.addEventListener('storage',function(){if(!document.getElementById('app').hidden)render()});
})();

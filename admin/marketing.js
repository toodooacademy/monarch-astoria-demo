/* Owner backend: grouped navigation + Marketing (SEO & Analytics, Social Media / Direct Meta) + Landing Pages (Portfolio, Journal) */
(function(){
'use strict';
var C=window.MA&&MA.c; if(!C)return;
var KEY='ma_demo_v1';
function load(){var d=MA.load();return d}
function save(d){MA.save(d)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2000)}
var V=document.getElementById('view');
var modal=document.getElementById('modal'),mcard=document.getElementById('mcard');
function closeM(){modal.hidden=true;mcard.innerHTML='';mcard.classList.remove('wide')}
function uid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
var I={
 cal:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 form:'<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5M9 11l2 2 4-4M9 17h6"/></svg>',
 bell:'<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
 mail:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/></svg>',
 undo:'<svg viewBox="0 0 24 24"><path d="M4 10h10a5 5 0 0 1 0 10h-3"/><path d="M8 6l-4 4 4 4"/></svg>',
 spark:'<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
 clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 crown:'<svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 10H4.8z"/></svg>',
 card:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/></svg>',
 tag:'<svg viewBox="0 0 24 24"><path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>',
 search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
 share:'<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6"/></svg>',
 video:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="14" rx="3"/><path d="M16 10l5-3v10l-5-3z"/></svg>',
 book:'<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/></svg>',
 chev:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
 users:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 19a5 5 0 0 1 5-4.5"/></svg>',
 shield:'<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9.5 12l2 2 3.5-3.5"/></svg>'
};
var GROUPS=[
 ['Clinic',[['appts','Appointments','cal'],['clients','Master Client Database','users'],['forms','Client forms','form'],['remind','Form reminders','bell'],['inq','Client inquiries','mail'],['drop','Unfinished bookings','undo'],['security','Security & Access','shield']]],
 ['Services & Billing',[['treat','Treatments','spark'],['hours','Hours & availability','clock'],['member','Memberships','crown'],['pay','Payments & deposits','card']]],
 ['Marketing',[['promos','Promotions','tag'],['seo','SEO & Analytics','search'],['social','Social Media','share']]],
 ['Landing Pages',[['portfolio','Before & After Portfolio','video'],['journal','Journal','book']]]
];
var LABEL={};GROUPS.forEach(function(g){g[1].forEach(function(t){LABEL[t[0]]=t[1]})});
LABEL.clients='Master Client Database';LABEL.security='Security & Access';LABEL.forms='Client Forms';LABEL.seo='Analytics & Earnings';LABEL.social='Social Media';LABEL.portfolio='Before & After Portfolio';LABEL.journal='Journal';
function curTab(){var b=document.querySelector('#tabs button.on');return b?b.dataset.tab:'appts'}
function buildNav(){
  var nav=document.getElementById('tabs');if(!nav||nav.dataset.grouped)return;
  var old={},savedOld=[];nav.querySelectorAll('button[data-tab]').forEach(function(b){old[b.dataset.tab]=b;savedOld.push(b)});window.__maOldTabs=savedOld;
  var collapsed={};try{collapsed=JSON.parse(localStorage.getItem('ma_admin_groups')||'{}')}catch(e){}
  var h='';
  GROUPS.forEach(function(g,gi){
    h+='<div class="nav-grp'+(collapsed[g[0]]?' closed':'')+'" data-grp="'+esc(g[0])+'"><button type="button" class="nav-grp-h" aria-expanded="'+(collapsed[g[0]]?'false':'true')+'"><span>'+esc(g[0])+'</span>'+I.chev+'</button><div class="nav-grp-b">';
    g[1].forEach(function(t){var cnt=old[t[0]]?old[t[0]].querySelector('.cnt'):null;
      h+='<button type="button" data-tab="'+t[0]+'"><i class="ni">'+I[t[2]]+'</i><span class="nl">'+esc(LABEL[t[0]])+'</span>'+(cnt?'<span class="cnt" id="'+cnt.id+'"></span>':'')+'</button>'});
    h+='</div></div>'});
  nav.innerHTML=h;nav.dataset.grouped='1';
  nav.querySelectorAll('button[data-tab]').forEach(function(b){b.onclick=function(){show(b.dataset.tab);document.getElementById('side').classList.remove('open')}});
  nav.querySelectorAll('.nav-grp-h').forEach(function(b){b.onclick=function(){var g=b.parentNode;g.classList.toggle('closed');b.setAttribute('aria-expanded',g.classList.contains('closed')?'false':'true');
    try{var c=JSON.parse(localStorage.getItem('ma_admin_groups')||'{}');c[g.dataset.grp]=g.classList.contains('closed');localStorage.setItem('ma_admin_groups',JSON.stringify(c))}catch(e){}}});
}
var custom=null;
function markOn(tab){document.querySelectorAll('#tabs button[data-tab]').forEach(function(b){b.classList.toggle('on',b.dataset.tab===tab)});
  var g=document.querySelector('#tabs button[data-tab="'+tab+'"]');if(g){var grp=g.closest('.nav-grp');if(grp)grp.classList.remove('closed')}
  document.getElementById('title').textContent=LABEL[tab]||tab;}
function show(tab){
  if(R_CUSTOM[tab]){custom=tab;try{sessionStorage.setItem('ma_admin_custom',tab)}catch(e){}
    markOn(tab);V.innerHTML=R_CUSTOM[tab]();bindCustom();window.scrollTo(0,0);return}
  custom=null;try{sessionStorage.removeItem('ma_admin_custom')}catch(e){}
  var b=document.querySelector('#tabs button[data-tab="'+tab+'"]');
  // delegate to original handler by temporarily dispatching: original listeners were on old buttons, so call render path via stored original
  if(origShow){origShow(tab)}
  markOn(tab);
}
var origShow=null;
// hook: original buttons replaced; replicate original behavior by setting ui through a click on a hidden proxy
var proxy=document.createElement('div');proxy.hidden=true;document.body.appendChild(proxy);
['appts','treat','hours','inq','drop','promos','member','pay','forms','remind'].forEach(function(t){var b=document.createElement('button');b.dataset.tab=t;proxy.appendChild(b)});
// original admin.js bound listeners on the old buttons which are now detached; re-dispatch through them
function captureOriginal(){
  // The old buttons were removed; recreate listeners by invoking admin's own click logic is not exported.
}
// Instead: use the detached old buttons if we saved them.
var savedOld=window.__maOldTabs||[];
origShow=function(tab){savedOld=window.__maOldTabs||savedOld;for(var i=0;i<savedOld.length;i++)if(savedOld[i].dataset.tab===tab){savedOld[i].click();return}};

var R_CUSTOM={};
/* ================= SEO & Analytics ================= */
function srcClass(s){return 'src-'+String(s||'Direct').toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'')}
function srcPill(s){return '<span class="src-pill '+srcClass(s)+'">'+esc(s||'Direct')+'</span>'}
function fmtDT(t){return new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
var PAGES=['/','/services/','/about/','/portfolio/','/journal/','/reviews/','/contact/','/book/','/portal/'];
function analytics(){var d=load();var V=(d.visits||[]).map(function(v){if(v.path)return v;var p=v.p||'/';p=p.replace(/index\.html$/,'');if(p.charAt(0)!=='/')p='/'+p;return {t:v.t,path:p,source:v.ref==='link'?'Referral':'Direct',campaign:'',landing:p}});return {visits:V,leads:(d.capLeads||[]),bookings:d.bookings||[]}}
R_CUSTOM.clients=function(){return window.MACRM?window.MACRM.renderClients():'<div class="panel">Loading client database...</div>'};
R_CUSTOM.security=function(){return window.MACRM?window.MACRM.renderSecurity():'<div class="panel">Loading security settings...</div>'};
R_CUSTOM.seo=function(){
  var S=C.seo(),A=analytics(),V0=A.visits,L=A.leads;
  var bySrc={};V0.forEach(function(v){var k=v.source||'Direct';if(v.campaign)k=k+' · '+v.campaign;bySrc[k]=(bySrc[k]||0)+1});
  var srcRows=Object.keys(bySrc).map(function(k){return [k,bySrc[k]]}).sort(function(a,b){return b[1]-a[1]});
  var top=srcRows.length?srcRows[0][0]:'—', max=srcRows.length?srcRows[0][1]:1;
  var partial=L.filter(function(l){return l.stage==='Partial fill'}).length;
  var h=(window.MACRM?window.MACRM.renderEarningsAndTop20():'')+'<div class="kpis mk-kpis"><div class="kpi"><span>Total page visits</span><b>'+V0.length+'</b><small>Recorded in this browser</small></div>'+
   '<div class="kpi"><span>Top source</span><b class="kpi-src">'+esc(top)+'</b><small>'+(srcRows.length?srcRows[0][1]+' visits':'No visits yet')+'</small></div>'+
   '<div class="kpi"><span>Captured leads (all pages)</span><b>'+L.length+'</b><small>Forms, partial fills & promos</small></div>'+
   '<div class="kpi"><span>Partial fills caught</span><b>'+partial+'</b><small>Left before submitting</small></div></div>';
  h+='<div class="grid2"><div class="panel"><h2>Traffic sources</h2>'+(srcRows.length?'<div class="bars">'+srcRows.map(function(r){return '<div class="bar-row"><span class="bar-l">'+esc(r[0])+'</span><span class="bar-t"><i style="width:'+Math.round(r[1]/max*100)+'%"></i></span><b>'+r[1]+'</b></div>'}).join('')+'</div>':'<div class="empty">No visits recorded yet. Try opening the site with ?utm_source=instagram</div>')+'</div>';
  var rows=PAGES.map(function(p){var v=V0.filter(function(x){return x.path===p}).length;var l=L.filter(function(x){return (x.page||'').indexOf(p)===0&&(p!=='/'||x.page!=='/book/')}).length;
    if(p==='/')l=L.filter(function(x){return x.page==='/ (promo popup)'}).length;
    return '<tr><td>'+esc(p==='/reviews/'?'/reviews/ (Questions)':p)+'</td><td>'+v+'</td><td>'+l+'</td><td>'+(v?Math.round(l/v*100)+'%':'—')+'</td></tr>'});
  h+='<div class="panel"><h2>Page-by-page performance</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Page</th><th>Visits</th><th>Leads</th><th>Conversion</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div></div></div>';
  h+='<div class="panel"><h2>Recent visitors & partial-fill leads <span class="cnt2">'+L.length+'</span></h2><div class="list">'+(L.slice(0,40).map(function(l){
    return '<div class="it lead-it"><div class="av">'+esc(((l.name||l.email||l.phone||'?')[0]||'?').toUpperCase())+'</div><div class="bd"><b>'+esc(l.name||l.email||l.phone||'Visitor')+'</b><small>'+esc([l.email,l.phone].filter(Boolean).join(' · '))+'</small><small>'+esc(l.page||'')+(l.interest?' · '+esc(l.interest):'')+' · landed on '+esc(l.landing||'/')+' · '+fmtDT(l.t)+'</small></div>'+
      srcPill(l.source)+'<span class="st-pill2 '+srcClass(l.stage)+'">'+esc(l.stage||'Partial fill')+'</span>'+
      '<select class="ss" data-clstat="'+esc(l.id)+'">'+[['new','New'],['contacted','Contacted'],['booked','Booked']].map(function(s){return '<option value="'+s[0]+'"'+((l.status||'new')===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select></div>'}).join('')||'<div class="empty">No captured leads yet. Partial fills from booking, contact and promo forms appear here.</div>')+'</div></div>';
  // SEO settings
  h+='<div class="panel"><h2>SEO settings</h2><div class="fgrid">'+Object.keys(S.pages).map(function(k){return '<label class="fl">'+esc(S.pages[k].label)+' page title<input data-seo-title="'+k+'" value="'+esc(S.pages[k].title)+'"></label>'}).join('')+'</div>'+
   '<label class="fl">Meta description<textarea data-seo-desc rows="2">'+esc(S.description||'')+'</textarea></label>'+
   '<div class="fl">Target keywords (La Mesa / San Diego)<div class="kw-list" id="kwList">'+S.keywords.map(function(k,i){return '<span class="kw"><input data-kw="'+i+'" value="'+esc(k)+'"><button type="button" data-kwdel="'+i+'" aria-label="Remove keyword">×</button></span>'}).join('')+'</div>'+
   '<div class="kw-add"><input id="kwNew" placeholder="Add a keyword"><button type="button" class="btn sm" id="kwAdd">+ Add</button></div></div>'+
   '<label class="fl">Google Business Profile review link<input data-seo-review value="'+esc(S.reviewLink||'')+'"></label>'+
   '<div class="macts"><button class="btn gold" id="seoSave">Save SEO</button><a class="btn sm" target="_blank" rel="noopener" href="'+esc(S.reviewLink||C.GMAPS)+'">Open Google reviews ↗</a></div></div>';
  return h};
function collectSeo(){var S=C.seo();
  V.querySelectorAll('[data-seo-title]').forEach(function(i){S.pages[i.dataset.seoTitle].title=i.value.trim()});
  var ds=V.querySelector('[data-seo-desc]');if(ds)S.description=ds.value.trim();
  var kw=[];V.querySelectorAll('[data-kw]').forEach(function(i){if(i.value.trim())kw.push(i.value.trim())});S.keywords=kw;
  var rl=V.querySelector('[data-seo-review]');if(rl)S.reviewLink=rl.value.trim();
  return S}

/* ================= Social Media + Direct Meta ================= */
var PLAT=['Instagram','Facebook','Instagram + Facebook','TikTok'];
var FORMATS=['Reel / Video','Photo Post','Carousel','Before & After'];
var STATUS=['Idea','Draft','Scheduled','Published'];
var IMGS=['botox','filler','peel','skin','consult','treatment','questions','hero-tam-rory','tam','rory'];
function pill(s){return '<span class="sp-st st-'+String(s).toLowerCase()+'">'+esc(s)+'</span>'}
function fmtWhen(p){if(!p.date)return 'No date';var d=new Date(p.date+(p.time?'T'+p.time:'T00:00'));return isNaN(d)?p.date:d.toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',...(p.time?{hour:'numeric',minute:'2-digit'}:{})})}
var editPost=null, schedView='queue';
function metaCards(){var M=C.meta(),ready=!!M.endpoint;
  function card(kind,name,sub){return '<div class="meta-card"><div class="meta-ic '+kind+'">'+(kind==='fb'?'<svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v6h4v-6h3l.5-4h-3.5V9c0-.6.4-1 1-1z"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#fff"/></svg>')+'</div><div class="bd"><b>'+esc(name)+'</b><small>'+esc(sub)+'</small></div><span class="conn '+(ready?'ready':'')+'">'+(ready?'Ready for live sync':'Not connected')+'</span></div>'}
  return '<div class="panel meta-panel"><div class="pe-head"><h2>Direct Meta connection</h2><button class="btn gold sm" id="metaOpen">Connect with Meta</button></div><div class="meta-grid">'+
    card('fb','Facebook Page',M.pageName||'Monarch Astoria Aesthetics')+card('ig','Instagram Business',M.igHandle?('@'+M.igHandle.replace(/^@/,'')):'Linked via Meta')+'</div>'+
    '<p class="mut small meta-note">'+(ready?'Publishing endpoint configured. Scheduled posts are sent to your live backend when you choose “Send to Meta”.':'Scheduling works here now. Auto-publishing starts once your live backend endpoint is added.')+'</p></div>'}
function scheduler(posts){
  var tpls=C.social();
  var h='<div class="panel"><h2>Post & Reel scheduler</h2><div class="fgrid">'+
   '<label class="fl">Destination<select id="scPlat">'+PLAT.map(function(p){return '<option>'+p+'</option>'}).join('')+'</select></label>'+
   '<label class="fl">Format<select id="scFmt">'+FORMATS.map(function(p){return '<option>'+p+'</option>'}).join('')+'</select></label>'+
   '<label class="fl">Date<input type="date" id="scDate"></label><label class="fl">Time<input type="time" id="scTime" value="10:00"></label></div>'+
   '<div class="fl">Media<div class="media-pick" id="mediaPick">'+IMGS.map(function(im,i){return '<button type="button" class="mp'+(i===0?' on':'')+'" data-img="'+im+'"><img src="../assets/img/'+im+'.jpg" alt="'+im+'"></button>'}).join('')+'</div><input id="scMediaUrl" placeholder="Or paste a photo / video URL"></div>'+
   '<label class="fl">Hook / headline<input id="scHook" placeholder="Short headline"></label>'+
   '<label class="fl">Caption & hashtags<textarea id="scCap" rows="3" placeholder="Write your caption"></textarea></label>'+
   '<div class="tpl-row"><span class="mut small">Quick-insert template:</span>'+tpls.slice(0,6).map(function(t){return '<button type="button" class="chip tpl" data-tpl="'+esc(t.id)+'">'+esc(t.hook.length>34?t.hook.slice(0,32)+'…':t.hook)+'</button>'}).join('')+'</div>'+
   '<div class="macts"><button class="btn gold" id="scSchedule">Schedule Post</button><button class="btn" id="scDraft">Save as Draft</button></div></div>';
  return h}
function queue(posts){
  var list=posts.slice().sort(function(a,b){return ((a.date||'9999')+(a.time||''))<((b.date||'9999')+(b.time||''))?-1:1});
  var h='<div class="panel"><div class="pe-head"><h2>Scheduled queue & content plan <span class="cnt2">'+posts.length+'</span></h2><div class="seg sm-seg"><button type="button" data-sv="queue" class="'+(schedView==='queue'?'on':'')+'">Queue</button><button type="button" data-sv="cal" class="'+(schedView==='cal'?'on':'')+'">Calendar</button></div></div>';
  if(schedView==='cal'){h+=calendar(posts)}
  h+='<div class="sp-list">'+list.map(function(p){return '<div class="sp-row" data-sp="'+esc(p.id)+'">'+(p.media&&IMGS.indexOf(p.media)>=0?'<img class="sp-thumb" src="../assets/img/'+esc(p.media)+'.jpg" alt="">':'<div class="sp-thumb ph">▶</div>')+
    '<div class="bd"><div class="sp-top"><span class="plat-pill">'+esc(p.platform)+'</span><span class="fmt-pill">'+esc(p.format||'Photo Post')+'</span>'+pill(p.status||'Idea')+'</div><b>'+esc(p.hook||'(no headline)')+'</b><small>'+esc((p.caption||'').slice(0,120))+'</small><small class="sp-when">'+esc(fmtWhen(p))+(p.mediaNote?' · '+esc(p.mediaNote):'')+(p.dispatch?' · '+esc(p.dispatch):'')+'</small></div>'+
    '<div class="sp-acts"><button class="btn sm" data-spedit="'+esc(p.id)+'">Edit</button><button class="btn sm" data-spresched="'+esc(p.id)+'">Reschedule</button><button class="btn sm" data-spdup="'+esc(p.id)+'">Duplicate</button>'+
    (p.status!=='Published'?'<button class="btn sm gold" data-spsend="'+esc(p.id)+'">Send to Meta / Mark Published</button>':'')+'<button class="btn sm danger" data-spdel="'+esc(p.id)+'">Delete</button></div></div>'}).join('')+'</div>'+
    '<div class="macts"><button class="btn sm" id="spNew">+ Add post idea</button></div></div>';
  return h}
function calendar(posts){var now=new Date(),y=now.getFullYear(),m=now.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
  var h='<div class="cal-h">'+now.toLocaleDateString('en-US',{month:'long',year:'numeric'})+'</div><div class="cal">'+['S','M','T','W','T','F','S'].map(function(d){return '<div class="cal-d hd">'+d+'</div>'}).join('');
  for(var i=0;i<first;i++)h+='<div class="cal-d empty-d"></div>';
  for(var dd=1;dd<=days;dd++){var key=y+'-'+String(m+1).padStart(2,'0')+'-'+String(dd).padStart(2,'0');var ps=posts.filter(function(p){return p.date===key});
    h+='<div class="cal-d'+(dd===now.getDate()?' today':'')+'"><span>'+dd+'</span>'+ps.map(function(p){return '<i class="cal-p st-'+String(p.status||'idea').toLowerCase()+'" title="'+esc(p.hook)+'">'+esc((p.time?p.time+' ':'')+(p.platform||''))+'</i>'}).join('')+'</div>'}
  return h+'</div>'}
function postForm(p){p=p||{};
  return '<div class="mh"><h2>'+(p.id?'Edit post':'New post')+'</h2><button class="mx" data-close aria-label="Close">×</button></div><div class="fgrid">'+
   '<label class="fl">Platform<select id="pePlat">'+PLAT.map(function(x){return '<option'+(p.platform===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label>'+
   '<label class="fl">Format<select id="peFmt">'+FORMATS.map(function(x){return '<option'+(p.format===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label>'+
   '<label class="fl">Status<select id="peStatus">'+STATUS.concat(['Posted']).filter(function(x,i,a){return a.indexOf(x)===i}).map(function(x){return '<option'+(p.status===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label>'+
   '<label class="fl">Date<input type="date" id="peDate" value="'+esc(p.date||'')+'"></label><label class="fl">Time<input type="time" id="peTime" value="'+esc(p.time||'')+'"></label>'+
   '<label class="fl">Clinic photo<select id="peMedia">'+IMGS.map(function(x){return '<option'+(p.media===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label></div>'+
   '<label class="fl">Media URL (optional)<input id="peUrl" value="'+esc(p.mediaUrl||'')+'"></label>'+
   '<label class="fl">Hook / headline<input id="peHook" value="'+esc(p.hook||'')+'"></label>'+
   '<label class="fl">Caption & hashtags<textarea id="peCap" rows="4">'+esc(p.caption||'')+'</textarea></label>'+
   '<label class="fl">Video / photo note<input id="peNote" value="'+esc(p.mediaNote||'')+'"></label>'+
   '<div class="macts"><button class="btn gold" id="peSave" data-id="'+esc(p.id||'')+'">Save</button>'+(p.id?'<button class="btn danger" data-spdel="'+esc(p.id)+'">Delete</button>':'')+'</div>'}
R_CUSTOM.social=function(){var P=C.social();return metaCards()+scheduler(P)+queue(P)};
function openMeta(){var M=C.meta();mcard.classList.add('wide');
  mcard.innerHTML='<div class="mh"><h2>Connect with Meta</h2><button class="mx" data-close aria-label="Close">×</button></div>'+
   '<div class="fgrid"><label class="fl">Meta App ID<input id="mtApp" value="'+esc(M.appId)+'" inputmode="numeric"></label><label class="fl">Facebook Page name<input id="mtPage" value="'+esc(M.pageName)+'"></label>'+
   '<label class="fl">Facebook Page ID<input id="mtPageId" value="'+esc(M.pageId)+'"></label><label class="fl">Instagram Business handle<input id="mtIg" value="'+esc(M.igHandle)+'" placeholder="@yourpractice"></label>'+
   '<label class="fl">Instagram Business ID<input id="mtIgId" value="'+esc(M.igId)+'"></label>'+
   '<label class="fl">Live backend OAuth / publishing endpoint<input id="mtEnd" type="url" value="'+esc(M.endpoint)+'" placeholder="https://api.monarchastoria.com/meta/publish"></label></div>'+
   '<div class="fl">Required Meta Graph API permissions<div class="scope-row">'+['pages_manage_posts','pages_read_engagement','instagram_basic','instagram_content_publish'].map(function(s){return '<span class="scope">'+s+'</span>'}).join('')+'</div></div>'+
   '<div class="meta-safe">Tokens and the Meta App Secret stay on your live server, never in this browser.</div>'+
   '<details class="meta-spec"><summary>Server setup reference</summary><p class="mut small">The repo includes <code>server/meta-publisher-worker.mjs</code>: Meta OAuth callback, Facebook Page <code>/feed</code> & <code>/photos</code>, Instagram <code>/media</code> + <code>/media_publish</code>, and a scheduled-post runner.</p></details>'+
   '<div class="macts"><button class="btn gold" id="mtSave">Save connection</button>'+(M.endpoint?'<button class="btn" id="mtClear">Disconnect</button>':'')+'</div>';
  modal.hidden=false;mcard.querySelector('[data-close]').onclick=closeM;
  document.getElementById('mtSave').onclick=function(){var v=function(id){return document.getElementById(id).value.trim()};
    C.saveMeta({appId:v('mtApp'),pageName:v('mtPage')||'Monarch Astoria Aesthetics',pageId:v('mtPageId'),igHandle:v('mtIg'),igId:v('mtIgId'),endpoint:v('mtEnd')});closeM();toast('Saved ✓');show('social')};
  var cl=document.getElementById('mtClear');if(cl)cl.onclick=function(){var M2=C.meta();M2.endpoint='';C.saveMeta(M2);closeM();toast('Saved ✓');show('social')};
}
function sendToMeta(id){var P=C.social(),p=P.filter(function(x){return x.id===id})[0];if(!p)return;var M=C.meta();
  function done(msg){P.forEach(function(x){if(x.id===id){x.status='Published';x.dispatch=msg;x.publishedAt=Date.now()}});C.saveSocial(P);toast(msg);show('social')}
  if(!M.endpoint){done('Marked published (Meta not connected)');return}
  var payload={id:p.id,platform:p.platform,format:p.format,caption:((p.hook?p.hook+'\n\n':'')+(p.caption||'')),media_url:p.mediaUrl||'',scheduled_for:(p.date||'')+(p.time?'T'+p.time:''),page_id:M.pageId,ig_user_id:M.igId};
  p.dispatch='Sending…';
  fetch(M.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);done('Sent to Meta backend')}).catch(function(e){var P2=C.social();P2.forEach(function(x){if(x.id===id)x.dispatch='Backend error: '+e.message});C.saveSocial(P2);toast('Could not reach backend');show('social')});
}

/* ================= Portfolio manager ================= */
var editPf=null;
R_CUSTOM.portfolio=function(){var P=C.portfolio();
  var h='<div class="panel"><div class="pe-head"><h2>Portfolio videos <span class="cnt2">'+P.length+'</span></h2><div class="macts" style="margin:0"><a class="btn sm" target="_blank" rel="noopener" href="../portfolio/">View live page ↗</a><button class="btn gold sm" id="pfNew">+ Add video</button></div></div><div class="sp-list">'+
   P.map(function(p){if(editPf===p.id)return pfForm(p);
    return '<div class="sp-row'+(p.visible===false?' off':'')+'"><img class="sp-thumb" src="../assets/img/'+esc(p.img||'consult')+'.jpg" alt=""><div class="bd"><div class="sp-top"><span class="fmt-pill">'+esc((C.CATS.filter(function(c){return c[0]===p.cat})[0]||['',p.cat])[1])+'</span>'+(p.video?'<span class="plat-pill">Video link</span>':'<span class="plat-pill">Photo preview</span>')+'</div><b>'+esc(p.title)+'</b><small>'+esc(p.caption||'')+'</small></div>'+
     '<label class="sw"><input type="checkbox" data-pfvis="'+esc(p.id)+'"'+(p.visible!==false?' checked':'')+'><span></span><em>'+(p.visible===false?'Hidden':'Visible')+'</em></label><button class="btn sm" data-pfedit="'+esc(p.id)+'">Edit</button></div>'}).join('')+'</div>'+(editPf==='new'?pfForm({}):'')+'</div>';
  return h};
function pfForm(p){return '<div class="svc-edit" id="pfEdit"><div class="fgrid"><label class="fl">Title<input id="pfTitle" value="'+esc(p.title||'')+'"></label>'+
  '<label class="fl">Treatment category<select id="pfCat">'+C.CATS.map(function(c){return '<option value="'+c[0]+'"'+(p.cat===c[0]?' selected':'')+'>'+esc(c[1])+'</option>'}).join('')+'</select></label>'+
  '<label class="fl">Clinic photo<select id="pfImg">'+IMGS.map(function(x){return '<option'+((p.img||'consult')===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label>'+
  '<label class="fl">Duration<input id="pfDur" value="'+esc(p.duration||'')+'" placeholder="e.g. 0:45"></label></div>'+
  '<label class="fl">Video URL (YouTube, Vimeo or MP4)<input id="pfVideo" value="'+esc(p.video||'')+'"></label>'+
  '<label class="fl">Short caption<input id="pfCap" value="'+esc(p.caption||'')+'"></label>'+
  '<label class="fl">Outcome note<input id="pfOut" value="'+esc(p.outcome||'')+'"></label>'+
  '<div class="macts"><button class="btn gold sm" id="pfSave" data-id="'+esc(p.id||'')+'">Save</button><button class="btn sm" id="pfCancel">Cancel</button>'+(p.id?'<button class="btn sm danger" data-pfdel="'+esc(p.id)+'">Delete</button>':'')+'</div></div>'}

/* ================= Journal manager ================= */
var editJr=null, jrQ='';
R_CUSTOM.journal=function(){var J=C.journal();var pub=J.filter(function(a){return a.published!==false}).length;
  var h='<div class="panel"><div class="pe-head"><h2>Journal articles <span class="cnt2">'+pub+'/'+J.length+' published</span></h2><div class="macts" style="margin:0"><input class="search" id="jrSearch" type="search" placeholder="Search articles" value="'+esc(jrQ)+'"><a class="btn sm" target="_blank" rel="noopener" href="../journal/">View live page ↗</a><button class="btn gold sm" id="jrNew">+ Add article</button></div></div>';
  if(editJr==='new')h+=jrForm({});
  h+='<div class="sp-list">'+J.map(function(a,i){if(editJr===a.id)return jrForm(a);
    if(jrQ&&(a.title+' '+a.summary).toLowerCase().indexOf(jrQ.toLowerCase())<0)return '';
    return '<div class="sp-row'+(a.published===false?' off':'')+'"><img class="sp-thumb jr-thumb" src="'+esc(jrTopSrc(a))+'" alt=""><div class="bd"><div class="sp-top"><span class="fmt-pill">'+esc((C.JCATS.filter(function(c){return c[0]===a.cat})[0]||['',a.cat])[1])+'</span>'+(a.videoOn?'<span class="plat-pill">Video guide</span>':'')+'<span class="plat-pill">'+esc(a.read||3)+' min</span></div><b>'+esc(a.title)+'</b><small>'+esc(a.summary||'')+'</small></div>'+
     '<label class="sw"><input type="checkbox" data-jrpub="'+esc(a.id)+'"'+(a.published!==false?' checked':'')+'><span></span><em>'+(a.published===false?'Draft':'Published')+'</em></label><button class="btn sm" data-jredit="'+esc(a.id)+'">Edit</button></div>'}).join('')+'</div></div>';
  return h};
/* ---- Top article image (uploaded photo, compressed in-browser) + cover presets ---- */
var JR_PRESETS=[['extra-01-hydration-serum','Hydration & Serum'],['extra-02-natural-glow','Natural Glow'],['extra-03-botanical-apothecary','Botanical Apothecary'],['extra-04-calm-treatment-room','Calm Treatment Room'],['extra-05-peptide-wellness','Peptide Wellness'],['extra-06-calm-aftercare','Calm Aftercare']];
var JR_ART={j1:1,j2:1,j3:1,j4:1,j5:1,j6:1,j7:1,j8:1,j9:1,j10:1,j11:1,j12:1,j13:1,j14:1,j15:1,j16:1,j17:1,j18:1,j19:1,j20:1};
var jrPending='';
function jrIsImg(v){return typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(v)}
function jrArt(id,cover){if(cover&&JR_PRESETS.some(function(p){return p[0]===cover}))return '../assets/img/journal/'+cover+'.jpg?v=p20';id=String(id||'');return '../assets/img/journal/'+(JR_ART[id]?id:'cover')+'.jpg?v=p20'}
function jrTopSrc(a){return jrIsImg(a&&a.customImage)?a.customImage:jrArt(a&&a.id,a&&a.cover)}
function jrTopBox(a){var custom=jrIsImg(jrPending);
  return '<div class="jr-top" id="jrTop"><div class="jr-top-head"><b>Top article image</b><small id="jrTopState">'+(custom?'Uploaded photo':'Cover artwork')+'</small></div>'+
   '<div class="jr-top-prev"><img id="jrTopPrev" src="'+esc(custom?jrPending:jrArt(a.id,a.cover))+'" alt="Top article image preview"></div>'+
   '<input type="file" id="jrTopFile" accept="image/*" hidden>'+
   '<div class="jr-top-acts"><button type="button" class="btn gold sm" id="jrTopPick">'+(custom?'Replace image':'Upload top image')+'</button>'+
   '<button type="button" class="btn sm" id="jrTopRemove"'+(custom?'':' hidden')+'>Remove uploaded image</button></div>'+
   '<p class="jr-top-note" id="jrTopNote">Shows at the top of the article on the live Journal page. Tap Save to keep changes.</p></div>'}
function jrCompress(file,cb){var rd=new FileReader();rd.onerror=function(){cb(null)};rd.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){
  var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,max=1200,sc=Math.min(1,max/Math.max(w,1));
  var cw=Math.max(1,Math.round(w*sc)),ch=Math.max(1,Math.round(h*sc));var cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
  var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cw,ch);cx.drawImage(im,0,0,cw,ch);
  var out=cv.toDataURL('image/jpeg',0.82);if(out.length>900000)out=cv.toDataURL('image/jpeg',0.7);cb(out)};im.src=rd.result};rd.readAsDataURL(file)}
function jrPaintTop(){var prev=document.getElementById('jrTopPrev');if(!prev)return;var custom=jrIsImg(jrPending);
  var sel=document.getElementById('jrCover'),id=sel?sel.dataset.id:'';
  prev.src=custom?jrPending:jrArt(id,sel?sel.value:'');
  document.getElementById('jrTopState').textContent=custom?'Uploaded photo':'Cover artwork';
  var pk=document.getElementById('jrTopPick');pk.textContent=custom?'Replace image':'Upload top image';
  document.getElementById('jrTopRemove').hidden=!custom}

function jrForm(a){jrPending=a.customImage||'';var cov=JR_PRESETS.some(function(p){return p[0]===a.cover})?a.cover:'';
  return '<div class="svc-edit jr-form" id="jrEdit"><div class="fgrid jr-fgrid"><label class="fl jr-full">Title<input id="jrTitle" value="'+esc(a.title||'')+'"></label>'+
  '<label class="fl">Category<select id="jrCat">'+C.JCATS.map(function(c){return '<option value="'+c[0]+'"'+(a.cat===c[0]?' selected':'')+'>'+esc(c[1])+'</option>'}).join('')+'</select></label>'+
  '<label class="fl">Read time (min)<input id="jrRead" type="number" inputmode="numeric" value="'+esc(a.read||3)+'"></label></div>'+
  jrTopBox(a)+
  '<div class="fgrid jr-fgrid"><label class="fl jr-full">Cover preset <span class="jr-hint">(used if no photo uploaded)</span><select id="jrCover" data-id="'+esc(a.id||'')+'"><option value="">Default article artwork</option>'+JR_PRESETS.map(function(p){return '<option value="'+p[0]+'"'+(cov===p[0]?' selected':'')+'>'+esc(p[1])+'</option>'}).join('')+'</select></label>'+
  '<label class="fl">Video guide URL<input id="jrVideo" value="'+esc(a.video||'')+'" placeholder="https://"></label>'+
  '<label class="fl">CTA buttons<select id="jrCta"><option value="both">Consultation + Book with Tam or Rory</option><option value="consult"'+(a.cta==='consult'?' selected':'')+'>Consultation only</option><option value="treatment"'+(a.cta==='treatment'?' selected':'')+'>Book with Tam or Rory only</option></select></label></div>'+
  '<label class="sw" style="margin:6px 0 10px"><input type="checkbox" id="jrVidOn"'+(a.videoOn?' checked':'')+'><span></span><em>Show video walkthrough slot</em></label>'+
  '<label class="fl">Summary<textarea id="jrSum" rows="2">'+esc(a.summary||'')+'</textarea></label>'+
  '<label class="fl">Key takeaways (one per line)<textarea id="jrTake" rows="3">'+esc((a.takeaways||[]).join('\n'))+'</textarea></label>'+
  '<label class="fl">Article sections (heading | paragraph, one per line)<textarea id="jrBody" rows="6">'+esc((a.body||[]).map(function(s){return s[0]+' | '+s[1]}).join('\n'))+'</textarea></label>'+
  '<label class="fl">FAQ (question | answer, one per line)<textarea id="jrFaq" rows="4">'+esc((a.faq||[]).map(function(s){return s[0]+' | '+s[1]}).join('\n'))+'</textarea></label>'+
  '<div class="macts"><button class="btn gold sm" id="jrSave" data-id="'+esc(a.id||'')+'">Save</button><button class="btn sm" id="jrCancel">Cancel</button>'+(a.id?'<button class="btn sm danger" data-jrdel="'+esc(a.id)+'">Delete</button>':'')+'</div></div>'}
function pairs(t){return t.split('\n').map(function(l){var i=l.indexOf('|');return i<0?[l.trim(),'']:[l.slice(0,i).trim(),l.slice(i+1).trim()]}).filter(function(p){return p[0]})}

/* ================= bindings ================= */
function bindCustom(){
  if(window.MACRM){if(curTab()==='clients')window.MACRM.bindClients();if(curTab()==='security')window.MACRM.bindSecurity();if(curTab()==='seo')window.MACRM.bindTop20Links();}
  // SEO
  var ss=document.getElementById('seoSave');if(ss)ss.onclick=function(){C.saveSeo(collectSeo());toast('Saved ✓');show('seo')};
  V.querySelectorAll('[data-kwdel]').forEach(function(b){b.onclick=function(){var S=collectSeo();S.keywords.splice(+b.dataset.kwdel,1);C.saveSeo(S);toast('Saved ✓');show('seo')}});
  var ka=document.getElementById('kwAdd');if(ka)ka.onclick=function(){var v=document.getElementById('kwNew').value.trim();var S=collectSeo();if(v)S.keywords.push(v);C.saveSeo(S);toast('Saved ✓');show('seo')};
  V.querySelectorAll('[data-kw]').forEach(function(i){i.onchange=function(){C.saveSeo(collectSeo());toast('Saved ✓')}});
  V.querySelectorAll('[data-seo-title],[data-seo-desc],[data-seo-review]').forEach(function(i){i.onchange=function(){C.saveSeo(collectSeo());toast('Saved ✓')}});
  V.querySelectorAll('[data-clstat]').forEach(function(s){s.onchange=function(){var d=load();(d.capLeads||[]).forEach(function(l){if(l.id===s.dataset.clstat)l.status=s.value});save(d);toast('Saved ✓')}});
  // social
  var mo=document.getElementById('metaOpen');if(mo)mo.onclick=openMeta;
  var pick='';
  V.querySelectorAll('#mediaPick .mp').forEach(function(b){b.onclick=function(){V.querySelectorAll('#mediaPick .mp').forEach(function(x){x.classList.toggle('on',x===b)});pick=b.dataset.img}});
  V.querySelectorAll('[data-tpl]').forEach(function(b){b.onclick=function(){var t=C.social().filter(function(x){return x.id===b.dataset.tpl})[0];if(!t)return;document.getElementById('scHook').value=t.hook;document.getElementById('scCap').value=t.caption;
    if(t.media)V.querySelectorAll('#mediaPick .mp').forEach(function(x){x.classList.toggle('on',x.dataset.img===t.media)});
    var pl=document.getElementById('scPlat');if(PLAT.indexOf(t.platform)>=0)pl.value=t.platform}});
  function addFromScheduler(status){var g=function(id){return document.getElementById(id).value.trim()};
    var on=V.querySelector('#mediaPick .mp.on');
    var p={id:uid('s'),platform:g('scPlat'),format:g('scFmt'),date:g('scDate'),time:g('scTime'),media:on?on.dataset.img:'botox',mediaUrl:g('scMediaUrl'),hook:g('scHook'),caption:g('scCap'),status:status};
    if(!p.hook&&!p.caption){toast('Add a headline or caption');return}
    if(status==='Scheduled'&&!p.date){toast('Pick a date to schedule');return}
    var P=C.social();P.push(p);C.saveSocial(P);toast('Saved ✓');show('social')}
  var sc=document.getElementById('scSchedule');if(sc)sc.onclick=function(){addFromScheduler('Scheduled')};
  var sd=document.getElementById('scDraft');if(sd)sd.onclick=function(){addFromScheduler('Draft')};
  V.querySelectorAll('[data-sv]').forEach(function(b){b.onclick=function(){schedView=b.dataset.sv;show('social')}});
  function openPost(id){var p=id?C.social().filter(function(x){return x.id===id})[0]:{};mcard.innerHTML=postForm(p);modal.hidden=false;mcard.querySelector('[data-close]').onclick=closeM;
    var del=mcard.querySelector('[data-spdel]');if(del)del.onclick=function(){if(!confirm('Delete this post?'))return;C.saveSocial(C.social().filter(function(x){return x.id!==id}));closeM();toast('Saved ✓');show('social')};
    document.getElementById('peSave').onclick=function(){var g=function(i){return document.getElementById(i).value.trim()};var P=C.social();
      var o={platform:g('pePlat'),format:g('peFmt'),status:g('peStatus'),date:g('peDate'),time:g('peTime'),media:g('peMedia'),mediaUrl:g('peUrl'),hook:g('peHook'),caption:document.getElementById('peCap').value.trim(),mediaNote:g('peNote')};
      if(id)P.forEach(function(x){if(x.id===id)Object.assign(x,o)});else{o.id=uid('s');P.push(o)}
      C.saveSocial(P);closeM();toast('Saved ✓');show('social')}}
  V.querySelectorAll('[data-spedit]').forEach(function(b){b.onclick=function(){openPost(b.dataset.spedit)}});
  V.querySelectorAll('[data-spresched]').forEach(function(b){b.onclick=function(){openPost(b.dataset.spresched);setTimeout(function(){var d=document.getElementById('peDate');if(d)d.focus()},50)}});
  var sn=document.getElementById('spNew');if(sn)sn.onclick=function(){openPost('')};
  V.querySelectorAll('[data-spdup]').forEach(function(b){b.onclick=function(){var P=C.social(),i=-1;P.forEach(function(x,j){if(x.id===b.dataset.spdup)i=j});if(i<0)return;var c=JSON.parse(JSON.stringify(P[i]));c.id=uid('s');c.status='Draft';c.dispatch='';P.splice(i+1,0,c);C.saveSocial(P);toast('Saved ✓');show('social')}});
  V.querySelectorAll('.sp-acts [data-spdel]').forEach(function(b){b.onclick=function(){if(!confirm('Delete this post?'))return;C.saveSocial(C.social().filter(function(x){return x.id!==b.dataset.spdel}));toast('Saved ✓');show('social')}});
  V.querySelectorAll('[data-spsend]').forEach(function(b){b.onclick=function(){sendToMeta(b.dataset.spsend)}});
  // portfolio
  V.querySelectorAll('[data-pfedit]').forEach(function(b){b.onclick=function(){editPf=b.dataset.pfedit;show('portfolio')}});
  var pn=document.getElementById('pfNew');if(pn)pn.onclick=function(){editPf='new';show('portfolio')};
  var pc=document.getElementById('pfCancel');if(pc)pc.onclick=function(){editPf=null;show('portfolio')};
  var ps=document.getElementById('pfSave');if(ps)ps.onclick=function(){var g=function(i){return document.getElementById(i).value.trim()};var P=C.portfolio();
    var o={title:g('pfTitle'),cat:g('pfCat'),img:g('pfImg'),duration:g('pfDur'),video:g('pfVideo'),caption:g('pfCap'),outcome:g('pfOut')};if(!o.title){toast('Add a title');return}
    if(ps.dataset.id)P.forEach(function(x){if(x.id===ps.dataset.id)Object.assign(x,o)});else{o.id=uid('p');o.visible=true;P.push(o)}
    C.savePortfolio(P);editPf=null;toast('Saved ✓');show('portfolio')};
  V.querySelectorAll('[data-pfdel]').forEach(function(b){b.onclick=function(){if(!confirm('Delete this video card?'))return;C.savePortfolio(C.portfolio().filter(function(x){return x.id!==b.dataset.pfdel}));editPf=null;toast('Saved ✓');show('portfolio')}});
  V.querySelectorAll('[data-pfvis]').forEach(function(c){c.onchange=function(){var P=C.portfolio();P.forEach(function(x){if(x.id===c.dataset.pfvis)x.visible=c.checked});C.savePortfolio(P);toast('Saved ✓');show('portfolio')}});
  // journal
  V.querySelectorAll('[data-jredit]').forEach(function(b){b.onclick=function(){editJr=b.dataset.jredit;show('journal')}});
  var jn=document.getElementById('jrNew');if(jn)jn.onclick=function(){editJr='new';show('journal')};
  var jcv=document.getElementById('jrCover');if(jcv)jcv.onchange=function(){jrPaintTop()};
  var jfile=document.getElementById('jrTopFile');
  var jpick=document.getElementById('jrTopPick');if(jpick&&jfile)jpick.onclick=function(){jfile.value='';jfile.click()};
  if(jfile)jfile.onchange=function(){var f=jfile.files&&jfile.files[0];if(!f)return;var note=document.getElementById('jrTopNote');
    if(!/^image\//.test(f.type||'')&&!/\.(jpe?g|png|webp|heic|gif)$/i.test(f.name||'')){note.textContent='Please choose a photo (JPG, PNG or WebP).';return}
    note.textContent='Preparing photo…';
    jrCompress(f,function(d){if(!d){note.textContent='That photo could not be read. Try a JPG or PNG.';return}
      jrPending=d;jrPaintTop();document.getElementById('jrTopNote').textContent='Photo ready ('+Math.round(d.length*0.75/1024)+' KB). Tap Save to keep it.'})};
  var jrm=document.getElementById('jrTopRemove');if(jrm)jrm.onclick=function(){jrPending='';jrPaintTop();document.getElementById('jrTopNote').textContent='Uploaded photo removed. The cover preset will show. Tap Save to keep changes.'};
  var jc=document.getElementById('jrCancel');if(jc)jc.onclick=function(){editJr=null;show('journal')};
  var js=document.getElementById('jrSave');if(js)js.onclick=function(){var g=function(i){return document.getElementById(i).value.trim()};var J=C.journal();
    var o={title:g('jrTitle'),cat:g('jrCat'),cover:g('jrCover'),customImage:jrIsImg(jrPending)?jrPending:'',read:+g('jrRead')||3,video:g('jrVideo'),videoOn:document.getElementById('jrVidOn').checked,cta:g('jrCta'),summary:g('jrSum'),
      takeaways:document.getElementById('jrTake').value.split('\n').map(function(x){return x.trim()}).filter(Boolean),body:pairs(document.getElementById('jrBody').value),faq:pairs(document.getElementById('jrFaq').value)};
    if(!o.title){toast('Add a title');return}
    if(js.dataset.id)J.forEach(function(x){if(x.id===js.dataset.id)Object.assign(x,o)});else{o.id=uid('j');o.published=true;J.push(o)}
    var before=localStorage.getItem(KEY);C.saveJournal(J);
    if(localStorage.getItem(KEY)===before&&JSON.stringify(C.journal())!==JSON.stringify(J)){try{localStorage.setItem(KEY,before)}catch(e){}toast('Could not save: storage is full. Try a smaller photo.');return}
    editJr=null;toast('Saved ✓');show('journal')};
  V.querySelectorAll('[data-jrdel]').forEach(function(b){b.onclick=function(){if(!confirm('Delete this article?'))return;C.saveJournal(C.journal().filter(function(x){return x.id!==b.dataset.jrdel}));editJr=null;toast('Saved ✓');show('journal')}});
  V.querySelectorAll('[data-jrpub]').forEach(function(c){c.onchange=function(){var J=C.journal();J.forEach(function(x){if(x.id===c.dataset.jrpub)x.published=c.checked});C.saveJournal(J);toast('Saved ✓');show('journal')}});
  var jq=document.getElementById('jrSearch');if(jq)jq.oninput=function(){jrQ=jq.value;var pos=jq.selectionStart;show('journal');var n=document.getElementById('jrSearch');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}};
}

/* init */
buildNav();
// count badges for forms etc were set by admin render before regroup; recompute via clicking current tab
var top=document.querySelector('.top');
if(top&&!document.getElementById('viewLive')){var a=document.createElement('a');a.id='viewLive';a.className='btn sm view-live';a.href='../';a.target='_blank';a.rel='noopener';a.textContent='View Live Site ↗';(function(){var lb=top.querySelector('.lockbtn');if(lb&&lb.parentNode)lb.parentNode.insertBefore(a,lb);else top.appendChild(a)})()}
var startTab='appts';try{startTab=sessionStorage.getItem('ma_admin_custom')||(JSON.parse(sessionStorage.getItem('ma_owner_ui')||'{}').tab)||'appts'}catch(e){}
if(R_CUSTOM[startTab])show(startTab);else{markOn(startTab)}
// when original tabs render, keep labels pretty
var titleEl=document.getElementById('title');
new MutationObserver(function(){var t=curTab();if(!custom&&LABEL[t]&&titleEl.textContent!==LABEL[t]&&document.querySelector('#tabs button.on'))titleEl.textContent=LABEL[t]}).observe(titleEl,{childList:true});
// original tab clicks update counts; refresh count badges after any render by observing view
window.MA.adminShow=show;
})();

/* Monarch Astoria shared client features: promotions, memberships, deposits, client profiles, pre-visit forms. */
(function(){
'use strict';
if(!window.MA) return;
var MA=window.MA;
function clone(o){return JSON.parse(JSON.stringify(o))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(e){return String(e||'').trim().toLowerCase()}
var DEF={
  promos:{
    first:{on:true,headline:'Welcome to Monarch Astoria',pct:15,code:'WELCOME15',note:'Thank you for visiting Monarch Astoria. Enjoy 15% off your first visit.',banner:'Welcome! Enjoy 15% off your first visit'},
    returning:{on:true,headline:'Welcome back',pct:10,code:'WELCOMEBACK10',note:'Welcome back to Monarch Astoria. Enjoy 10% off your next visit.',banner:'Welcome back! Enjoy 10% off your next visit'}
  },
  memberships:[{id:'vip',name:'VIP Membership',price:'',discount:'',perks:'Member pricing on treatments\nPriority booking',on:true}],
  profile:{extraPct:5},
  deposit:{on:true,amount:50,policy:'100% refundable — applied directly toward your treatment or refunded in full after your consultation.'},
  payout:{processor:'',legalName:'',last4:'',status:'Not connected',on:false},
  reminders:{timing:['48'],channel:'both',template:'Hi {first}, save time at check-in — finish your pre-visit medical forms here: {link}'}
};
function get(key){
  var d=MA.load(),s=(d.settings&&d.settings[key]);
  if(key==='memberships') return s?clone(s):clone(DEF.memberships);
  if(key==='promos'){var p=clone(DEF.promos);if(s){['first','returning'].forEach(function(k){if(s[k])Object.assign(p[k],s[k])})}return p}
  return Object.assign(clone(DEF[key]),s?clone(s):{});
}
function set(key,val){var d=MA.load();d.settings=d.settings||{};d.settings[key]=val;MA.save(d)}
var FORMS=[
  {id:'registration',title:'Patient Registration & Demographics',group:'core'},
  {id:'history',title:'Comprehensive Medical History & Aesthetic Questionnaire',group:'core'},
  {id:'hipaa',title:'HIPAA Notice of Privacy Practices & Financial / Cancellation Policy',group:'core',sign:true},
  {id:'photo',title:'Clinical Photography & Media Consent',group:'core',sign:true},
  {id:'neuro',title:'Neurotoxin / Botox® / Dysport® Informed Consent',group:'tx',svc:'botox',sign:true},
  {id:'filler',title:'Dermal Filler Informed Consent',group:'tx',svc:'filler',sign:true},
  {id:'peel',title:'VI Peel / Chemical Peel Consent',group:'tx',svc:'peel',sign:true},
  {id:'weight',title:'Medical Weight Management / GLP-1 Intake & Consent',group:'tx',svc:'weight',sign:true},
  {id:'gfe',title:'Good Faith Exam (GFE) & Telehealth Screening',group:'tx',sign:true}
];
var SVC_FORM={botox:'neuro',filler:'filler',peel:'peel',weight:'weight'};
function formById(id){for(var i=0;i<FORMS.length;i++)if(FORMS[i].id===id)return FORMS[i]}
function clientServices(email){var k=norm(email),out=[];(MA.load().bookings||[]).forEach(function(b){if(norm(b.email)===k&&b.status!=='cancelled'&&out.indexOf(b.service)<0)out.push(b.service)});
  var p=(MA.load().profiles||{})[k];if(p&&p.treatment&&out.indexOf(p.treatment)<0)out.push(p.treatment);return out}
// packet: core 4 + treatment consents matched to booked services + GFE. p.extraForms = optional forms the client chose to add.
function packet(p){var email=p&&p.email;var out=FORMS.filter(function(f){return f.group==='core'});
  var svcs=email?clientServices(email):[];var tx=[];
  svcs.forEach(function(s){var fid=SVC_FORM[s];if(fid&&tx.indexOf(fid)<0)tx.push(fid)});
  ((p&&p.extraForms)||[]).forEach(function(fid){if(tx.indexOf(fid)<0&&formById(fid))tx.push(fid)});
  // keep previously submitted treatment consents visible
  if(p&&p.forms)Object.keys(p.forms).forEach(function(fid){var f=formById(fid);if(f&&f.group==='tx'&&fid!=='gfe'&&p.forms[fid].done&&tx.indexOf(fid)<0)tx.push(fid)});
  ['neuro','filler','peel','weight'].forEach(function(fid){if(tx.indexOf(fid)>=0)out.push(formById(fid))});
  out.push(formById('gfe'));return out}
function optionalForms(p){var pk=packet(p).map(function(f){return f.id});return FORMS.filter(function(f){return f.group==='tx'&&f.id!=='gfe'&&pk.indexOf(f.id)<0})}
function formsDone(p){if(!p)return 0;return packet(p).filter(function(f){return p.forms&&p.forms[f.id]&&p.forms[f.id].done}).length}
function formsTotal(p){return packet(p).length}
function formsComplete(p){return !!p&&formsDone(p)>=formsTotal(p)}
function reviewState(p){if(!formsComplete(p))return 'pending';return p&&p.review&&p.review.reviewed?'reviewed':'ready'}
function sha256(s){return crypto.subtle.digest('SHA-256',new TextEncoder().encode('ma-portal:'+s)).then(function(buf){return Array.prototype.map.call(new Uint8Array(buf),function(b){return ('0'+b.toString(16)).slice(-2)}).join('')})}
function profiles(){return MA.load().profiles||{}}
function profile(email){return profiles()[norm(email)]||null}
function saveProfile(email,o){var d=MA.load();d.profiles=d.profiles||{};var k=norm(email);d.profiles[k]=Object.assign(d.profiles[k]||{email:k,created:Date.now()},o,{updated:Date.now()});MA.save(d);return d.profiles[k]}
function profilePct(p){if(!p)return 0;var n=50;if(p.dob)n+=17;if(p.emergencyName&&p.emergencyPhone)n+=17;if(p.goals)n+=16;return p.complete?100:Math.min(n,100)}
function memberships(){return get('memberships').filter(function(m){return m.on!==false})}
function tier(id){var M=get('memberships');for(var i=0;i<M.length;i++)if(M[i].id===id)return M[i]}
function money(v){if(v===''||v==null||isNaN(+v))return '';var n=+v;return '$'+(Math.round(n*100)/100).toString()}
MA.x={DEF:DEF,get:get,set:set,FORMS:FORMS,packet:packet,optionalForms:optionalForms,formsTotal:formsTotal,formsComplete:formsComplete,reviewState:reviewState,formById:formById,sha256:sha256,clientServices:clientServices,profiles:profiles,profile:profile,saveProfile:saveProfile,profilePct:profilePct,formsDone:formsDone,memberships:memberships,tier:tier,money:money,esc:esc,norm:norm};

/* ---------- homepage promo bar + popup ---------- */
var path=location.pathname;
var isHome=/monarch-astoria-demo\/(index\.html)?$/.test(path)||/\/$/.test(path)&&!/\/(services|about|reviews|contact|book|portal|admin)\/$/.test(path);
if(!isHome||/\/(services|about|reviews|contact|book|portal|admin)\//.test(path))return;
var SEEN='ma_seen_home';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var q=new URLSearchParams(location.search),force=q.get('visitor');
var seen=+ls(SEEN)||0;
var kind=force==='returning'?'returning':force==='first'?'first':(seen>0?'returning':'first');
if(!force)ls(SEEN,String(seen+1));
var P=get('promos'),promo=P[kind];
function claimed(k){return ls('ma_promo_claimed_'+k)}
function barText(p){return p.banner||p.headline}

function renderBar(){
  var old=document.getElementById('promoBar');if(old)old.remove();
  P=get('promos');promo=P[kind];
  if(!promo.on)return;
  var b=document.createElement('div');b.id='promoBar';b.className='promo-bar';
  var c=claimed(kind);
  b.innerHTML='<button type="button" class="promo-bar-btn" id="promoBarBtn"><span class="promo-spark" aria-hidden="true">✦</span><span>'+esc(c?('Your code: '+c):barText(promo))+'</span><span class="promo-cta">'+(c?'View':'Claim')+' →</span></button>';
  document.body.insertBefore(b,document.body.firstChild);
  document.getElementById('promoBarBtn').onclick=function(){openModal()};
}
var modal;
function openModal(){
  P=get('promos');promo=P[kind];
  if(!modal){modal=document.createElement('div');modal.className='promo-modal';modal.id='promoModal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');document.body.appendChild(modal);
    modal.addEventListener('click',function(e){if(e.target===modal||e.target.closest('[data-pclose]'))closeModal()});}
  var c=claimed(kind);
  var pct=promo.pct!==''&&promo.pct!=null?promo.pct+'%':'';
  var h='<div class="promo-card"><button type="button" class="promo-x" data-pclose aria-label="Close">×</button><img src="assets/img/butterfly.png" alt="" class="promo-bf">';
  if(c){
    h+='<div class="eyebrow">'+(kind==='first'?'First visit':'Welcome back')+'</div><h2>Your '+esc(pct)+' discount</h2><p class="promo-sub">Use this code at your visit.</p><div class="promo-code" id="promoCode">'+esc(c)+'</div><button type="button" class="btn btn-ghost" data-pcopy>Copy code</button> <a class="btn btn-gold" href="book/">Book now</a>';
  }else{
    h+='<div class="eyebrow">'+(kind==='first'?'A gift for your first visit':'Welcome back')+'</div><h2>'+esc(promo.headline)+'</h2>'+
      (pct?'<div class="promo-pct">'+esc(pct)+' <small>off</small></div>':'')+
      '<p class="promo-sub">'+esc(promo.note)+'</p>'+
      '<form id="promoForm" class="promo-form" novalidate><label class="sr" for="promoEmail">Email</label><input id="promoEmail" type="email" inputmode="email" autocomplete="email" placeholder="Your email"><button class="btn btn-gold" type="submit">Send my code</button></form><div class="promo-err" id="promoErr"></div>'+
      '<button type="button" class="promo-skip" data-pclose>No thanks</button>';
  }
  h+='</div>';
  modal.innerHTML=h;modal.classList.add('open');document.body.classList.add('promo-open');
  var f=document.getElementById('promoForm');
  if(f){f.onsubmit=function(e){e.preventDefault();var em=document.getElementById('promoEmail').value.trim();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){document.getElementById('promoErr').textContent='Please enter a valid email.';return}
    var code=promo.code||((kind==='first'?'WELCOME':'BACK')+(promo.pct||''));
    var d=MA.load();d.leads=d.leads||[];d.promoClaims=d.promoClaims||[];
    d.promoClaims.unshift({id:'PC'+Date.now(),t:Date.now(),email:em,kind:kind,code:code,pct:promo.pct,status:'claimed'});
    d.leads.unshift({id:'L'+Date.now(),t:Date.now(),name:'',contact:em,topic:(kind==='first'?'First-time visitor promo':'Returning visitor promo'),msg:'Claimed code '+code+(promo.pct?' ('+promo.pct+'% off)':''),status:'new',src:'Promotion',promo:kind,code:code});
    MA.save(d);ls('ma_promo_claimed_'+kind,code);
    openModal();renderBar();
  };setTimeout(function(){var i=document.getElementById('promoEmail');if(i)i.focus()},80)}
  var cp=modal.querySelector('[data-pcopy]');if(cp)cp.onclick=function(){try{navigator.clipboard.writeText(claimed(kind))}catch(e){}cp.textContent='Copied'};
}
function closeModal(){if(modal){modal.classList.remove('open');document.body.classList.remove('promo-open');try{sessionStorage.setItem('ma_promo_closed_'+kind,'1')}catch(e){}}}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeModal()});
renderBar();
var closed=false;try{closed=sessionStorage.getItem('ma_promo_closed_'+kind)==='1'}catch(e){}
if(promo.on&&!claimed(kind)&&!closed){setTimeout(openModal,1800)}
window.addEventListener('storage',function(){renderBar()});
})();

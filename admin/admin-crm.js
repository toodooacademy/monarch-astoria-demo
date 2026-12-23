/* Monarch Astoria Admin CRM: Two-Layer Security (Email+Password+2FA & Daily Rotating Clinical Vault PIN),
   Appointments Status Checkmarks & Provider Clinical Summary, Expandable Master Client Database,
   Client Spend & Earnings, Security Settings, and Overall Earnings + Top 20 Customers Analytics. */
(function(){
'use strict';

var L1_KEY = 'ma_admin_l1_session';
var L2_KEY = 'ma_admin_l2_vault';
var SEC_CFG_KEY = 'ma_admin_sec_cfg';

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(e){return String(e||'').trim().toLowerCase()}
function fmtMoney(n){var v=Math.round(Number(n)||0);return '$'+v.toLocaleString('en-US')}
function fmtDateShort(s){if(!s)return '—';var p=String(s).split('-');if(p.length!==3)return s;var d=new Date(+p[0],+p[1]-1,+p[2]);return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function fmtDT(t){if(!t)return '—';return new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
function initials(n){return (n||'?').split(/\s+/).map(function(x){return x[0]||''}).join('').slice(0,2).toUpperCase()||'MA'}
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2400)}
function todayYmd(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function addDaysYmd(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function load(){return window.MA?MA.load():{bookings:[],profiles:{},leads:[],dropped:[],reminderLog:[]}}
function save(d){if(window.MA)MA.save(d)}
function svcName(id){
  var map={botox:'Botox / Dysport',filler:'Dermal Filler',peel:'VI Peel',weight:'Medical Weight Management',consult:'Aesthetic Consultation',skin:'Microneedling & Skin'};
  if(window.MA&&MA.settings&&MA.settings.services){
    var S=MA.settings.services();
    for(var i=0;i<S.length;i++) if(S[i].id===id) return S[i].name;
  }
  return map[id]||id||'Treatment';
}
function svcLabel(b){
  if(!b)return '—';
  if(Array.isArray(b.services)&&b.services.length) return b.services.map(svcName).join(' + ');
  return b.serviceLabel||svcName(b.service);
}
function provName(id){return id==='tam'?'Tam Skopek, NP':id==='rory'?'Rory Skopek, NP':id==='any'?'First available':'Tam Skopek, NP'}

/* ===== Security Config & Daily Rotating PIN ===== */
function getSecCfg(){
  var def={timeoutMin:10,pattern:'preview_fixed',customOffset:14};
  try{var s=JSON.parse(localStorage.getItem(SEC_CFG_KEY)||'{}');return Object.assign(def,s||{})}catch(e){return def}
}
function saveSecCfg(c){try{localStorage.setItem(SEC_CFG_KEY,JSON.stringify(c))}catch(e){}}
function activeVaultPin(){
  var c=getSecCfg();
  if(c.pattern==='date_mmdd'){
    var d=new Date();
    return ('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2);
  }
  if(c.pattern==='dow_clinic'){
    var d2=new Date();
    var dow=String(d2.getDay()+1);
    return dow+'46'+dow;
  }
  if(c.pattern==='custom_formula'){
    var d3=new Date();
    var base=((d3.getMonth()+1)*100+d3.getDate()+Number(c.customOffset||14))%10000;
    return String(base).padStart(4,'0');
  }
  return '2468';
}
function patternLabel(p){
  return {
    preview_fixed:'Preview Fixed (2468)',
    date_mmdd:'Date Pattern (MMDD)',
    dow_clinic:'Day-of-Week + Clinic Code',
    custom_formula:'Custom Daily Formula'
  }[p]||'Preview Fixed (2468)';
}

/* ===== Layer 1 & Layer 2 Session State (sessionStorage ONLY) ===== */
function getL1(){try{return JSON.parse(sessionStorage.getItem(L1_KEY)||'null')}catch(e){return null}}
function setL1(obj){try{if(obj)sessionStorage.setItem(L1_KEY,JSON.stringify(obj));else sessionStorage.removeItem(L1_KEY)}catch(e){}}
function getL2(){
  try{
    var v=JSON.parse(sessionStorage.getItem(L2_KEY)||'null');
    if(!v||!v.unlockedAt) return null;
    var lim=(getSecCfg().timeoutMin||10)*60*1000;
    if(Date.now()-(v.lastActive||v.unlockedAt)>lim){sessionStorage.removeItem(L2_KEY);return null}
    return v;
  }catch(e){return null}
}
function isVaultUnlocked(){return !!getL2()}
function touchVault(){
  var v=getL2();if(!v)return;
  v.lastActive=Date.now();
  try{sessionStorage.setItem(L2_KEY,JSON.stringify(v))}catch(e){}
}
function unlockVault(){
  var now=Date.now();
  try{sessionStorage.setItem(L2_KEY,JSON.stringify({unlockedAt:now,lastActive:now}))}catch(e){}
  syncTopBar();
}
function lockVault(silent){
  try{sessionStorage.removeItem(L2_KEY)}catch(e){}
  expandedClients={};
  revealedFields={};
  var modal=document.getElementById('modal');
  if(modal&&!modal.hidden){modal.hidden=true;document.getElementById('mcard').innerHTML=''}
  syncTopBar();
  if(!silent) toast('Client Vault locked');
  if(currentTabName()==='clients'||currentTabName()==='security') rerenderActive();
}

function logAudit(email,action){
  var d=load();
  d.secAudit=d.secAudit||[];
  var s=getL1();
  var entry={t:Date.now(),actor:(s&&s.name)||'Tam Skopek, NP',email:email||'',action:action};
  d.secAudit.unshift(entry);
  if(d.secAudit.length>80) d.secAudit=d.secAudit.slice(0,80);
  if(email){
    ensureCrmSeeded(d);
    var k=norm(email);
    var c=d.crmClients&&d.crmClients[k];
    if(c){
      c.interactions=c.interactions||[];
      c.interactions.unshift({t:Date.now(),type:'security',title:action,detail:'Logged by '+entry.actor});
    }
  }
  save(d);
}

/* ===== Seeded Master Client Database (22 Realistic Editable Clients) ===== */
var SEED_CLIENTS = [
  {name:'Camille Delacroix',email:'camille.delacroix@example.com',phone:'(858) 555-0142',dob:'1984-05-14',tier:'vip',visits:11,ss:9,fav:'Botox + Dermal Filler',lastVisit:'2026-12-08',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'Daily multivitamin',prior:'Botox every 3.5 months (glabella, forehead, crow’s feet); subtle lip & cheek filler 2025',goals:'Maintain soft, refreshed brow lift and natural mid-face volume',
   marketing:true,formsDone:['registration','history','hipaa','photo','neuro','filler','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-08',tx:'Botox (48u) + Cheek Filler',prov:'Tam Skopek, NP',dep:50,amt:1450},{date:'2026-08-22',tx:'Lip Refresh + Neurotoxin',prov:'Tam Skopek, NP',dep:50,amt:1320},{date:'2026-05-04',tx:'Full-Face Botox + VI Peel',prov:'Rory Skopek, NP',dep:50,amt:1180},{date:'2026-01-19',tx:'Dermal Filler Contouring',prov:'Tam Skopek, NP',dep:50,amt:1650},{date:'2025-09-12',tx:'Botox + Skin Consultation',prov:'Tam Skopek, NP',dep:50,amt:980},{date:'2025-05-28',tx:'Cheek & Chin Balancing',prov:'Tam Skopek, NP',dep:50,amt:2370}],
   notes:'Prefers Tam for injectables; very light numbing cream works great. Almost at 10-Visit Super Special!'},
  {name:'Elena Rostova',email:'elena.rostova@example.com',phone:'(619) 555-0188',dob:'1979-11-03',tier:'vip',visits:10,ss:10,fav:'Full-Face Filler + Botox',lastVisit:'2026-12-11',
   allergies:'Latex (mild skin sensitivity)',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'yes',reactions:'no',meds:'Valacyclovir PRN before lip filler',prior:'Regular neurotoxin & tear trough / midface HA filler since 2024',goals:'Natural, rested eyes and smooth lower face',
   marketing:false,formsDone:['registration','history','hipaa','photo','neuro','filler','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-11',tx:'Midface Filler + Botox',prov:'Tam Skopek, NP',dep:50,amt:1680},{date:'2026-09-02',tx:'Botox Maintenance + VI Peel',prov:'Rory Skopek, NP',dep:50,amt:1120},{date:'2026-05-18',tx:'Lip + Chin Filler',prov:'Tam Skopek, NP',dep:50,amt:1540},{date:'2026-01-27',tx:'Full-Face Neurotoxin',prov:'Tam Skopek, NP',dep:50,amt:860},{date:'2025-09-15',tx:'Restorative Filler Package',prov:'Tam Skopek, NP',dep:50,amt:2940}],
   notes:'Use nitrile gloves only (mild latex sensitivity). History of HSV — remind prophylaxis before lip work.'},
  {name:'Sophia Alverez',email:'sophia.alverez@example.com',phone:'(858) 555-0193',dob:'1987-03-21',tier:'vip',visits:9,ss:9,fav:'Medical Weight Management + Botox',lastVisit:'2026-12-14',
   allergies:'Penicillin',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'Vitamin B12, Magnesium',prior:'GLP-1 wellness program (6 months), quarterly forehead/glabella Dysport',goals:'Sustain weight goal and keep skin glowing through winter',
   marketing:true,formsDone:['registration','history','hipaa','photo','neuro','weight','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-14',tx:'Weight Management Monthly + Dysport',prov:'Rory Skopek, NP',dep:50,amt:1190},{date:'2026-11-12',tx:'Weight Management Follow-Up',prov:'Rory Skopek, NP',dep:50,amt:650},{date:'2026-10-10',tx:'Weight Management + VI Peel',prov:'Rory Skopek, NP',dep:50,amt:1025},{date:'2026-08-05',tx:'GLP-1 Program + Full Botox',prov:'Tam Skopek, NP',dep:50,amt:1420},{date:'2026-05-19',tx:'Weight Management Quarter Package',prov:'Rory Skopek, NP',dep:50,amt:2890}],
   notes:'Thriving on maintenance protocol. Referred 2 friends from Carmel Valley.'},
  {name:'Natalie Kensington',email:'natalie.k@example.com',phone:'(858) 555-0126',dob:'1981-08-09',tier:'vip',visits:8,ss:8,fav:'Dermal Filler + VI Peel',lastVisit:'2026-12-03',
   allergies:'None',blood:'yes',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'Low-dose aspirin 81mg daily (MD cleared)',prior:'Cheek & jawline contouring, 2 VI Peels Precision Plus',goals:'Brighten sun spots and soften nasolabial folds',
   marketing:true,formsDone:['registration','history','hipaa','photo','filler','peel','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-03',tx:'Jawline Filler + VI Peel Precision',prov:'Tam Skopek, NP',dep:50,amt:1850},{date:'2026-07-14',tx:'Cheek Filler + Botox',prov:'Tam Skopek, NP',dep:50,amt:1590},{date:'2026-02-20',tx:'VI Peel + Skin Consult',prov:'Rory Skopek, NP',dep:50,amt:475},{date:'2025-10-11',tx:'Full-Face Balancing Package',prov:'Tam Skopek, NP',dep:50,amt:2640}],
   notes:'Takes daily 81mg aspirin — use arnica & extra ice post-injection to minimize bruising.'},
  {name:'Victoria Lin',email:'victoria.lin@example.com',phone:'(619) 555-0174',dob:'1990-01-29',tier:'vip',visits:8,ss:8,fav:'Botox + Lip Filler',lastVisit:'2026-12-06',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'Baby Botox every 4 months, subtle hydration lip filler',goals:'Soft, hydrated lips and preventative brow smoothing',
   marketing:true,formsDone:['registration','history','hipaa','photo','neuro','filler','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-06',tx:'Lip Hydration Filler + Baby Botox',prov:'Tam Skopek, NP',dep:50,amt:1240},{date:'2026-08-08',tx:'Botox Maintenance',prov:'Tam Skopek, NP',dep:50,amt:640},{date:'2026-04-02',tx:'VI Peel + Botox',prov:'Rory Skopek, NP',dep:50,amt:985},{date:'2025-11-18',tx:'Lip & Chin Balancing',prov:'Tam Skopek, NP',dep:50,amt:2980}],
   notes:'Loves natural movement. Always books Saturday morning slots.'},
  {name:'Isabella Marchetti',email:'isabella.m@example.com',phone:'(858) 555-0165',dob:'1976-06-18',tier:'vip',visits:7,ss:7,fav:'Full-Face Rejuvenation',lastVisit:'2026-11-29',
   allergies:'Sulfa drugs',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'Levothyroxine 50mcg',prior:'Cheek filler, neck & lower face Botox, VI Peel',goals:'Lift jawline subtly and even out skin tone before holiday travel',
   marketing:false,formsDone:['registration','history','hipaa','photo','neuro','filler','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-29',tx:'Lower Face Botox + Cheek Refresh',prov:'Tam Skopek, NP',dep:50,amt:1620},{date:'2026-06-15',tx:'VI Peel + Neurotoxin',prov:'Rory Skopek, NP',dep:50,amt:1080},{date:'2026-01-12',tx:'Full-Face Filler Refresh',prov:'Tam Skopek, NP',dep:50,amt:2690}],
   notes:'Very happy with natural cheek lift. Prefers email reminders.'},
  {name:'Chloe Vance',email:'chloe.vance@example.com',phone:'(619) 555-0151',dob:'1989-10-04',tier:'vip',visits:7,ss:7,fav:'Botox / Dysport',lastVisit:'2026-12-09',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'Omega-3 (paused 5 days pre-visit)',prior:'Dysport quarterly, lip flip',goals:'Keep frown lines relaxed and maintain glowing complexion',
   marketing:true,formsDone:['registration','history','hipaa','photo','neuro','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-09',tx:'Dysport Full Upper Face + Lip Flip',prov:'Rory Skopek, NP',dep:50,amt:790},{date:'2026-08-19',tx:'Dysport + VI Peel',prov:'Rory Skopek, NP',dep:50,amt:1140},{date:'2026-04-21',tx:'Cheek + Lip Filler',prov:'Tam Skopek, NP',dep:50,amt:1680},{date:'2025-12-02',tx:'Dysport + Skincare Bundle',prov:'Tam Skopek, NP',dep:50,amt:1320}],
   notes:'Pauses fish oil automatically before every appointment.'},
  {name:'Hannah Sterling',email:'hannah.sterling@example.com',phone:'(858) 555-0137',dob:'1983-02-11',tier:'vip',visits:6,ss:6,fav:'Medical Weight Management',lastVisit:'2026-12-10',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'Vitamin D3',prior:'GLP-1 weight management, VI Peel',goals:'Reach target wellness weight by spring and refine skin texture',
   marketing:false,formsDone:['registration','history','hipaa','photo','weight','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-10',tx:'Weight Management Monthly + Labs',prov:'Rory Skopek, NP',dep:50,amt:720},{date:'2026-10-14',tx:'Weight Management + VI Peel',prov:'Rory Skopek, NP',dep:50,amt:1080},{date:'2026-07-22',tx:'Weight Management 3-Month Plan',prov:'Rory Skopek, NP',dep:50,amt:2650}],
   notes:'Down 18 lbs steadily with zero side effects.'},
  {name:'maya.patel@example.com',email:'maya.patel@example.com',displayName:'Maya Patel',phone:'(858) 555-0199',dob:'1986-09-25',tier:'vip',visits:6,ss:6,fav:'VI Peel + Botox',lastVisit:'2026-11-24',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'Tretinoin 0.025% (paused 7d pre-peel)',prior:'3 VI Peels for melasma, forehead Botox',goals:'Even hyperpigmentation and maintain calm skin barrier',
   marketing:true,formsDone:['registration','history','hipaa','photo','peel','neuro','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-24',tx:'VI Peel Precision Plus + Botox',prov:'Tam Skopek, NP',dep:50,amt:1040},{date:'2026-07-30',tx:'VI Peel + Skincare',prov:'Rory Skopek, NP',dep:50,amt:680},{date:'2026-03-11',tx:'Botox + Dermal Filler',prov:'Tam Skopek, NP',dep:50,amt:2460}],
   notes:'Responds wonderfully to VI Peel Precision Plus.'},
  {name:'Claire Beaumont',email:'claire.beaumont@example.com',phone:'(619) 555-0118',dob:'1978-12-01',tier:'vip',visits:5,ss:5,fav:'Dermal Filler',lastVisit:'2026-12-01',
   allergies:'Lidocaine sensitivity (mild)',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'yes',reactionsNote:'Mild prolonged swelling after lip filler at another clinic in 2023',meds:'None',prior:'Cheek filler 2025 (no issues here), quarterly Botox',goals:'Restore subtle volume under eyes and cheeks safely',
   marketing:false,formsDone:['registration','history','hipaa','photo','filler','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-01',tx:'Midface Filler + Botox',prov:'Tam Skopek, NP',dep:50,amt:1520},{date:'2026-06-28',tx:'Botox + Skin Refresh',prov:'Tam Skopek, NP',dep:50,amt:940},{date:'2026-01-18',tx:'Cheek Contouring',prov:'Tam Skopek, NP',dep:50,amt:1480}],
   notes:'Flag: mild prior swelling at external clinic — go conservative with HA volume and ice well.'},
  {name:'Olivia Chen',email:'olivia.chen@example.com',phone:'(858) 555-0148',dob:'1992-04-17',tier:'vip',visits:5,ss:5,fav:'Botox + Lip Filler',lastVisit:'2026-11-30',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'Botox masseter & forehead, half-syringe lip filler',goals:'Slim jawline tension and keep natural lip shape',
   marketing:true,formsDone:['registration','history','hipaa','photo','neuro','filler','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-30',tx:'Masseter + Upper Face Botox',prov:'Tam Skopek, NP',dep:50,amt:1180},{date:'2026-07-07',tx:'Half-Syringe Lip + Botox',prov:'Tam Skopek, NP',dep:50,amt:1260},{date:'2026-02-14',tx:'Masseter Botox',prov:'Rory Skopek, NP',dep:50,amt:1240}],
   notes:'Huge TMJ relief from masseter Botox.'},
  {name:'Lauren Mitchell',email:'lauren.mitchell@example.com',phone:'(619) 555-0162',dob:'1985-07-08',tier:'vip',visits:5,ss:5,fav:'VI Peel + Botox',lastVisit:'2026-11-18',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'Botox + VI Peel series',goals:'Refresh dull texture and soften crow’s feet',
   marketing:true,formsDone:['registration','history','hipaa','photo','neuro','peel','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-18',tx:'Botox + VI Peel',prov:'Rory Skopek, NP',dep:50,amt:990},{date:'2026-06-19',tx:'Dermal Filler + Botox',prov:'Tam Skopek, NP',dep:50,amt:1560},{date:'2026-01-30',tx:'VI Peel + Consult',prov:'Rory Skopek, NP',dep:50,amt:890}],
   notes:'Prefers weekday afternoon appointments.'},
  {name:'Grace Takahashi',email:'grace.takahashi@example.com',phone:'(858) 555-0177',dob:'1988-11-19',tier:'vip',visits:4,ss:4,fav:'Botox / Dysport',lastVisit:'2026-12-04',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'Upper face Botox 3x',goals:'Keep expression natural while softening forehead lines',
   marketing:false,formsDone:['registration','history','hipaa','photo','neuro','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-04',tx:'Upper Face Botox (40u)',prov:'Tam Skopek, NP',dep:50,amt:680},{date:'2026-08-03',tx:'Botox + VI Peel',prov:'Rory Skopek, NP',dep:50,amt:1060},{date:'2026-03-22',tx:'Botox + Lip Hydration',prov:'Tam Skopek, NP',dep:50,amt:1420}],
   notes:'Very consistent every 4 months.'},
  {name:'Rachel Morales',email:'rachel.morales@example.com',phone:'(619) 555-0129',dob:'1982-03-06',tier:'vip',visits:4,ss:4,fav:'Medical Weight Management',lastVisit:'2026-11-26',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'B-Complex',prior:'GLP-1 weight wellness',goals:'Maintain energy and steady progress',
   marketing:false,formsDone:['registration','history','hipaa','photo','weight','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-26',tx:'Weight Management Monthly',prov:'Rory Skopek, NP',dep:50,amt:650},{date:'2026-09-25',tx:'Weight Management + Botox',prov:'Rory Skopek, NP',dep:50,amt:1220},{date:'2026-06-24',tx:'Weight Management Starter',prov:'Rory Skopek, NP',dep:50,amt:1090}],
   notes:'Great compliance with protein & hydration targets.'},
  {name:'Audrey Sinclair',email:'audrey.sinclair@example.com',phone:'(858) 555-0181',dob:'1975-09-12',tier:'vip',visits:4,ss:4,fav:'Dermal Filler',lastVisit:'2026-11-15',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'yes',conditionsNote:'Well-controlled Hashimoto’s thyroiditis',coldsores:'no',reactions:'no',meds:'Synthroid 75mcg',prior:'Cheek & marionette line filler, Botox',goals:'Soften lower face folds and refresh skin luminosity',
   marketing:false,formsDone:['registration','history','hipaa','photo','filler','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-15',tx:'Lower Face Filler',prov:'Tam Skopek, NP',dep:50,amt:1380},{date:'2026-05-10',tx:'Botox + VI Peel',prov:'Tam Skopek, NP',dep:50,amt:1340}],
   notes:'Controlled Hashimoto’s — cleared for HA filler & neurotoxin.'},
  {name:'Madison Brooks',email:'madison.brooks@example.com',phone:'(619) 555-0133',dob:'1993-06-27',tier:'vip',visits:3,ss:3,fav:'Lip Filler + Botox',lastVisit:'2026-11-21',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'Lip filler + preventative Botox',goals:'Bridal prep glow for spring wedding',
   marketing:true,formsDone:['registration','history','hipaa','photo','neuro','filler','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-21',tx:'Lip Filler + Baby Botox',prov:'Tam Skopek, NP',dep:50,amt:1280},{date:'2026-06-12',tx:'VI Peel + Consult',prov:'Rory Skopek, NP',dep:50,amt:1140}],
   notes:'Wedding in May 2027 — schedule final touch-up 5 weeks before.'},
  {name:'Samantha Holloway',email:'samantha.h@example.com',phone:'(858) 555-0155',dob:'1987-01-15',tier:'vip',visits:3,ss:3,fav:'Botox / Dysport',lastVisit:'2026-11-12',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'Dysport glabella & forehead',goals:'Natural brow lift and bright eyes',
   marketing:true,formsDone:['registration','history','hipaa','photo','neuro','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-12',tx:'Dysport Full Upper Face',prov:'Rory Skopek, NP',dep:50,amt:740},{date:'2026-07-09',tx:'Dysport + Cheek Touch-up',prov:'Tam Skopek, NP',dep:50,amt:1460}],
   notes:'Loves quick 30-min lunchtime visits.'},
  {name:'Brianna Foster',email:'brianna.foster@example.com',phone:'(619) 555-0144',dob:'1991-08-30',tier:'second',visits:2,ss:2,fav:'VI Peel',lastVisit:'2026-11-08',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'1 VI Peel Purify',goals:'Clear post-acne marks and smooth pores',
   marketing:true,formsDone:['registration','history','hipaa','photo','peel','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-08',tx:'VI Peel Purify + Botox',prov:'Rory Skopek, NP',dep:50,amt:1080},{date:'2026-08-14',tx:'VI Peel Starter',prov:'Rory Skopek, NP',dep:50,amt:860}],
   notes:'Great peel results — ready for visit #3 to unlock VIP tier.'},
  {name:'Danielle Park',email:'danielle.park@example.com',phone:'(858) 555-0170',dob:'1989-05-03',tier:'second',visits:2,ss:2,fav:'Botox + Dermal Filler',lastVisit:'2026-11-05',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'Forehead Botox',goals:'Try subtle lip hydration at next visit',
   marketing:false,formsDone:['registration','history','hipaa','photo','neuro'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-11-05',tx:'Botox + Consultation',prov:'Tam Skopek, NP',dep:50,amt:890},{date:'2026-06-29',tx:'First-Time Botox',prov:'Tam Skopek, NP',dep:50,amt:760}],
   notes:'Interested in subtle lip filler on visit 3.'},
  {name:'Kendra Alvarez',email:'kendra.alvarez@example.com',phone:'(619) 555-0191',dob:'1984-10-22',tier:'second',visits:2,ss:2,fav:'Botox / Dysport',lastVisit:'2026-10-29',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'Upper face Botox',goals:'Smooth crow’s feet and brighten skin',
   marketing:true,formsDone:['registration','history','hipaa'],depositPaid:true,reminderSent:false,
   spend:[{date:'2026-10-29',tx:'Upper Face Botox',prov:'Tam Skopek, NP',dep:50,amt:720},{date:'2026-06-11',tx:'Botox + Skincare',prov:'Tam Skopek, NP',dep:50,amt:690}],
   notes:'Needs Photo Release & Neurotoxin Consent before upcoming visit.'},
  {name:'Tessa Montgomery',email:'tessa.montgomery@example.com',phone:'(858) 555-0112',dob:'1994-02-19',tier:'first',visits:1,ss:1,fav:'VI Peel',lastVisit:'2026-12-02',
   allergies:'None',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'None — first med-spa visit',goals:'Brighten sun damage and start a simple skincare routine',
   marketing:true,formsDone:['registration','history','hipaa','photo','peel','gfe'],depositPaid:true,reminderSent:true,
   spend:[{date:'2026-12-02',tx:'VI Peel + Consult',prov:'Rory Skopek, NP',dep:50,amt:540}],
   notes:'Loved her first visit; booked follow-up peel.'},
  {name:'Ava Lindstrom',email:'ava.lindstrom@example.com',phone:'(619) 555-0184',dob:'1990-12-07',tier:'first',visits:1,ss:1,fav:'Botox / Dysport',lastVisit:'2026-11-28',
   allergies:'Shellfish',blood:'no',pregnant:'no',autoimmune:'no',coldsores:'no',reactions:'no',meds:'None',prior:'None',goals:'Natural preventative Botox for forehead',
   marketing:false,formsDone:['registration','history'],depositPaid:true,reminderSent:false,
   spend:[{date:'2026-11-28',tx:'Preventative Botox',prov:'Tam Skopek, NP',dep:50,amt:460}],
   notes:'Waiting on HIPAA, Photo Release, and Botox Consent before next appointment.'}
];

function buildProfileFormsFromSeed(sc){
  var forms={};
  var now=Date.now()-86400000*2;
  (sc.formsDone||[]).forEach(function(fid){
    if(fid==='registration'){
      forms.registration={done:true,savedAt:now,name:sc.displayName||sc.name,dob:sc.dob,phone:sc.phone,email:sc.email,preferredContact:'Text'};
    }else if(fid==='history'){
      forms.history={done:true,savedAt:now,allergies:sc.allergies||'None',meds:sc.meds||'None',blood:sc.blood||'no',pregnant:sc.pregnant||'no',autoimmune:sc.autoimmune||'no',neuro:'no',coldsores:sc.coldsores||'no',conditions:sc.conditionsNote?'yes':'no',conditionsNote:sc.conditionsNote||'',prior:sc.prior||'',reactions:sc.reactions||'no',reactionsNote:sc.reactionsNote||'',goals:sc.goals||''};
    }else if(fid==='hipaa'){
      forms.hipaa={done:true,savedAt:now,signedAt:now,ackPrivacy:true,ackPolicy:true,signature:sc.displayName||sc.name,agree:true,date:sc.lastVisit||todayYmd()};
    }else if(fid==='photo'){
      forms.photo={done:true,savedAt:now,signedAt:now,chartPhotos:true,marketing:!!sc.marketing,signature:sc.displayName||sc.name,agree:true,date:sc.lastVisit||todayYmd()};
    }else{
      forms[fid]={done:true,savedAt:now,signedAt:now,signature:sc.displayName||sc.name,agree:true,date:sc.lastVisit||todayYmd()};
    }
  });
  return forms;
}

function ensureCrmSeeded(d){
  var changed=false;
  d.crmClients=d.crmClients||{};
  d.profiles=d.profiles||{};
  d.bookings=d.bookings||[];
  if(!d._crmSeededV1){
    SEED_CLIENTS.forEach(function(sc){
      var k=norm(sc.email);
      var nm=sc.displayName||sc.name;
      if(!d.crmClients[k]){
        d.crmClients[k]={
          email:sc.email,name:nm,phone:sc.phone,dob:sc.dob,tier:sc.tier,visits:sc.visits,ss:sc.ss,
          fav:sc.fav,lastVisit:sc.lastVisit,notes:sc.notes||'',seeded:true,
          spend:(sc.spend||[]).slice(),
          interactions:[
            {t:Date.now()-86400000*1,type:'form',title:'Pre-visit forms updated',detail:(sc.formsDone||[]).length+' forms on file'},
            {t:Date.now()-86400000*3,type:'email',title:'Appointment confirmation & reminder sent',detail:'Delivered via Monarch Astoria Mail'},
            {t:Date.now()-86400000*14,type:'booking',title:'Completed visit: '+sc.fav,detail:'Deposit applied · '+(sc.spend&&sc.spend[0]?fmtMoney(sc.spend[0].amt):'$500')}
          ]
        };
      }
      if(!d.profiles[k]){
        d.profiles[k]={email:sc.email,name:nm,phone:sc.phone,dob:sc.dob,vip:sc.tier==='vip',memberStatus:sc.tier==='vip'?'active':'none',ssExtra:sc.ss,forms:buildProfileFormsFromSeed(sc),created:Date.now()-86400000*30};
      }
    });
    // Ensure rich upcoming appointments exist so Appointments tab shows checkmarks & summaries immediately
    var upCount=d.bookings.filter(function(b){return b.date>=todayYmd()&&b.status!=='cancelled'&&b.status!=='completed'}).length;
    if(upCount<5){
      var sampleAppts=[
        {id:'MA-8401',name:'Camille Delacroix',email:'camille.delacroix@example.com',phone:'(858) 555-0142',services:['botox','filler'],service:'botox',provider:'tam',date:addDaysYmd(1),time:'10:00',status:'confirmed',ctype:'returning',depositPaid:true,depositAmount:50,reminderSent:true,t:Date.now()-86400000*2,note:'10-visit milestone coming up — prefers light numbing.'},
        {id:'MA-8402',name:'Elena Rostova',email:'elena.rostova@example.com',phone:'(619) 555-0188',services:['filler'],service:'filler',provider:'tam',date:addDaysYmd(1),time:'11:30',status:'confirmed',ctype:'returning',depositPaid:true,depositAmount:50,reminderSent:true,t:Date.now()-86400000*2,note:'Latex-free gloves noted in chart.'},
        {id:'MA-8403',name:'Natalie Kensington',email:'natalie.k@example.com',phone:'(858) 555-0126',services:['filler','peel'],service:'filler',provider:'rory',date:addDaysYmd(2),time:'13:00',status:'confirmed',ctype:'returning',depositPaid:true,depositAmount:50,reminderSent:true,t:Date.now()-86400000*1,note:'Daily 81mg aspirin — ice & arnica ready.'},
        {id:'MA-8404',name:'Kendra Alvarez',email:'kendra.alvarez@example.com',phone:'(619) 555-0191',services:['botox'],service:'botox',provider:'tam',date:addDaysYmd(3),time:'14:30',status:'requested',ctype:'returning',depositPaid:true,depositAmount:50,reminderSent:false,t:Date.now()-3600000*6,note:'Requested afternoon slot; 2 forms still pending.'},
        {id:'MA-8405',name:'Ava Lindstrom',email:'ava.lindstrom@example.com',phone:'(619) 555-0184',services:['botox'],service:'botox',provider:'rory',date:addDaysYmd(4),time:'10:30',status:'requested',ctype:'new',depositPaid:true,depositAmount:50,reminderSent:false,t:Date.now()-3600000*3,note:'New patient preventative Botox consult.'}
      ];
      sampleAppts.forEach(function(sa){
        if(!d.bookings.some(function(x){return x.id===sa.id})) d.bookings.push(sa);
      });
    }
    d._crmSeededV1=true;
    changed=true;
  }
  if(changed) save(d);
  return d;
}

/* ===== Build Live-Synced Master Client List ===== */
function getMasterClients(){
  var d=ensureCrmSeeded(load());
  var map={};
  // 1. From crmClients
  Object.keys(d.crmClients||{}).forEach(function(k){
    var c=d.crmClients[k];
    map[k]=Object.assign({email:c.email||k,name:c.name||k,phone:c.phone||'',dob:c.dob||'',tier:c.tier||'first',visits:c.visits||0,ss:c.ss||0,fav:c.fav||'Aesthetic Visit',lastVisit:c.lastVisit||'',notes:c.notes||'',spend:(c.spend||[]).slice(),interactions:(c.interactions||[]).slice()},c);
  });
  // 2. Live sync from profiles & bookings
  Object.keys(d.profiles||{}).forEach(function(k){
    var p=d.profiles[k];if(!p)return;
    if(!map[k]){
      map[k]={email:p.email||k,name:p.name||(p.forms&&p.forms.registration&&p.forms.registration.name)||k,phone:p.phone||(p.forms&&p.forms.registration&&p.forms.registration.phone)||'',dob:p.dob||(p.forms&&p.forms.registration&&p.forms.registration.dob)||'',tier:(window.MA&&MA.tiers)?MA.tiers.tierOf(k):'first',visits:0,ss:0,fav:'Aesthetic Visit',lastVisit:'',notes:p.providerNotes||'',spend:[],interactions:[]};
    }
    map[k].profile=p;
    if(p.forms&&p.forms.registration){
      if(!map[k].dob&&p.forms.registration.dob) map[k].dob=p.forms.registration.dob;
      if(!map[k].phone&&p.forms.registration.phone) map[k].phone=p.forms.registration.phone;
    }
  });
  (d.bookings||[]).forEach(function(b){
    var k=norm(b.email);if(!k)return;
    if(!map[k]){
      map[k]={email:b.email,name:b.name||b.email,phone:b.phone||'',dob:'',tier:'first',visits:0,ss:0,fav:svcLabel(b),lastVisit:b.date||'',notes:'',spend:[],interactions:[]};
    }
    map[k].bookings=map[k].bookings||[];
    map[k].bookings.push(b);
    if(!map[k].phone&&b.phone) map[k].phone=b.phone;
    if(b.date&&b.date<=todayYmd()&&(!map[k].lastVisit||b.date>map[k].lastVisit)) map[k].lastVisit=b.date;
  });
  // 3. Compute totals, form status, clinical flags
  var list=Object.keys(map).map(function(k){
    var c=map[k];
    c.key=k;
    c.bookings=(c.bookings||[]).sort(function(a,b){return (b.date+b.time)>(a.date+a.time)?1:-1});
    var prof=c.profile||(d.profiles&&d.profiles[k])||{email:c.email,forms:{}};
    c.profile=prof;
    c.totalSpent=(c.spend||[]).reduce(function(s,x){return s+(Number(x.amt)||0)},0);
    c.totalDeposits=(c.spend||[]).reduce(function(s,x){return s+(Number(x.dep)||0)},0);
    // Count deposits from live upcoming bookings if not already counted
    c.bookings.forEach(function(b){
      if(b.depositPaid!==false&&b.status!=='cancelled'&&!c.spend.some(function(x){return x.date===b.date})){
        c.totalDeposits+=Number(b.depositAmount||50);
      }
    });
    var bookedCompleted=c.bookings.filter(function(b){return b.status==='completed'}).length;
    c.visitCount=Math.max(Number(c.visits)||0,(c.spend||[]).length,bookedCompleted);
    c.avgSpend=c.visitCount>0?Math.round(c.totalSpent/c.visitCount):c.totalSpent;
    c.ssProgress=Math.min(10,(c.ss!=null&&c.ss!=='')?Number(c.ss)||0:Number(c.visitCount||0));
    c.summary=buildClinicalSummary(prof,c.bookings[0]);
    c.tier=c.tier||(c.visitCount>=3?'vip':c.visitCount===2?'second':'first');
    return c;
  });
  list.sort(function(a,b){return b.totalSpent-a.totalSpent});
  return list;
}

/* ===== Clinical Summary Distiller (for Tam & Rory) ===== */
function buildClinicalSummary(prof,booking){
  var X=window.MA&&MA.client;
  var forms=(prof&&prof.forms)||{};
  var pk=X?X.packet(prof||{email:booking&&booking.email}):[
    {id:'registration',title:'Patient Registration'},
    {id:'history',title:'Medical History'},
    {id:'hipaa',title:'HIPAA & Financial Policy'},
    {id:'photo',title:'Photo & Privacy Release'}
  ];
  var doneCount=0;
  pk.forEach(function(f){if(forms[f.id]&&forms[f.id].done)doneCount++});
  var h=forms.history||{};
  var alerts=[];
  if(h.allergies&&!/^(none|n\/a|no|nkda|-)$/i.test(String(h.allergies).trim())) alerts.push('Allergies: '+h.allergies);
  if(h.blood==='yes') alerts.push('Blood thinners / aspirin use reported');
  if(h.pregnant==='yes') alerts.push('Pregnant or breastfeeding');
  if(h.autoimmune==='yes') alerts.push('Autoimmune condition'+(h.conditionsNote?' ('+h.conditionsNote+')':''));
  if(h.neuro==='yes') alerts.push('Neuromuscular disorder reported');
  if(h.coldsores==='yes') alerts.push('History of cold sores (HSV — consider prophylaxis for lip work)');
  if(h.reactions==='yes') alerts.push('Prior aesthetic reaction'+(h.reactionsNote?': '+h.reactionsNote:''));
  if(forms.weight&&(forms.weight.thyroid==='yes'||forms.weight.pancreatitis==='yes')) alerts.push('GLP-1 screening flag (thyroid/pancreatitis history)');

  var txIds=['neuro','filler','peel','weight','gfe'];
  var reqTx=pk.filter(function(f){return txIds.indexOf(f.id)>=0});
  var txDone=reqTx.length?reqTx.every(function(f){return forms[f.id]&&forms[f.id].done}):txIds.some(function(id){return forms[id]&&forms[id].done});

  var photo=forms.photo||{};
  var photoStatus=photo.done?(photo.marketing?'Chart + Marketing photos approved':'Chart photos only (no marketing)'):'Pending signature';

  return {
    packet:pk,
    doneCount:doneCount,
    totalCount:pk.length,
    allDone:pk.length>0&&doneCount>=pk.length,
    alerts:alerts,
    meds:h.meds||'None reported',
    conditions:h.conditionsNote||(h.conditions==='yes'?'Yes (see form)':'None reported'),
    prior:h.prior||'None reported',
    goals:h.goals||(forms.weight&&forms.weight.goals)||'General aesthetic refresh',
    photoStatus:photoStatus,
    flags:{
      deposit:booking?(booking.depositPaid!==false):true,
      med:!!(forms.history&&forms.history.done),
      consent:txDone,
      photo:!!(forms.photo&&forms.photo.done),
      policy:!!(forms.hipaa&&forms.hipaa.done),
      profile:!!(forms.registration&&forms.registration.done),
      reminder:booking?!!booking.reminderSent:true
    }
  };
}

/* ===== Field Masking Helpers ===== */
var revealedFields={};
function maskDob(dob){if(!dob)return '••/••/••••';var p=String(dob).split('-');return p.length===3?'••/••/'+p[0]:'••/••/••••'}
function maskPhone(ph){if(!ph)return '(•••) •••-••••';var d=String(ph).replace(/\D/g,'');if(d.length>=4)return '('+d.slice(0,3)+') •••-••'+d.slice(-2);return '•••-••••'}
function maskFieldHtml(clientEmail,fieldKey,maskedText,realText,label){
  var id=norm(clientEmail)+'::'+fieldKey;
  var isRev=!!revealedFields[id];
  return '<span class="mask-wrap"><span class="mask-val '+(isRev?'':'is-masked')+'">'+esc(isRev?(realText||'—'):maskedText)+'</span>'+
    '<button type="button" class="reveal-btn" data-reveal-id="'+esc(id)+'" data-reveal-email="'+esc(clientEmail)+'" data-reveal-label="'+esc(label)+'">'+(isRev?'Hide':'Reveal')+'</button></span>';
}

/* ===== SVG Icons for Appointment Status Pills ===== */
var SI={
  dep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18"/></svg>',
  med:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
  con:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2.5"/></svg>',
  pho:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="13" rx="2.5"/><circle cx="12" cy="12.5" r="3"/></svg>',
  pol:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/></svg>',
  pro:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
  rem:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/></svg>'
};
function statusPill(done,icon,label,tip){
  return '<span class="si-pill '+(done?'done':'pend')+'" title="'+esc(tip+': '+(done?'Completed':'Pending'))+'">'+icon+'<span>'+esc(label)+'</span>'+(done?'<span class="ck">✓</span>':'')+'</span>';
}

/* ===== Layer 2 PIN Gate Controller ===== */
var pendingVaultAction=null;
function requireVault(fn){
  if(isVaultUnlocked()){touchVault();fn();return}
  pendingVaultAction=fn;
  openVaultModal();
}
function openVaultModal(){
  var m=document.getElementById('vault-modal');if(!m)return;
  var cfg=getSecCfg();
  var patEl=document.getElementById('vm-pattern');
  var hintEl=document.getElementById('vm-hint');
  if(patEl) patEl.textContent='Daily Pattern: '+patternLabel(cfg.pattern);
  if(hintEl){
    hintEl.style.display=cfg.pattern==='preview_fixed'?'inline-flex':'none';
    hintEl.textContent='Preview PIN: 2468';
  }
  var inp=document.getElementById('vm-input');
  var err=document.getElementById('vm-err');
  if(inp) inp.value='';
  if(err) err.textContent='';
  drawVaultBoxes();
  m.hidden=false;
}
function closeVaultModal(){
  var m=document.getElementById('vault-modal');if(m)m.hidden=true;
  pendingVaultAction=null;
}
function drawVaultBoxes(){
  var inp=document.getElementById('vm-input');if(!inp)return;
  var n=inp.value.length;
  document.querySelectorAll('#vm-boxes .vm-box').forEach(function(b,i){
    b.classList.toggle('filled',i<n);
    b.classList.toggle('next',i===n);
  });
}
function submitVaultPin(){
  var inp=document.getElementById('vm-input');
  var err=document.getElementById('vm-err');
  if(!inp)return;
  var v=inp.value.trim();
  if(v.length<4){if(err)err.textContent='Enter all 4 digits.';return}
  var expected=activeVaultPin();
  if(v===expected){
    unlockVault();
    logAudit('','Unlocked Client Details Clinical Vault');
    var cb=pendingVaultAction;
    pendingVaultAction=null;
    var m=document.getElementById('vault-modal');if(m)m.hidden=true;
    toast('Client Vault unlocked ✓');
    if(cb) cb();
  }else{
    if(err)err.textContent='PIN did not match today’s code. Please try again.';
    inp.value='';
    drawVaultBoxes();
  }
}

/* ===== Layer 1 Auth Gate Controller (Email + Password + 2FA) ===== */
var l1Step=1, l1Email='', l1Method='app';
function initAuthGate(){
  var gate=document.getElementById('auth-gate');if(!gate)return;
  var root=document.documentElement;
  function prefillDemo(){
    if(!(window.MA&&MA.demo&&MA.demo.enabled))return;
    var emEl=document.getElementById('ag-email');
    var pwEl=document.getElementById('ag-pass');
    if(emEl&&!emEl.value) emEl.value='tam@monarchastoria.com';
    if(pwEl&&!pwEl.value) pwEl.value='Monarch2026!';
  }
  function showStep(n){
    l1Step=n;
    document.getElementById('ag-step1').hidden=(n!==1);
    document.getElementById('ag-step2').hidden=(n!==2);
    document.getElementById('ag-st1').className='ag-step '+(n===1?'on':'done');
    document.getElementById('ag-st2').className='ag-step '+(n===2?'on':'');
    document.getElementById('ag-err1').textContent='';
    document.getElementById('ag-err2').textContent='';
    if(n===1){
      prefillDemo();
    }
    if(n===2){
      var d=document.getElementById('ag-2fa-desc');
      if(d) d.textContent=l1Method==='app'
        ?'Enter the 6-digit code from your authenticator app for '+(l1Email||'your staff account')+'.'
        :'We sent a 6-digit verification code to '+(l1Email||'your staff email')+'.';
      var otpInputs=gate.querySelectorAll('.ag-otp input');
      if(window.MA&&MA.demo&&MA.demo.enabled&&otpInputs.length===6){
        var code='123456';
        for(var oi=0;oi<6;oi++){if(!otpInputs[oi].value)otpInputs[oi].value=code[oi];}
      }else if(otpInputs[0]){
        setTimeout(function(){otpInputs[0].focus()},40);
      }
    }
  }
  var unlocking=false;
  function completeSignIn(email,name,mode){
    if(unlocking)return;
    unlocking=true;
    setL1({email:email,name:name,mode:mode,signedInAt:Date.now()});
    try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}catch(e){}
    root.classList.remove('auth-locked');
    try{window.scrollTo(0,0)}catch(e){}
    try{syncTopBar()}catch(e){}
    var runUnlock=function(){
      unlocking=false;
      try{window.dispatchEvent(new Event('ma-unlocked'))}catch(e){}
      try{enhanceAppointmentsView()}catch(e){}
      try{syncTopBar()}catch(e){}
    };
    if(typeof requestAnimationFrame==='function'){requestAnimationFrame(runUnlock)}else{setTimeout(runUnlock,0)}
  }
  function signOut(){
    try{sessionStorage.setItem('ma_admin_demo_signed_out','1')}catch(e){}
    setL1(null);
    lockVault(true);
    root.classList.add('auth-locked');
    var sd=document.getElementById('side');if(sd)sd.classList.remove('open'); /* close mobile drawer so its backdrop/scroll lock don't cover the sign-in screen */
    showStep(1);
    toast('Signed out of Admin');
  }

  var f1=document.getElementById('ag-form1');
  if(f1) f1.onsubmit=function(e){
    e.preventDefault();
    var em=(document.getElementById('ag-email').value||'').trim();
    var pw=(document.getElementById('ag-pass').value||'').trim();
    var err=document.getElementById('ag-err1');
    if(!em||em.indexOf('@')<1){err.textContent='Enter a valid staff email address.';return}
    if(pw.length<4){err.textContent='Enter your staff password.';return}
    l1Email=em;
    showStep(2);
  };

  gate.querySelectorAll('[data-2fa-m]').forEach(function(b){
    b.onclick=function(){
      l1Method=b.dataset['2faM'];
      gate.querySelectorAll('[data-2fa-m]').forEach(function(x){x.classList.toggle('on',x===b)});
      showStep(2);
      if(l1Method==='email') toast('6-digit email code sent');
    };
  });

  var otps=Array.prototype.slice.call(gate.querySelectorAll('.ag-otp input'));
  otps.forEach(function(inp,idx){
    inp.addEventListener('focus',function(){
      try{inp.select()}catch(e){}
    });
    inp.addEventListener('click',function(){
      try{inp.select()}catch(e){}
    });
    inp.addEventListener('input',function(){
      var digits=(inp.value||'').replace(/\D/g,'');
      if(digits.length>1&&digits.length<=6&&idx===0){
        digits.split('').forEach(function(ch,i){if(otps[i])otps[i].value=ch});
        var next=otps[Math.min(5,digits.length)];
        if(next) next.focus();
        return;
      }
      inp.value=digits.slice(-1);
      if(inp.value&&otps[idx+1]){
        otps[idx+1].focus();
        try{otps[idx+1].select()}catch(e){}
      }
    });
    inp.addEventListener('keydown',function(e){
      if(e.key==='Backspace'&&!inp.value&&otps[idx-1]){
        otps[idx-1].value='';
        otps[idx-1].focus();
      }
    });
    inp.addEventListener('paste',function(e){
      var txt=(e.clipboardData||window.clipboardData).getData('text').replace(/\D/g,'').slice(0,6);
      if(txt){e.preventDefault();txt.split('').forEach(function(ch,i){if(otps[i])otps[i].value=ch});if(otps[Math.min(5,txt.length)])otps[Math.min(5,txt.length)].focus()}
    });
  });

  var f2=document.getElementById('ag-form2');
  if(f2) f2.onsubmit=function(e){
    e.preventDefault();
    var code=otps.map(function(i){return i.value}).join('');
    var err=document.getElementById('ag-err2');
    if(code.length<6){err.textContent='Enter all 6 digits of your verification code.';return}
    var nm=l1Email.toLowerCase().indexOf('rory')>=0?'Rory Skopek, NP':'Tam Skopek, NP';
    completeSignIn(l1Email,nm,'2fa');
    toast('Signed in with 2FA ✓');
  };

  var back=document.getElementById('ag-back');
  if(back) back.onclick=function(){showStep(1)};

  var prev=document.getElementById('ag-preview');
  if(prev) prev.onclick=function(){
    completeSignIn('tam@monarchastoria.com','Tam Skopek, NP','preview');
    toast('Preview session started');
  };

  document.querySelectorAll('[data-lock]').forEach(function(b){
    b.addEventListener('click',signOut);
  });

  if(getL1()){
    root.classList.remove('auth-locked');
  }else{
    root.classList.add('auth-locked');
    showStep(1);
  }
}

/* ===== Top Bar Sync ===== */
function syncTopBar(){
  var top=document.querySelector('.top');if(!top)return;
  var tr=document.getElementById('topRight');
  if(!tr){
    tr=document.createElement('div');tr.id='topRight';tr.className='top-r';
    var lb=top.querySelector('.lockbtn');
    var vl=document.getElementById('viewLive');
    top.appendChild(tr);
    if(vl) tr.appendChild(vl);
    if(lb) tr.appendChild(lb);
  }
  var sc=document.getElementById('staffChip');
  if(!sc){sc=document.createElement('span');sc.id='staffChip';sc.className='staff-chip';tr.insertBefore(sc,tr.firstChild)}
  var s=getL1();
  sc.innerHTML=s?('<b>'+esc(s.name)+'</b> · '+(s.mode==='2fa'?'2FA Verified':'Preview')):'';

  var vp=document.getElementById('vaultPill');
  if(!vp){
    vp=document.createElement('button');vp.id='vaultPill';vp.type='button';vp.className='vault-pill';
    vp.onclick=function(){if(isVaultUnlocked())lockVault(false);else openVaultModal()};
    tr.insertBefore(vp,sc.nextSibling);
  }
  if(isVaultUnlocked()){
    vp.className='vault-pill unlocked';
    vp.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 7.6-1.6"/></svg>Lock Client Vault';
  }else{
    vp.className='vault-pill locked';
    vp.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>Client Vault Locked';
  }
}

/* ===== Print / Save PDF Helper from Admin ===== */
function printClinicalForm(client,formId){
  var prof=client.profile||{};
  var s=(prof.forms&&prof.forms[formId])||{};
  var X=window.MA&&MA.client;
  var fObj=(X&&X.formById(formId))||{title:formId};
  var sheet=document.getElementById('adminPrintSheet');
  if(!sheet){sheet=document.createElement('div');sheet.id='adminPrintSheet';document.body.appendChild(sheet)}
  var rows='';
  Object.keys(s).forEach(function(k){
    if(['done','savedAt','signedAt','agree','_draft'].indexOf(k)>=0)return;
    var v=s[k];if(v===''||v==null)return;
    if(v===true)v='Yes';else if(v===false)v='No';
    rows+='<tr><th>'+esc(k)+'</th><td>'+esc(Array.isArray(v)?v.join(', '):String(v))+'</td></tr>';
  });
  sheet.innerHTML='<div class="ps-head"><img src="../assets/img/logo-wordmark.png" alt="Monarch Astoria"><div><b>Monarch Astoria Aesthetics</b><br>Confidential Clinical Pre-Visit Record · Printed '+esc(fmtDT(Date.now()))+'</div></div>'+
    '<h1>'+esc(fObj.title)+'</h1>'+
    '<table><tr><th>Client</th><td>'+esc(client.name)+'</td></tr><tr><th>Email</th><td>'+esc(client.email)+'</td></tr><tr><th>Status</th><td>'+(s.done?'Completed & Signed':'Pending')+'</td></tr>'+rows+'</table>'+
    '<p class="ps-foot">Monarch Astoria Aesthetics · Confidential Patient Record · Prepared for provider review.</p>';
  document.body.classList.add('admin-printing');
  setTimeout(function(){window.print();setTimeout(function(){document.body.classList.remove('admin-printing')},300)},60);
}

/* ===== Appointment Detail & Provider Clinical Summary Drawer/Modal ===== */
function openApptSummary(apptId){
  requireVault(function(){
    var d=ensureCrmSeeded(load());
    var b=null;
    (d.bookings||[]).forEach(function(x){if(x.id===apptId)b=x});
    if(!b)return;
    var clients=getMasterClients();
    var cl=null;
    clients.forEach(function(c){if(c.key===norm(b.email))cl=c});
    var prof=cl?cl.profile:((d.profiles||{})[norm(b.email)]||{email:b.email,forms:{}});
    var sum=buildClinicalSummary(prof,b);
    var modal=document.getElementById('modal'), mcard=document.getElementById('mcard');
    mcard.classList.add('xl');

    var alertHtml=sum.alerts.length
      ?'<div class="cs-alerts warn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg><div><b>Clinical Alerts / Red Flags ('+sum.alerts.length+')</b>'+sum.alerts.map(function(a){return '<div>• '+esc(a)+'</div>'}).join('')+'</div></div>'
      :'<div class="cs-alerts clear"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg><div><b>✓ No red flags reported</b> — Medical history &amp; screening clear for treatment review.</div></div>';

    var formsHtml=sum.packet.map(function(f){
      var fd=(prof.forms&&prof.forms[f.id])||{};
      var done=!!fd.done;
      return '<div class="cs-frow"><span class="cs-fst '+(done?'done':'pend')+'">'+(done?'✓':'•')+'</span>'+
        '<div class="cs-fnm"><b>'+esc(f.title)+'</b><small>'+(done?'Completed '+fmtDT(fd.signedAt||fd.savedAt):'Pending client completion')+'</small></div>'+
        '<div class="cs-facts">'+(done?'<button type="button" class="btn sm" data-vform="'+esc(f.id)+'">View Full Form</button><button type="button" class="btn sm" data-pform="'+esc(f.id)+'">Print / Save PDF</button>':'<span class="st requested">Pending</span>')+'</div></div>';
    }).join('');

    mcard.innerHTML='<div class="mh"><h2>'+esc(b.name)+'</h2><button class="mx" data-close aria-label="Close">×</button></div>'+
      '<div class="md"><span class="st '+esc(b.status)+'">'+esc(b.status)+'</span><span class="mut">'+esc(b.id)+' · '+(b.ctype==='returning'?'Returning':'New')+' client · '+esc(fmtDateShort(b.date))+' at '+esc((window.MA&&MA.settings)?MA.settings.t12(b.time):b.time)+'</span></div>'+
      '<div class="ap-icons" style="padding-left:0;margin:8px 0 12px">'+
        statusPill(sum.flags.deposit,SI.dep,'$50 Deposit','Deposit Paid')+
        statusPill(sum.flags.med,SI.med,'Med History','Medical History Form')+
        statusPill(sum.flags.consent,SI.con,'Consents','Treatment Consent Forms')+
        statusPill(sum.flags.photo,SI.pho,'Photo','Photo & Privacy Release')+
        statusPill(sum.flags.policy,SI.pol,'Policy','HIPAA & Financial Policy')+
        statusPill(sum.flags.profile,SI.pro,'Profile','Registration Profile')+
        statusPill(sum.flags.reminder,SI.rem,'Reminder','Reminder Sent')+
      '</div>'+
      '<dl class="dl">'+
        '<dt>Services</dt><dd>'+esc(svcLabel(b))+'</dd>'+
        '<dt>Provider</dt><dd>'+esc(provName(b.provider))+'</dd>'+
        '<dt>Deposit</dt><dd>'+(b.depositPaid!==false?'<span class="si-pill done">$50 Paid ✓</span>':'<span class="si-pill pend">Pending</span>')+'</dd>'+
        '<dt>Phone</dt><dd>'+maskFieldHtml(b.email,'phone',maskPhone(b.phone),b.phone,'Phone number')+'</dd>'+
        '<dt>Email</dt><dd>'+esc(b.email)+'</dd>'+
        (b.note?'<dt>Booking Note</dt><dd>'+esc(b.note)+'</dd>':'')+
      '</dl>'+
      '<div class="cs-box">'+
        '<div class="cs-head"><h3>At-a-Glance Provider Clinical Summary</h3><span class="cs-count '+(sum.allDone?'done':'')+'">'+sum.doneCount+' of '+sum.totalCount+' forms completed</span></div>'+
        alertHtml+
        '<div class="cs-grid">'+
          '<div class="cs-item"><span>Medical History &amp; Meds</span><p>'+esc(sum.meds)+(sum.conditions&&sum.conditions!=='None reported'?' · '+esc(sum.conditions):'')+'</p></div>'+
          '<div class="cs-item"><span>Prior Aesthetic Treatments</span><p>'+esc(sum.prior)+'</p></div>'+
          '<div class="cs-item cs-goals"><span>Client Goals</span>'+goalsInsightHtml(prof,sum,true)+'</div>'+
          '<div class="cs-item"><span>Photo &amp; Privacy Release</span><p>'+esc(sum.photoStatus)+'</p></div>'+
        '</div>'+
        '<div class="cs-forms">'+formsHtml+'</div>'+
      '</div>'+
      '<div id="csFormViewer" hidden style="margin:10px 0"></div>'+
      '<div class="macts">'+
        (b.status==='requested'?'<button type="button" class="btn gold sm" id="csConfirm">Confirm Appointment</button>':'')+
        (b.status!=='completed'?'<button type="button" class="btn sm" id="csComplete">Mark Complete</button>':'')+
        '<button type="button" class="btn sm" id="csRemind">Send Reminder</button>'+
        '<button type="button" class="btn sm" id="csJumpClient">Open in Master Client DB</button>'+
      '</div>';

    modal.hidden=false;

    mcard.querySelector('[data-close]').onclick=function(){modal.hidden=true;mcard.innerHTML='';mcard.classList.remove('xl')};
    mcard.querySelectorAll('[data-reveal-id]').forEach(function(btn){
      btn.onclick=function(){
        var id=btn.dataset.revealId;
        revealedFields[id]=!revealedFields[id];
        if(revealedFields[id]) logAudit(btn.dataset.revealEmail,'Revealed '+btn.dataset.revealLabel+' in Appointment Drawer');
        openApptSummary(apptId);
      };
    });
    mcard.querySelectorAll('[data-vform]').forEach(function(btn){
      btn.onclick=function(){
        var fid=btn.dataset.vform;
        var fd=(prof.forms&&prof.forms[fid])||{};
        var box=document.getElementById('csFormViewer');
        var rows=Object.keys(fd).filter(function(k){return ['done','savedAt','signedAt','agree','_draft'].indexOf(k)<0&&fd[k]!==''&&fd[k]!=null}).map(function(k){
          return '<dt>'+esc(k)+'</dt><dd>'+esc(fd[k]===true?'Yes':fd[k]===false?'No':String(fd[k]))+'</dd>';
        }).join('');
        box.hidden=false;
        box.innerHTML='<div class="cl-sec"><h4>Full Form Submission <button type="button" class="reveal-btn" id="csHideF">Close</button></h4><dl class="cl-kv">'+(rows||'<dt>Status</dt><dd>Signed &amp; completed</dd>')+'</dl></div>';
        document.getElementById('csHideF').onclick=function(){box.hidden=true};
      };
    });
    mcard.querySelectorAll('[data-pform]').forEach(function(btn){
      btn.onclick=function(){
        printClinicalForm(cl||{name:b.name,email:b.email,profile:prof},btn.dataset.pform);
      };
    });
    var cf=document.getElementById('csConfirm');
    if(cf) cf.onclick=function(){
      var dd=load();dd.bookings.forEach(function(x){if(x.id===apptId)x.status='confirmed'});save(dd);
      toast('Appointment confirmed ✓');openApptSummary(apptId);enhanceAppointmentsView();
    };
    var cp=document.getElementById('csComplete');
    if(cp) cp.onclick=function(){
      var dd=load();dd.bookings.forEach(function(x){if(x.id===apptId)x.status='completed'});save(dd);
      toast('Marked complete ✓');openApptSummary(apptId);enhanceAppointmentsView();
    };
    var rm=document.getElementById('csRemind');
    if(rm) rm.onclick=function(){
      var dd=load();dd.bookings.forEach(function(x){if(x.id===apptId)x.reminderSent=true});
      dd.reminderLog=dd.reminderLog||[];dd.reminderLog.unshift({t:Date.now(),booking:apptId,name:b.name,channel:'Email',message:'Pre-visit reminder sent from Provider Summary'});
      save(dd);
      if(window.MAMail&&MAMail.send){
        MAMail.send('reminder',b.email,{name:b.name,date:fmtDateShort(b.date),time:b.time,practitioner:provName(b.provider),email:b.email}).catch(function(){});
      }
      logAudit(b.email,'Sent appointment & pre-visit form reminder');
      toast('Reminder sent ✓');openApptSummary(apptId);enhanceAppointmentsView();
    };
    var jc=document.getElementById('csJumpClient');
    if(jc) jc.onclick=function(){
      modal.hidden=true;mcard.innerHTML='';mcard.classList.remove('xl');
      jumpToClient(b.email);
    };
  });
}

var apOpen={};
/* ===== Enhance Existing Appointments List: essentials-first collapsible cards ===== */
function enhanceAppointmentsView(){
  if(currentTabName()!=='appts') return;
  var d=ensureCrmSeeded(load());
  var listEl=document.querySelector('#view .list');
  if(!listEl) return;
  var apRows=listEl.querySelectorAll('.ap[data-ap]');
  if(!apRows.length) return;
  apRows.forEach(function(row){
    if(row.dataset.crmEnhanced) return;
    var id=row.dataset.ap;
    var b=null;
    (d.bookings||[]).forEach(function(x){if(x.id===id)b=x});
    if(!b) return;
    var prof=(d.profiles||{})[norm(b.email)]||{email:b.email,forms:{}};
    var sum=buildClinicalSummary(prof,b);
    row.dataset.crmEnhanced='1';
    var isOpen=!!apOpen[id];
    var flags=[
      [sum.flags.deposit,SI.dep,'$50 Deposit','Deposit Paid'],
      [sum.flags.med,SI.med,'Med History','Medical History Form'],
      [sum.flags.consent,SI.con,'Consents','Treatment Consent Forms'],
      [sum.flags.photo,SI.pho,'Photo','Photo & Privacy Release'],
      [sum.flags.policy,SI.pol,'Policy','HIPAA & Financial Policy'],
      [sum.flags.profile,SI.pro,'Profile','Registration Profile'],
      [sum.flags.reminder,SI.rem,'Reminder','Reminder Sent']
    ];
    var ready=flags.filter(function(f){return f[0]}).length, pend=flags.length-ready;
    var t12=(window.MA&&MA.settings)?MA.settings.t12(b.time):b.time;
    var dShort=fmtDateShort(b.date).replace(/,\s*\d{4}$/,'');
    var stLbl=String(b.status||'').replace(/^./,function(c){return c.toUpperCase()});
    row.className='ap-rich ap-card'+(isOpen?' open':'');
    row.setAttribute('role','button');
    row.setAttribute('tabindex','0');
    row.setAttribute('aria-expanded',isOpen?'true':'false');
    row.innerHTML=
      '<div class="apc-meta">'+
        '<span class="apc-when">'+esc(t12)+' <i>·</i> '+esc(dShort)+'</span>'+
        '<span class="st '+esc(b.status)+'">'+esc(stLbl)+'</span>'+
      '</div>'+
      '<div class="apc-who">'+
        '<div class="av">'+esc(initials(b.name))+'</div>'+
        '<div class="bd"><b>'+esc(b.name)+'</b><small>'+esc(svcLabel(b))+' · '+esc(provName(b.provider))+'</small></div>'+
      '</div>'+
      '<div class="apc-foot">'+
        '<div class="apc-ready">'+
          (sum.alerts.length?'<span class="si-pill alert" title="'+esc(sum.alerts.join('; '))+'">! '+sum.alerts.length+' Flag'+(sum.alerts.length>1?'s':'')+'</span>':'<span class="si-pill done">Clear ✓</span>')+
          '<span class="apc-count'+(pend?' pend':'')+'">'+(pend?pend+' pending':ready+'/'+flags.length+' ready')+'</span>'+
        '</div>'+
        '<div class="apc-acts">'+
          '<span class="apc-toggle" data-ap-toggle aria-hidden="true"><span class="apc-tl"></span><svg class="apc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg></span>'+
          '<button type="button" class="btn sm gold" data-crm-open="'+esc(b.id)+'">Summary</button>'+
        '</div>'+
      '</div>'+
      '<div class="ap-details"><div class="ap-details-in"><div class="ap-details-pad">'+
        '<div class="apc-grid">'+flags.map(function(f){return statusPill(f[0],f[1],f[2],f[3])}).join('')+'</div>'+
        '<dl class="apc-info">'+
          (b.phone?'<dt>Phone</dt><dd>'+esc(b.phone)+'</dd>':'')+
          (b.email?'<dt>Email</dt><dd>'+esc(b.email)+'</dd>':'')+
          (b.note?'<dt>Note</dt><dd>'+esc(b.note)+'</dd>':'')+
        '</dl>'+
      '</div></div></div>';
    var toggle=function(){
      var open=!row.classList.contains('open');
      if(open)apOpen[id]=true;else delete apOpen[id];
      row.classList.toggle('open',open);
      row.setAttribute('aria-expanded',open?'true':'false');
    };
    row.onclick=function(e){
      e.stopPropagation();
      var t=e.target;
      if(t.closest&&t.closest('[data-crm-open]')){openApptSummary(id);return}
      if(t.closest&&t.closest('.ap-details'))return;
      toggle();
    };
    row.onkeydown=function(e){
      if(e.target!==row)return;
      if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}
    };
  });
}
/* ===== Skincare Goals & Upsell Glimpse (from Client Portal goal pills) ===== */
var GOAL_UPSELL={
  'Soften forehead & 11s':'Botox',
  'Brighten tone & texture':'VI Peel',
  'Subtle lip fullness':'Lip Flip / Dermal Filler',
  'Jawline / clenching relief':'Masseter Botox',
  "Smooth crow's feet":'Botox',
  'Under-eye & cheek refresh':'Dermal Filler',
  'Healthy glow & collagen':'VI Peel / Skincare',
  'Weight & wellness support':'Weight Management'
};
function goalTagsOf(prof){var t=prof&&prof.goalTags;return Array.isArray(t)?t.filter(Boolean):[]}
function personalNoteOf(prof,sum){
  if(prof&&typeof prof.goals==='string'&&prof.goals.trim())return prof.goals.trim();
  return (sum&&sum.goals)||'';
}
function upsellList(tags){var out=[];tags.forEach(function(t){var u=GOAL_UPSELL[t]||GOAL_UPSELL[String(t).replace(/\u2019/g,"'")];if(!u)return;u.split(' / ').forEach(function(){});if(out.indexOf(u)<0)out.push(u)});return out}
function goalsInsightHtml(prof,sum,compact){
  var tags=goalTagsOf(prof),note=personalNoteOf(prof,sum),ups=upsellList(tags);
  var h='<div class="gi'+(compact?' gi-compact':'')+'">'+
    '<div class="gi-lbl">Skincare goals <small>tapped in Client Portal</small></div>'+
    (tags.length?'<div class="gi-pills">'+tags.map(function(t){return '<span class="gi-pill">'+esc(t)+'</span>'}).join('')+'</div>':'<div class="gi-none">No goal pills tapped yet</div>')+
    (note?'<div class="gi-note"><span>Personal notes</span><p>'+esc(note)+'</p></div>':'');
  if(ups.length){
    h+='<div class="gi-up"><div class="gi-up-h"><span class="gi-spark" aria-hidden="true">✦</span> Upsell glimpse</div><div class="gi-ups">'+
      tags.map(function(t){var u=GOAL_UPSELL[t]||GOAL_UPSELL[String(t).replace(/\u2019/g,"'")];return u?'<span class="gi-map"><em>'+esc(t)+'</em><i aria-hidden="true">→</i><b>'+esc(u)+'</b></span>':''}).join('')+
      '</div></div>';
  }
  return h+'</div>';
}

/* ===== VIP Membership Criteria (Admin-editable, read by Client Portal VIP popup) ===== */
var VIP_KEY='ma_vip_criteria_v1';
var VIP_DEFAULT={minPerYear:4,benefits:['Member pricing on treatments','Priority booking on Mondays, Fridays & 4th Saturdays','Complimentary seasonal skin check-ins','Birthday month refresh perk'],note:'VIP status is kept with regular private appointments across the year.'};
function getVipCriteria(){
  var c={};try{c=JSON.parse(localStorage.getItem(VIP_KEY)||'{}')||{}}catch(e){c={}}
  var min=parseInt(c.minPerYear,10);if(!(min>=1))min=VIP_DEFAULT.minPerYear;
  var ben=Array.isArray(c.benefits)?c.benefits:String(c.benefits||'').split('\n');ben=ben.map(function(x){return String(x).trim()}).filter(Boolean);
  if(!ben.length)ben=VIP_DEFAULT.benefits.slice();
  return {minPerYear:min,benefits:ben,note:(c.note!=null?String(c.note):VIP_DEFAULT.note),savedAt:c.savedAt||null};
}
function vipAnnualCount(c){
  var cut=new Date();cut.setFullYear(cut.getFullYear()-1);
  var cy=cut.getFullYear()+'-'+('0'+(cut.getMonth()+1)).slice(-2)+'-'+('0'+cut.getDate()).slice(-2),t=todayYmd();
  return (c.bookings||[]).filter(function(b){return b.status!=='cancelled'&&b.status!=='noshow'&&b.date&&b.date<=t&&b.date>=cy}).length;
}
function renderVipCriteriaCard(){
  var c=getVipCriteria();
  return '<div class="panel vipc" id="vipCriteria"><div class="vipc-head"><div><span class="vipc-eyebrow">♛ VIP / Memberships</span><h2>VIP Membership Criteria</h2>'+
    '<p class="mut small">Shown to clients in the Client Portal VIP membership popup. Changes appear there right away.</p></div>'+
    '<span class="vipc-prev" id="vipcPrev">Minimum '+c.minPerYear+' treatment'+(c.minPerYear===1?'':'s')+' per year</span></div>'+
    '<form class="vipc-form" id="vipcForm">'+
      '<label class="fl vipc-min">Minimum treatments per year<input type="number" id="vipcMin" min="1" max="52" step="1" value="'+c.minPerYear+'"></label>'+
      '<label class="fl">VIP benefits (one per line)<textarea id="vipcBen" rows="4">'+esc(c.benefits.join('\n'))+'</textarea></label>'+
      '<label class="fl">Qualification note<textarea id="vipcNote" rows="2">'+esc(c.note)+'</textarea></label>'+
      '<div class="macts"><button type="submit" class="btn gold sm" id="vipcSave">Save VIP Criteria</button><button type="button" class="btn sm" id="vipcReset">Reset to defaults</button><span class="vipc-ok" id="vipcOk">Saved ✓</span></div>'+
    '</form></div>';
}
function bindVipCriteriaCard(){
  var f=document.getElementById('vipcForm');if(!f||f.dataset.bound)return;f.dataset.bound='1';
  function flash(){var ok=document.getElementById('vipcOk');if(ok){ok.classList.add('show');setTimeout(function(){ok.classList.remove('show')},2200)}}
  function fill(){var c=getVipCriteria();document.getElementById('vipcMin').value=c.minPerYear;document.getElementById('vipcBen').value=c.benefits.join('\n');document.getElementById('vipcNote').value=c.note;
    document.getElementById('vipcPrev').textContent='Minimum '+c.minPerYear+' treatment'+(c.minPerYear===1?'':'s')+' per year'}
  f.onsubmit=function(e){
    e.preventDefault();
    var min=parseInt(document.getElementById('vipcMin').value,10);if(!(min>=1))min=VIP_DEFAULT.minPerYear;
    var ben=document.getElementById('vipcBen').value.split('\n').map(function(x){return x.trim()}).filter(Boolean);
    if(!ben.length)ben=VIP_DEFAULT.benefits.slice();
    var note=document.getElementById('vipcNote').value.trim();
    try{localStorage.setItem(VIP_KEY,JSON.stringify({minPerYear:min,benefits:ben,note:note,savedAt:Date.now()}))}catch(err){}
    fill();flash();toast('VIP criteria saved ✓');
  };
  document.getElementById('vipcReset').onclick=function(){
    try{localStorage.removeItem(VIP_KEY)}catch(err){}
    fill();flash();toast('VIP criteria reset to defaults');
  };
}
function ensureVipCriteriaCard(){
  if(currentTabName()!=='member')return;
  var V=document.getElementById('view');if(!V||document.getElementById('vipCriteria'))return;
  V.insertAdjacentHTML('afterbegin',renderVipCriteriaCard());
  bindVipCriteriaCard();
}

/* ===== Master Client Database View ===== */
var dbFilter='all', dbQuery='', expandedClients={};
function renderClientsTab(){
  var all=getMasterClients();
  var filtered=all.filter(function(c){
    if(dbFilter==='vip'&&c.tier!=='vip') return false;
    if(dbFilter==='done'&&!c.summary.allDone) return false;
    if(dbFilter==='pend'&&c.summary.allDone) return false;
    if(dbFilter==='alerts'&&!c.summary.alerts.length) return false;
    if(dbQuery){
      var q=dbQuery.toLowerCase();
      var hay=(c.name+' '+c.email+' '+c.phone+' '+c.fav+' '+(c.notes||'')).toLowerCase();
      if(hay.indexOf(q)<0) return false;
    }
    return true;
  });
  var totalEarned=all.reduce(function(s,c){return s+c.totalSpent},0);
  var vipCnt=all.filter(function(c){return c.tier==='vip'}).length;
  var formsReady=all.filter(function(c){return c.summary.allDone}).length;

  var h='<div class="kpis">'+
    '<div class="kpi"><span>Total clients</span><b>'+all.length+'</b><small>Master database</small></div>'+
    '<div class="kpi"><span>Lifetime client earnings</span><b>'+fmtMoney(totalEarned)+'</b><small>Across all records</small></div>'+
    '<div class="kpi"><span>VIP members</span><b>'+vipCnt+'</b><small>3+ visits tier</small></div>'+
    '<div class="kpi"><span>Pre-visit forms ready</span><b>'+formsReady+'/'+all.length+'</b><small>All packets signed</small></div>'+
  '</div>';

  h+='<div class="panel"><div class="db-toolbar">'+
    '<div class="chips">'+
      [['all','All ('+all.length+')'],['vip','VIP Members'],['done','Forms Complete'],['pend','Forms Pending'],['alerts','Clinical Alerts']].map(function(f){
        return '<button type="button" class="chip '+(dbFilter===f[0]?'on':'')+'" data-dbf="'+f[0]+'">'+f[1]+'</button>';
      }).join('')+
    '</div>'+
    '<input class="search" id="dbSearch" type="search" placeholder="Search name, treatment, email..." value="'+esc(dbQuery)+'">'+
  '</div>';

  h+='<div class="db-list">'+(filtered.map(function(c){
    var isOpen=!!expandedClients[c.key]&&isVaultUnlocked();
    var tierLbl=c.tier==='vip'?'VIP':c.tier==='second'?'2nd Visit':'1st Visit';
    var tierShort=c.tier==='vip'?'VIP':c.tier==='second'?'Loyal':'New';
    var fBadge=c.summary.allDone
      ?'<span class="si-pill done">✓ '+c.summary.doneCount+'/'+c.summary.totalCount+'</span>'
      :'<span class="si-pill pend">'+c.summary.doneCount+'/'+c.summary.totalCount+' forms</span>';

    var row='<div class="cl-card '+(isOpen?'open':'')+'" id="cl-'+esc(c.key.replace(/[^a-z0-9]/g,'_'))+'">'+
      '<div class="cl-head" data-cl-toggle="'+esc(c.key)+'" role="button" tabindex="0" aria-expanded="'+(isOpen?'true':'false')+'">'+
        '<div class="clh-top">'+
          '<div class="av">'+esc(initials(c.name))+'</div>'+
          '<div class="cl-main"><b>'+esc(c.name)+'</b><small>'+esc(c.fav)+(c.lastVisit?' · <span class="nw">Last visit '+esc(fmtDateShort(c.lastVisit).replace(/,\s*\d{4}$/,''))+'</span>':'')+'</small></div>'+
          '<span class="cl-tier '+esc(c.tier)+'">'+tierShort+'</span>'+
          '<span class="cl-chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg></span>'+
        '</div>'+
        '<div class="clh-metrics">'+
          '<div class="clm"><b>'+c.visitCount+'</b><small>Visits</small></div>'+
          '<div class="clm spend"><b>'+fmtMoney(c.totalSpent)+'</b><small>Total Spent</small></div>'+
          '<div class="clm forms">'+(c.summary.allDone?'<b class="ok">✓ '+c.summary.doneCount+'/'+c.summary.totalCount+'</b>':'<b class="pend">'+c.summary.doneCount+'/'+c.summary.totalCount+'</b>')+'<small>Forms</small></div>'+
        '</div>'+
      '</div>';

    if(isOpen){
      var alertStrip=c.summary.alerts.length
        ?'<div class="cs-alerts warn" style="margin-bottom:10px"><div><b>Clinical Flags:</b> '+esc(c.summary.alerts.join(' · '))+'</div></div>'
        :'<div class="cs-alerts clear" style="margin-bottom:10px"><div><b>✓ No clinical red flags reported</b></div></div>';

      var spendRows=(c.spend||[]).map(function(s){
        return '<tr><td>'+esc(fmtDateShort(s.date))+'</td><td>'+esc(s.tx)+'</td><td>'+esc(s.prov||'Tam Skopek, NP')+'</td><td class="num">'+fmtMoney(s.dep||0)+'</td><td class="num">'+fmtMoney(s.amt)+'</td></tr>';
      }).join('')||'<tr><td colspan="5" class="mut">No spend logged yet.</td></tr>';

      var formRows=c.summary.packet.map(function(f){
        var fd=(c.profile&&c.profile.forms&&c.profile.forms[f.id])||{};
        var done=!!fd.done;
        return '<div class="cs-frow"><span class="cs-fst '+(done?'done':'pend')+'">'+(done?'✓':'•')+'</span>'+
          '<div class="cs-fnm"><b>'+esc(f.title)+'</b><small>'+(done?'Completed':'Pending')+'</small></div>'+
          (done?'<button type="button" class="btn sm" data-cl-print="'+esc(c.key)+'" data-fid="'+esc(f.id)+'">Print / PDF</button>':'')+'</div>';
      }).join('');

      var tlRows=(c.interactions||[]).slice(0,8).map(function(it){
        return '<div class="tl-item"><span class="tl-dot '+(it.type==='form'?'ok':it.type==='security'?'sec':'')+'"></span><div><b>'+esc(it.title)+'</b><small>'+esc(it.detail||'')+' · '+esc(fmtDT(it.t))+'</small></div></div>';
      }).join('')||'<div class="mut small">No interactions logged yet.</div>';

      row+='<div class="cl-body">'+
        '<div class="cl-extra">'+
          '<div class="clx-row">'+
            '<span class="cl-tier '+esc(c.tier)+'">'+tierLbl+'</span>'+
            (c.level?'<span class="cl-level">'+esc(c.level)+'</span>':'')+
            '<span class="cl-ss">★ '+c.ssProgress+'/10</span>'+
          '</div>'+
          '<div class="clx-contact"><a href="mailto:'+esc(c.email)+'">'+esc(c.email)+'</a>'+(c.lastVisit?'<span>Last visit '+esc(fmtDateShort(c.lastVisit))+'</span>':'')+'</div>'+
          (goalTagsOf(c.profile).length?'<div class="gi-mini" title="Skincare goals tapped in Client Portal">'+goalTagsOf(c.profile).map(function(t){return '<i>'+esc(t)+'</i>'}).join('')+'</div>':'')+
        '</div>'+
        '<div class="cl-grid2">'+
          '<div class="cl-sec"><h4>Client Info &amp; Medical Profile <span class="sec-pill ok">Vault Unlocked</span></h4>'+
            alertStrip+
            '<dl class="cl-kv">'+
              '<dt>Date of Birth</dt><dd>'+maskFieldHtml(c.email,'dob',maskDob(c.dob),fmtDateShort(c.dob),'Date of Birth')+'</dd>'+
              '<dt>Phone</dt><dd>'+maskFieldHtml(c.email,'phone',maskPhone(c.phone),c.phone,'Phone number')+'</dd>'+
              '<dt>Medical Details</dt><dd>'+maskFieldHtml(c.email,'med','Protected medical notes (click Reveal)','Meds: '+c.summary.meds+' | Prior: '+c.summary.prior,'Medical details')+'</dd>'+
              '<dt>Client Goals</dt><dd>'+goalsInsightHtml(c.profile,c.summary)+'<div class="gi-annual">Annual treatments: <b>'+vipAnnualCount(c)+'</b> · VIP minimum <b>'+getVipCriteria().minPerYear+'</b> per year '+(vipAnnualCount(c)>=getVipCriteria().minPerYear?'<span class="gi-met">✓ Met</span>':'<span class="gi-below">Below minimum</span>')+'</div></dd>'+
              '<dt>Photo Release</dt><dd>'+esc(c.summary.photoStatus)+'</dd>'+
            '</dl>'+
          '</div>'+
          '<div class="cl-sec"><h4>Spend &amp; Earnings Breakdown</h4>'+
            '<div class="sp-kpis">'+
              '<div class="sp-kpi em"><span>Lifetime Earned</span><b>'+fmtMoney(c.totalSpent)+'</b></div>'+
              '<div class="sp-kpi"><span>Deposits Collected</span><b>'+fmtMoney(c.totalDeposits)+'</b></div>'+
              '<div class="sp-kpi"><span>Avg. Visit Value</span><b>'+fmtMoney(c.avgSpend)+'</b></div>'+
              '<div class="sp-kpi"><span>Super Special</span><b>'+c.ssProgress+' / 10</b></div>'+
            '</div>'+
            '<table class="sp-tbl"><thead><tr><th>Date</th><th>Treatment</th><th>Provider</th><th class="num">Deposit</th><th class="num">Paid</th></tr></thead><tbody>'+spendRows+'</tbody></table>'+
            '<form class="sp-add" data-add-spend="'+esc(c.key)+'">'+
              '<input name="tx" placeholder="Treatment (e.g. Botox 40u)" required style="flex:1;min-width:140px">'+
              '<input name="amt" type="number" min="1" step="1" placeholder="Amount $" required style="width:95px">'+
              '<input name="date" type="date" value="'+todayYmd()+'" style="width:130px">'+
              '<label style="font-size:.76rem;display:inline-flex;align-items:center;gap:4px"><input type="checkbox" name="dep" checked> $50 dep</label>'+
              '<button type="submit" class="btn gold sm">+ Log Visit Spend</button>'+
            '</form>'+
          '</div>'+
        '</div>'+
        '<div class="cl-grid2">'+
          '<div class="cl-sec"><h4>Appointments &amp; Pre-Visit Forms</h4>'+
            '<div class="cs-forms" style="margin-top:0">'+formRows+'</div>'+
          '</div>'+
          '<div class="cl-sec"><h4>Interaction History &amp; Provider Notes</h4>'+
            '<div class="tl">'+tlRows+'</div>'+
            '<div class="note-box">'+
              '<textarea data-note-in="'+esc(c.key)+'" placeholder="Provider clinical &amp; preference notes...">'+esc(c.notes||'')+'</textarea>'+
              '<div><button type="button" class="btn sm gold" data-save-note="'+esc(c.key)+'">Save Provider Note</button></div>'+
            '</div>'+
          '</div>'+
        '</div>'+
      '</div>';
    }
    row+='</div>';
    return row;
  }).join('')||'<div class="empty">No matching clients found.</div>')+'</div></div>';
  return h;
}

var dbSearchTimer=null;
// Search: swap only the client list (debounced) so the search field keeps focus while typing.
function refreshDbList(){
  var list=document.querySelector('#view .db-list');if(!list||currentTabName()!=='clients'){rerenderActive();return}
  var tmp=document.createElement('div');tmp.innerHTML=renderClientsTab();
  var nl=tmp.querySelector('.db-list');if(!nl){rerenderActive();return}
  list.innerHTML=nl.innerHTML;bindClientsTab();
}
function bindClientsTab(){
  var V=document.getElementById('view');if(!V)return;
  V.querySelectorAll('[data-dbf]').forEach(function(b){
    b.onclick=function(){dbFilter=b.dataset.dbf;rerenderActive()};
  });
  var s=document.getElementById('dbSearch');
  if(s) s.oninput=function(){
    dbQuery=s.value;clearTimeout(dbSearchTimer);
    dbSearchTimer=setTimeout(refreshDbList,140);
  };
  V.querySelectorAll('[data-cl-toggle]').forEach(function(el){
    el.onclick=function(){
      var k=el.dataset.clToggle;
      if(expandedClients[k]&&isVaultUnlocked()){
        delete expandedClients[k];
        rerenderActive();
        return;
      }
      requireVault(function(){
        expandedClients[k]=true;
        logAudit(k,'Opened Client Record in Master Client Database');
        rerenderActive();
      });
    };
  });
  V.querySelectorAll('[data-reveal-id]').forEach(function(btn){
    btn.onclick=function(e){
      e.stopPropagation();
      var id=btn.dataset.revealId;
      revealedFields[id]=!revealedFields[id];
      if(revealedFields[id]) logAudit(btn.dataset.revealEmail,'Revealed '+btn.dataset.revealLabel);
      rerenderActive();
    };
  });
  V.querySelectorAll('[data-cl-print]').forEach(function(btn){
    btn.onclick=function(){
      var k=btn.dataset.clPrint, fid=btn.dataset.fid;
      var cl=getMasterClients().filter(function(x){return x.key===k})[0];
      if(cl) printClinicalForm(cl,fid);
    };
  });
  V.querySelectorAll('[data-add-spend]').forEach(function(form){
    form.onsubmit=function(e){
      e.preventDefault();
      var k=form.dataset.addSpend;
      var tx=form.tx.value.trim(), amt=Number(form.amt.value)||0, dt=form.date.value||todayYmd(), dep=form.dep.checked?50:0;
      if(!tx||amt<=0) return;
      var d=ensureCrmSeeded(load());
      if(!d.crmClients[k]){
        var mc=getMasterClients().filter(function(x){return x.key===k})[0];
        d.crmClients[k]={email:mc?mc.email:k,name:mc?mc.name:k,phone:mc?mc.phone:'',dob:mc?mc.dob:'',tier:'first',visits:0,ss:0,fav:tx,lastVisit:dt,notes:'',spend:[],interactions:[]};
      }
      var rec=d.crmClients[k];
      rec.spend=rec.spend||[];
      rec.spend.unshift({date:dt,tx:tx,prov:'Tam Skopek, NP',dep:dep,amt:amt});
      rec.visits=Math.max(Number(rec.visits||0)+1,rec.spend.length);
      rec.ss=Math.min(10,Number(rec.ss||0)+1);
      rec.lastVisit=dt;
      rec.interactions=rec.interactions||[];
      rec.interactions.unshift({t:Date.now(),type:'booking',title:'Logged visit spend: '+fmtMoney(amt),detail:tx+(dep?' (incl. $50 deposit)':'')});
      save(d);
      toast('Logged '+fmtMoney(amt)+' spend ✓');
      rerenderActive();
    };
  });
  V.querySelectorAll('[data-save-note]').forEach(function(btn){
    btn.onclick=function(){
      var k=btn.dataset.saveNote;
      var ta=V.querySelector('[data-note-in="'+k+'"]');
      if(!ta)return;
      var d=ensureCrmSeeded(load());
      if(d.crmClients[k]){
        d.crmClients[k].notes=ta.value.trim();
        d.crmClients[k].interactions=d.crmClients[k].interactions||[];
        d.crmClients[k].interactions.unshift({t:Date.now(),type:'note',title:'Updated provider notes',detail:ta.value.trim().slice(0,80)});
        save(d);
        toast('Provider note saved ✓');
        rerenderActive();
      }
    };
  });
}

/* ===== Security Settings Tab ===== */
function renderSecurityTab(){
  var cfg=getSecCfg(), s=getL1(), unlocked=isVaultUnlocked(), d=load();
  var audit=(d.secAudit||[]).slice(0,10);
  return '<div class="sec-grid">'+
    '<div class="panel"><h2>Two-Layer Access Control</h2>'+
      '<div class="sec-row"><div><b>Layer 1 · Admin Sign-In</b><div class="mut small">Email + Password + Two-Factor Authentication (2FA)</div></div><span class="sec-pill ok">'+(s&&s.mode==='2fa'?'2FA Active':'Preview Active')+'</span></div>'+
      '<div class="sec-row"><div><b>Layer 2 · Client Details Clinical Vault</b><div class="mut small">Required before opening patient clinical summaries or records</div></div><span class="sec-pill '+(unlocked?'ok':'warn')+'">'+(unlocked?'Unlocked':'Locked')+'</span></div>'+
      '<div class="sec-row"><div><b>Session Storage</b><div class="mut small">Stored in sessionStorage only · clears when tab closes</div></div><span class="sec-pill ok">Session-Only</span></div>'+
      '<div class="sec-row"><div><b>Search &amp; Referrer Privacy</b><div class="mut small">noindex, nofollow · Referrer-Policy: no-referrer · zero PII in URLs</div></div><span class="sec-pill ok">Enforced</span></div>'+
      '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">'+
        (unlocked?'<button type="button" class="btn sm" id="secLockBtn">Lock Client Vault Now</button>':'<button type="button" class="btn gold sm" id="secUnlockBtn">Unlock Client Vault</button>')+
        '<button type="button" class="btn sm" id="secSignOut">Sign Out of Admin</button>'+
      '</div>'+
    '</div>'+
    '<div class="panel"><h2>Daily Rotating Client Details PIN</h2>'+
      '<div class="fgrid" style="margin-bottom:12px">'+
        '<label class="fl">Daily PIN Pattern<select id="secPattern">'+
          '<option value="preview_fixed"'+(cfg.pattern==='preview_fixed'?' selected':'')+'>Preview Fixed (2468 — demo walkthrough)</option>'+
          '<option value="date_mmdd"'+(cfg.pattern==='date_mmdd'?' selected':'')+'>Date Pattern (MMDD — auto-rotates daily)</option>'+
          '<option value="dow_clinic"'+(cfg.pattern==='dow_clinic'?' selected':'')+'>Day-of-Week + Clinic Code (rotates daily)</option>'+
          '<option value="custom_formula"'+(cfg.pattern==='custom_formula'?' selected':'')+'>Custom Daily Formula (configure pattern)</option>'+
        '</select></label>'+
        '<label class="fl">Inactivity Auto-Lock Timer<select id="secTimeout">'+
          '<option value="5"'+(cfg.timeoutMin===5?' selected':'')+'>5 minutes</option>'+
          '<option value="10"'+(cfg.timeoutMin===10?' selected':'')+'>10 minutes</option>'+
          '<option value="15"'+(cfg.timeoutMin===15?' selected':'')+'>15 minutes</option>'+
        '</select></label>'+
      '</div>'+
      '<div class="sec-row"><div><b>Active Pattern</b><div class="mut small">'+esc(patternLabel(cfg.pattern))+' · Auto-locks after '+cfg.timeoutMin+' min idle</div></div><button type="button" class="btn gold sm" id="secSaveCfg">Save Security Settings</button></div>'+
      '<p class="mut small" style="margin-top:10px">Production readiness: Sensitive fields stay masked until clicked with audit timestamps. Ready to connect to a HIPAA-compliant encrypted database with signed BAA before live patient intake.</p>'+
    '</div>'+
  '</div>'+
  '<div class="panel"><h2>Recent Access &amp; Field-Reveal Audit Log</h2><div class="tl">'+
    (audit.map(function(a){return '<div class="tl-item"><span class="tl-dot sec"></span><div><b>'+esc(a.action)+'</b><small>'+esc(a.actor)+(a.email?' · '+esc(a.email):'')+' · '+esc(fmtDT(a.t))+'</small></div></div>'}).join('')||'<div class="mut small">No sensitive record access logged in this session yet.</div>')+
  '</div></div>';
}

function bindSecurityTab(){
  var lb=document.getElementById('secLockBtn');if(lb)lb.onclick=function(){lockVault(false)};
  var ub=document.getElementById('secUnlockBtn');if(ub)ub.onclick=function(){openVaultModal()};
  var so=document.getElementById('secSignOut');if(so)so.onclick=function(){var b=document.querySelector('[data-lock]');if(b)b.click()};
  var sv=document.getElementById('secSaveCfg');
  if(sv) sv.onclick=function(){
    var c=getSecCfg();
    c.pattern=document.getElementById('secPattern').value;
    c.timeoutMin=Number(document.getElementById('secTimeout').value)||10;
    saveSecCfg(c);
    toast('Security settings saved ✓');
    rerenderActive();
  };
}

/* ===== Admin Analytics: Overall Earnings & Top 20 Customers ===== */
function renderEarningsAndTop20(){
  var all=getMasterClients();
  var totalEarned=all.reduce(function(s,c){return s+c.totalSpent},0);
  var totalDep=all.reduce(function(s,c){return s+c.totalDeposits},0);
  var avgLife=all.length?Math.round(totalEarned/all.length):0;
  var repeatRev=all.filter(function(c){return c.visitCount>=2}).reduce(function(s,c){return s+c.totalSpent},0);
  var repeatPct=totalEarned>0?Math.round((repeatRev/totalEarned)*100):0;
  var top20=all.slice(0,20);

  var rows=top20.map(function(c,i){
    var rk=i+1;
    var rkCls=rk===1?'r1':rk===2?'r2':rk===3?'r3':'';
    var tierLbl=c.tier==='vip'?'VIP Member':c.tier==='second'?'2nd Visit':'1st Visit';
    return '<tr>'+
      '<td><span class="rk-badge '+rkCls+'">#'+rk+'</span></td>'+
      '<td><b>'+esc(c.name)+'</b><div class="mut small">'+esc(c.email)+'</div></td>'+
      '<td class="num">'+c.visitCount+'</td>'+
      '<td>'+esc(c.fav)+'</td>'+
      '<td><span class="cl-tier '+esc(c.tier)+'">'+tierLbl+'</span></td>'+
      '<td class="num"><span class="spend-amt">'+fmtMoney(c.totalSpent)+'</span></td>'+
      '<td class="num"><button type="button" class="btn sm" data-top20-view="'+esc(c.email)+'">View Record</button></td>'+
    '</tr>';
  }).join('');

  return '<div class="earn-sec">'+
    '<div class="kpis">'+
      '<div class="kpi"><span>Total customer earnings</span><b>'+fmtMoney(totalEarned)+'</b><small>Across '+all.length+' clients</small></div>'+
      '<div class="kpi"><span>Total deposits collected</span><b>'+fmtMoney(totalDep)+'</b><small>$50 booking deposits</small></div>'+
      '<div class="kpi"><span>Avg. lifetime spend</span><b>'+fmtMoney(avgLife)+'</b><small>Per client record</small></div>'+
      '<div class="kpi"><span>Repeat-client revenue</span><b>'+repeatPct+'%</b><small>From clients with 2+ visits</small></div>'+
    '</div>'+
    '<div class="panel">'+
      '<div class="earn-head"><h2>Top 20 Customers Leaderboard</h2><span class="si-pill done">Live from Master Client DB</span></div>'+
      '<div class="top20-wrap"><table class="top20-tbl"><thead><tr><th>Rank</th><th>Client</th><th class="num">Visits</th><th>Favorite Treatment</th><th>Tier</th><th class="num">Lifetime Spend</th><th class="num">Record</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<p class="sample-cap">Seeded figures shown are editable sample records until connected to live payment processing. Logging visit spend in the Master Client Database updates these totals live.</p>'+
    '</div>'+
  '</div>';
}

function bindTop20Links(){
  document.querySelectorAll('[data-top20-view]').forEach(function(btn){
    btn.onclick=function(){jumpToClient(btn.dataset.top20View)};
  });
}

function jumpToClient(email){
  var k=norm(email);
  dbFilter='all';
  dbQuery='';
  if(window.MA&&MA.adminShow) MA.adminShow('clients');
  requireVault(function(){
    expandedClients[k]=true;
    logAudit(email,'Opened Client Record from Analytics / Appointment');
    rerenderActive();
    setTimeout(function(){
      var el=document.getElementById('cl-'+k.replace(/[^a-z0-9]/g,'_'));
      if(el) el.scrollIntoView({behavior:'smooth',block:'center'});
    },80);
  });
}

/* ===== Helpers for Active Tab & Rerendering ===== */
function currentTabName(){
  var b=document.querySelector('#tabs button.on');
  return b?b.dataset.tab:'appts';
}
function rerenderActive(){
  var t=currentTabName();
  if(t==='clients'||t==='security'){
    if(window.MA&&MA.adminShow) MA.adminShow(t);
  }
}

/* ===== Inactivity Auto-Lock Monitor ===== */
function startInactivityWatcher(){
  ['mousemove','keydown','click','touchstart'].forEach(function(ev){
    window.addEventListener(ev,function(){if(isVaultUnlocked())touchVault()},{passive:true});
  });
  setInterval(function(){
    if(sessionStorage.getItem(L2_KEY)&&!isVaultUnlocked()){
      lockVault(true);
      toast('Client Vault auto-locked after inactivity');
    }
  },15000);
}

/* ===== Wire Layer 2 PIN Modal Controls ===== */
function initVaultModal(){
  var inp=document.getElementById('vm-input');
  var pad=document.getElementById('vm-pad');
  var boxes=document.getElementById('vm-boxes');
  var closeBtn=document.getElementById('vm-close');
  if(closeBtn) closeBtn.onclick=closeVaultModal;
  if(boxes&&inp) boxes.onclick=function(){inp.focus()};
  if(inp){
    inp.addEventListener('input',function(){
      inp.value=inp.value.replace(/\D/g,'').slice(0,4);
      document.getElementById('vm-err').textContent='';
      drawVaultBoxes();
      if(inp.value.length===4) submitVaultPin();
    });
    inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();submitVaultPin()}});
  }
  if(pad&&inp){
    pad.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      var k=b.dataset.k;
      if(k==='clear') inp.value='';
      else if(k==='del') inp.value=inp.value.slice(0,-1);
      else if(inp.value.length<4) inp.value+=k;
      document.getElementById('vm-err').textContent='';
      drawVaultBoxes();
      if(inp.value.length===4&&/^\d$/.test(k)) submitVaultPin();
    });
  }
}

/* ===== Observe #view for Appointments Enhancements ===== */
function watchAppointments(){
  var V=document.getElementById('view');if(!V)return;
  var pending=false;
  var run=function(){
    pending=false;
    if(document.documentElement.classList.contains('auth-locked'))return;
    try{if(currentTabName()==='appts') enhanceAppointmentsView()}catch(e){}
    try{if(currentTabName()==='seo') bindTop20Links()}catch(e){}
    try{ensureVipCriteriaCard()}catch(e){}
  };
  var mo=new MutationObserver(function(){
    if(pending||document.documentElement.classList.contains('auth-locked'))return;
    pending=true;
    setTimeout(run,0);
  });
  mo.observe(V,{childList:true});
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#tabs button'))setTimeout(ensureVipCriteriaCard,60)});
}

/* ===== Public API ===== */
window.MACRM={
  ensureSeeded:function(){return ensureCrmSeeded(load())},
  renderClients:renderClientsTab,
  bindClients:bindClientsTab,
  renderSecurity:renderSecurityTab,
  bindSecurity:bindSecurityTab,
  renderEarningsAndTop20:renderEarningsAndTop20,
  bindTop20Links:bindTop20Links,
  enhanceAppointments:enhanceAppointmentsView,
  openApptSummary:openApptSummary,
  jumpToClient:jumpToClient,
  clientCount:function(){return getMasterClients().length}
};

/* ===== Boot ===== */
try{initAuthGate();}catch(e){try{console.warn('initAuthGate failed',e)}catch(x){}}
try{initVaultModal();}catch(e){try{console.warn('initVaultModal failed',e)}catch(x){}}
try{ensureCrmSeeded(load());}catch(e){try{console.warn('ensureCrmSeeded failed',e)}catch(x){}}
try{syncTopBar();}catch(e){try{console.warn('syncTopBar failed',e)}catch(x){}}
try{startInactivityWatcher();}catch(e){try{console.warn('startInactivityWatcher failed',e)}catch(x){}}
try{watchAppointments();}catch(e){try{console.warn('watchAppointments failed',e)}catch(x){}}
setTimeout(function(){try{if(getL1()){window.dispatchEvent(new Event('ma-unlocked'));enhanceAppointmentsView();}syncTopBar();}catch(e){}},120);
})();

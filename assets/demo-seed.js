/* Monarch Astoria demo data & demo sign-in.
   DEMO_MODE = true while the site is being shown as a demo.
   AT LAUNCH: flip DEMO_MODE to false. That strips every sample client and sample booking,
   stops pre-filling the Client Portal sign-in, and restores the full Admin sign-in wall
   (staff email + password + 2FA). */
(function(){
'use strict';
var DEMO_MODE = true; // <-- set to false at launch
window.MA=window.MA||{};
if(!window.MA.load)return;

var SEED_KEY='ma_demo_seed_v2';
var PW_HASH='41b07692e9cf41936f064477dd8db11d739cc686299e5d0a27d03cd2d590e364'; // demo portal password
var PORTAL={email:'elena.vance@example.com',password:'Monarch2026!'};

function norm(e){return String(e||'').trim().toLowerCase()}
function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function isOpen(d){var w=d.getDay();if(w===1||w===5)return true;if(w===6){var n=d.getDate();return n>=22&&n<=28}return false}
// nth appointment day (Mon / Fri / 4th Saturday) before (dir -1) or after (dir +1) today
function apptDay(n,dir){var d=new Date();d.setHours(12,0,0,0);var c=0;while(c<n){d.setDate(d.getDate()+dir);if(isOpen(d))c++}return ymd(d)}

/* The 10 sample clients — a boutique, appointment-only practice: every visit is a
   scheduled appointment with Tam or Rory Skopek, NP (Mon / Fri / 4th Saturday, 9 AM – 3 PM). */
var CLIENTS=[
 {n:1,name:'Isla Moreau',email:'isla.moreau@example.com',phone:'(619) 555-0211',dob:'1996-03-14',level:'New / First Visit',tier:'first',vip:false,
  fav:'Consultation',past:[],upcoming:{in:1,time:'09:30',svc:['botox'],prov:'tam',status:'confirmed',note:'First consultation — natural, subtle result; happy to start with a conversation.'},
  goalTags:["Soften forehead & 11s"],goals:'Learn whether a light, natural refresh is right for me',prior:'None — first aesthetic appointment',allergies:'None',notes:'New client. Private consultation booked; allow unhurried time for questions.'},
 {n:2,name:'June Calloway',email:'june.calloway@example.com',phone:'(858) 555-0212',dob:'1992-07-02',level:'New / First Visit',tier:'first',vip:false,
  fav:'Botox / Dysport',past:[{ago:3,svc:['botox'],tx:'First Botox — forehead & glabella',prov:'tam',amt:480}],
  goalTags:["Soften forehead & 11s"],goals:'Soften forehead lines while keeping natural expression',prior:'None before first Botox appointment',allergies:'None',notes:'Completed her first Botox appointment; 2-week check-in offered.'},
 {n:3,name:'Sienna Brooks',email:'sienna.brooks@example.com',phone:'(619) 555-0213',dob:'1989-11-19',level:'Returning',tier:'second',vip:false,
  fav:'Botox / Dysport',past:[{ago:16,svc:['botox'],tx:'First Botox — upper face',prov:'tam',amt:520},{ago:4,svc:['botox'],tx:'Botox touch-up — crow’s feet',prov:'tam',amt:560}],
  goalTags:["Smooth crow's feet","Soften forehead & 11s"],goals:'Keep a soft, rested look',prior:'Upper face Botox',allergies:'None',notes:'Returning for her second appointment; prefers Tam.'},
 {n:4,name:'Clara Whitfield',email:'clara.whitfield@example.com',phone:'(858) 555-0214',dob:'1985-01-27',level:'Returning',tier:'vip',vip:false,
  fav:'VI Peel',past:[{ago:24,svc:['peel'],tx:'VI Peel Purify',prov:'rory',amt:450},{ago:14,svc:['peel'],tx:'VI Peel Advanced',prov:'rory',amt:550},{ago:5,svc:['botox','peel'],tx:'VI Peel + light Botox',prov:'rory',amt:980}],
  goalTags:["Brighten tone & texture","Healthy glow & collagen"],goals:'Brighten and even skin tone',prior:'Two VI Peels',allergies:'None',notes:'Three appointments in; enjoys a calm morning time.'},
 {n:5,name:'Noelle Hart',email:'noelle.hart@example.com',phone:'(619) 555-0215',dob:'1981-05-08',level:'Regular',tier:'vip',vip:false,
  fav:'Dermal Filler',past:[{ago:40,svc:['filler'],tx:'Lip filler consultation & treatment',prov:'tam',amt:850},{ago:28,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:640},{ago:16,svc:['filler'],tx:'Lip filler touch-up',prov:'tam',amt:650},{ago:6,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:640}],
  goalTags:["Subtle lip fullness","Soften forehead & 11s"],goals:'Soft, balanced lips and smooth upper face',prior:'Lip filler and Botox',allergies:'None',notes:'Regular client; books her next appointment before leaving.'},
 {n:6,name:'Elise Navarro',email:'elise.navarro@example.com',phone:'(858) 555-0216',dob:'1979-09-23',level:'Regular',tier:'vip',vip:false,
  fav:'VI Peel + Botox',past:[{ago:48,svc:['peel'],tx:'VI Peel starter & skincare plan',prov:'rory',amt:520},{ago:36,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:680},{ago:26,svc:['peel'],tx:'VI Peel Advanced',prov:'rory',amt:550},{ago:15,svc:['skin'],tx:'Prescriptive skincare review',prov:'rory',amt:240},{ago:4,svc:['botox','peel'],tx:'Botox + VI Peel',prov:'tam',amt:1120}],
  goalTags:["Healthy glow & collagen","Brighten tone & texture"],goals:'Clear, glowing skin with a refreshed upper face',prior:'VI Peel series and Botox',allergies:'None',notes:'Active skincare and peel plan alongside Botox.'},
 {n:7,name:'Margot Ellison',email:'margot.ellison@example.com',phone:'(619) 555-0217',dob:'1976-12-11',level:'Loyal Regular',tier:'vip',vip:true,
  fav:'Botox + Dermal Filler',past:[{ago:60,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:700},{ago:48,svc:['filler'],tx:'Cheek filler',prov:'tam',amt:1250},{ago:36,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:700},{ago:26,svc:['peel'],tx:'VI Peel',prov:'rory',amt:550},{ago:15,svc:['filler'],tx:'Lip & cheek touch-up',prov:'tam',amt:1100},{ago:5,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:700}],
  goalTags:["Under-eye & cheek refresh","Smooth crow's feet"],goals:'Maintain a natural, refreshed look',prior:'Botox, cheek filler, VI Peel',allergies:'None',notes:'VIP member; loyal regular.'},
 {n:8,name:'Elena Vance',email:'elena.vance@example.com',phone:'(858) 555-0218',dob:'1983-04-16',level:'Loyal Regular',tier:'vip',vip:true,
  fav:'Botox + VI Peel',
  past:[{ago:72,svc:['botox'],tx:'First Botox — forehead & glabella',prov:'tam',amt:560},{ago:60,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:680},{ago:50,svc:['peel'],tx:'VI Peel Purify',prov:'rory',amt:450},{ago:40,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:680},{ago:30,svc:['filler'],tx:'Lip hydration filler',prov:'tam',amt:850},{ago:20,svc:['botox','peel'],tx:'Botox + VI Peel',prov:'tam',amt:1120},{ago:10,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:680}],
  upcoming:{in:2,time:'10:00',svc:['botox'],prov:'tam',status:'confirmed',note:'Private Friday appointment with Tam; light numbing cream preferred.'},
  goalTags:["Soften forehead & 11s","Healthy glow & collagen","Subtle lip fullness"],goals:'Keep a soft, natural look and healthy glow',prior:'Botox, lip hydration filler, VI Peel',allergies:'None',
  prefs:{preferredContact:'Text',provider:'tam',time:'Morning appointments',notes:'Light numbing cream; fragrance-free products'},
  notes:'VIP member; approaching her 10-Visit Super Special.'},
 {n:9,name:'Vivienne Laurent',email:'vivienne.laurent@example.com',phone:'(619) 555-0219',dob:'1972-08-05',level:'VIP / Super Special',tier:'vip',vip:true,
  fav:'Botox + Dermal Filler',
  past:[{ago:90,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:720},{ago:80,svc:['filler'],tx:'Cheek filler',prov:'tam',amt:1300},{ago:70,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:720},{ago:60,svc:['peel'],tx:'VI Peel Advanced',prov:'rory',amt:550},{ago:50,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:720},{ago:40,svc:['filler'],tx:'Lip filler',prov:'tam',amt:850},{ago:30,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:720},{ago:20,svc:['skin'],tx:'Prescriptive skincare review',prov:'rory',amt:240},{ago:12,svc:['filler'],tx:'Cheek & lip touch-up',prov:'tam',amt:1150},{ago:3,svc:['botox'],tx:'Botox — upper face (10th treatment)',prov:'tam',amt:720}],
  goalTags:["Under-eye & cheek refresh","Healthy glow & collagen"],goals:'Refined, natural results maintained over time',prior:'Botox, filler, VI Peel',allergies:'None',notes:'VIP member; 10-Visit Super Special unlocked.'},
 {n:10,name:'Adelaide Monroe',email:'adelaide.monroe@example.com',phone:'(858) 555-0220',dob:'1969-02-21',level:'Top VIP / Super Special',tier:'vip',vip:true,
  fav:'Full facial balancing',
  past:[{ago:100,svc:['filler'],tx:'Cheek filler',prov:'tam',amt:1350},{ago:90,svc:['peel'],tx:'VI Peel Advanced',prov:'rory',amt:550},{ago:80,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:760},{ago:70,svc:['filler'],tx:'Lip & chin filler',prov:'tam',amt:1400},{ago:60,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:760},{ago:50,svc:['peel'],tx:'VI Peel',prov:'rory',amt:550},{ago:40,svc:['botox','filler'],tx:'Botox + cheek touch-up',prov:'tam',amt:1500},{ago:30,svc:['skin'],tx:'Prescriptive skincare review',prov:'rory',amt:240},{ago:22,svc:['botox'],tx:'Botox — upper face (10th treatment)',prov:'tam',amt:760},{ago:12,svc:['filler'],tx:'Facial balancing refinement',prov:'tam',amt:1250},{ago:4,svc:['botox'],tx:'Botox — upper face',prov:'tam',amt:760}],
  upcoming:{in:3,time:'11:00',svc:['filler','peel'],prov:'tam',status:'confirmed',note:'Private appointment with Tam; review Super Special reward together.'},
  goalTags:["Jawline / clenching relief","Weight & wellness support","Healthy glow & collagen"],goals:'Maintain facial balance with a natural finish',prior:'Botox, filler, peels, skincare',allergies:'None',notes:'Top VIP member; Super Special unlocked, multiple treatments.'}
];

function forms(c){
 var now=Date.now()-86400000*2,nm=c.name,f={};
 var all=['registration','history','hipaa','photo','gfe'];
 var svcs={};c.past.forEach(function(p){p.svc.forEach(function(s){svcs[s]=1})});if(c.upcoming)c.upcoming.svc.forEach(function(s){svcs[s]=1});
 if(svcs.botox)all.push('neuro');if(svcs.filler)all.push('filler');if(svcs.peel)all.push('peel');
 var pend = c.n===1 ? ['photo','gfe','neuro'] : [];
 all.forEach(function(id){ if(pend.indexOf(id)>=0)return;
  if(id==='registration')f.registration={done:true,savedAt:now,name:nm,dob:c.dob,phone:c.phone,email:c.email,preferredContact:(c.prefs&&c.prefs.preferredContact)||'Text'};
  else if(id==='history')f.history={done:true,savedAt:now,allergies:c.allergies,meds:'None',blood:'no',pregnant:'no',autoimmune:'no',neuro:'no',coldsores:'no',conditions:'no',conditionsNote:'',prior:c.prior,reactions:'no',reactionsNote:'',goals:c.goals};
  else if(id==='hipaa')f.hipaa={done:true,savedAt:now,signedAt:now,ackPrivacy:true,ackPolicy:true,signature:nm,agree:true};
  else if(id==='photo')f.photo={done:true,savedAt:now,signedAt:now,chartPhotos:true,marketing:false,signature:nm,agree:true};
  else f[id]={done:true,savedAt:now,signedAt:now,signature:nm,agree:true};
 });
 return f;
}
function provName(id){return id==='rory'?'Rory Skopek, NP':'Tam Skopek, NP'}

function buildRecords(){
 var out={crm:{},profiles:{},bookings:[]};
 CLIENTS.forEach(function(c){
  var k=norm(c.email),spend=[],last='';
  c.past.forEach(function(p,i){
   var dt=apptDay(p.ago,-1); if(dt>last)last=dt;
   spend.push({date:dt,tx:p.tx,prov:provName(p.prov),dep:50,amt:p.amt});
   out.bookings.push({id:'MA-D2'+c.n+'P'+(i+1),name:c.name,email:c.email,phone:c.phone,services:p.svc,service:p.svc[0],provider:p.prov,date:dt,time:['09:00','10:00','11:00','13:00','14:00'][(c.n+i)%5],status:'completed',ctype:i===0?'new':'returning',depositPaid:true,depositAmount:50,reminderSent:true,t:Date.now()-86400000*p.ago*7,note:'Private appointment with '+provName(p.prov)+'.',demoSeed:'v2'});
  });
  spend.sort(function(a,b){return a.date<b.date?1:-1});
  if(c.upcoming){var u=c.upcoming;
   out.bookings.push({id:'MA-D2'+c.n+'U',name:c.name,email:c.email,phone:c.phone,services:u.svc,service:u.svc[0],provider:u.prov,date:apptDay(u.in,1),time:u.time,status:u.status,ctype:c.past.length?'returning':'new',depositPaid:true,depositAmount:50,reminderSent:true,t:Date.now()-86400000,note:u.note,demoSeed:'v2'});
  }
  var total=c.past.length+(c.upcoming?1:0);
  out.crm[k]={email:c.email,name:c.name,phone:c.phone,dob:c.dob,tier:c.tier,level:c.level,visits:total,bookingsTotal:total,ss:c.past.length,fav:c.fav,lastVisit:last,notes:c.notes,seeded:true,demoSeed:'v2',spend:spend,
   interactions:[{t:Date.now()-86400000,type:'booking',title:c.upcoming?'Upcoming private appointment scheduled':'Appointment history on file',detail:total+' appointment'+(total===1?'':'s')+' · '+c.level}]};
  var pr={email:c.email,name:c.name,phone:c.phone,dob:c.dob,vip:c.vip,memberStatus:c.vip?'active':'none',goals:c.goals,goalTags:(c.goalTags||[]).slice(),forms:forms(c),created:Date.now()-86400000*60,demoSeed:'v2'};
  if(c.prefs){pr.preferences=c.prefs;pr.practitioner=c.prefs.provider}
  if(c.email===PORTAL.email){pr.pwHash=PW_HASH;pr.activatedAt=Date.now()-86400000*30;pr.emergencyName='Daniel Vance';pr.emergencyPhone='(858) 555-0299'}
  out.profiles[k]=pr;
 });
 return out;
}

function isOldSample(k,d){
 var c=d.crmClients&&d.crmClients[k];
 return !!(c&&c.seeded&&c.demoSeed!=='v2');
}

function run(){
 var d=MA.load(),changed=false;
 d.crmClients=d.crmClients||{};d.profiles=d.profiles||{};d.bookings=d.bookings||[];
 var newKeys=CLIENTS.map(function(c){return norm(c.email)});
 if(!DEMO_MODE){
  // Launch: strip all sample data, keep anything real clients or staff added.
  var sample={};
  Object.keys(d.crmClients).forEach(function(k){var c=d.crmClients[k];if(c&&(c.seeded||c.demoSeed)){sample[k]=1;delete d.crmClients[k];changed=true}});
  newKeys.forEach(function(k){sample[k]=1});
  Object.keys(d.profiles).forEach(function(k){var p=d.profiles[k];if(sample[norm(k)]||(p&&p.demoSeed)){
    if(p&&p.demoSeed==='v2'&&p.pwHash&&p.pwHash!==PW_HASH)return; // client set their own password: keep
    delete d.profiles[k];changed=true}});
  var nb=d.bookings.filter(function(b){return !(b.demoSeed||/^MA-840[1-5]$/.test(b.id||'')||(sample[norm(b.email)]&&/^MA-D2/.test(b.id||'')))});
  if(nb.length!==d.bookings.length){d.bookings=nb;changed=true}
  if(changed)MA.save(d);
  try{localStorage.removeItem(SEED_KEY)}catch(e){}
  return;
 }
 var ver='';try{ver=localStorage.getItem(SEED_KEY)||''}catch(e){}
 if(ver!=='2'){
  // Upgrade from the older sample set: drop earlier seeded samples only, keep user-added entries.
  var old={};
  Object.keys(d.crmClients).forEach(function(k){if(isOldSample(k,d)&&newKeys.indexOf(norm(k))<0){old[k]=1;delete d.crmClients[k]}});
  Object.keys(old).forEach(function(k){var p=d.profiles[k];if(p&&(!p.pwHash||p.demoSeed))delete d.profiles[k]});
  d.bookings=d.bookings.filter(function(b){return !(old[norm(b.email)]||/^MA-840[1-5]$/.test(b.id||''))});
  changed=true;
 }
 var rec=buildRecords();
 newKeys.forEach(function(k){
  if(!d.crmClients[k]){d.crmClients[k]=rec.crm[k];changed=true}
  else if(d.crmClients[k].demoSeed!=='v2'){d.crmClients[k]=Object.assign({},rec.crm[k],d.crmClients[k],{demoSeed:'v2',level:rec.crm[k].level});changed=true}
  if(!d.profiles[k]){d.profiles[k]=rec.profiles[k];changed=true}
  else if(d.profiles[k].demoSeed&&!Array.isArray(d.profiles[k].goalTags)&&!d.profiles[k].goalTagsSaved){d.profiles[k].goalTags=(rec.profiles[k].goalTags||[]).slice();changed=true}
  else if(k===PORTAL.email&&!d.profiles[k].pwHash){d.profiles[k].pwHash=PW_HASH;d.profiles[k].demoSeed='v2';changed=true}
 });
 rec.bookings.forEach(function(b){ if(!d.bookings.some(function(x){return x.id===b.id})){
   // don't duplicate if a real booking already exists for same client/date
   d.bookings.push(b);changed=true } });
 d._crmSeededV1=true;
 if(changed)MA.save(d);
 try{localStorage.setItem(SEED_KEY,'2')}catch(e){}
}
run();

// Admin demo auto sign-in: runs before the Admin sign-in gate reads its session.
(function(){
 if(!document.getElementById('auth-gate'))return;
 if(!DEMO_MODE)return;
 try{
  if(sessionStorage.getItem('ma_admin_demo_signed_out')==='1')return;
  if(!sessionStorage.getItem('ma_admin_l1_session'))sessionStorage.setItem('ma_admin_l1_session',JSON.stringify({email:'tam@monarchastoria.com',name:'Tam Skopek, NP',mode:'preview',signedInAt:Date.now(),demo:true}));
 }catch(e){}
})();

MA.demo={enabled:DEMO_MODE,portal:PORTAL,clients:CLIENTS,levels:function(){var m={};CLIENTS.forEach(function(c){m[norm(c.email)]=c.level});return m}};
})();

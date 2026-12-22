(function(){
'use strict';
var X=MA.x,R=document.getElementById('ptRoot');
var SESS='ma_portal_session';
var PI={clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5M9 11l2 2 4-4M9 17h6"/></svg>',heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-8-4.6-8-10.4A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8 3C20 15.4 12 20 12 20z"/><path d="M7 12h2l1.5-2.5L12.5 14l1.5-2h3"/></svg>',shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13.5" r="3.5"/></svg>',syr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2l4 4M17 7l3-3M19 9L9 19l-4 1 1-4L16 6zM14 8l2 2M11 11l2 2"/></svg>',drop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7S5 10 5 14.5a7 7 0 0 0 14 0C19 10 12 2.7 12 2.7z"/></svg>',spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',scale:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-4 3 8 2-4h7"/></svg>',steth:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M11 14v2a4 4 0 0 0 8 0v-2"/><circle cx="19" cy="11" r="2"/></svg>',crown:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 10H4.8z"/></svg>',cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'};

var FSHORT={registration:['Registration','clip'],history:['Medical History','heart'],hipaa:['HIPAA & Policy','shield'],photo:['Photo Consent','cam'],neuro:['Botox Consent','syr'],filler:['Filler Consent','drop'],peel:['VI Peel Consent','spark'],weight:['Weight Management','scale'],gfe:['Good Faith Exam','steth']};
function ring(pct,label,sub){var r=34,c=2*Math.PI*r;return '<div class="ring" role="img" aria-label="'+esc(label+(sub?' '+sub:''))+'"><svg viewBox="0 0 80 80"><circle class="rg-bg" cx="40" cy="40" r="'+r+'"/><circle class="rg-fg" cx="40" cy="40" r="'+r+'" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-pct/100)).toFixed(1)+'"/></svg><div class="rg-t"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div></div>'}
function provPics(b,cls){if(!b)return '';cls=cls||'';
  if(b.pref==='any')return '<span class="pp-duo '+cls+'"><img src="../assets/img/rory.jpg" alt="Rory Skopek, NP"><img src="../assets/img/tam.jpg" alt="Tam Skopek, NP"></span>';
  var id=b.provider;return '<span class="pp-one '+cls+'"><img src="../assets/img/'+(id==='rory'?'rory':'tam')+'.jpg" alt="'+esc(provName(id))+'"></span>'}
function provBadge(b){if(!b)return '';if(b.pref==='any')return 'Tam or Rory Skopek, NP';return 'Your provider · '+provName(b.provider)}
function shortD(s){if(!s)return ['',''];var a=s.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]);return [d.toLocaleDateString('en-US',{month:'short'}).toUpperCase(),String(d.getDate()),d.toLocaleDateString('en-US',{weekday:'short'})]}
function esc(s){return X.esc(s)}
function svcName(id){var S=MA.settings.services();for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i].name;return id||''}
function svcLabel(b){if(!b)return '';if(Array.isArray(b.services)&&b.services.length)return b.services.map(svcName).join(' + ');return b.serviceLabel||svcName(b.service)}
function provName(id){return id==='tam'?'Tam Skopek, NP':id==='rory'?'Rory Skopek, NP':'First available'}
function fmtT(t){return t?MA.settings.t12(t):''}
function fmtD(s){if(!s)return '';var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2]).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}
function fmtDT(t){return new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}
function today(){return MA.settings.ymd(new Date())}
function validEmail(v){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)}
var q=new URLSearchParams(location.search);
var formsOpen=false;
var email='', mode='signin', pending=X.norm(q.get('email')||''), openForm=null, viewForm=null, notice='';
try{email=X.norm(sessionStorage.getItem(SESS)||'')}catch(e){}
if(!email&&pending){var pp=X.profile(pending);mode=(pp&&pp.pwHash)?'signin':'activate'}
var tab=q.get('tab')==='activate'?'activate':mode;

function demoEmail(){var D=window.MA&&MA.demo;return (D&&D.enabled&&D.portal&&!pending)?D.portal.email:''}
function demoPw(){var D=window.MA&&MA.demo;return demoEmail()?D.portal.password:''}
function bookingsFor(em){return (MA.load().bookings||[]).filter(function(b){return X.norm(b.email)===em})}
function upcomingFor(em){return bookingsFor(em).filter(function(b){return b.date>=today()&&b.status!=='cancelled'}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})}
function known(em){return !!(X.profile(em)||bookingsFor(em).length)}
function ensureProfile(){var p=X.profile(email);if(!p){var b=bookingsFor(email)[0];if(b)p=X.saveProfile(email,{name:b.name,phone:b.phone,lastBooking:b.id,treatment:b.service,practitioner:b.provider,date:b.date,time:b.time,half:true})}return p}
function signIn(em){email=em;try{sessionStorage.setItem(SESS,em)}catch(e){}try{history.replaceState(null,'',location.pathname)}catch(e){}render();window.scrollTo(0,0)}

/* ---------- sign in / activate ---------- */
function auth(){
  var isAct=tab==='activate';
  var h='<div class="pt-login"><div class="pt-lcard"><img class="mark" src="../assets/img/butterfly.png" alt=""><div class="eyebrow" style="text-align:center">Client portal</div><h1>'+(isAct?'Activate your portal':'Welcome back')+'</h1>'+
   '<div class="seg pt-tabs" role="tablist"><button type="button" data-tab="signin" class="'+(!isAct?'on':'')+'">Sign in</button><button type="button" data-tab="activate" class="'+(isAct?'on':'')+'">First time? Activate</button></div>';
  if(!isAct){
    h+='<form id="si" novalidate>'+
     '<div class="field"><label for="siEmail">Email</label><input id="siEmail" type="email" inputmode="email" autocomplete="username" value="'+esc(pending||demoEmail())+'"></div>'+
     '<div class="field"><label for="siPw">Password</label><input id="siPw" type="password" autocomplete="current-password" value="'+esc(demoPw())+'"></div>'+
     (demoEmail()?'<p class="pt-demo-note">Your details are filled in for you. Just tap Sign in.</p>':'')+
     '<div class="pt-err" id="siErr">'+(notice?esc(notice):'')+'</div><button class="btn btn-gold" type="submit">Sign in</button></form>';
  }else{
    var p=pending?X.profile(pending):null, bk=pending?bookingsFor(pending)[0]:null;
    if(pending&&known(pending)&&!(p&&p.pwHash)){
      var nm=(p&&p.name)||(bk&&bk.name)||'', ph=(p&&p.phone)||(bk&&bk.phone)||'', up=upcomingFor(pending)[0]||bk;
      h+='<form id="act" novalidate>'+
       '<div class="prefill"><div><span>Name</span><b>'+esc(nm)+'</b></div><div><span>Email</span><b>'+esc(pending)+'</b></div><div><span>Phone</span><b>'+esc(ph)+'</b></div>'+(up?'<div><span>Appointment</span><b>'+esc(svcLabel(up))+' · '+fmtD(up.date)+', '+fmtT(up.time)+'</b></div>':'')+'</div>'+
       '<div class="field"><label for="actPw">Create password</label><input id="actPw" type="password" autocomplete="new-password" placeholder="At least 6 characters"></div>'+
       '<div class="field"><label for="actPw2">Confirm password</label><input id="actPw2" type="password" autocomplete="new-password"></div>'+
       '<div class="pt-err" id="actErr"></div><button class="btn btn-gold" type="submit">Create Portal Password</button></form>';
    }else{
      h+='<form id="lk" novalidate><p class="mut" style="text-align:center;margin-bottom:12px">Booked with us? Enter your email.</p>'+
       '<div class="field"><label for="lkEmail">Email</label><input id="lkEmail" type="email" inputmode="email" autocomplete="email" value="'+esc(pending)+'"></div>'+
       '<div class="pt-err" id="lkErr">'+(notice?esc(notice):'')+'</div><button class="btn btn-gold" type="submit">Continue</button></form>';
    }
  }
  h+='<a class="btn btn-ghost" href="../book/">Book a visit</a></div></div>';
  R.innerHTML=h;
  R.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){tab=b.dataset.tab;notice='';auth()}});
  var si=document.getElementById('si');
  if(si)si.onsubmit=function(e){e.preventDefault();var em=X.norm(document.getElementById('siEmail').value),pw=document.getElementById('siPw').value,err=document.getElementById('siErr');
    if(!validEmail(em)){err.textContent='Please enter a valid email.';return}
    var p=X.profile(em);
    if(!p||!p.pwHash){if(known(em)){pending=em;tab='activate';notice='';auth();return}err.textContent='We couldn’t find a portal under that email. Book a visit to get started.';return}
    X.sha256(pw).then(function(hx){if(hx===p.pwHash)signIn(em);else err.textContent='That email and password don’t match. Please try again.'})};
  var lk=document.getElementById('lk');
  if(lk)lk.onsubmit=function(e){e.preventDefault();var em=X.norm(document.getElementById('lkEmail').value),err=document.getElementById('lkErr');
    if(!validEmail(em)){err.textContent='Please enter a valid email.';return}
    if(!known(em)){err.textContent='We couldn’t find a booking under that email. Book a visit to get started.';return}
    var p=X.profile(em);pending=em;
    if(p&&p.pwHash){tab='signin';notice='Your portal is already activated. Please sign in with your password.';auth();return}
    auth()};
  var act=document.getElementById('act');
  if(act)act.onsubmit=function(e){e.preventDefault();var a=document.getElementById('actPw').value,b=document.getElementById('actPw2').value,err=document.getElementById('actErr');
    if(a.length<6){err.textContent='Please use at least 6 characters.';return}
    if(a!==b){err.textContent='The passwords don’t match.';return}
    ensureProfileFor(pending);
    X.sha256(a).then(function(hx){X.saveProfile(pending,{pwHash:hx,activatedAt:Date.now()});if(window.MAMail){var pf=X.profile(pending)||{};MAMail.send('signup',pending,{name:pf.name||'',vip:!!pf.vip,email:pending})}signIn(pending)})};
}
function ensureProfileFor(em){if(!X.profile(em)){var b=bookingsFor(em)[0];if(b)X.saveProfile(em,{name:b.name,phone:b.phone,lastBooking:b.id,treatment:b.service,practitioner:b.provider,date:b.date,time:b.time,half:true})}}

/* ---------- forms ---------- */
function yn(name,val,label){return '<div class="field"><label>'+label+'</label><div class="seg" data-yn="'+name+'"><button type="button" data-v="no" class="'+(val==='no'?'on':'')+'">No</button><button type="button" data-v="yes" class="'+(val==='yes'?'on':'')+'">Yes</button></div><input type="hidden" name="'+name+'" value="'+esc(val||'')+'"></div>'}
function ta(name,val,label,ph){return '<div class="field"><label>'+label+'</label><textarea name="'+name+'" placeholder="'+esc(ph||'')+'">'+esc(val||'')+'</textarea></div>'}
function inp(name,val,label,type,ac){return '<div class="field"><label>'+label+'</label><input name="'+name+'" '+(type?'type="'+type+'" ':'')+(ac?'autocomplete="'+ac+'" ':'')+'value="'+esc(val||'')+'"></div>'}
function sign(s){var d=s.date||today();return '<div class="signbox"><div class="row2"><div class="field"><label>Type your full name to sign</label><input name="signature" value="'+esc(s.signature||'')+'" autocomplete="name"></div><div class="field"><label>Date</label><input name="date" type="date" value="'+esc(d)+'"></div></div><label class="chk"><input type="checkbox" name="agree"'+(s.agree?' checked':'')+'> I have read and understand this form, and my typed name is my electronic signature.</label></div>'}
function checks(name,vals,opts,label){vals=vals||[];return '<div class="field"><label>'+label+'</label><div class="ck-grid">'+opts.map(function(o){return '<label class="chk"><input type="checkbox" name="'+name+'" value="'+esc(o)+'"'+(vals.indexOf(o)>=0?' checked':'')+'> '+esc(o)+'</label>'}).join('')+'</div></div>'}

function formBody(id,s,p){
  var h='<form data-fid="'+id+'" novalidate>';
  if(id==='registration'){
    h+='<div class="row2">'+inp('name',s.name||p.name,'Full name','text','name')+inp('dob',s.dob||p.dob,'Date of birth','date')+'</div>'+
     '<div class="row2">'+inp('email',email,'Email','email')+inp('phone',s.phone||p.phone,'Phone','tel','tel')+'</div>'+
     inp('address',s.address,'Street address','text','street-address')+'<div class="row2">'+inp('city',s.city,'City')+inp('zip',s.zip,'ZIP','text','postal-code')+'</div>'+
     '<div class="row2">'+inp('emergencyName',s.emergencyName||p.emergencyName,'Emergency contact name')+inp('emergencyPhone',s.emergencyPhone||p.emergencyPhone,'Emergency contact phone','tel')+'</div>'+
     '<div class="field"><label>Preferred contact method</label><div class="seg" data-pick="preferredContact">'+['Text','Email','Phone call'].map(function(o){return '<button type="button" data-v="'+o+'" class="'+((s.preferredContact||'Text')===o?'on':'')+'">'+o+'</button>'}).join('')+'</div><input type="hidden" name="preferredContact" value="'+esc(s.preferredContact||'Text')+'"></div>'+
     inp('referral',s.referral,'How did you hear about us? (optional)');
  }
  if(id==='history'){
    h+=ta('allergies',s.allergies,'Allergies','Medications, latex, lidocaine, or none')+ta('meds',s.meds,'Current medications & supplements','Include dosages if known, or none')+
     yn('blood',s.blood,'Do you take blood thinners (including aspirin, fish oil)?')+yn('pregnant',s.pregnant,'Are you pregnant, planning pregnancy, or breastfeeding?')+
     yn('autoimmune',s.autoimmune,'Do you have an autoimmune condition?')+yn('neuro',s.neuro,'Do you have a neuromuscular disorder (e.g., myasthenia gravis)?')+
     yn('coldsores',s.coldsores,'Do you have a history of cold sores (HSV)?')+yn('conditions',s.conditions,'Do you have any other medical conditions?')+ta('conditionsNote',s.conditionsNote,'If yes, please list them')+
     ta('prior',s.prior,'Prior aesthetic treatments (Botox, filler, peels, laser) and dates')+yn('reactions',s.reactions,'Have you ever had a reaction or complication from an aesthetic treatment?')+ta('reactionsNote',s.reactionsNote,'If yes, please describe')+
     ta('surgeries',s.surgeries,'Surgeries or procedures in the last 12 months')+ta('goals',s.goals||p.goals,'Your aesthetic goals');
  }
  if(id==='hipaa'){
    h+='<div class="consent"><p><b>Notice of Privacy Practices.</b> Monarch Astoria Aesthetics uses and protects your health information as described in its Notice of Privacy Practices. You may request a copy of the full notice at any time.</p>'+
     '<p><b>Financial &amp; cancellation policy.</b> Monarch Astoria is a self-pay practice. You’ll know the cost of your treatment before proceeding. Please give the practice notice if you need to reschedule or cancel. Any refundable appointment deposit is applied directly toward your treatment or refunded in full after your consultation.</p></div>'+
     '<label class="chk"><input type="checkbox" name="ackPrivacy"'+(s.ackPrivacy?' checked':'')+'> I acknowledge that I have been offered the Notice of Privacy Practices.</label>'+
     '<label class="chk"><input type="checkbox" name="ackPolicy"'+(s.ackPolicy?' checked':'')+'> I have read and agree to the financial &amp; cancellation policy.</label>'+sign(s);
  }
  if(id==='photo'){
    h+='<div class="consent"><p>Clinical photographs are taken to document your treatment and progress and are kept as part of your confidential medical record.</p></div>'+
     '<label class="chk"><input type="checkbox" name="chartPhotos" checked disabled> Clinical chart photos (part of your medical record)</label>'+
     '<label class="chk"><input type="checkbox" name="marketing"'+(s.marketing?' checked':'')+'> Optional: I allow my photos to be used for practice education, marketing or social media.</label>'+sign(s);
  }
  if(id==='neuro'){
    h+=checks('areas',s.areas,['Forehead','Between the brows','Crow’s feet','Other / to be discussed'],'Areas you’d like to discuss')+
     '<div class="consent"><p><b>About the treatment.</b> Neuromodulators such as Botox® and Dysport® temporarily relax targeted muscles to soften expression lines. Results vary from person to person, and your provider will discuss realistic expectations with you.</p>'+
     '<p><b>Possible risks &amp; side effects.</b> Temporary redness, swelling, bruising or tenderness at injection sites, headache, and in rare cases drooping of the eyelid or brow. Your provider will review risks with you and answer your questions.</p>'+
     '<p><b>Before your visit.</b> Tell your provider about all medications and supplements, especially blood thinners. Arrive with clean skin if possible.</p>'+
     '<p><b>After your visit.</b> Follow the aftercare instructions your provider gives you, and contact the practice with any concerns.</p></div>'+sign(s);
  }
  if(id==='filler'){
    h+=checks('areas',s.areas,['Lips','Cheeks','Smile lines','Under eyes','Jawline / chin','Other / to be discussed'],'Areas you’d like to discuss')+
     '<div class="consent"><p><b>About the treatment.</b> Hyaluronic acid dermal fillers restore volume and enhance contours. Results vary, and your provider will discuss a plan suited to your features.</p>'+
     '<p><b>Possible risks &amp; side effects.</b> Swelling, bruising, tenderness, lumps or asymmetry. Rarely, filler can affect a blood vessel (vascular occlusion), which needs prompt medical attention. Contact the practice right away if you notice severe pain, skin color changes or vision changes.</p>'+
     '<p><b>Before your visit.</b> Tell your provider about medications and supplements, especially blood thinners.</p>'+
     '<p><b>After your visit.</b> Follow your provider’s aftercare instructions.</p></div>'+sign(s);
  }
  if(id==='peel'){
    h+='<div class="consent"><p><b>About the treatment.</b> VI Peel is a professional chemical peel designed to improve the appearance of uneven tone, rough texture and early signs of aging, with formulas for different skin concerns and skin tones.</p>'+
     '<p><b>Before your visit.</b> Tell your provider about retinoids or other active skincare you use, recent sun exposure, tanning or sunburn, and any history of cold sores.</p>'+
     '<p><b>Skin considerations.</b> Your provider will review your skin type and choose the formula that best fits your skin and goals.</p>'+
     '<p><b>After your peel.</b> Peeling is expected over the following days. Avoid picking, use gentle skincare and sun protection, and follow your provider’s post-peel instructions.</p></div>'+
     ta('skincare',s.skincare,'Current skincare products (include retinoids)')+yn('sun',s.sun,'Recent sun exposure, tanning or sunburn?')+sign(s);
  }
  if(id==='weight'){
    h+=ta('goals',s.goals||p.goals,'Your weight management goals')+inp('height',s.height,'Height (optional)')+
     yn('thyroid',s.thyroid,'Personal or family history of medullary thyroid cancer or MEN2?')+yn('pancreatitis',s.pancreatitis,'History of pancreatitis?')+
     yn('pregnant',s.pregnant,'Are you pregnant, planning pregnancy, or breastfeeding?')+ta('conditions',s.conditions,'Other medical conditions')+ta('meds',s.meds,'Current medications')+
     ta('lifestyle',s.lifestyle,'Lifestyle & nutrition notes (activity, eating habits)')+
     '<div class="consent"><p>Your provider will review your health, goals and lifestyle with you, create a personalized plan with ongoing support, and discuss whether medication is appropriate for you.</p></div>'+sign(s);
  }
  if(id==='gfe'){
    h+='<div class="consent"><p>Before treatment, your nurse practitioner reviews your health history and screens for anything that could affect your treatment. This helps confirm that treatment is appropriate for you.</p></div>'+
     ta('concerns',s.concerns,'What would you like to address?')+yn('changes',s.changes,'Any changes to your health, medications or allergies since booking?')+ta('changesNote',s.changesNote,'If yes, please describe')+
     yn('telehealth',s.telehealth,'Would you like the option of a telehealth screening before your visit?')+yn('questions',s.questions,'Do you have questions for your provider?')+ta('questionsNote',s.questionsNote,'Your questions')+sign(s);
  }
  h+='<div class="pt-err" data-ferr></div><div class="fb-acts"><button class="btn btn-gold" type="submit">Submit form</button><button class="btn btn-ghost" type="button" data-print="'+id+'">Print</button><button class="btn btn-ghost" type="button" data-pdf="'+id+'">Save as PDF</button><button class="btn btn-ghost" type="button" data-fclose>Close</button></div></form>';
  return h}
var LABELS={name:'Full name',dob:'Date of birth',email:'Email',phone:'Phone',address:'Street address',city:'City',zip:'ZIP',emergencyName:'Emergency contact name',emergencyPhone:'Emergency contact phone',preferredContact:'Preferred contact method',referral:'How did you hear about us',
 allergies:'Allergies',meds:'Current medications & supplements',blood:'Blood thinners',pregnant:'Pregnant / breastfeeding',autoimmune:'Autoimmune condition',neuro:'Neuromuscular disorder',coldsores:'History of cold sores',conditions:'Other medical conditions',conditionsNote:'Condition details',prior:'Prior aesthetic treatments',reactions:'Prior reactions',reactionsNote:'Reaction details',surgeries:'Recent surgeries',goals:'Goals',
 ackPrivacy:'Acknowledged privacy notice',ackPolicy:'Agreed to financial & cancellation policy',chartPhotos:'Clinical chart photos',marketing:'Marketing / social media photos (optional)',areas:'Areas',skincare:'Current skincare',sun:'Recent sun exposure',height:'Height',thyroid:'Thyroid history',pancreatitis:'Pancreatitis history',lifestyle:'Lifestyle & nutrition',
 concerns:'Would like to address',changes:'Health changes since booking',changesNote:'Change details',telehealth:'Telehealth screening option',questions:'Questions for provider',questionsNote:'Questions'};
function viewBody(id,s){
  var rows=Object.keys(s).filter(function(k){return ['done','savedAt','signedAt','signature','date','agree','updated'].indexOf(k)<0});
  var h='<div class="view-form"><dl class="vdl">'+rows.map(function(k){var v=s[k];if(Array.isArray(v))v=v.join(', ');if(v===true||v==='yes')v='Yes';if(v===false||v==='no')v='No';if(v===''||v==null)return '';
    return '<dt>'+esc(LABELS[k]||k)+'</dt><dd>'+esc(v)+'</dd>'}).join('')+'</dl>'+
    (s.signature?'<div class="sig-line"><span>Electronically signed by</span> <b class="sig">'+esc(s.signature)+'</b> <span>· '+esc(s.date||'')+'</span></div>':'')+
    '<p class="mut small">Submitted '+fmtDT(s.savedAt||Date.now())+'</p><div class="fb-acts"><button class="btn btn-ghost btn-sm" type="button" data-print="'+id+'">Print</button><button class="btn btn-ghost btn-sm" type="button" data-pdf="'+id+'">Save as PDF</button><button class="btn btn-ghost btn-sm" type="button" data-fclose>Close</button></div></div>';
  return h}


/* ---------- Print & Save as PDF for pre-visit forms ---------- */
function ynTxt(v){if(v===true||v==='yes')return 'Yes';if(v===false||v==='no')return 'No';return v}
function collectForm(id){
  var ff=R.querySelector('form[data-fid="'+id+'"]');
  if(ff){var o={};ff.querySelectorAll('[name]').forEach(function(i){if(i.type==='checkbox'){if(i.name==='areas'){o.areas=o.areas||[];if(i.checked)o.areas.push(i.value)}else o[i.name]=i.checked}else o[i.name]=i.value.trim()});
    o._draft=true;return o}
  var p=X.profile(email)||{};return (p.forms&&p.forms[id])||{}}
function formRows(s){var out=[];Object.keys(s).forEach(function(k){if(['done','savedAt','signedAt','signature','date','agree','updated','history','_draft'].indexOf(k)>=0)return;var v=s[k];if(Array.isArray(v))v=v.join(', ');v=ynTxt(v);if(v===''||v==null)return;out.push([LABELS[k]||k,String(v)])});return out}
function visitInfo(){var p=X.profile(email)||{},up=upcomingFor(email)[0];
  return {name:p.name||'',email:email,phone:p.phone||'',dob:p.dob||'',service:up?svcLabel(up):'',provider:up?(provNameP(up.provider)||''):'',when:up?(fmtD(up.date,true)+', '+fmtT(up.time)):''}}
function provNameP(id){var P=(window.MA_DATA||{}).providers||[];for(var i=0;i<P.length;i++)if(P[i].id===id)return P[i].name+', NP';return id==='any'?'Tam or Rory Skopek, NP':''}
function slug(t){return String(t||'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function printForm(id){var f=X.formById(id)||{title:id},s=collectForm(id),v=visitInfo();
  var old=document.getElementById('printSheet');if(old)old.remove();
  var d=document.createElement('div');d.id='printSheet';
  var info=[['Client',v.name],['Email',v.email],['Phone',v.phone],['Date of birth',v.dob],['Appointment',v.when],['Services',v.service],['Provider',v.provider]].filter(function(x){return x[1]});
  d.innerHTML='<div class="ps-head"><img src="../assets/img/logo-wordmark.png" alt="Monarch Astoria Aesthetics"><div><b>Monarch Astoria Aesthetics &amp; Wellness</b><br>8055 La Mesa Blvd, Suite 101, La Mesa, CA 91942<br>info@monarchastoria.com</div></div>'+
   '<h1>'+esc(f.title)+'</h1>'+(s._draft?'<p class="ps-draft">Draft · not yet submitted</p>':'')+
   '<table class="ps-info">'+info.map(function(x){return '<tr><th>'+esc(x[0])+'</th><td>'+esc(x[1])+'</td></tr>'}).join('')+'</table>'+
   '<table class="ps-rows">'+formRows(s).map(function(x){return '<tr><th>'+esc(x[0])+'</th><td>'+esc(x[1])+'</td></tr>'}).join('')+'</table>'+
   (s.signature?'<div class="ps-sig"><span>Electronically signed by</span> <b>'+esc(s.signature)+'</b>'+(s.date?' · '+esc(s.date):'')+'</div>':'')+
   (s.savedAt?'<p class="ps-sub">Submitted '+esc(fmtDT(s.savedAt))+'</p>':'')+
   '<p class="ps-foot">Monarch Astoria Aesthetics &amp; Wellness · Confidential client record</p>';
  document.body.appendChild(d);document.body.classList.add('printing');
  var clean=function(){document.body.classList.remove('printing');window.removeEventListener('afterprint',clean)};
  window.addEventListener('afterprint',clean);
  setTimeout(function(){window.print();setTimeout(clean,1000)},60)}
// Minimal self-contained PDF writer (Helvetica, WinAnsi) — no external library.
function pdfSafe(t){return String(t==null?'':t).replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2022/g,'*').replace(/\u00AE/g,'(R)').replace(/\u2122/g,'(TM)').replace(/[^\x20-\x7E\xA0-\xFF]/g,'')}
function pdfEsc(t){return pdfSafe(t).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)')}
function wrapText(t,max){var words=pdfSafe(t).split(/\s+/),lines=[],cur='';words.forEach(function(w){while(w.length>max){if(cur){lines.push(cur);cur=''}lines.push(w.slice(0,max));w=w.slice(max)}if(!cur)cur=w;else if((cur+' '+w).length<=max)cur+=' '+w;else{lines.push(cur);cur=w}});if(cur)lines.push(cur);return lines.length?lines:['']}
function buildPdf(id){var f=X.formById(id)||{title:id},s=collectForm(id),v=visitInfo();
  var pages=[],ops=[],y=0;
  function newPage(){ops=[];pages.push(ops);y=792-54}
  function text(t,x,yy,size,font,color){ops.push('BT /'+font+' '+size+' Tf '+color+' rg '+x.toFixed(1)+' '+yy.toFixed(1)+' Td ('+pdfEsc(t)+') Tj ET')}
  function need(h){if(y-h<60)newPage()}
  newPage();
  ops.push('0.75 0.55 0.18 RG 1.2 w 54 748 m 558 748 l S');
  text('MONARCH ASTORIA',54,760,15,'F3','0.34 0.28 0.22');
  text('Aesthetics & Wellness  |  8055 La Mesa Blvd, Suite 101, La Mesa, CA 91942  |  info@monarchastoria.com',190,762,8.5,'F1','0.45 0.40 0.35');
  y=724;
  wrapText(f.title,60).forEach(function(l){text(l,54,y,17,'F3','0.21 0.19 0.16');y-=22});
  if(s._draft){text('Draft - not yet submitted',54,y,9,'F2','0.6 0.45 0.15');y-=14}
  y-=6;
  var info=[['Client',v.name],['Email',v.email],['Phone',v.phone],['Date of birth',v.dob],['Appointment',v.when],['Services',v.service],['Provider',v.provider]].filter(function(x){return x[1]});
  var top=y+12;var lines=[];info.forEach(function(r){wrapText(r[1],70).forEach(function(l,i){lines.push([i?'' :r[0],l])})});
  var boxH=lines.length*14+14;ops.push('0.98 0.96 0.92 rg 54 '+(y-boxH+12).toFixed(1)+' 504 '+boxH.toFixed(1)+' re f');
  y-=2;lines.forEach(function(r){if(r[0])text(r[0],66,y,9.5,'F2','0.45 0.40 0.35');text(r[1],160,y,9.5,'F1','0.21 0.19 0.16');y-=14});
  y-=22;
  formRows(s).forEach(function(r){var lab=wrapText(r[0],30),val=wrapText(r[1],58),n=Math.max(lab.length,val.length);need(n*13+8);
    for(var i=0;i<n;i++){if(lab[i])text(lab[i],54,y,9.5,'F2','0.40 0.35 0.30');if(val[i])text(val[i],215,y,9.5,'F1','0.21 0.19 0.16');y-=13}
    ops.push('0.90 0.86 0.80 RG 0.5 w 54 '+(y+8).toFixed(1)+' m 558 '+(y+8).toFixed(1)+' l S');y-=6});
  if(!formRows(s).length){text('No answers entered yet.',54,y,10,'F2','0.5 0.45 0.4');y-=16}
  if(s.signature){need(40);y-=8;text('Electronically signed by',54,y,10,'F1','0.40 0.35 0.30');text(s.signature,180,y-2,16,'F4','0.55 0.40 0.12');if(s.date)text('Date: '+s.date,400,y,10,'F1','0.40 0.35 0.30');y-=26}
  if(s.savedAt){need(16);text('Submitted '+fmtDT(s.savedAt),54,y,8.5,'F1','0.5 0.45 0.4')}
  pages.forEach(function(pg,i){pg.push('BT /F1 8 Tf 0.5 0.45 0.4 rg 54 34 Td (Monarch Astoria Aesthetics & Wellness  -  Confidential client record  -  Page '+(i+1)+' of '+pages.length+') Tj ET')});
  var objs=[];
  objs.push('<< /Type /Catalog /Pages 2 0 R >>');
  var kids=pages.map(function(_,i){return (3+i*2)+' 0 R'}).join(' ');
  var fontBase=3+pages.length*2;
  objs.push('<< /Type /Pages /Kids ['+kids+'] /Count '+pages.length+' >>');
  pages.forEach(function(pg,i){var cnum=4+i*2;objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 '+fontBase+' 0 R /F2 '+(fontBase+1)+' 0 R /F3 '+(fontBase+2)+' 0 R /F4 '+(fontBase+3)+' 0 R >> >> /Contents '+cnum+' 0 R >>');
    var c=pg.join('\n');objs.push('<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream')});
  ['Helvetica','Helvetica-Bold','Times-Roman','Times-Italic'].forEach(function(fn){objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /'+fn+' /Encoding /WinAnsiEncoding >>')});
  var out='%PDF-1.4\n',offs=[];
  objs.forEach(function(o,i){offs.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
  var xr=out.length;out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+offs.map(function(o){return ('0000000000'+o).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<< /Size '+(objs.length+1)+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF\n';
  return out}
function savePdf(id){var f=X.formById(id)||{title:id},v=visitInfo();
  var txt=buildPdf(id),bytes=new Uint8Array(txt.length);for(var i=0;i<txt.length;i++)bytes[i]=txt.charCodeAt(i)&255;
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  a.download='Monarch-Astoria-'+slug((FSHORT[id]||[f.title])[0])+'-'+(slug(v.name)||'Client')+'.pdf';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},800)}

/* ---------- Skincare goal pills & VIP membership criteria ---------- */
var GOAL_PILLS=['Soften forehead & 11s','Brighten tone & texture','Subtle lip fullness','Jawline / clenching relief','Smooth crow\'s feet','Under-eye & cheek refresh','Healthy glow & collagen','Weight & wellness support'];
var VIP_KEY='ma_vip_criteria_v1';
var VIP_DEFAULT={minPerYear:4,benefits:['Member pricing on treatments','Priority booking on Mondays, Fridays & 4th Saturdays','Complimentary seasonal skin check-ins','Birthday month refresh perk'],note:'VIP status is kept with regular private appointments across the year.'};
function vipCriteria(){var c={};try{c=JSON.parse(localStorage.getItem(VIP_KEY)||'{}')||{}}catch(e){c={}}
  var min=parseInt(c.minPerYear,10);if(!(min>=1))min=VIP_DEFAULT.minPerYear;
  var ben=Array.isArray(c.benefits)?c.benefits:String(c.benefits||'').split('\n');ben=ben.map(function(x){return String(x).trim()}).filter(Boolean);
  if(!ben.length)ben=VIP_DEFAULT.benefits.slice();
  return {minPerYear:min,benefits:ben,note:(c.note!=null?String(c.note):VIP_DEFAULT.note)}}
function annualTreatments(em){var cut=new Date();cut.setFullYear(cut.getFullYear()-1);var cy=MA.settings.ymd(cut),t=today();
  return bookingsFor(em).filter(function(b){return b.status!=='cancelled'&&b.status!=='noshow'&&b.date&&b.date<=t&&b.date>=cy}).length}
var vipOpen=false, vipReturnFocus=null;
function vipModalHtml(p){
  var c=vipCriteria(),n=annualTreatments(email),isVip=!!p.vip;
  var pct=Math.min(100,Math.round(n/c.minPerYear*100)),met=n>=c.minPerYear,left=c.minPerYear-n;
  var status=met?(isVip?'VIP status maintained for the year':'VIP criteria met'):left+' more '+(left===1?'treatment':'treatments')+' to '+(isVip?'maintain':'reach')+' VIP';
  return '<div class="vipm-modal" id="vipModal" role="dialog" aria-modal="true" aria-labelledby="vipmTitle"><div class="vipm-bg" data-vipm-close></div>'+
    '<div class="vipm-sheet"><button type="button" class="vipm-x" data-vipm-close aria-label="Close VIP benefits">×</button>'+
    '<div class="vipm-head"><span class="vipm-ic">'+PI.crown+'</span><div><span class="vipm-eyebrow">Monarch Astoria VIP</span><h2 id="vipmTitle">VIP membership</h2><small>'+(isVip?'Your VIP benefits &amp; how to maintain them':'Benefits &amp; how VIP works')+'</small></div></div>'+
    '<div class="vipm-sec"><b>VIP benefits</b><ul class="vipm-list">'+c.benefits.map(function(x){return '<li><span aria-hidden="true">✓</span>'+esc(x)+'</li>'}).join('')+'</ul></div>'+
    '<div class="vipm-sec vipm-keep"><b>How to maintain VIP status</b><p class="vipm-req">Minimum '+c.minPerYear+' treatment'+(c.minPerYear===1?'':'s')+' per year</p>'+
    (c.note?'<p class="vipm-note">'+esc(c.note)+'</p>':'')+
    '<div class="vipm-prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+c.minPerYear+'" aria-valuenow="'+Math.min(n,c.minPerYear)+'" aria-label="Annual treatments"><i style="width:'+pct+'%"></i></div>'+
    '<p class="vipm-count'+(met?' ok':'')+'"><b>'+n+' of '+c.minPerYear+'</b> annual treatment'+(c.minPerYear===1?'':'s')+' · '+esc(status)+'</p></div>'+
    '<div class="vipm-ft"><a class="btn btn-gold" href="../book/">Book your next appointment →</a><button type="button" class="btn btn-ghost" data-vipm-close>Close</button></div></div></div>'}
function closeVipModal(){vipOpen=false;var m=document.getElementById('vipModal');if(m)m.remove();document.body.classList.remove('vipm-open');if(vipReturnFocus){try{vipReturnFocus.focus({preventScroll:true})}catch(e){}vipReturnFocus=null}}

/* ---------- portal ---------- */
function render(){
  if(!email){auth();return}
  var p=ensureProfile();
  if(!p){email='';auth();return}
  if(!p.pwHash){pending=email;email='';tab='activate';auth();return}
  var pct=X.profilePct(p),pk=X.packet(p),fd=X.formsDone(p),tot=pk.length,extra=X.get('profile').extraPct,M=X.memberships(),up=upcomingFor(email)[0];
  var first=(p.name||'').split(' ')[0],rs=X.reviewState(p);
  var h='<div class="pt-head"><div><div class="eyebrow">Client portal</div><h1>Hello'+(first?', '+esc(first):'')+'.</h1></div><button class="btn btn-ghost btn-sm" id="ptOut">Sign out</button></div>';
  var dd=up?shortD(up.date):null;
  var formsCard='<button type="button" class="ph-forms pf-toggle" id="pfToggle" aria-expanded="'+formsOpen+'" aria-controls="pfList">'+ring(Math.round(fd/tot*100),fd+'/'+tot,fd===tot?'Ready':'Forms')+'<div><b>Pre-visit forms</b><span class="ph-st'+(fd===tot?' ok':'')+'">'+(fd===tot?(rs==='reviewed'?'Reviewed for visit':'Ready for visit'):(tot-fd)+' to complete')+'</span></div><span class="pf-chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span></button>'+
  (formsOpen?'<div class="pf-list" id="pfList">'+pk.map(function(f){var fs=p.forms&&p.forms[f.id],done=fs&&fs.done;
    return '<div class="pf-row'+(done?' done':'')+'"><span class="pf-st" aria-hidden="true">'+(done?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':'')+'</span>'+
      '<span class="pf-nm"><b>'+esc(f.title)+'</b>'+(done?'<small>Completed '+esc(fmtDT(fs.savedAt||Date.now()))+'</small>':'<small>'+(f.group==='tx'&&f.id!=='gfe'?'Treatment consent':'Core form')+'</small>')+'</span>'+
      (done?'<span class="pf-acts"><button type="button" class="pf-pill ok" data-view="'+f.id+'">Completed</button><button type="button" class="pf-ic" data-pdf="'+f.id+'" aria-label="Save '+esc(f.title)+' as PDF" title="Save as PDF">PDF</button></span>'
        :'<button type="button" class="pf-pill" data-form="'+f.id+'">Start</button>')+'</div>'}).join('')+
    (X.optionalForms(p).length?'<div class="pf-opt"><span>Add a consent</span>'+X.optionalForms(p).map(function(f){return '<button type="button" class="pf-pill ghost" data-add="'+f.id+'">+ '+esc((FSHORT[f.id]||[f.title])[0])+'</button>'}).join('')+'</div>':'')+'</div>':'');
  var visitCard=up?'<div class="ph-visit">'+provPics(up,'md')+'<div class="pv-bd"><span class="prov-badge sm">'+esc(provBadge(up))+'</span><b>'+esc(svcLabel(up))+'</b><small>'+fmtD(up.date)+' · '+fmtT(up.time)+'</small></div><div class="date-badge"><small>'+dd[0]+'</small><b>'+dd[1]+'</b><small>'+dd[2]+'</small></div></div>':'';
  var stLbl=up?(up.status==='confirmed'?'Confirmed':'Upcoming'):'';
  h+=(up?'<section class="cur-box" aria-labelledby="curTtl"><div class="cur-head"><span class="cur-eyebrow" id="curTtl">Current appointment</span><span class="cur-pill">'+stLbl+'</span></div><div class="cur-grid">'+visitCard+formsCard+'</div></section>'
    :'<section class="cur-box cur-empty" aria-labelledby="curTtl"><div class="cur-head"><span class="cur-eyebrow" id="curTtl">Current appointment</span></div><div class="cur-none"><span class="cur-ic">'+PI.cal+'</span><p class="cur-q">When is your next appointment?</p><a class="btn btn-gold" href="../book/">Book an appointment</a></div></section>')+
  '<div class="pt-hero pt-hero2">'+'<div class="ph-prof">'+ring(pct,pct+'%','Profile')+'<div><b>Your profile</b><span class="ph-st'+(pct>=100?' ok':'')+'">'+(pct>=100?(p.extraUnlocked&&extra?'Extra '+esc(extra)+'% unlocked':'Complete'):'Finish for extra '+esc(extra||5)+'% off')+'</span>'+(p.vip?'<span class="vip-pill">'+PI.crown+'VIP</span>':'')+'</div></div>'+'</div>';
  // visit history & saved preferences
  var pastB=bookingsFor(email).filter(function(b){return b.date<today()&&b.status!=='cancelled'}).sort(function(a,b){return (b.date+b.time)>(a.date+a.time)?1:-1});
  if(pastB.length){
    var grpOrder=[],grpMap={};
    pastB.forEach(function(b){
      var k=b.pref==='any'?'any':(b.provider||'tam');
      if(!grpMap[k]){grpMap[k]={key:k,name:(b.pref==='any'?'Tam or Rory Skopek, NP':provName(b.provider)),sample:b,items:[]};grpOrder.push(grpMap[k]);}
      grpMap[k].items.push(b);
    });
    h+='<div class="pt-card pt-hist"><div class="pk-head"><h2>Visit history</h2><span class="pk-count">'+pastB.length+' private appointment'+(pastB.length===1?'':'s')+'</span></div><div class="vh-groups">'+grpOrder.map(function(g){
      return '<div class="vh-group"><div class="vh-ghead"><div class="vh-gav">'+provPics(g.sample,'sm')+'</div><div class="vh-gmeta"><b>'+esc(g.name)+'</b><small>'+g.items.length+' completed '+(g.items.length===1?'visit':'visits')+'</small></div></div><div class="vh-grows">'+g.items.map(function(b){
        return '<div class="vh-grow"><div class="vh-gbd"><b>'+esc(svcLabel(b))+'</b><small>'+fmtD(b.date)+'</small></div><span class="vh-st">Completed</span></div>';
      }).join('')+'</div></div>';
    }).join('')+'</div></div>';
  }
  if(p.preferences){var prf=p.preferences;h+='<div class="pt-card pt-prefs"><h2>Saved preferences</h2><div class="sp-grid">'+
    (prf.provider?'<div><span>Preferred provider</span><b>'+esc(provName(prf.provider))+'</b></div>':'')+
    (prf.time?'<div><span>Preferred time</span><b>'+esc(prf.time)+'</b></div>':'')+
    (prf.preferredContact?'<div><span>Preferred contact</span><b>'+esc(prf.preferredContact)+'</b></div>':'')+
    (prf.notes?'<div><span>Comfort notes</span><b>'+esc(prf.notes)+'</b></div>':'')+'</div></div>'}
  // forms packet grid
  h+='<div class="pt-card" id="forms"><div class="pk-head"><h2>Pre-visit forms</h2><span class="pk-count">'+fd+'/'+tot+' Forms Completed'+(fd===tot?' · Ready for Visit':'')+'</span></div>';
  var groups=[['core','Core packet'],['tx','Treatment consent']];
  groups.forEach(function(g){var list=pk.filter(function(f){return f.group===g[0]});if(!list.length)return;
    h+='<div class="pk-group">'+g[1]+'</div><div class="form-grid">'+list.map(function(f){var s=p.forms&&p.forms[f.id];var done=s&&s.done;var sh=FSHORT[f.id]||[f.title,'clip'];
      return '<button type="button" class="ftile'+(done?' done':'')+'" '+(done?'data-view':'data-form')+'="'+f.id+'" aria-label="'+esc(f.title)+'"><span class="ft-ic">'+(PI[sh[1]]||PI.clip)+'</span><b>'+esc(sh[0])+'</b><span class="ft-st">'+(done?'✓ Done':'Start')+'</span></button>'}).join('')+'</div>'});
  var opt=X.optionalForms(p);
  if(opt.length)h+='<div class="pk-opt"><span class="mut">Add a consent</span> '+opt.map(function(f){var sh=FSHORT[f.id]||[f.title];return '<button class="btn btn-sm btn-ghost" data-add="'+f.id+'">+ '+esc(sh[0])+'</button>'}).join('')+'</div>';
  h+='</div>';
  // profile
  h+='<form class="pt-card" id="pf"><h2>Your profile</h2><div class="row2"><div class="field"><label>Full name</label><input name="name" value="'+esc(p.name||'')+'" autocomplete="name"></div><div class="field"><label>Phone</label><input name="phone" value="'+esc(p.phone||'')+'" autocomplete="tel"></div></div>'+
    '<div class="row2"><div class="field"><label>Email</label><input value="'+esc(email)+'" disabled></div><div class="field"><label>Date of birth</label><input name="dob" type="date" value="'+esc(p.dob||'')+'"></div></div>'+
    '<div class="row2"><div class="field"><label>Emergency contact name</label><input name="emergencyName" value="'+esc(p.emergencyName||'')+'"></div><div class="field"><label>Emergency contact phone</label><input name="emergencyPhone" type="tel" value="'+esc(p.emergencyPhone||'')+'"></div></div>'+
    '<div class="field goal-field"><label id="goalLbl">Skincare goals</label><div class="goal-pills" role="group" aria-labelledby="goalLbl">'+GOAL_PILLS.map(function(g){var on=Array.isArray(p.goalTags)&&p.goalTags.indexOf(g)>=0;return '<button type="button" class="goal-pill'+(on?' on':'')+'" data-goal="'+esc(g)+'" aria-pressed="'+on+'">'+(on?'<span class="gp-ck" aria-hidden="true">✓</span>':'')+esc(g)+'</button>'}).join('')+'</div>'+
      '<label class="goal-notes-lbl" for="pfGoals">Personal notes</label><textarea name="goals" id="pfGoals" placeholder="Anything else you would like us to know?">'+esc(p.goals||'')+'</textarea></div>'+
    (M.length?'<div class="vip-opt"><label class="chk"><input type="checkbox" name="vip"'+(p.vip?' checked':'')+'> <span><b>VIP membership</b><small>Member pricing and perks</small></span></label>'+(M.length>1?'<select name="tier">'+M.map(function(m){return '<option value="'+esc(m.id)+'"'+(p.tier===m.id?' selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select>':'')+'</div>':'')+
    '<button class="btn btn-gold" type="submit">Save profile</button> <span class="saved" id="pfOk">Saved</span></form>';
  if(M.length){h+='<div class="pt-card"><h2>VIP membership</h2><div class="vip-grid">'+M.map(function(m){var joined=p.vip&&(!p.tier||p.tier===m.id||M.length===1);
    return '<div class="vip-card vip-click'+(joined?' joined':'')+'" data-vip-open role="button" tabindex="0" aria-haspopup="dialog" aria-label="'+esc(m.name)+' — view full benefits & how to maintain"><div><b>'+esc(m.name)+'</b>'+(m.price!==''&&m.price!=null?'<small>'+esc(X.money(m.price))+' / month</small>':'<small>Ask us about membership</small>')+'</div>'+(m.discount!==''&&m.discount!=null?'<span class="vip-disc">'+esc(m.discount)+'% member savings on treatments</span>':'')+
    '<div class="vs-pills vip-pills"><span>'+PI.crown+'Member Pricing</span>'+String(m.perks||'').split('\n').filter(Boolean).filter(function(x){return !/member pricing/i.test(x)}).map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div>'+
    (joined?'<span class="vip-joined">'+(p.memberStatus==='active'?'VIP member':'Interest noted')+'</span>':'<button class="btn btn-ghost btn-sm" data-join="'+esc(m.id)+'">I’m interested</button>')+'<span class="vip-more">View full benefits &amp; how to maintain →</span></div>'}).join('')+'</div></div>'}
  // modal
  var mid=openForm||viewForm;
  if(mid){var mf=X.formById(mid),ms=p.forms&&p.forms[mid],isView=!!viewForm&&ms&&ms.done;
    h+='<div class="fm-modal" id="fmModal" role="dialog" aria-modal="true"><div class="fm-card"><div class="fm-head"><span class="ft-ic">'+(PI[(FSHORT[mid]||['','clip'])[1]]||PI.clip)+'</span><h2>'+esc(mf?mf.title:'')+'</h2><button type="button" class="fm-x" data-fclose aria-label="Close">×</button></div>'+
      (isView?viewBody(mid,ms)+'<div class="fb-acts"><button class="btn btn-ghost btn-sm" type="button" data-form="'+mid+'">Update</button></div>':formBody(mid,ms||{},p))+'</div></div>'}
  var oldVm=document.getElementById('vipModal');if(oldVm)oldVm.remove();
  if(vipOpen){h+=vipModalHtml(p);document.body.classList.add('vipm-open')}else document.body.classList.remove('vipm-open');
  R.innerHTML=h;bind(p);
  if(vipOpen){var vx=document.querySelector('#vipModal .vipm-x');if(vx)try{vx.focus({preventScroll:true})}catch(e){}}
}
function bind(p){
  document.getElementById('ptOut').onclick=function(){vipOpen=false;email='';pending='';tab='signin';try{sessionStorage.removeItem(SESS)}catch(e){}render();window.scrollTo(0,0)};
  R.querySelectorAll('.goal-pill').forEach(function(b){b.onclick=function(){var on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);var ck=b.querySelector('.gp-ck');if(on&&!ck)b.insertAdjacentHTML('afterbegin','<span class="gp-ck" aria-hidden="true">✓</span>');if(!on&&ck)ck.remove()}});
  R.querySelectorAll('[data-vip-open]').forEach(function(cd){
    cd.onclick=function(e){if(e.target.closest('[data-join]'))return;vipReturnFocus=cd;vipOpen=true;render()};
    cd.onkeydown=function(e){if((e.key==='Enter'||e.key===' ')&&!e.target.closest('[data-join]')){e.preventDefault();vipReturnFocus=cd;vipOpen=true;render()}}});
  var vm=document.getElementById('vipModal');
  if(vm)vm.addEventListener('click',function(e){if(e.target.closest('[data-vipm-close]'))closeVipModal()});
  var pf=document.getElementById('pf');
  pf.onsubmit=function(e){e.preventDefault();var o={name:pf.name.value.trim(),phone:pf.phone.value.trim(),dob:pf.dob.value,emergencyName:pf.emergencyName.value.trim(),emergencyPhone:pf.emergencyPhone.value.trim(),goals:pf.goals.value.trim(),goalTags:[].slice.call(pf.querySelectorAll('.goal-pill.on')).map(function(b){return b.dataset.goal}),goalTagsSaved:true};
    if(pf.vip){o.vip=pf.vip.checked;if(pf.tier)o.tier=pf.tier.value;else if(o.vip&&!p.tier){var M=X.memberships();o.tier=M.length?M[0].id:''}if(o.vip&&!p.memberStatus)o.memberStatus='interested'}
    var np=X.saveProfile(email,o);if(X.profilePct(np)>=100&&!np.extraUnlocked)X.saveProfile(email,{extraUnlocked:true,complete:true});
    render();var ok=document.getElementById('pfOk');if(ok)ok.classList.add('show')};
  R.querySelectorAll('[data-join]').forEach(function(b){b.onclick=function(){X.saveProfile(email,{vip:true,tier:b.dataset.join,memberStatus:p.memberStatus||'interested'});render()}});
  R.querySelectorAll('[data-form]').forEach(function(b){b.onclick=function(){viewForm=null;openForm=openForm===b.dataset.form?null:b.dataset.form;render();var el=document.querySelector('.form-body');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}});
  R.querySelectorAll('[data-view]').forEach(function(b){b.onclick=function(){openForm=null;viewForm=viewForm===b.dataset.view?null:b.dataset.view;render();var el=document.querySelector('.form-body');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}});
  R.querySelectorAll('[data-add]').forEach(function(b){b.onclick=function(){var cur=X.profile(email)||{},ex=(cur.extraForms||[]).slice();if(ex.indexOf(b.dataset.add)<0)ex.push(b.dataset.add);X.saveProfile(email,{extraForms:ex});openForm=b.dataset.add;render()}});
  var pt=document.getElementById('pfToggle');if(pt)pt.onclick=function(){formsOpen=!formsOpen;render();var t=document.getElementById('pfToggle');if(t)try{t.focus({preventScroll:true})}catch(e){}};
  R.querySelectorAll('[data-print]').forEach(function(b){b.onclick=function(){printForm(b.dataset.print)}});
  R.querySelectorAll('[data-pdf]').forEach(function(b){b.onclick=function(){savePdf(b.dataset.pdf)}});
  R.querySelectorAll('[data-fclose]').forEach(function(b){b.onclick=function(){openForm=null;viewForm=null;render()}});
  var fm=document.getElementById('fmModal');if(fm){fm.addEventListener('click',function(e){if(e.target===fm){openForm=null;viewForm=null;render()}});document.body.classList.add('fm-open')}else document.body.classList.remove('fm-open');
  R.querySelectorAll('[data-yn]').forEach(function(seg){seg.querySelectorAll('button').forEach(function(bt){bt.onclick=function(){seg.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===bt)});seg.parentNode.querySelector('input[type=hidden]').value=bt.dataset.v}})});
  R.querySelectorAll('[data-pick]').forEach(function(seg){seg.querySelectorAll('button').forEach(function(bt){bt.onclick=function(){seg.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===bt)});seg.parentNode.querySelector('input[type=hidden]').value=bt.dataset.v}})});
  var ff=R.querySelector('form[data-fid]');
  if(ff)ff.onsubmit=function(e){e.preventDefault();var id=ff.dataset.fid,f=X.formById(id),o={done:true,savedAt:Date.now()},err=ff.querySelector('[data-ferr]');
    ff.querySelectorAll('[name]').forEach(function(i){if(i.type==='checkbox'){if(i.name==='areas'||i.name==='marketing'||i.name==='ackPrivacy'||i.name==='ackPolicy'||i.name==='agree'||i.name==='chartPhotos'){if(i.name==='areas'){o.areas=o.areas||[];if(i.checked)o.areas.push(i.value)}else o[i.name]=i.checked}else o[i.name]=i.checked}
      else if(i.name!=='email'||id==='registration')o[i.name]=i.value.trim()});
    if(id==='registration'){o.email=email;var po={};['dob','emergencyName','emergencyPhone'].forEach(function(k){if(o[k])po[k]=o[k]});if(o.name)po.name=o.name;if(o.phone)po.phone=o.phone;X.saveProfile(email,po)}
    if(id==='history'&&o.goals)X.saveProfile(email,{goals:o.goals});
    if(f&&f.sign){if(!o.signature||!o.agree){err.textContent='Please type your name to sign and check the signature agreement.';return}
      if(id==='hipaa'&&(!o.ackPrivacy||!o.ackPolicy)){err.textContent='Please check both acknowledgment boxes.';return}
      o.signedAt=Date.now()}
    var cur=X.profile(email)||{},forms=Object.assign({},cur.forms||{});
    if(forms[id]&&forms[id].done){o.history=(forms[id].history||[]).concat([{savedAt:forms[id].savedAt}]).slice(-5)}
    forms[id]=o;var upd={forms:forms};var np=Object.assign({},cur,upd);
    if(cur.review&&cur.review.reviewed)upd.review=Object.assign({},cur.review,{reviewed:false,changedAfterReview:true});
    X.saveProfile(email,upd);
    openForm=null;render();var el=document.getElementById('forms');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})};
  var np2=X.profile(email);if(np2&&X.profilePct(np2)>=100&&!np2.extraUnlocked)X.saveProfile(email,{extraUnlocked:true,complete:true});
}
render();
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&vipOpen)closeVipModal()});
window.addEventListener('storage',function(e){if(e.key===VIP_KEY&&vipOpen&&email)render()});
})();

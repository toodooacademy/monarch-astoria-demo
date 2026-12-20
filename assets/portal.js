(function(){
'use strict';
var X=MA.x,R=document.getElementById('ptRoot');
var SESS='ma_portal_session';
function esc(s){return X.esc(s)}
function svcName(id){var S=MA.settings.services();for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i].name;return id||''}
function provName(id){return id==='tam'?'Tam Skopek, NP':id==='rory'?'Rory Skopek, NP':'First available'}
function fmtT(t){return t?MA.settings.t12(t):''}
function fmtD(s){if(!s)return '';var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2]).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}
function fmtDT(t){return new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}
function today(){return MA.settings.ymd(new Date())}
function validEmail(v){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)}
var q=new URLSearchParams(location.search);
var email='', mode='signin', pending=X.norm(q.get('email')||''), openForm=null, viewForm=null, notice='';
try{email=X.norm(sessionStorage.getItem(SESS)||'')}catch(e){}
if(!email&&pending){var pp=X.profile(pending);mode=(pp&&pp.pwHash)?'signin':'activate'}
var tab=q.get('tab')==='activate'?'activate':mode;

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
    h+='<form id="si" novalidate><p class="mut" style="text-align:center;margin-bottom:12px">Sign in with your email and portal password.</p>'+
     '<div class="field"><label for="siEmail">Email</label><input id="siEmail" type="email" inputmode="email" autocomplete="username" value="'+esc(pending)+'"></div>'+
     '<div class="field"><label for="siPw">Password</label><input id="siPw" type="password" autocomplete="current-password"></div>'+
     '<div class="pt-err" id="siErr">'+(notice?esc(notice):'')+'</div><button class="btn btn-gold" type="submit">Sign in</button></form>';
  }else{
    var p=pending?X.profile(pending):null, bk=pending?bookingsFor(pending)[0]:null;
    if(pending&&known(pending)&&!(p&&p.pwHash)){
      var nm=(p&&p.name)||(bk&&bk.name)||'', ph=(p&&p.phone)||(bk&&bk.phone)||'', up=upcomingFor(pending)[0]||bk;
      h+='<form id="act" novalidate><p class="mut" style="text-align:center;margin-bottom:12px">Create a password to unlock your extra discount, VIP pricing and pre-visit medical forms.</p>'+
       '<div class="prefill"><div><span>Name</span><b>'+esc(nm)+'</b></div><div><span>Email</span><b>'+esc(pending)+'</b></div><div><span>Phone</span><b>'+esc(ph)+'</b></div>'+(up?'<div><span>Appointment</span><b>'+esc(svcName(up.service))+' · '+fmtD(up.date)+', '+fmtT(up.time)+'</b></div>':'')+'</div>'+
       '<div class="field"><label for="actPw">Create password</label><input id="actPw" type="password" autocomplete="new-password" placeholder="At least 6 characters"></div>'+
       '<div class="field"><label for="actPw2">Confirm password</label><input id="actPw2" type="password" autocomplete="new-password"></div>'+
       '<div class="pt-err" id="actErr"></div><button class="btn btn-gold" type="submit">Create Portal Password</button></form>';
    }else{
      h+='<form id="lk" novalidate><p class="mut" style="text-align:center;margin-bottom:12px">First time activating from a booking? Enter the email you booked with.</p>'+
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
    X.sha256(a).then(function(hx){X.saveProfile(pending,{pwHash:hx,activatedAt:Date.now()});signIn(pending)})};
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
  h+='<div class="pt-err" data-ferr></div><div class="fb-acts"><button class="btn btn-gold" type="submit">Submit form</button><button class="btn btn-ghost" type="button" data-fclose>Close</button></div></form>';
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
    '<p class="mut small">Submitted '+fmtDT(s.savedAt||Date.now())+'</p><div class="fb-acts"><button class="btn btn-ghost btn-sm" type="button" data-fclose>Close</button></div></div>';
  return h}

/* ---------- portal ---------- */
function render(){
  if(!email){auth();return}
  var p=ensureProfile();
  if(!p){email='';auth();return}
  if(!p.pwHash){pending=email;email='';tab='activate';auth();return}
  var pct=X.profilePct(p),pk=X.packet(p),fd=X.formsDone(p),tot=pk.length,extra=X.get('profile').extraPct,M=X.memberships(),up=upcomingFor(email)[0];
  var first=(p.name||'').split(' ')[0],rs=X.reviewState(p);
  var h='<div class="pt-head"><div><div class="eyebrow">Client portal</div><h1>Hello'+(first?', '+esc(first):'')+'.</h1></div><button class="btn btn-ghost btn-sm" id="ptOut">Sign out</button></div>';
  h+='<div class="pt-grid2"><div class="pt-card prog"><div class="bp-top"><b>Your profile is '+pct+'% complete</b><span>'+(pct>=100?'Complete':'Finish for extra savings')+'</span></div><div class="bp"><i style="width:'+pct+'%"></i></div>'+
    '<p class="mut">'+(pct>=100?'Thank you — your profile is complete'+(p.extraUnlocked&&extra?', and your extra '+esc(extra)+'% profile discount is unlocked.':'.'):'Add a few details'+(extra?' to unlock an extra '+esc(extra)+'% off':'')+' and VIP member pricing.')+'</p></div>'+
    '<div class="pt-card prog"><div class="bp-top"><b>Pre-visit forms</b><span>'+fd+'/'+tot+' Forms Completed'+(fd===tot?' · Ready for Visit':'')+'</span></div><div class="bp"><i style="width:'+Math.round(fd/tot*100)+'%"></i></div><p class="mut">'+(fd===tot?(rs==='reviewed'?'All forms are complete and reviewed by your care team.':'All forms are complete. You’re ready for your visit.'):'Complete these before your visit to save time at check-in.')+'</p></div></div>';
  if(up){h+='<div class="pt-card next"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></div><div><small class="mut">Upcoming visit</small><b>'+esc(svcName(up.service))+'</b><span>'+fmtD(up.date)+' · '+fmtT(up.time)+' · '+provName(up.provider)+'</span></div><span class="st-pill">'+esc({requested:'Requested',confirmed:'Confirmed',completed:'Completed'}[up.status]||up.status)+'</span></div>'}
  // forms packet first
  h+='<div class="pt-card" id="forms"><div class="pk-head"><h2>Pre-visit medical forms</h2><span class="pk-count">'+fd+'/'+tot+' Forms Completed'+(fd===tot?' · Ready for Visit':'')+'</span></div>';
  var groups=[['core','Core pre-visit packet'],['tx','Treatment consent & screening']];
  groups.forEach(function(g){var list=pk.filter(function(f){return f.group===g[0]});if(!list.length)return;
    h+='<div class="pk-group">'+g[1]+'</div><div class="form-list">'+list.map(function(f){var s=p.forms&&p.forms[f.id];var done=s&&s.done;var i=pk.indexOf(f);
      return '<div class="form-item'+(done?' done':'')+'"><div class="fi-n">'+(done?'✓':(i+1))+'</div><div class="bd"><b>'+esc(f.title)+'</b><small>'+(done?'Submitted · '+fmtDT(s.savedAt):'Ready to fill out')+'</small></div>'+
      (done?'<button class="btn btn-sm btn-ghost" data-view="'+f.id+'">View Submitted Form</button><button class="btn btn-sm btn-ghost" data-form="'+f.id+'">Update</button>':'<button class="btn btn-sm btn-gold" data-form="'+f.id+'">Start</button>')+'</div>'+
      (openForm===f.id?'<div class="form-body">'+formBody(f.id,s||{},p)+'</div>':'')+(viewForm===f.id&&done?'<div class="form-body">'+viewBody(f.id,s)+'</div>':'')}).join('')+'</div>'});
  var opt=X.optionalForms(p);
  if(opt.length)h+='<div class="pk-opt"><span class="mut">Booking another treatment? Add its consent:</span> '+opt.map(function(f){return '<button class="btn btn-sm btn-ghost" data-add="'+f.id+'">+ '+esc(f.title.replace(' Informed Consent','').replace(' Consent',''))+'</button>'}).join('')+'</div>';
  h+='</div>';
  // profile
  h+='<form class="pt-card" id="pf"><h2>Your profile</h2><div class="row2"><div class="field"><label>Full name</label><input name="name" value="'+esc(p.name||'')+'" autocomplete="name"></div><div class="field"><label>Phone</label><input name="phone" value="'+esc(p.phone||'')+'" autocomplete="tel"></div></div>'+
    '<div class="row2"><div class="field"><label>Email</label><input value="'+esc(email)+'" disabled></div><div class="field"><label>Date of birth</label><input name="dob" type="date" value="'+esc(p.dob||'')+'"></div></div>'+
    '<div class="row2"><div class="field"><label>Emergency contact name</label><input name="emergencyName" value="'+esc(p.emergencyName||'')+'"></div><div class="field"><label>Emergency contact phone</label><input name="emergencyPhone" type="tel" value="'+esc(p.emergencyPhone||'')+'"></div></div>'+
    '<div class="field"><label>Skincare goals</label><textarea name="goals" placeholder="What would you like to achieve?">'+esc(p.goals||'')+'</textarea></div>'+
    (M.length?'<div class="vip-opt"><label class="chk"><input type="checkbox" name="vip"'+(p.vip?' checked':'')+'> <span><b>I’m interested in VIP membership</b><small>Member pricing and perks</small></span></label>'+(M.length>1?'<select name="tier">'+M.map(function(m){return '<option value="'+esc(m.id)+'"'+(p.tier===m.id?' selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select>':'')+'</div>':'')+
    '<button class="btn btn-gold" type="submit">Save profile</button> <span class="saved" id="pfOk">Saved</span></form>';
  if(M.length){h+='<div class="pt-card"><h2>VIP membership &amp; member pricing</h2><div class="vip-grid">'+M.map(function(m){var joined=p.vip&&(!p.tier||p.tier===m.id||M.length===1);
    return '<div class="vip-card'+(joined?' joined':'')+'"><div><b>'+esc(m.name)+'</b>'+(m.price!==''&&m.price!=null?'<small>'+esc(X.money(m.price))+' / month</small>':'<small>Ask us about membership</small>')+'</div>'+(m.discount!==''&&m.discount!=null?'<span class="vip-disc">'+esc(m.discount)+'% member savings on treatments</span>':'')+
    '<ul>'+String(m.perks||'').split('\n').filter(Boolean).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'+
    (joined?'<span class="vip-joined">'+(p.memberStatus==='active'?'VIP member':'Interest noted')+'</span>':'<button class="btn btn-ghost btn-sm" data-join="'+esc(m.id)+'">I’m interested</button>')+'</div>'}).join('')+'</div>'+
    (p.extraUnlocked&&extra?'<p class="mut" style="margin-top:10px">Profile completion reward: extra '+esc(extra)+'% off.</p>':'')+'</div>'}
  h+='<p class="pt-private mut">Your forms are saved for your visit and reviewed in advance by your care team.</p>';
  R.innerHTML=h;bind(p);
}
function bind(p){
  document.getElementById('ptOut').onclick=function(){email='';pending='';tab='signin';try{sessionStorage.removeItem(SESS)}catch(e){}render();window.scrollTo(0,0)};
  var pf=document.getElementById('pf');
  pf.onsubmit=function(e){e.preventDefault();var o={name:pf.name.value.trim(),phone:pf.phone.value.trim(),dob:pf.dob.value,emergencyName:pf.emergencyName.value.trim(),emergencyPhone:pf.emergencyPhone.value.trim(),goals:pf.goals.value.trim()};
    if(pf.vip){o.vip=pf.vip.checked;if(pf.tier)o.tier=pf.tier.value;else if(o.vip&&!p.tier){var M=X.memberships();o.tier=M.length?M[0].id:''}if(o.vip&&!p.memberStatus)o.memberStatus='interested'}
    var np=X.saveProfile(email,o);if(X.profilePct(np)>=100&&!np.extraUnlocked)X.saveProfile(email,{extraUnlocked:true,complete:true});
    render();var ok=document.getElementById('pfOk');if(ok)ok.classList.add('show')};
  R.querySelectorAll('[data-join]').forEach(function(b){b.onclick=function(){X.saveProfile(email,{vip:true,tier:b.dataset.join,memberStatus:p.memberStatus||'interested'});render()}});
  R.querySelectorAll('[data-form]').forEach(function(b){b.onclick=function(){viewForm=null;openForm=openForm===b.dataset.form?null:b.dataset.form;render();var el=document.querySelector('.form-body');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}});
  R.querySelectorAll('[data-view]').forEach(function(b){b.onclick=function(){openForm=null;viewForm=viewForm===b.dataset.view?null:b.dataset.view;render();var el=document.querySelector('.form-body');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}});
  R.querySelectorAll('[data-add]').forEach(function(b){b.onclick=function(){var cur=X.profile(email)||{},ex=(cur.extraForms||[]).slice();if(ex.indexOf(b.dataset.add)<0)ex.push(b.dataset.add);X.saveProfile(email,{extraForms:ex});openForm=b.dataset.add;render()}});
  R.querySelectorAll('[data-fclose]').forEach(function(b){b.onclick=function(){openForm=null;viewForm=null;render()}});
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
})();

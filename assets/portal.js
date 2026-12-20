(function(){
'use strict';
var X=MA.x,D=window.MA_DATA||{},R=document.getElementById('ptRoot');
var CUR='ma_portal_email';
function esc(s){return X.esc(s)}
function svcName(id){var S=MA.settings.services();for(var i=0;i<S.length;i++)if(S[i].id===id)return S[i].name;return id||''}
function provName(id){return id==='tam'?'Tam Skopek, NP':id==='rory'?'Rory Skopek, NP':'First available'}
function fmtT(t){return t?MA.settings.t12(t):''}
function fmtD(s){if(!s)return '';var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2]).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}
function today(){return MA.settings.ymd(new Date())}
var email='';
try{email=new URLSearchParams(location.search).get('email')||sessionStorage.getItem(CUR)||''}catch(e){}
email=X.norm(email);
var openForm=null;

function bookingsFor(em){return (MA.load().bookings||[]).filter(function(b){return X.norm(b.email)===em}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1})}

function lookup(){
  R.innerHTML='<div class="pt-login"><form class="pt-lcard" id="lk"><img class="mark" src="../assets/img/butterfly.png" alt=""><div class="eyebrow" style="text-align:center">Client portal</div><h1>Welcome</h1><p class="mut" style="text-align:center">Enter the email you booked with to open your profile and pre-visit forms.</p>'+
   '<div class="field"><label for="lkEmail">Email</label><input id="lkEmail" type="email" inputmode="email" autocomplete="email"></div><div class="pt-err" id="lkErr"></div><button class="btn btn-gold" type="submit">Open my portal</button><a class="btn btn-ghost" href="../book/">Book a visit</a></form></div>';
  document.getElementById('lk').onsubmit=function(e){e.preventDefault();var v=X.norm(document.getElementById('lkEmail').value);
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){document.getElementById('lkErr').textContent='Please enter a valid email.';return}
    if(!X.profile(v)&&!bookingsFor(v).length){document.getElementById('lkErr').textContent='We couldn’t find a visit under that email. Book a visit to get started.';return}
    email=v;try{sessionStorage.setItem(CUR,v)}catch(e){}render();window.scrollTo(0,0)};
}
function ensureProfile(){
  var p=X.profile(email);
  if(!p){var b=bookingsFor(email)[0];if(b)p=X.saveProfile(email,{name:b.name,phone:b.phone,lastBooking:b.id,treatment:b.service,practitioner:b.provider,date:b.date,time:b.time,half:true})}
  return p}
function render(){
  if(!email){lookup();return}
  var p=ensureProfile();
  if(!p){email='';lookup();return}
  try{sessionStorage.setItem(CUR,email)}catch(e){}
  var pct=X.profilePct(p),fd=X.formsDone(p),extra=X.get('profile').extraPct,M=X.memberships(),bk=bookingsFor(email);
  var up=bk.filter(function(b){return b.date>=today()&&b.status!=='cancelled'}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})[0];
  var first=(p.name||'').split(' ')[0];
  var h='<div class="pt-head"><div><div class="eyebrow">Client portal</div><h1>Hello'+(first?', '+esc(first):'')+'.</h1></div><button class="btn btn-ghost btn-sm" id="ptOut">Switch account</button></div>';
  // progress
  h+='<div class="pt-grid2"><div class="pt-card prog"><div class="bp-top"><b>Your profile is '+pct+'% complete</b><span>'+(pct>=100?'Complete':'Finish for extra savings')+'</span></div><div class="bp"><i style="width:'+pct+'%"></i></div>'+
    '<p class="mut">'+(pct>=100?'Thank you — your profile is complete'+(p.extraUnlocked&&extra?', and your extra '+esc(extra)+'% profile discount is unlocked.':''):'Add a few details'+(extra?' to unlock an extra '+esc(extra)+'% off':'')+' and VIP member pricing.')+'</p></div>'+
    '<div class="pt-card prog"><div class="bp-top"><b>Pre-visit forms</b><span>'+(fd===4?'4/4 Ready for Visit':fd+'/4')+'</span></div><div class="bp"><i style="width:'+(fd*25)+'%"></i></div><p class="mut">'+(fd===4?'All forms are complete. You’re ready for your visit.':'Complete these before your visit to save time at check-in.')+'</p></div></div>';
  // upcoming
  if(up){h+='<div class="pt-card next"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></div><div><small class="mut">Upcoming visit</small><b>'+esc(svcName(up.service))+'</b><span>'+fmtD(up.date)+' · '+fmtT(up.time)+' · '+provName(up.provider)+'</span></div><span class="st-pill">'+esc({requested:'Requested',confirmed:'Confirmed',completed:'Completed'}[up.status]||up.status)+'</span></div>'}
  // profile form
  h+='<form class="pt-card" id="pf"><h2>Your profile</h2><div class="row2"><div class="field"><label>Full name</label><input name="name" value="'+esc(p.name||'')+'" autocomplete="name"></div><div class="field"><label>Phone</label><input name="phone" value="'+esc(p.phone||'')+'" autocomplete="tel"></div></div>'+
    '<div class="row2"><div class="field"><label>Email</label><input value="'+esc(email)+'" disabled></div><div class="field"><label>Date of birth</label><input name="dob" type="date" value="'+esc(p.dob||'')+'"></div></div>'+
    '<div class="row2"><div class="field"><label>Emergency contact name</label><input name="emergencyName" value="'+esc(p.emergencyName||'')+'"></div><div class="field"><label>Emergency contact phone</label><input name="emergencyPhone" type="tel" value="'+esc(p.emergencyPhone||'')+'"></div></div>'+
    '<div class="field"><label>Skincare goals</label><textarea name="goals" placeholder="What would you like to achieve?">'+esc(p.goals||'')+'</textarea></div>'+
    (M.length?'<div class="vip-opt"><label class="chk"><input type="checkbox" name="vip"'+(p.vip?' checked':'')+'> <span><b>I’m interested in VIP membership</b><small>Member pricing and perks</small></span></label>'+(M.length>1?'<select name="tier">'+M.map(function(m){return '<option value="'+esc(m.id)+'"'+(p.tier===m.id?' selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select>':'')+'</div>':'')+
    '<button class="btn btn-gold" type="submit">Save profile</button> <span class="saved" id="pfOk">Saved</span></form>';
  // VIP
  if(M.length){h+='<div class="pt-card"><h2>VIP membership &amp; member pricing</h2><div class="vip-grid">'+M.map(function(m){var joined=p.vip&&(!p.tier||p.tier===m.id||M.length===1);
    return '<div class="vip-card'+(joined?' joined':'')+'"><div><b>'+esc(m.name)+'</b>'+(m.price!==''&&m.price!=null?'<small>'+esc(X.money(m.price))+' / month</small>':'<small>Ask us about membership</small>')+'</div>'+(m.discount!==''&&m.discount!=null?'<span class="vip-disc">'+esc(m.discount)+'% member savings on treatments</span>':'')+
    '<ul>'+String(m.perks||'').split('\n').filter(Boolean).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'+
    (joined?'<span class="vip-joined">'+(['active'].indexOf(p.memberStatus)>=0?'VIP member':'Interest noted')+'</span>':'<button class="btn btn-ghost btn-sm" data-join="'+esc(m.id)+'">I’m interested</button>')+'</div>'}).join('')+'</div>'+
    (p.extraUnlocked&&extra?'<p class="mut" style="margin-top:10px">Profile completion reward: extra '+esc(extra)+'% off.</p>':'')+'</div>'}
  // forms
  h+='<div class="pt-card" id="forms"><h2>Pre-visit medical forms</h2><div class="form-list">'+X.FORMS.map(function(f,i){var s=p.forms&&p.forms[f.id];var done=s&&s.done;
    return '<div class="form-item'+(done?' done':'')+'"><div class="fi-n">'+(done?'✓':(i+1))+'</div><div class="bd"><b>'+esc(f.title)+'</b><small>'+(done?'Completed'+(s.signedAt?' · '+new Date(s.signedAt).toLocaleDateString('en-US',{month:'short',day:'numeric'}):''):'Ready to fill out')+'</small></div><button class="btn btn-sm '+(done?'btn-ghost':'btn-gold')+'" data-form="'+f.id+'">'+(done?'Review':'Start')+'</button></div>'+
    (openForm===f.id?'<div class="form-body">'+formBody(f.id,s||{})+'</div>':'')}).join('')+'</div></div>';
  h+='<p class="pt-private mut">Your information is saved privately on this device for your care team.</p>';
  R.innerHTML=h;bind(p);
}
function yn(name,val,label){return '<div class="field"><label>'+label+'</label><div class="seg" data-yn="'+name+'"><button type="button" data-v="no" class="'+(val==='no'?'on':'')+'">No</button><button type="button" data-v="yes" class="'+(val==='yes'?'on':'')+'">Yes</button></div><input type="hidden" name="'+name+'" value="'+esc(val||'')+'"></div>'}
function ta(name,val,label,ph){return '<div class="field"><label>'+label+'</label><textarea name="'+name+'" placeholder="'+(ph||'')+'">'+esc(val||'')+'</textarea></div>'}
function sign(s){var d=s.date||today();return '<div class="row2"><div class="field"><label>Type your full name to sign</label><input name="signature" value="'+esc(s.signature||'')+'" autocomplete="name"></div><div class="field"><label>Date</label><input name="date" type="date" value="'+esc(d)+'"></div></div><label class="chk"><input type="checkbox" name="agree"'+(s.agree?' checked':'')+'> I confirm the information above is accurate and I agree.</label><div class="pt-err" data-ferr></div>'}
function formBody(id,s){
  var h='<form data-fid="'+id+'" novalidate>';
  if(id==='history')h+=yn('pregnant',s.pregnant,'Are you pregnant or breastfeeding?')+yn('conditions',s.conditions,'Do you have any medical conditions?')+ta('conditionsNote',s.conditionsNote,'If yes, please list them')+yn('neuro',s.neuro,'History of neuromuscular disorders?')+ta('surgeries',s.surgeries,'Recent surgeries or procedures');
  if(id==='allergies')h+=ta('allergies',s.allergies,'Allergies','Medications, latex, lidocaine, or none')+ta('meds',s.meds,'Current medications & supplements')+yn('blood',s.blood,'Do you take blood thinners?');
  if(id==='consent')h+='<div class="consent"><p>I understand that neuromodulator (such as Botox) and dermal filler treatments are medical procedures performed by a licensed provider. My provider will explain the treatment, expected results, and possible side effects, and I can ask questions before treatment. Results vary from person to person.</p></div>'+yn('questions',s.questions,'Have all of your questions been answered?');
  if(id==='photo')h+='<div class="consent"><p>I consent to treatment as discussed with my provider. Photos may be taken to document my treatment and progress and are kept as part of my record.</p></div>'+yn('marketing',s.marketing,'May photos be used for practice education or marketing?');
  if(id==='consent'||id==='photo')h+=sign(s);else h+='<div class="pt-err" data-ferr></div>';
  h+='<div class="fb-acts"><button class="btn btn-gold" type="submit">Save form</button><button class="btn btn-ghost" type="button" data-fclose>Close</button></div></form>';
  return h}
function bind(p){
  document.getElementById('ptOut').onclick=function(){email='';try{sessionStorage.removeItem(CUR)}catch(e){}render()};
  var pf=document.getElementById('pf');
  pf.onsubmit=function(e){e.preventDefault();var o={name:pf.name.value.trim(),phone:pf.phone.value.trim(),dob:pf.dob.value,emergencyName:pf.emergencyName.value.trim(),emergencyPhone:pf.emergencyPhone.value.trim(),goals:pf.goals.value.trim()};
    if(pf.vip){o.vip=pf.vip.checked;if(pf.tier)o.tier=pf.tier.value;else if(o.vip&&!p.tier){var M=X.memberships();o.tier=M.length?M[0].id:''}if(o.vip&&!p.memberStatus)o.memberStatus='interested'}
    var np=X.saveProfile(email,o);if(X.profilePct(np)>=100&&!np.extraUnlocked)X.saveProfile(email,{extraUnlocked:true,complete:true});
    render();var ok=document.getElementById('pfOk');if(ok){ok.classList.add('show')}};
  R.querySelectorAll('[data-join]').forEach(function(b){b.onclick=function(){X.saveProfile(email,{vip:true,tier:b.dataset.join,memberStatus:p.memberStatus||'interested'});render()}});
  R.querySelectorAll('[data-form]').forEach(function(b){b.onclick=function(){openForm=openForm===b.dataset.form?null:b.dataset.form;render();var el=document.querySelector('.form-body');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}});
  R.querySelectorAll('[data-fclose]').forEach(function(b){b.onclick=function(){openForm=null;render()}});
  R.querySelectorAll('[data-yn]').forEach(function(seg){seg.querySelectorAll('button').forEach(function(bt){bt.onclick=function(){seg.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===bt)});seg.parentNode.querySelector('input[type=hidden]').value=bt.dataset.v}})});
  var ff=R.querySelector('form[data-fid]');
  if(ff)ff.onsubmit=function(e){e.preventDefault();var id=ff.dataset.fid,o={done:true,savedAt:Date.now()};
    ff.querySelectorAll('[name]').forEach(function(i){o[i.name]=i.type==='checkbox'?i.checked:i.value.trim()});
    if(id==='consent'||id==='photo'){if(!o.signature||!o.agree){ff.querySelector('[data-ferr]').textContent='Please type your name to sign and check the agreement box.';return}o.signedAt=Date.now()}
    var cur=X.profile(email)||{},forms=Object.assign({},cur.forms||{});forms[id]=o;X.saveProfile(email,{forms:forms});
    openForm=null;render();var el=document.getElementById('forms');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})};
}
render();
})();

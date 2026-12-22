/* Portal: visual member benefits & care hub */
(function(){
'use strict';
var T=MA.tiers,X=MA.x,R=document.getElementById('ptRoot');if(!T||!R)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var S='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">';
var IC={
 cal:S+'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 tag:S+'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',
 clip:S+'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 12l2 2 4-4"/></svg>',
 heart:S+'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 spark:S+'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
 drop:S+'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>'
};
function sess(){try{return T.norm(sessionStorage.getItem('ma_portal_session')||'')}catch(e){return ''}}
function price(v){return v===''||v==null?'':'$'+(Math.round(v*100)/100)}
function hub(email){
 var c=T.cfg(),p=T.profile(email)||{},tier=T.tierOf(email),n=T.visitsDone(email),th=+c.t3.threshold||3;
 var prog=tier==='vip'?100:Math.min(100,Math.round(n/th*100));
 var disc=T.discountFor(tier);
 var fd=X.formsDone(p),ft=X.formsTotal?X.formsTotal(p):X.packet(p).length;
 var h='<div id="benefitsHub" class="bh">';
 // tier card
 h+='<section class="pt-card bh-tier"><div class="bh-tier-top"><span class="tr-pill tr-'+tier+' big">'+(tier==='vip'?'♛ ':'')+esc(T.NAMES[tier])+'</span>'+
  '<span class="bh-prog-l">'+(tier==='vip'?'VIP Unlocked':Math.min(n,th)+' of '+th+' visits to VIP')+'</span></div>'+
  '<div class="bh-bar"><i style="width:'+prog+'%"></i><span class="bh-dot" style="left:0%"></span><span class="bh-dot" style="left:50%"></span><span class="bh-dot vip" style="left:100%">♛</span></div>'+
  '<div class="bh-stats"><div class="bh-st"><i>'+IC.cal+'</i><b>'+n+'</b><small>Visits Completed</small></div>'+
  '<div class="bh-st"><i>'+IC.tag+'</i><b>'+(disc!==''?esc(disc)+'%':'Member')+'</b><small>'+(disc!==''?'Active Perk':'Perks')+'</small></div>'+
  '<div class="bh-st"><i>'+IC.clip+'</i><b>'+fd+'/'+ft+'</b><small>Forms Status</small></div></div></section>';
 // follow up care
 var care=T.list(p.careNote);
 var next=p.nextTreatment||T.nextFor(tier)||'';
 h+='<div class="bh-two"><section class="pt-card bh-care"><h2>'+IC.heart+' Follow-Up Care</h2><ul class="bh-check">'+
  (care.length?care:['Follow your provider’s aftercare','Share any questions with us']).map(function(x){return '<li><span>✓</span>'+esc(x)+'</li>'}).join('')+'</ul>'+
  (next?'<div class="bh-next"><small>Next suggested treatment</small><b>'+esc(next)+'</b></div>':'')+
  '<a class="btn btn-gold btn-sm" href="../book/">Book Next Visit →</a></section>';
 // areas
 var sug=p.suggestAreas||[];
 h+='<section class="pt-card bh-areas"><h2>'+IC.spark+' Suggested Areas &amp; Pricing</h2><div class="bh-agrid">'+T.AREAS.map(function(a){
  var pr=c.prices[a.id]||{},mem=tier==='vip'?pr.vip:tier==='second'?pr.t2:'';
  var body;
  if(pr.regular===''||pr.regular==null){body='<small class="bh-ask">Ask at consult'+(tier!=='first'?' · '+(tier==='vip'?'VIP':'Member')+' savings apply':'')+'</small>'}
  else if(mem!==''&&mem!=null&&+mem<+pr.regular){body='<small><s>'+price(pr.regular)+'</s> <b class="bh-mem">'+price(mem)+'</b></small>'}
  else body='<small><b>'+price(pr.regular)+'</b></small>';
  return '<button type="button" class="bh-area'+(sug.indexOf(a.id)>=0?' sug':'')+'" data-pn-area="'+esc(a.id)+'" data-pn-name="'+esc(a.name)+'" data-pn-svc="'+esc(a.svc)+'">'+(sug.indexOf(a.id)>=0?'<em>Suggested</em>':'')+'<b>'+esc(a.name)+'</b>'+body+'<span>Practitioner note →</span></button>'}).join('')+'</div></section></div>';
 // products
 var prods=T.productsFor(tier);
 h+='<div class="bh-two"><section class="pt-card bh-prod"><h2>'+IC.drop+' Recommended For You</h2>'+(prods.length?'<div class="bh-prods">'+prods.map(function(x){return '<span class="bh-p"><i>'+IC.spark+'</i>'+esc(x)+'</span>'}).join('')+'</div>':'<div class="bh-prods"><span class="bh-p"><i>'+IC.spark+'</i>Personalized picks at your next visit</span></div>')+'</section>';
 // review
 if(c.review.on){
  var mine=T.claims().filter(function(x){return x.email===email})[0];
  var amt=c.review.label!==''&&c.review.label!=null?(c.review.kind==='amt'?'$'+c.review.label:c.review.label+'%'):'';
  var url=T.reviewUrl()||'#';
  h+='<section class="pt-card bh-rev"><div class="bh-stars">'+IC.star+IC.star+IC.star+IC.star+IC.star+'</div><h2>Leave a Review, Unlock a Reward</h2>'+
   (amt?'<div class="bh-reward">'+esc(amt)+' <small>off your next visit</small></div>':'')+
   '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="'+esc(url)+'">Review us on Google ↗</a>'+
   (mine?'<div class="bh-code"><small>Your reward code</small><b>'+esc(mine.code)+'</b></div>':'<button type="button" class="btn btn-gold btn-sm" id="bhClaim">I left a review — Claim Reward</button>')+'</section>';
 }
 h+='</div></div>';
 return h}
var busy=false;
function inject(){
 if(busy)return;var hero=R.querySelector('.pt-hero');if(!hero){return}
 if(document.getElementById('benefitsHub'))return;
 var email=sess();if(!email||!T.profile(email)||!T.profile(email).pwHash)return;
 busy=true;hero.insertAdjacentHTML('afterend',hub(email));
 var b=document.getElementById('bhClaim');if(b)b.onclick=function(){T.claim(email);var hubEl=document.getElementById('benefitsHub');hubEl.remove();inject()};
 busy=false}
new MutationObserver(inject).observe(R,{childList:true,subtree:true});
inject();

var PN_NOTES={
  forehead:{
    why:'Micro-dosed placement across the upper forehead softens horizontal expression lines while keeping your brows lifted and natural—never heavy or frozen.',
    care:'We map your exact brow movement before starting so you keep full warmth and expression. Quick, comfortable visit with zero downtime.'
  },
  glabella:{
    why:'Relaxing the frown muscles between the brows (the "11s") takes away unintentional tension and gives your whole upper face a calmer, more rested look.',
    care:'Often paired lightly with the forehead for balanced movement. We review exact dosing and pricing with you before anything begins.'
  },
  crows:{
    why:'Gentle placement along the outer corners of the eyes softens crinkles when you smile while preserving your natural, radiant expression.',
    care:'Uses ultra-fine technique around delicate eye skin. Expect subtle softening over 5–10 days with minimal to no downtime.'
  },
  lipflip:{
    why:'A tiny touch along the upper lip border lets the lip gently relax and roll outward for a softer, fuller look without adding filler volume.',
    care:'Takes just a few minutes and is a favorite subtle add-on to regular Botox visits. We tailor dosing conservatively for natural speech and smile.'
  },
  masseter:{
    why:'Relaxing an overworked jaw muscle relieves clenching tension and gradually refines a softer, more contoured lower jawline over several weeks.',
    care:'We assess jaw symmetry and bite comfort in person first, then personalize conservative units with a follow-up check.'
  },
  filler:{
    why:'Thoughtful, conservative dermal filler restores gentle structure, hydration, and harmony where volume naturally softens over time.',
    care:'Every filler plan is unhurried and tailored to your facial proportions, with numbing comfort options and personalized aftercare.'
  },
  peel:{
    why:'A medical-grade VI Peel gently lifts dull surface pigment, smooths texture, and boosts brightness between injectable visits.',
    care:'Includes a complete take-home post-peel care kit and direct guidance from your practitioner through every day of renewal.'
  },
  weight:{
    why:'A private, nurse-practitioner-guided wellness plan tailored around your health goals, steady pacing, and ongoing one-on-one check-ins.',
    care:'Begins with a thorough private consultation to review your health history, answer every question, and build a safe, sustainable plan.'
  }
};
function openPractitionerNote(email,areaId,areaName,svc){
  var p=T.profile(email)||{};
  var prov=(p.preferences&&p.preferences.provider==='rory')?'rory':'tam';
  var provNm=prov==='rory'?'Rory Skopek, NP':'Tam Skopek, NP';
  var provImg=prov==='rory'?'../assets/img/rory.jpg':'../assets/img/tam.jpg';
  var custom=(p.areaNotes&&p.areaNotes[areaId])||'';
  var info=PN_NOTES[areaId]||{
    why:'Selected specifically for your facial harmony and long-term skin health goals, keeping results natural, refined, and true to you.',
    care:'We always take time at your private appointment to walk through why this area fits your plan, answer questions, and review pricing before proceeding.'
  };
  var whyText=custom||info.why;
  var old=document.getElementById('pnModal');if(old)old.remove();
  var m=document.createElement('div');
  m.id='pnModal';m.className='pn-modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','pnTitle');
  m.innerHTML=
    '<div class="pn-bg" data-pn-close></div>'+
    '<div class="pn-sheet">'+
      '<button type="button" class="pn-x" data-pn-close aria-label="Close note">×</button>'+
      '<div class="pn-head">'+
        '<img src="'+provImg+'" alt="'+esc(provNm)+'" class="pn-av">'+
        '<div><span class="pn-eyebrow">Personal Practitioner Note</span><h3 id="pnTitle">'+esc(areaName)+'</h3><small>From '+esc(provNm)+' · Monarch Astoria</small></div>'+
      '</div>'+
      '<div class="pn-body">'+
        '<div class="pn-sec"><b>Why this is suggested for you</b><p>'+esc(whyText)+'</p></div>'+
        '<div class="pn-sec pn-care"><b>Extra care &amp; what to expect</b><p>'+esc(info.care)+'</p></div>'+
      '</div>'+
      '<div class="pn-ft">'+
        '<a class="btn btn-gold" href="../book/?service='+encodeURIComponent(svc||'botox')+'">Book '+esc(areaName)+' →</a>'+
        '<button type="button" class="btn btn-ghost" data-pn-close>Close</button>'+
      '</div>'+
    '</div>';
  document.body.appendChild(m);
  document.body.classList.add('pn-open');
  function close(){m.remove();document.body.classList.remove('pn-open');document.removeEventListener('keydown',onKey)}
  function onKey(e){if(e.key==='Escape')close()}
  m.addEventListener('click',function(e){if(e.target.closest('[data-pn-close]'))close()});
  document.addEventListener('keydown',onKey);
  var x=m.querySelector('.pn-x');if(x)x.focus();
}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-pn-area]');
  if(!b)return;
  e.preventDefault();
  openPractitionerNote(sess(),b.getAttribute('data-pn-area'),b.getAttribute('data-pn-name'),b.getAttribute('data-pn-svc'));
});

})();

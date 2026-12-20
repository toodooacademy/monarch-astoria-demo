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
  return '<a class="bh-area'+(sug.indexOf(a.id)>=0?' sug':'')+'" href="../book/?service='+a.svc+'">'+(sug.indexOf(a.id)>=0?'<em>Suggested</em>':'')+'<b>'+esc(a.name)+'</b>'+body+'<span>Book Area →</span></a>'}).join('')+'</div></section></div>';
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
})();

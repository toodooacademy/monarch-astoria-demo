/* 10-Visit Super Special: shared config + per-member progress, homepage callout, booking confirmation tile */
(function(){
'use strict';
window.MA=window.MA||{};
var DEF={
 enabled:true,
 targetVisits:10,
 title:'10-Visit Super Special',
 rewardHeadline:'Exclusive Member Super Special',
 rewardDetails:'Complete 10 treatments to unlock a special VIP reward chosen by your Monarch Astoria provider.',
 redemptionNote:'Redeemable at your next appointment once all 10 visits are completed.',
 showOnHome:true
};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(e){return String(e||'').trim().toLowerCase()}
function cfg(){var d=MA.load(),s=(d.settings&&d.settings.superSpecial)||{},o={};Object.keys(DEF).forEach(function(k){o[k]=s[k]===undefined?DEF[k]:s[k]});
 o.targetVisits=Math.max(1,Math.min(50,parseInt(o.targetVisits,10)||10));
 ['title','rewardHeadline','rewardDetails','redemptionNote'].forEach(function(k){if(!String(o[k]||'').trim())o[k]=DEF[k]});
 o.enabled=o.enabled!==false;o.showOnHome=o.showOnHome!==false;return o}
function saveCfg(c){var d=MA.load();d.settings=d.settings||{};d.settings.superSpecial=c;MA.save(d)}
function todayY(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function autoDone(email){email=norm(email);if(!email)return 0;var t=todayY();
 if(MA.tiers&&MA.tiers.visitsDone)return MA.tiers.visitsDone(email);
 return (MA.load().bookings||[]).filter(function(b){return norm(b.email)===email&&b.status!=='cancelled'&&b.status!=='noshow'&&(b.status==='completed'||(b.date&&b.date<t))}).length}
function prof(email){return (MA.load().profiles||{})[norm(email)]||{}}
function state(email){var c=cfg(),p=prof(email),N=c.targetVisits;
 var total=autoDone(email)+(+p.ssExtra||0),earned=Math.floor(total/N),redeemed=+p.ssRedeemed||0,avail=Math.max(0,earned-redeemed);
 var prog=avail>0?N:total-redeemed*N;if(prog<0)prog=0;if(prog>N)prog=N;
 return {total:total,auto:autoDone(email),extra:+p.ssExtra||0,target:N,earned:earned,redeemed:redeemed,available:avail,unlocked:avail>0,progress:prog,away:avail>0?0:N-prog,cycle:redeemed+1}}
function addTreatment(email){email=norm(email);var d=MA.load();d.profiles=d.profiles||{};var p=d.profiles[email]||(d.profiles[email]={email:email,created:Date.now()});
 p.ssExtra=(+p.ssExtra||0)+1;p.updated=Date.now();MA.save(d);return state(email)}
function redeem(email){email=norm(email);var s=state(email);if(!s.unlocked)return s;var d=MA.load();d.profiles=d.profiles||{};var p=d.profiles[email]||(d.profiles[email]={email:email,created:Date.now()});
 p.ssRedeemed=(+p.ssRedeemed||0)+1;p.ssLog=(p.ssLog||[]).concat([{t:Date.now(),reward:cfg().rewardHeadline}]);p.updated=Date.now();MA.save(d);return state(email)}
function resetExtra(email){email=norm(email);var d=MA.load();if(d.profiles&&d.profiles[email]){d.profiles[email].ssExtra=0;MA.save(d)}return state(email)}

/* visuals */
var STAR='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>';
var GIFT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13M12 8c-1.5-4-6-4.5-6-2s4.5 2 6 2zm0 0c1.5-4 6-4.5 6-2s-4.5 2-6 2z"/></svg>';
function stamps(filled,N,cls){var h='<div class="ss-stamps '+(cls||'')+'" role="img" aria-label="'+filled+' of '+N+' treatments completed">';
 for(var i=1;i<=N;i++){var last=i===N,done=i<=filled;
  h+='<span class="ss-stamp'+(done?' on':'')+(last?' last':'')+'">'+(last?STAR:(done?'✓':i))+'</span>'}
 return h+'</div>'}
function progLine(s){return s.unlocked?s.target+' of '+s.target+' treatments completed · Your Super Special is ready':s.progress+' of '+s.target+' treatments completed · '+s.away+' away from your Super Special'}

/* portal card */
function portalCard(email){var c=cfg();if(!c.enabled)return '';var s=state(email);
 var h='<section id="superSpecial" class="pt-card ss-card'+(s.unlocked?' unlocked':'')+'">'+'<div class="ss-top"><span class="ss-ic">'+GIFT+'</span><div><small class="ss-kicker">'+esc(c.title)+'</small><h2>'+(s.unlocked?'🎉 ':'')+esc(s.unlocked?c.rewardHeadline+' unlocked!':c.rewardHeadline)+'</h2></div>'+
  (s.redeemed?'<span class="ss-redeemed">'+s.redeemed+' redeemed</span>':'')+'</div>'+
  stamps(s.progress,s.target)+
  '<p class="ss-prog">'+esc(progLine(s))+'</p>'+
  '<p class="ss-det">'+esc(c.rewardDetails)+'</p><p class="ss-note">'+esc(c.redemptionNote)+'</p>'+
  (s.unlocked?'<a class="btn btn-gold ss-claim" href="../book/?promo=SUPERSPECIAL">Claim Super Special &amp; Book →</a>':'')+
  '</section>';
 return h}
function portalInject(){var R=document.getElementById('ptRoot');if(!R)return;
 var hub=document.getElementById('benefitsHub');if(!hub||document.getElementById('superSpecial'))return;
 var email='';try{email=norm(sessionStorage.getItem('ma_portal_session')||'')}catch(e){}
 if(!email)return;var card=portalCard(email);if(!card)return;
 var tier=hub.querySelector('.bh-tier');if(tier)tier.insertAdjacentHTML('afterend',card);else hub.insertAdjacentHTML('afterbegin',card)}

/* homepage callout */
function homeRender(){var host=document.getElementById('ssHome');if(!host)return;var c=cfg();
 if(!c.enabled||!c.showOnHome){host.hidden=true;host.innerHTML='';return}
 host.hidden=false;
 host.innerHTML='<div class="wrap"><div class="ss-home-card"><div class="ss-home-txt"><span class="ss-ic">'+GIFT+'</span><div class="eyebrow">Member Rewards</div><h2>'+esc(c.title)+'</h2>'+
  '<p class="ss-hl">'+esc(c.rewardHeadline)+'</p><p class="ss-det">'+esc(c.rewardDetails)+'</p>'+
  '<div class="ss-home-cta"><a class="btn btn-gold" href="book/">Book now</a><a class="btn btn-ghost" href="portal/">See my progress</a></div></div>'+
  '<div class="ss-home-vis">'+stamps(0,c.targetVisits,'mini')+'<div class="ss-home-cap"><span>Every '+c.targetVisits+' completed treatments</span><b>'+STAR+' Super Special</b></div><p class="ss-note">'+esc(c.redemptionNote)+'</p></div></div></div>'}

/* booking confirmation tile */
function bookTile(){var c=cfg();if(!c.enabled)return;
 var done=document.querySelector('#bkView .done');if(!done||done.querySelector('.ss-btile'))return;
 var email='';var a=done.querySelector('a[href*="email="]');if(a){try{email=decodeURIComponent((a.getAttribute('href').split('email=')[1]||'').split('&')[0])}catch(e){}}
 if(!email)try{email=sessionStorage.getItem('ma_portal_session')||''}catch(e){}
 var s=state(email),promo=(new URLSearchParams(location.search).get('promo')||'').toUpperCase()==='SUPERSPECIAL';
 var txt=s.unlocked?'Super Special ready to claim':(email?s.progress+' of '+s.target+' toward Super Special':'Counts toward your '+esc(c.title));
 var html=(promo&&s.unlocked?'<div class="ss-promo"><span class="ss-ic">'+GIFT+'</span><div><b>'+esc(c.rewardHeadline)+'</b><small>'+esc(c.redemptionNote)+'</small></div></div>':'')+
  '<div class="ss-btile"><span class="ss-ic">'+STAR+'</span><div><b>'+esc(txt)+'</b><small>'+esc(c.rewardHeadline)+' · every '+s.target+' treatments</small></div>'+
  '<div class="ss-bdots">'+stamps(s.progress,s.target,'dots')+'</div></div>';
 var acts=done.querySelector('.acts');if(acts)acts.insertAdjacentHTML('beforebegin',html);else done.insertAdjacentHTML('beforeend',html)}

MA.superSpecial={DEF:DEF,cfg:cfg,saveCfg:saveCfg,state:state,addTreatment:addTreatment,redeem:redeem,resetExtra:resetExtra,stamps:stamps,progLine:progLine,portalCard:portalCard,esc:esc,GIFT:GIFT,STAR:STAR};
var R=document.getElementById('ptRoot');if(R){new MutationObserver(portalInject).observe(R,{childList:true,subtree:true});portalInject()}
var BV=document.getElementById('bkView');if(BV){new MutationObserver(bookTile).observe(BV,{childList:true,subtree:true});bookTile()}
homeRender();
window.addEventListener('storage',function(e){if(e.key===MA.KEY){homeRender();portalInject();bookTile()}});
})();

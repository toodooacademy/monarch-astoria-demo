/* Tiered membership benefits & client retention engine (shared by admin, portal, booking) */
(function(){
'use strict';
var AREAS=[
 {id:'forehead',name:'Forehead Lines',svc:'botox'},
 {id:'glabella',name:'Glabella (11s)',svc:'botox'},
 {id:'crows',name:"Crow's Feet",svc:'botox'},
 {id:'lipflip',name:'Lip Flip',svc:'botox'},
 {id:'masseter',name:'Masseter',svc:'botox'},
 {id:'filler',name:'Dermal Fillers',svc:'filler'},
 {id:'peel',name:'VI Peel',svc:'peel'},
 {id:'weight',name:'Weight Management',svc:'weight'}
];
var DEF={
 t1:{discount:'',products:'',next:'2-week check-in · 3-month touch-up'},
 t2:{discount:'',products:'',next:'Add VI Peel or Skincare Pairing'},
 t3:{threshold:3,discount:'',priority:true,products:''},
 priorityBefore:'10:00',
 review:{on:true,label:'',kind:'pct',url:''},
 prices:{}
};
function clone(o){return JSON.parse(JSON.stringify(o))}
function cfg(){var d=MA.load(),s=(d.settings&&d.settings.tierBenefits)||{},o=clone(DEF);
 ['t1','t2','t3','review'].forEach(function(k){if(s[k])Object.assign(o[k],s[k])});
 if(s.priorityBefore)o.priorityBefore=s.priorityBefore;
 o.prices=s.prices||{};
 AREAS.forEach(function(a){o.prices[a.id]=Object.assign({regular:'',t2:'',vip:''},o.prices[a.id]||{})});
 return o}
function saveCfg(c){var d=MA.load();d.settings=d.settings||{};d.settings.tierBenefits=c;MA.save(d)}
function norm(e){return String(e||'').trim().toLowerCase()}
function todayY(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function bookingsFor(email){email=norm(email);return (MA.load().bookings||[]).filter(function(b){return norm(b.email)===email&&b.status!=='cancelled'&&b.status!=='noshow'})}
function visitsDone(email){var t=todayY();return bookingsFor(email).filter(function(b){return b.status==='completed'||(b.date&&b.date<t)}).length}
function profile(email){return (MA.load().profiles||{})[norm(email)]||null}
function autoTier(email){var c=cfg(),n=visitsDone(email),th=+c.t3.threshold||3;
 if(n>=th)return 'vip'; if(n===2)return 'second'; return 'first'}
function tierOf(email){var p=profile(email);
 if(p&&p.tierOverride&&/^(first|second|vip)$/.test(p.tierOverride))return p.tierOverride;
 if(p&&p.vip&&p.memberStatus==='active')return 'vip';
 return autoTier(email)}
function isVip(email){if(!email)return false;var p=profile(email);return tierOf(email)==='vip'||!!(p&&p.vip)}
var NAMES={first:'First-Time Client',second:'Second-Time Client',vip:'VIP Member'};
function discountFor(tier){var c=cfg();var v=tier==='vip'?c.t3.discount:tier==='second'?c.t2.discount:c.t1.discount;return v===''||v==null?'':String(v)}
function productsFor(tier){var c=cfg();var v=tier==='vip'?c.t3.products:tier==='second'?c.t2.products:c.t1.products;return String(v||'').split(/[,\n]/).map(function(x){return x.trim()}).filter(Boolean)}
function nextFor(tier){var c=cfg();return tier==='first'?c.t1.next:c.t2.next}
function list(v){return String(v||'').split(/[,\n]/).map(function(x){return x.trim()}).filter(Boolean)}
function claims(){return MA.load().reviewClaims||[]}
function claim(email){var d=MA.load();d.reviewClaims=d.reviewClaims||[];email=norm(email);
 var ex=d.reviewClaims.filter(function(x){return x.email===email})[0];if(ex)return ex;
 var code='MA-RV-'+Math.random().toString(36).slice(2,7).toUpperCase();
 var p=profile(email)||{};
 var o={id:'RC'+Date.now().toString(36),email:email,name:p.name||'',t:Date.now(),code:code,tier:tierOf(email),status:'claimed'};
 d.reviewClaims.unshift(o);MA.save(d);return o}
function setClaimStatus(id,st){var d=MA.load();(d.reviewClaims||[]).forEach(function(x){if(x.id===id)x.status=st});MA.save(d)}
function reviewUrl(){var c=cfg();if(c.review.url)return c.review.url;try{var s=MA.c&&MA.c.seo&&MA.c.seo();if(s&&s.reviewLink)return s.reviewLink}catch(e){}return ''}
function clients(){var P=MA.load().profiles||{},B=MA.load().bookings||[],m={};
 Object.keys(P).forEach(function(k){m[norm(k)]=P[k].name||k});
 B.forEach(function(b){if(b.email&&!m[norm(b.email)])m[norm(b.email)]=b.name||b.email});
 return Object.keys(m).map(function(k){return {email:k,name:m[k]}})}
window.MA=window.MA||{};
MA.tiers={AREAS:AREAS,cfg:cfg,saveCfg:saveCfg,visitsDone:visitsDone,bookingsFor:bookingsFor,autoTier:autoTier,tierOf:tierOf,isVip:isVip,NAMES:NAMES,discountFor:discountFor,productsFor:productsFor,nextFor:nextFor,list:list,claims:claims,claim:claim,setClaimStatus:setClaimStatus,reviewUrl:reviewUrl,clients:clients,profile:profile,norm:norm};
})();

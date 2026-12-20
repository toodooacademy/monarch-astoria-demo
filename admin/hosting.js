/* Owner backend: Hosting & Billing, powered by the Clearline Host connector (https://clearlinehosting.com).
   The site key is public and read-only; it only works from this site's registered address. */
(function(){
'use strict';
if(!window.MA)return;
var CLH='https://clearlinehosting.com';
var SITE_KEY='clh_pk_ZLcO3IYVt21w_DxXzDwxJnvO';
var INVITE='support@clearlinehosting.com';
var V=document.getElementById('view');
var nav=document.getElementById('tabs');
var titleEl=document.getElementById('title');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(c){var d=c/100;return '$'+(d%1?d.toFixed(2):d.toLocaleString('en-US'))}
function day(v){if(!v)return '—';try{return new Date(v).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}catch(e){return '—'}}
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2000)}

var PLANS=[
 {id:'starter',name:'Starter',m:4900,y:49000,tag:'Hosting only · no monthly support included',feats:['Fast global hosting','Free SSL certificate','Custom domain setup','Monthly backups']},
 {id:'standard',name:'Standard',m:9900,y:99000,popular:true,feats:['Everything in Starter','Contact form handling','Weekly backups & visitor stats','Email support','2 content updates a month']},
 {id:'growth',name:'Growth',m:14900,y:149000,feats:['Everything in Standard','Uptime monitoring','Staging preview links','Priority support','4 content updates a month']},
 {id:'premier',name:'Premier',m:24900,y:249000,feats:['Everything in Growth','Custom web app & database hosting','Same-day priority support','Quarterly site review','8 content updates a month']}
];
var GUIDES={
 squarespace:{name:'Squarespace',url:'https://account.squarespace.com/domains',steps:['Sign in to Squarespace and open Domains.','Pick monarchastoria.com, then open Permissions.','Click Invite Contributor, enter {email} as Domain Manager, and send.']},
 godaddy:{name:'GoDaddy',url:'https://account.godaddy.com/access',steps:['Sign in to GoDaddy and open Account Settings.','Open Delegate Access, then click Invite to Access.','Enter {email}, choose Products & Domains access, and send the invite.']},
 namecheap:{name:'Namecheap',url:'https://ap.www.namecheap.com/domains/list/',steps:['Sign in to Namecheap and open Domain List.','Click Manage next to your domain, then open Sharing & Transfer.','Under Share Access, add {email} and click Share.']},
 wix:{name:'Wix',url:'https://manage.wix.com/account/sites',steps:['Sign in to Wix and open your site’s Settings.','Open Roles & Permissions, then click Invite People.','Enter {email}, choose Website Manager (or Domain Manager), and send.']},
 cloudflare:{name:'Cloudflare',url:'https://dash.cloudflare.com/',steps:['Sign in to Cloudflare.','Open Manage Account, then Members, and click Invite.','Enter {email}, choose Domain Administrator, and send the invite.']}
};
var REG_ORDER=['squarespace','godaddy','namecheap','wix','cloudflare','unsure'];
var REG_LABEL={squarespace:'Squarespace / Google Domains',godaddy:'GoDaddy',namecheap:'Namecheap',wix:'Wix',cloudflare:'Cloudflare',unsure:'I’m not sure'};

var S={cycle:'monthly',plan:'standard',support:false,reg:'squarespace',data:null,err:'',busy:false,picking:false,notice:'',loaded:false};
try{var back=new URL(location.href);var c=back.searchParams.get('clearline');if(c){S.notice=c==='enrolled'?'enrolled':c==='canceled'?'canceled':'';back.searchParams.delete('clearline');history.replaceState(history.state,'',back.pathname+(back.search||'')+back.hash)}}catch(e){}

/* ---------- nav ---------- */
var ICON='<svg viewBox="0 0 24 24"><path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.2 4.5 4.5 0 0 0 7 18z"/></svg>';
function addNav(){
  if(!nav||nav.querySelector('[data-tab="hosting"]'))return;
  var btn='<button type="button" data-tab="hosting"><i class="ni">'+ICON+'</i><span class="nl">Hosting &amp; Billing</span></button>';
  var grp=document.createElement('div');grp.className='nav-grp';grp.dataset.grp='Hosting';
  grp.innerHTML='<button type="button" class="nav-grp-h" aria-expanded="true"><span>Hosting</span><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><div class="nav-grp-b">'+btn+'</div>';
  if(!nav.dataset.grouped){grp.querySelector('.nav-grp-h').hidden=true}
  nav.appendChild(grp);
  grp.querySelector('.nav-grp-h').onclick=function(){grp.classList.toggle('closed');this.setAttribute('aria-expanded',grp.classList.contains('closed')?'false':'true')};
  grp.querySelector('[data-tab="hosting"]').onclick=function(){open();var sd=document.getElementById('side');if(sd)sd.classList.remove('open')};
}
var active=false;
function markNav(){nav.querySelectorAll('button[data-tab]').forEach(function(b){b.classList.toggle('on',b.dataset.tab==='hosting')})}
function open(){
  active=true;try{sessionStorage.setItem('ma_admin_custom','hosting')}catch(e){}
  markNav();if(titleEl)titleEl.textContent='Hosting & Billing';
  draw();window.scrollTo(0,0);
  if(!S.loaded)load();
}
// Leaving for another tab: clear our marker so a reload doesn't reopen Hosting.
if(nav)nav.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('button[data-tab]');if(b&&b.dataset.tab!=='hosting'&&active){active=false;try{if(sessionStorage.getItem('ma_admin_custom')==='hosting')sessionStorage.removeItem('ma_admin_custom')}catch(e){}}},true);

/* ---------- data ---------- */
function load(){
  fetch(CLH+'/api/sites/plan?key='+encodeURIComponent(SITE_KEY),{credentials:'omit'})
   .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Your hosting plan could not be loaded.');return j})})
   .then(function(d){S.data=d;S.loaded=true;S.err='';
     if(d.recommended&&d.recommended.planId){S.plan=d.recommended.planId;if(d.recommended.cycle)S.cycle=d.recommended.cycle}
     var h=d.enrollment&&d.enrollment.hosting;if(h&&h.planId){S.plan=h.planId;S.cycle=h.cycle||S.cycle}
     if(active)draw()})
   .catch(function(e){S.loaded=true;S.err=e.message||'Your hosting plan could not be loaded.';if(active)draw()});
}
function returnUrl(){var u=new URL(location.href);u.searchParams.delete('clearline');u.hash='';return u.toString()}
function go(){
  if(S.busy)return;S.busy=true;S.err='';draw();
  fetch(CLH+'/api/sites/checkout',{method:'POST',credentials:'omit',headers:{'content-type':'text/plain;charset=UTF-8'},
    body:JSON.stringify({key:SITE_KEY,planId:S.plan,cycle:S.cycle,support:S.support,returnUrl:returnUrl()})})
   .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Checkout could not start.');return j})})
   .then(function(j){location.assign(j.url)})
   .catch(function(e){S.busy=false;S.err=e.message;draw()});
}

/* ---------- views ---------- */
function live(p,k){var lp=S.data&&S.data.plans?S.data.plans.filter(function(x){return x.id===p.id})[0]:null;return lp?lp[k]:(k==='monthlyCents'?p.m:p.y)}
function price(p){return S.cycle==='annual'?live(p,'annualCents'):live(p,'monthlyCents')}
function per(){return S.cycle==='annual'?'/yr':'/mo'}
function planById(id){for(var i=0;i<PLANS.length;i++)if(PLANS[i].id===id)return PLANS[i];return null}
function avail(p){var lp=S.data&&S.data.plans?S.data.plans.filter(function(x){return x.id===p.id})[0]:null;return !lp||!lp.available||lp.available[S.cycle]!==false}
function enrolled(){var h=S.data&&S.data.enrollment&&S.data.enrollment.hosting;return h&&(h.status==='active'||h.status==='past_due')?h:null}

function statusPill(st){var map={active:['Active','ok'],past_due:['Payment needed','warn'],pending:['Pending',''],canceled:['Canceled','']};var m=map[st]||[st,''];return '<span class="hb-pill '+m[1]+'">'+esc(m[0])+'</span>'}

function enrolledHtml(h){
  var sup=S.data.enrollment.support;
  var manage=(S.data&&S.data.manageUrl)||CLH+'/dashboard';
  return '<div class="hb-en"><div class="hb-en-top"><div class="hb-ck"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></div>'+
   '<div><small>Your hosting plan</small><h3>'+esc(h.planName)+'</h3></div><div class="hb-en-st">'+statusPill(h.status)+'</div></div>'+
   (h.status==='past_due'?'<div class="hb-note warn">Your last payment didn’t go through. Update your payment method to keep hosting active.</div>':'')+
   '<dl class="hb-facts"><div><dt>Billing</dt><dd>'+(h.cycle==='annual'?'Annual auto-pay':'Monthly auto-pay')+'</dd></div>'+
   '<div><dt>Price</dt><dd>'+money(h.priceCents)+(h.cycle==='annual'?'/yr':'/mo')+'</dd></div>'+
   '<div><dt>Next renewal</dt><dd>'+day(h.nextRenewal)+'</dd></div>'+
   '<div><dt>Site Support</dt><dd>'+(sup?'Active · '+money(sup.priceCents)+'/mo':'Not added')+'</dd></div></dl>'+
   '<div class="hb-acts"><a class="btn gold" href="'+esc(manage)+'" target="_blank" rel="noopener">Manage billing &amp; payment method ↗</a>'+
   '<button type="button" class="btn" data-hb="plans">'+(S.picking?'Hide plans':'See all plans')+'</button></div></div>';
}

function pickerHtml(h){
  var sel=planById(S.plan);
  var cards=PLANS.map(function(p,i){
    var on=S.plan===p.id,cur=h&&h.planId===p.id,ok=avail(p);
    return '<button type="button" class="hb-card'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" data-hbplan="'+p.id+'"'+(ok?'':' disabled')+' style="animation-delay:'+(i*50)+'ms">'+
     '<span class="hb-tick"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></span>'+
     (cur?'<span class="hb-badge cur">Current plan</span>':p.popular?'<span class="hb-badge">Most Popular</span>':'')+
     '<b class="hb-name">'+esc(p.name)+'</b>'+
     '<span class="hb-price">'+money(price(p))+'<small>'+per()+'</small></span>'+
     (S.cycle==='annual'?'<span class="hb-save">2 months free</span>':'')+
     (p.tag?'<span class="hb-tag">'+esc(p.tag)+'</span>':'')+
     '<ul>'+p.feats.map(function(f){return '<li>'+esc(f)+'</li>'}).join('')+'</ul></button>';
  }).join('');
  var supAvail=!S.data||!S.data.support||S.data.support.available!==false;
  var supPrice=S.data&&S.data.support?S.data.support.monthlyCents:9900;
  var summary=sel?'<b>'+esc(sel.name)+'</b> '+money(price(sel))+per()+(S.support?' + <b>Site Support</b> '+money(supPrice)+'/mo':''):'Pick a plan';
  return '<div class="hb-pick"'+(h?' id="hbPlans"':'')+'>'+
   '<div class="hb-row"><div class="hb-seg" role="group" aria-label="Billing cycle">'+
    '<button type="button" data-hbcycle="monthly" aria-pressed="'+(S.cycle==='monthly')+'">Monthly</button>'+
    '<button type="button" data-hbcycle="annual" aria-pressed="'+(S.cycle==='annual')+'">Annual <small>2 months free</small></button></div>'+
    '<span class="hb-auto">'+(S.cycle==='annual'?'Annual':'Monthly')+' auto-pay</span></div>'+
   '<div class="hb-grid" role="radiogroup" aria-label="Clearline Host plans">'+cards+'</div>'+
   '<div class="hb-sup" role="switch" tabindex="0" aria-checked="'+S.support+'" data-hb="support"'+(supAvail?'':' aria-disabled="true"')+'>'+
    '<span class="hb-sup-ic"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>'+
    '<span class="hb-sup-tx"><b>Site Support <small>optional</small></b><small>Ongoing care for your website: updates, fixes and help when you need it · '+money(supPrice)+'/mo</small></span>'+
    '<span class="hb-sw" aria-hidden="true"></span></div>'+
   (h?'':'<div class="hb-foot"><div class="hb-sum">'+summary+'</div><button type="button" class="btn gold hb-go" data-hb="go"'+(S.busy||!sel?' disabled':'')+'>'+(S.busy?'Opening Clearline Host…':'Connect &amp; Pay with Clearline Host')+'</button></div>'+
   '<p class="hb-fine">You’ll finish securely on clearlinehosting.com with card, Apple Pay, or bank debit (ACH). Your statement shows <b>CLEARLINE HOST</b>. Then you come right back here.</p>')+
   (h?'<p class="hb-fine">To switch an active plan, use <b>Manage billing &amp; payment method</b>.</p>':'')+
   '</div>';
}

function domainHtml(){
  var g=GUIDES[S.reg];
  var steps=g?'<ol class="hb-steps">'+g.steps.map(function(s,i){return '<li><span>'+(i+1)+'</span><p>'+esc(s).replace('{email}','<b>'+INVITE+'</b>')+'</p></li>'}).join('')+'</ol>'+
    '<a class="hb-link" href="'+g.url+'" target="_blank" rel="noopener">Open '+esc(g.name)+' ↗</a>':
    '<p class="hb-unsure">No problem. Email <b>'+INVITE+'</b> or call <a href="tel:+13108063391">(310) 806-3391</a> and we’ll look up where your domain lives and walk you through it in 2 minutes.</p>';
  return '<div class="panel hb-dom"><div class="hb-hd"><div><p class="hb-eye">Domain handoff</p><h2>Connect monarchastoria.com</h2></div></div>'+
   '<p class="hb-sub">Where did you buy your domain?</p>'+
   '<div class="hb-regs">'+REG_ORDER.map(function(k){return '<button type="button" class="hb-reg'+(S.reg===k?' on':'')+'" data-hbreg="'+k+'" aria-pressed="'+(S.reg===k)+'">'+esc(REG_LABEL[k])+'</button>'}).join('')+'</div>'+
   '<div class="hb-invite"><div><small>Invite this email as a domain manager</small><b>'+INVITE+'</b></div><button type="button" class="btn sm" data-hb="copy">Copy</button></div>'+
   steps+
   '<div class="hb-note ok">Once we switch <b>monarchastoria.com</b> over and confirm it’s live on Clearline, you can cancel your old hosting anytime.</div>'+
   '<a class="hb-link" href="'+CLH+'/setup" target="_blank" rel="noopener">Open domain setup on Clearline Host ↗</a></div>';
}

function draw(){
  if(!active)return;
  markNav();if(titleEl)titleEl.textContent='Hosting & Billing';
  var h=enrolled();
  var html='<div class="hb">';
  if(S.notice==='enrolled')html+='<div class="hb-note ok">Payment complete. Your hosting plan is active.</div>';
  if(S.notice==='canceled')html+='<div class="hb-note">Checkout was canceled. Pick a plan whenever you’re ready.</div>';
  html+='<div class="panel hb-main"><div class="hb-hd"><div><p class="hb-eye">Clearline Host</p><h2>Hosting &amp; Billing</h2><p class="hb-sub">Monarch Astoria Aesthetics · monarchastoria.com</p></div>'+
   '<div class="hb-hd-st">'+(h?statusPill(h.status):S.loaded&&!S.err?'<span class="hb-pill">Not connected yet</span>':'')+'</div></div>';
  if(!S.loaded){html+='<div class="hb-skel"></div>'}
  else{
    if(h)html+=enrolledHtml(h);
    if(!h||S.picking)html+=pickerHtml(h);
  }
  if(S.err)html+='<div class="hb-note warn">'+esc(S.err)+'</div>';
  html+='</div>'+domainHtml()+'</div>';
  V.innerHTML=html;bind();
}

function bind(){
  V.querySelectorAll('[data-hbplan]').forEach(function(b){b.onclick=function(){S.plan=b.dataset.hbplan;draw()}});
  V.querySelectorAll('[data-hbcycle]').forEach(function(b){b.onclick=function(){S.cycle=b.dataset.hbcycle;draw()}});
  V.querySelectorAll('[data-hbreg]').forEach(function(b){b.onclick=function(){S.reg=b.dataset.hbreg;draw()}});
  V.querySelectorAll('[data-hb]').forEach(function(b){
    var a=b.dataset.hb;
    var fn=function(){
      if(a==='support'){if(b.getAttribute('aria-disabled')==='true')return;S.support=!S.support;draw()}
      if(a==='plans'){S.picking=!S.picking;draw();var p=document.getElementById('hbPlans');if(S.picking&&p)p.scrollIntoView({behavior:'smooth',block:'start'})}
      if(a==='go')go();
      if(a==='copy'){var done=function(){b.textContent='Copied ✓';setTimeout(function(){b.textContent='Copy'},1800)};
        if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(INVITE).then(done,function(){toast(INVITE)});else toast(INVITE)}
    };
    b.onclick=fn;
    if(a==='support')b.onkeydown=function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();fn()}};
  });
}

addNav();
var start=false;try{start=sessionStorage.getItem('ma_admin_custom')==='hosting'||location.hash==='#hosting'}catch(e){}
if(start)open();
})();

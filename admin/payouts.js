/* Monarch Astoria Admin — Card acceptance & payouts (own-account Stripe / Square checkout link).
   The clinic connects its OWN Stripe or Square account. Clients pay the deposit on that processor's
   hosted checkout page, so card and bank details never touch this website. */
(function(){
'use strict';
var API='https://monarch-astoria-payouts.toodoo-stories-app.workers.dev';
var KEY='ma_demo_v1';
function load(){var d=window.MA?MA.load():{};return d}
function getP(){var d=load();d.settings=d.settings||{};return Object.assign({processor:'',payLink:'',verified:false,helpRequested:false},d.settings.payoutLink||{})}
function setP(p){var d=load();d.settings=d.settings||{};d.settings.payoutLink=p;MA.save(d)}
function dep(){return window.MA&&MA.x?MA.x.get('deposit'):{on:true,amount:50,policy:''}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return window.MA&&MA.x&&MA.x.money?MA.x.money(n):'$'+n}
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2400)}
var remote=null, remoteTried=false;

function api(path,body){
  var o={method:body?'POST':'GET',headers:{'content-type':'application/json'}};if(body)o.body=JSON.stringify(body);
  return fetch(API+path,o).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Request failed');return j})});
}
function pullRemote(cb){
  api('/api/payout/status').then(function(s){remote=s;remoteTried=true;
    // Shared link (published to the backend) wins; otherwise keep this browser's saved copy.
    if(s.payLink&&s.payLink.url){var p=getP();
      if(p.payLink!==s.payLink.url||p.verified!==!!s.payLink.verified||p.processor!==s.payLink.processor){p.payLink=s.payLink.url;p.verified=!!s.payLink.verified;p.processor=s.payLink.processor;setP(p)}}
    cb&&cb()}).catch(function(){remote=null;remoteTried=true;cb&&cb()});
}

function linkOk(proc,u){
  try{var x=new URL(u);if(x.protocol!=='https:')return false;var h=x.hostname.toLowerCase();
    return proc==='square'?(h==='square.link'||/\.square\.site$/.test(h)||/\.squareup\.com$/.test(h)):/\.stripe\.com$/.test(h);}catch(e){return false}
}
function state(){var p=getP();if(!p.payLink)return p.helpRequested?'pending':'none';return p.verified?'connected':'pending'}
function checklist(){
  var p=getP(),D=dep(),holds=(load().bookings||[]).some(function(b){return b.deposit});
  var live=state()==='connected';
  return [
    {k:'cards',t:'Card acceptance active (cards, Apple Pay, Google Pay)',done:live},
    {k:'bank',t:'Payouts go to your own business bank account',d:live?(p.processor==='square'?'Paid out by your Square account':'Paid out by your Stripe account'):'',done:live},
    {k:'deposit',t:money(D.amount)+' refundable booking deposit & refund policy active',done:!!(D.on&&+D.amount>0&&D.policy)},
    {k:'admin',t:'Deposit receipts, holds & refund / apply controls ready in Admin',done:true||holds}
  ];
}
function isLive(){return checklist().every(function(c){return c.done})}
function procName(p){return p==='square'?'Square':'Stripe'}

var ICON={check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',dot:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/></svg>'};

function banner(){
  var s=state(),p=getP();
  if(isLive())return '<div class="po-ban live">'+ICON.check+'<div><b>You’re live — ready to accept payments</b><span>'+procName(p.processor)+' checkout connected · deposits go straight to your account</span></div></div>';
  if(s==='connected')return '<div class="po-ban ok">'+ICON.check+'<div><b>Connected · '+procName(p.processor)+' checkout active</b><span>Finish the checklist below to go live</span></div></div>';
  if(s==='pending')return '<div class="po-ban pend">'+ICON.dot+'<div><b>Pending verification</b><span>'+(p.payLink?'Open your checkout link once to confirm it works, then mark it verified':'Setup requested · finish the steps to connect')+'</span></div></div>';
  return '<div class="po-ban none">'+ICON.dot+'<div><b>Not connected — tap to set up</b><span>Connect your own Stripe or Square to take booking deposits</span></div></div>';
}

function card(){
  var p=getP(),s=state();
  var h='<div class="panel po-card" id="poCard">'+banner()+
    '<div class="pe-head"><h2>Card acceptance &amp; payouts</h2></div>';
  if(s==='connected'){
    h+='<dl class="po-ro"><div><dt>Processor</dt><dd>'+procName(p.processor)+' · your own account</dd></div>'+
      '<div><dt>Deposit checkout link</dt><dd class="po-link">'+esc(p.payLink)+'</dd></div>'+
      '<div><dt>Deposit routing status</dt><dd>Connected</dd></div></dl>'+
      '<div class="po-acts"><a class="btn ghost sm" target="_blank" rel="noopener" href="'+esc(p.payLink)+'">Open checkout page</a>'+
      '<button type="button" class="btn gold sm" id="poSetup">Manage payout setup</button></div>';
  }else{
    h+='<p class="po-sub">Your website connects directly to <b>your own</b> Stripe or Square account. Client deposits go straight to you.</p>'+
      '<button type="button" class="btn gold po-big" id="poSetup">'+(s==='pending'?'Finish card acceptance setup':'Set up card acceptance')+'</button>';
  }
  h+='</div>';
  return h;
}

function steps(proc){
  var D=dep(),amt=money(D.amount||50);
  if(proc==='square')return [
    ['Sign in to your Square account','Use your clinic’s own Square account, or create one free at squareup.com.'],
    ['Confirm your business &amp; bank','In Square, check your business legal name and the bank account where payouts land.'],
    ['Create a '+amt+' payment link','Square Dashboard → Payment Links → create a link for “Refundable appointment deposit”, '+amt+'.'],
    ['Paste the link below','Copy the square.link checkout link and paste it here. Card details stay on Square’s secure page.']
  ];
  return [
    ['Sign in to your Stripe account','Use your clinic’s own Stripe account, or create one free at stripe.com.'],
    ['Confirm your business &amp; bank','In Stripe, check your business legal name and the bank account where payouts land.'],
    ['Create a '+amt+' Payment Link','Stripe Dashboard → Payment Links → New → “Refundable appointment deposit”, '+amt+'. Turn on Apple Pay / Google Pay if offered.'],
    ['Paste the link below','Copy the buy.stripe.com link and paste it here. Card details stay on Stripe’s secure page.']
  ];
}

function popup(proc){
  var p=getP();proc=proc||p.processor||'stripe';
  var old=document.getElementById('poModal');if(old)old.remove();
  var o=document.createElement('div');o.className='po-modal';o.id='poModal';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','poTitle');
  var list=checklist();
  o.innerHTML='<div class="po-sheet">'+
    '<button type="button" class="po-x" data-po-close aria-label="Close">×</button>'+
    '<h2 id="poTitle">Set up card acceptance</h2>'+
    '<p class="po-lead">Connect your clinic’s own account in a few steps. Deposits go straight from your clients to your account.</p>'+
    banner()+
    '<div class="po-tabs" role="tablist"><button type="button" role="tab" data-proc="stripe"'+(proc==='stripe'?' class="on" aria-selected="true"':'')+'>Stripe</button><button type="button" role="tab" data-proc="square"'+(proc==='square'?' class="on" aria-selected="true"':'')+'>Square</button></div>'+
    '<ol class="po-steps">'+steps(proc).map(function(s){return '<li><b>'+s[0]+'</b><span>'+s[1]+'</span></li>'}).join('')+'</ol>'+
    '<a class="po-open" target="_blank" rel="noopener" href="'+(proc==='square'?'https://squareup.com/dashboard/payment-links':'https://dashboard.stripe.com/payment-links')+'">Open '+procName(proc)+' Payment Links ↗</a>'+
    '<label class="fl po-fl">'+procName(proc)+' checkout link<input id="poLink" type="url" inputmode="url" autocomplete="off" placeholder="'+(proc==='square'?'https://square.link/u/…':'https://buy.stripe.com/…')+'" value="'+esc(p.processor===proc?p.payLink:'')+'"></label>'+
    '<div class="po-err" id="poErr" hidden></div>'+
    '<button type="button" class="btn gold po-big" id="poSaveLink">Save &amp; connect '+procName(proc)+'</button>'+
    (p.payLink&&p.processor===proc?'<div class="po-verify"><a class="btn ghost sm" target="_blank" rel="noopener" href="'+esc(p.payLink)+'">Test checkout link</a>'+
      '<label class="po-chk"><input type="checkbox" id="poVerified"'+(p.verified?' checked':'')+'> I opened it and the '+money(dep().amount||50)+' deposit checkout loaded</label></div>':'')+
    '<div class="po-hand"><h3>Handoff checklist</h3><ul>'+list.map(function(c){return '<li class="'+(c.done?'done':'')+'"><i>'+(c.done?ICON.check:'')+'</i><span>'+c.t+(c.d?'<small>'+esc(c.d)+'</small>':'')+'</span></li>'}).join('')+'</ul>'+
      (isLive()?'<div class="po-ban live sm">'+ICON.check+'<div><b>You’re live — ready to accept payments</b></div></div>':'')+'</div>'+
    '<details class="po-help"><summary>Want a hand with first-time setup?</summary><p>Optional one-time launch help from TOP Consulting during handover. After that, your account and payouts are entirely yours.</p>'+
      '<button type="button" class="btn ghost sm" id="poHelp">'+(p.helpRequested?'Setup help requested ✓':'Request one-time setup help')+'</button></details>'+
    (p.payLink?'<button type="button" class="po-disc" id="poDisc">Disconnect checkout link</button>':'')+
  '</div>';
  document.body.appendChild(o);document.body.classList.add('po-open');
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('[data-po-close]'))close()});
  o.querySelectorAll('[data-proc]').forEach(function(b){b.onclick=function(){popup(b.dataset.proc)}});
  o.querySelector('#poSaveLink').onclick=function(){
    var u=(o.querySelector('#poLink').value||'').trim(),er=o.querySelector('#poErr');
    if(!linkOk(proc,u)){er.hidden=false;er.textContent='Paste your '+procName(proc)+' checkout link (it starts with https://'+(proc==='square'?'square.link':'buy.stripe.com')+').';return}
    var q=getP();var changed=q.payLink!==u||q.processor!==proc;q.processor=proc;q.payLink=u;if(changed)q.verified=false;setP(q);
    api('/api/payout/link',{processor:proc,url:u}).catch(function(){});
    toast('Checkout link saved');popup(proc);refresh();
  };
  var v=o.querySelector('#poVerified');if(v)v.onchange=function(){var q=getP();q.verified=v.checked;setP(q);
    api('/api/payout/link',{processor:q.processor,verified:q.verified}).catch(function(){});
    popup(proc);refresh()};
  var hp=o.querySelector('#poHelp');if(hp)hp.onclick=function(){var q=getP();q.helpRequested=true;setP(q);
    api('/api/payout/concierge',{processor:proc,clinic:'Monarch Astoria Aesthetics'}).catch(function(){});
    toast('One-time setup help requested');popup(proc);refresh()};
  var dc=o.querySelector('#poDisc');if(dc)dc.onclick=function(){var q=getP();var pr=q.processor;q.payLink='';q.verified=false;setP(q);
    api('/api/payout/link',{processor:pr||'stripe',url:''}).catch(function(){});toast('Checkout link disconnected');popup(pr);refresh()};
}
function close(){var o=document.getElementById('poModal');if(o)o.remove();document.body.classList.remove('po-open')}
function refresh(){var c=document.getElementById('poCard');if(c){c.outerHTML=card();bind()}}
function bind(){var b=document.getElementById('poSetup');if(b)b.onclick=function(){popup()}}

window.MAPayouts={card:card,bind:function(){bind();if(!remoteTried)pullRemote(function(){refresh()})},state:state,api:API};
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();

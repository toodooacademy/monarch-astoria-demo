/* Booking deposit → clinic's own Stripe / Square hosted checkout (link saved in Admin → Payments & deposits).
   Card details are entered only on Stripe's or Square's secure page, never on this website. */
(function(){
'use strict';
var API='https://monarch-astoria-payouts.toodoo-stories-app.workers.dev';
var link=null;
function local(){try{var d=MA.load();var p=d.settings&&d.settings.payoutLink;return p&&p.payLink&&p.verified?p:null}catch(e){return null}}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function apply(){
  var p=link||local();if(!p)return;
  var pay=document.querySelector('#cf')&&document.querySelector('.pay');if(!pay||pay.dataset.hosted)return;
  var proc=p.processor==='square'?'Square':'Stripe';
  pay.dataset.hosted='1';
  pay.innerHTML='<a class="btn btn-gold next" id="hostedPay" target="_blank" rel="noopener" href="'+esc(p.payLink)+'" style="display:flex;justify-content:center;text-decoration:none">Pay deposit securely with '+proc+'</a>'+
    '<p class="mut small" style="text-align:center;margin:8px 0 0">You’ll pay on '+proc+'’s secure checkout page. Card details never touch this website.</p>';
  var cf=document.getElementById('cf');if(cf)cf.textContent='Reserve without paying now';
}
fetch(API+'/api/payout/status').then(function(r){return r.json()}).then(function(s){if(s&&s.payLink&&s.payLink.url&&s.payLink.verified){link={processor:s.payLink.processor,payLink:s.payLink.url};apply()}}).catch(function(){});
new MutationObserver(apply).observe(document.body,{childList:true,subtree:true});
})();

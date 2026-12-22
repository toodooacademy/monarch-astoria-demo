/* Admin: Memberships -> tiered benefits, bulk pricing, review rewards, per-client care */
(function(){
'use strict';
var T=MA.tiers,V=document.getElementById('view');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(m){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=m||'Saved ✓';t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('show')},1600)}
var selClient=null;
function money(v){return v===''||v==null?'':' $'+esc(v)}
function tierPill(t){return '<span class="tr-pill tr-'+t+'">'+(t==='vip'?'♛ ':'')+esc(T.NAMES[t])+'</span>'}
function panel(){
 var c=T.cfg(),h='<div id="tierEngine">';
 h+='<div class="panel"><div class="tr-head"><h2>Bulk tier settings</h2></div><div class="tr-grid">';
 h+='<div class="tr-card"><div class="tr-top"><span class="tr-num">1</span><div><b>First-Time Client</b><small>Visit 1</small></div></div>'+
  '<label class="fl">Returning-visit discount (%)<input type="number" min="0" max="100" data-tc="t1.discount" value="'+esc(c.t1.discount)+'" placeholder="Set by admin"></label>'+
  '<label class="fl">Suggested starter products<textarea rows="2" data-tc="t1.products" placeholder="Comma-separated">'+esc(c.t1.products)+'</textarea></label>'+
  '<label class="fl">Next treatment / follow-up window<input data-tc="t1.next" value="'+esc(c.t1.next)+'"></label></div>';
 h+='<div class="tr-card"><div class="tr-top"><span class="tr-num">2</span><div><b>Second-Time Client</b><small>Visit 2+</small></div></div>'+
  '<label class="fl">Returning discount (%)<input type="number" min="0" max="100" data-tc="t2.discount" value="'+esc(c.t2.discount)+'" placeholder="Set by admin"></label>'+
  '<label class="fl">2nd-visit product suggestions<textarea rows="2" data-tc="t2.products" placeholder="Comma-separated">'+esc(c.t2.products)+'</textarea></label>'+
  '<label class="fl">Suggested next treatment<input data-tc="t2.next" value="'+esc(c.t2.next)+'"></label></div>';
 h+='<div class="tr-card tr-vip"><div class="tr-top"><span class="tr-num">♛</span><div><b>Frequent / 3rd+ Client</b><small>Auto-promoted to VIP</small></div></div>'+
  '<label class="fl">Auto-promote after completed visits<input type="number" min="1" max="20" data-tc="t3.threshold" value="'+esc(c.t3.threshold)+'"></label>'+
  '<label class="fl">VIP special pricing discount (%)<input type="number" min="0" max="100" data-tc="t3.discount" value="'+esc(c.t3.discount)+'" placeholder="Set by admin"></label>'+
  '<label class="tr-sw"><input type="checkbox" data-tc="t3.priority"'+(c.t3.priority?' checked':'')+'> Priority booking slots</label>'+
  '<label class="fl">Priority slots start before<input type="time" data-tc="priorityBefore" value="'+esc(c.priorityBefore)+'"></label>'+
  '<label class="fl">Curated VIP product picks<textarea rows="2" data-tc="t3.products" placeholder="Comma-separated">'+esc(c.t3.products)+'</textarea></label></div>';
 h+='</div><div class="macts"><button class="btn gold sm" id="trSave">Save tier settings</button></div></div>';
 // pricing
 h+='<div class="panel"><div class="tr-head"><h2>Treatment &amp; area pricing</h2></div><p class="tr-explain">Set the price for each treatment area: the <b>Regular price</b> everyone sees, plus the <b>Second-Time Client</b> and <b>VIP Member</b> prices (leave those blank to show the Regular price; “Apply tier % discount” fills them in from your tier discounts). Clients see these in their <b>Client Portal</b>, in the “Suggested Areas &amp; Pricing” section. If the Regular price is left blank, clients see “Ask at consult” instead of a price.</p><div class="tbl-wrap"><table class="tbl tr-tbl"><thead><tr><th>Treatment / area</th><th>Regular price ($)</th><th>Tier 2 price ($)</th><th>VIP member price ($)</th></tr></thead><tbody>'+
  T.AREAS.map(function(a){var p=c.prices[a.id];return '<tr><td><b>'+esc(a.name)+'</b></td>'+['regular','t2','vip'].map(function(k){var LBL={regular:'Regular price ($)',t2:'Second-Time Client price ($)',vip:'VIP Member price ($)'};
   return '<td><label class="tr-lbl" for="tp-'+a.id+'-'+k+'">'+LBL[k]+(k==='regular'?'':'<small>Optional</small>')+'</label><input id="tp-'+a.id+'-'+k+'" type="number" min="0" step="1" inputmode="decimal" data-tp="'+a.id+'.'+k+'" value="'+esc(p[k])+'" placeholder="'+(k==='regular'?'Set by admin':'Auto from %')+'"></td>'}).join('')+'</tr>'}).join('')+
  '</tbody></table></div><div class="macts"><button class="btn sm" id="trApply">Apply tier % discount</button><button class="btn gold sm" id="trPriceSave">Save pricing</button></div></div>';
 // review reward
 var cl=T.claims();
 h+='<div class="panel"><div class="tr-head"><h2>Review-for-discount reward</h2><label class="tr-sw"><input type="checkbox" data-tc="review.on"'+(c.review.on?' checked':'')+'> '+(c.review.on?'On':'Off')+'</label></div>'+
  '<div class="fgrid"><label class="fl">Reward type<select data-tc="review.kind"><option value="pct"'+(c.review.kind!=='amt'?' selected':'')+'>% off next visit</option><option value="amt"'+(c.review.kind==='amt'?' selected':'')+'>$ off next visit</option></select></label>'+
  '<label class="fl">Reward amount<input type="number" min="0" data-tc="review.label" value="'+esc(c.review.label)+'" placeholder="Set by admin"></label></div>'+
  '<label class="fl">Google review URL<input data-tc="review.url" value="'+esc(c.review.url)+'" placeholder="'+esc(T.reviewUrl()||'https://')+'"></label>'+
  '<div class="macts"><button class="btn gold sm" id="trRevSave">Save reward</button></div>'+
  '<h3 class="tr-sub">Claimed review rewards <span class="cnt2">'+cl.length+'</span></h3><div class="list">'+(cl.map(function(x){return '<div class="it"><div class="av">'+esc((x.name||x.email||'?')[0].toUpperCase())+'</div><div class="bd"><b>'+esc(x.name||x.email)+'</b><small>'+esc(x.email)+' · '+esc(x.code)+' · '+new Date(x.t).toLocaleDateString('en-US',{month:'short',day:'numeric'})+'</small></div>'+tierPill(x.tier||'first')+
   '<select class="ss" data-rcstat="'+esc(x.id)+'">'+[['claimed','Claimed'],['applied','Applied']].map(function(s){return '<option value="'+s[0]+'"'+(x.status===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select></div>'}).join('')||'<div class="empty">No review rewards claimed yet.</div>')+'</div></div>';
 // per client
 var L=T.clients();
 if(!selClient&&L.length)selClient=L[0].email;
 h+='<div class="panel"><div class="tr-head"><h2>Per-client care &amp; recommendations</h2><span class="mut small">'+L.length+' clients</span></div>';
 if(!L.length){h+='<div class="empty">Clients appear here after they book online.</div>'}
 else{
  h+='<div class="tr-clients">'+L.map(function(x){var t=T.tierOf(x.email);return '<button type="button" class="tr-cl'+(x.email===selClient?' on':'')+'" data-trcl="'+esc(x.email)+'"><span class="av">'+esc((x.name||'?')[0].toUpperCase())+'</span><span><b>'+esc(x.name)+'</b><small>'+T.visitsDone(x.email)+' visits</small></span>'+tierPill(t)+'</button>'}).join('')+'</div>';
  var p=T.profile(selClient)||{}, t=T.tierOf(selClient), n=T.visitsDone(selClient), th=+c.t3.threshold||3;
  h+='<div class="tr-cedit"><div class="tr-cstats"><div><small>Visits completed</small><b>'+n+'</b></div><div><small>Auto tier</small>'+tierPill(T.autoTier(selClient))+'</div><div><small>Current tier</small>'+tierPill(t)+'</div><div><small>To VIP</small><b>'+(t==='vip'?'Unlocked':Math.max(0,th-n)+' more')+'</b></div></div>'+
   '<div class="fgrid"><label class="fl">Tier<select id="ccTier"><option value="">Auto ('+esc(T.NAMES[T.autoTier(selClient)])+')</option>'+['first','second','vip'].map(function(k){return '<option value="'+k+'"'+(p.tierOverride===k?' selected':'')+'>'+esc(T.NAMES[k])+'</option>'}).join('')+'</select></label>'+
   '<label class="fl">Next suggested treatment<input id="ccNext" value="'+esc(p.nextTreatment||'')+'" placeholder="'+esc(T.nextFor(t)||'')+'"></label></div>'+
   '<label class="fl">Follow-up care note<textarea id="ccCare" rows="2" placeholder="e.g. Avoid strenuous exercise for 24 hours">'+esc(p.careNote||'')+'</textarea></label>'+
   '<div class="fl">Suggested treatment areas<div class="tr-areas">'+T.AREAS.map(function(a){var on=(p.suggestAreas||[]).indexOf(a.id)>=0;return '<label class="tr-area'+(on?' on':'')+'"><input type="checkbox" data-ccarea="'+a.id+'"'+(on?' checked':'')+'>'+esc(a.name)+'</label>'}).join('')+'</div></div>'+
   '<div class="macts"><button class="btn gold sm" id="ccSave">Save client care</button></div></div>';
 }
 h+='</div></div>';
 return h}
function readCfg(){var c=T.cfg();
 V.querySelectorAll('[data-tc]').forEach(function(i){var k=i.dataset.tc.split('.'),v=i.type==='checkbox'?i.checked:i.value.trim();
  if(k.length===2)c[k[0]][k[1]]=v;else c[k[0]]=v});
 return c}
function readPrices(c){V.querySelectorAll('[data-tp]').forEach(function(i){var k=i.dataset.tp.split('.');c.prices[k[0]][k[1]]=i.value.trim()});return c}
function refresh(){var old=document.getElementById('tierEngine');if(old)old.remove();inject(true)}
function bind(){var E=document.getElementById('tierEngine');if(!E)return;
 function sv(msg){T.saveCfg(readPrices(readCfg()));toast(msg);refresh()}
 ['trSave','trPriceSave','trRevSave'].forEach(function(id){var b=document.getElementById(id);if(b)b.onclick=function(){sv('Saved ✓')}});
 var ap=document.getElementById('trApply');if(ap)ap.onclick=function(){var c=readPrices(readCfg()),n=0;
  T.AREAS.forEach(function(a){var p=c.prices[a.id];if(p.regular==='')return;n++;
   if(c.t2.discount!=='')p.t2=String(Math.round(p.regular*(1-c.t2.discount/100)*100)/100);
   if(c.t3.discount!=='')p.vip=String(Math.round(p.regular*(1-c.t3.discount/100)*100)/100)});
  T.saveCfg(c);toast(n?'Applied to '+n+' priced rows ✓':'Enter regular prices first');refresh()};
 E.querySelectorAll('[data-tc$="priority"],[data-tc="review.on"]').forEach(function(i){i.onchange=function(){sv('Saved ✓')}});
 E.querySelectorAll('[data-rcstat]').forEach(function(s){s.onchange=function(){T.setClaimStatus(s.dataset.rcstat,s.value);toast('Saved ✓')}});
 E.querySelectorAll('[data-trcl]').forEach(function(b){b.onclick=function(){selClient=b.dataset.trcl;refresh()}});
 var cs=document.getElementById('ccSave');if(cs)cs.onclick=function(){var d=MA.load();d.profiles=d.profiles||{};var p=d.profiles[selClient]||{email:selClient}; 
  p.tierOverride=document.getElementById('ccTier').value;p.nextTreatment=document.getElementById('ccNext').value.trim();p.careNote=document.getElementById('ccCare').value.trim();
  p.suggestAreas=[].map.call(E.querySelectorAll('[data-ccarea]:checked'),function(x){return x.dataset.ccarea});
  if(p.tierOverride==='vip'){p.vip=true;p.memberStatus=p.memberStatus||'active'}
  d.profiles[selClient]=p;MA.save(d);toast('Saved ✓');refresh()};
}
function isMember(){var t=document.getElementById('title');return t&&/^Memberships/.test(t.textContent.trim())}
function inject(force){if(!V||!T)return;if(!isMember())return;if(document.getElementById('tierEngine')&&!force)return;if(V.querySelector('[data-tk]'))return;V.insertAdjacentHTML('beforeend',panel());bind()}
new MutationObserver(function(){inject()}).observe(V,{childList:true});
inject();
})();

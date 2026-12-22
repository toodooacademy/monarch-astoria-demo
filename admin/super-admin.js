/* Admin: 10-Visit Super Special editor (Memberships) + per-member progress in client drawers */
(function(){
'use strict';
var SS=MA.superSpecial,V=document.getElementById('view');if(!SS)return;
function esc(s){return SS.esc(s)}
function toast(m){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=m||'Saved ✓';t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('show')},1800)}
function preview(c){return '<div class="ss-prev" id="ssPrev"><small class="ss-kicker">'+esc(c.title)+'</small><h3>'+esc(c.rewardHeadline)+'</h3>'+SS.stamps(Math.min(3,c.targetVisits-1),c.targetVisits)+
 '<p class="ss-prog">3 of '+c.targetVisits+' treatments completed · '+Math.max(0,c.targetVisits-3)+' away from your Super Special</p><p class="ss-det">'+esc(c.rewardDetails)+'</p><p class="ss-note">'+esc(c.redemptionNote)+'</p>'+
 '<p class="mut small" style="margin-top:10px">'+(c.enabled?'✓ Members see this':'Hidden — turned off')+' · '+(c.enabled&&c.showOnHome?'Shown on homepage':'Hidden on homepage')+'</p></div>'}
function panel(){var c=SS.cfg();
 return '<div class="panel" id="ssAdmin"><div class="tr-head"><h2>'+SS.STAR.replace('<svg','<svg width="18" height="18" style="color:#bf8d2f;vertical-align:-3px"')+' 10-Visit Super Special</h2><span class="mut small">Every '+c.targetVisits+' completed treatments</span></div>'+
  '<div class="ss-toggles"><label class="tr-sw"><input type="checkbox" id="ssOn"'+(c.enabled?' checked':'')+'> Super Special '+(c.enabled?'on':'off')+'</label><label class="tr-sw"><input type="checkbox" id="ssHomeOn"'+(c.showOnHome?' checked':'')+'> Show on homepage</label></div>'+
  '<div class="ss-admin-grid"><div><div class="fgrid"><label class="fl">Required completed treatments<input type="number" min="1" max="50" id="ssTarget" value="'+c.targetVisits+'"></label>'+
  '<label class="fl">Milestone title<input id="ssTitle" maxlength="60" value="'+esc(c.title)+'"></label></div>'+
  '<label class="fl">Super Special headline / reward title<input id="ssHead" maxlength="80" value="'+esc(c.rewardHeadline)+'"></label>'+
  '<label class="fl">Reward details (what the member receives)<textarea id="ssDet" rows="3">'+esc(c.rewardDetails)+'</textarea></label>'+
  '<label class="fl">Redemption note<input id="ssNote" maxlength="160" value="'+esc(c.redemptionNote)+'"></label>'+
  '<div class="macts"><button class="btn gold sm" id="ssSave">Save Super Special</button></div></div>'+preview(c)+'</div></div>'}
function read(){var c=SS.cfg();
 c.enabled=document.getElementById('ssOn').checked;c.showOnHome=document.getElementById('ssHomeOn').checked;
 c.targetVisits=Math.max(1,Math.min(50,parseInt(document.getElementById('ssTarget').value,10)||10));
 c.title=document.getElementById('ssTitle').value.trim();c.rewardHeadline=document.getElementById('ssHead').value.trim();
 c.rewardDetails=document.getElementById('ssDet').value.trim();c.redemptionNote=document.getElementById('ssNote').value.trim();return c}
function livePreview(){var p=document.getElementById('ssPrev');if(!p)return;var c=read();['title','rewardHeadline','rewardDetails','redemptionNote'].forEach(function(k){if(!c[k])c[k]=SS.DEF[k]});p.outerHTML=preview(c)}
function bind(){var E=document.getElementById('ssAdmin');if(!E)return;
 E.querySelectorAll('input,textarea').forEach(function(i){i.addEventListener('input',livePreview);i.addEventListener('change',livePreview)});
 document.getElementById('ssSave').onclick=function(){SS.saveCfg(read());toast('Super Special saved ✓');refresh()};
 E.querySelectorAll('#ssOn,#ssHomeOn').forEach(function(i){i.onchange=function(){SS.saveCfg(read());toast('Saved ✓');refresh()}})}
function isMember(){var t=document.getElementById('title');return t&&/^Memberships/.test(t.textContent.trim())}
function inject(force){if(!V||!isMember())return;var te0=document.getElementById('tierEngine');if(!te0&&!V.querySelector('[data-tk]'))return;if(document.getElementById('ssAdmin')&&!force)return;var te=document.getElementById('tierEngine');
 var html=panel();if(te){var first=te.querySelector('.panel');if(first)first.insertAdjacentHTML('afterend',html);else te.insertAdjacentHTML('afterbegin',html)}else V.insertAdjacentHTML('beforeend',html);
 bind();clients()}
function refresh(){var o=document.getElementById('ssAdmin');if(o)o.remove();document.querySelectorAll('.ss-cli').forEach(function(x){x.remove()});inject(true)}
/* per-client block (memberships client editor) */
function memberBlock(email){var c=SS.cfg(),s=SS.state(email);
 return '<div class="ss-mini ss-cli" data-ss-email="'+esc(email)+'"><span class="ss-ic" style="width:34px;height:34px">'+SS.GIFT+'</span><div><small class="mut">'+esc(c.title)+'</small><div><b>'+s.progress+' / '+s.target+'</b>'+(s.unlocked?' <span class="ss-chip">Unlocked'+(s.available>1?' ×'+s.available:'')+'</span>':'')+(s.redeemed?' <span class="ss-chip">'+s.redeemed+' redeemed</span>':'')+'</div></div>'+
  SS.stamps(s.progress,s.target)+'<div class="macts"><button class="btn sm" data-ss-add="'+esc(email)+'">+1 Completed Treatment</button>'+(s.unlocked?'<button class="btn gold sm" data-ss-redeem="'+esc(email)+'">Redeem Super Special</button>':'')+'</div></div>'}
function clients(){var ed=document.querySelector('#tierEngine .tr-cedit');if(!ed||ed.querySelector('.ss-cli'))return;
 var on=document.querySelector('#tierEngine .tr-cl.on');if(!on)return;
 var stats=ed.querySelector('.tr-cstats');if(stats)stats.insertAdjacentHTML('afterend',memberBlock(on.dataset.trcl));else ed.insertAdjacentHTML('afterbegin',memberBlock(on.dataset.trcl))}
/* client profile drawer (forms review modal) */
function drawer(){var mc=document.getElementById('mcard');if(!mc||mc.hidden)return;var top=mc.querySelector('.rv-top');if(!top||mc.querySelector('.ss-mini'))return;
 var email='';
 if(!email){var sm=top.querySelector('.bd small');email=sm?(sm.textContent.split(' · ')[0]||'').trim():''}
 if(!email||email.indexOf('@')<0)return;var c=SS.cfg();if(!c.enabled)return;
 var s=SS.state(email);
 var h='<div class="ss-mini" data-ss-email="'+esc(email)+'"><span class="ss-ic" style="width:34px;height:34px">'+SS.GIFT+'</span><div><small class="mut">'+esc(c.title)+'</small><div><b>'+s.progress+' / '+s.target+'</b>'+(s.unlocked?' <span class="ss-chip">Unlocked'+(s.available>1?' ×'+s.available:'')+'</span>':'')+(s.redeemed?' <span class="ss-chip">'+s.redeemed+' redeemed</span>':'')+'</div></div>'+
  SS.stamps(s.progress,s.target)+'<div class="macts"><button class="btn sm" data-ss-add="'+esc(email)+'">+1 Completed Treatment</button>'+(s.unlocked?'<button class="btn gold sm" data-ss-redeem="'+esc(email)+'">Redeem Super Special</button>':'')+'</div></div>';
 var prog=mc.querySelector('.rv-prog');(prog||top).insertAdjacentHTML('afterend',h)}
document.addEventListener('click',function(e){var a=e.target.closest('[data-ss-add]'),r=e.target.closest('[data-ss-redeem]');
 if(a){e.preventDefault();SS.addTreatment(a.dataset.ssAdd);toast('+1 completed treatment ✓');redraw(a.closest('.ss-mini'))}
 if(r){e.preventDefault();SS.redeem(r.dataset.ssRedeem);toast('Super Special redeemed ✓');redraw(r.closest('.ss-mini'))}});
function redraw(box){if(!box)return;var inModal=!!box.closest('#mcard');box.remove();if(inModal)drawer();else clients()}
if(V)new MutationObserver(function(){if(document.documentElement.classList.contains('auth-locked')||!isMember())return;inject();clients()}).observe(V,{childList:true,subtree:true});
var M=document.getElementById('modal');if(M)new MutationObserver(drawer).observe(M,{childList:true,subtree:true,attributes:true});
inject();
})();

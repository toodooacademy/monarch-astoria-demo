/* Monarch Astoria · Site & Pages runtime (Admin → Site & Pages).
   Reads overrides saved by Admin from localStorage "ma_site_content_v1" and applies them to the
   real header/footer/hero elements on every public page. With nothing saved, pages stay exactly as built. */
(function(){
'use strict';
var KEY='ma_site_content_v1';
function isObj(x){return !!x&&typeof x==='object'&&!Array.isArray(x)}
function load(){var d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){d=null}return isObj(d)?d:{}}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d||{}));return true}catch(e){return false}}
function has(v){return typeof v==='string'&&v.trim()!==''}
function grp(d,g){return isObj(d[g])?d[g]:{}}

/* ---------- URL safety ---------- */
function safeLink(u){ // relative or http(s) only; rejects javascript:, data:, etc.
  u=String(u==null?'':u).trim(); if(!u)return '';
  if(/[\u0000-\u001f\s]/.test(u.replace(/ /g,''))&&/\s/.test(u))u=u.replace(/\s+/g,'');
  var m=/^([a-z][a-z0-9+.\-]*):/i.exec(u);
  if(m){var s=m[1].toLowerCase();return (s==='https'||s==='http')?u:''}
  if(/^\/\//.test(u))return '';
  return u}
function safeImg(u){
  u=String(u==null?'':u).trim(); if(!u)return '';
  if(/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);/i.test(u))return u;
  var m=/^([a-z][a-z0-9+.\-]*):/i.exec(u);
  if(m){var s=m[1].toLowerCase();return (s==='https'||s==='http')?u:''}
  if(/^\/\//.test(u))return '';
  return u}
function safeSocial(u){u=safeLink(u);if(!u)return '';if(!/^https?:/i.test(u)){if(/^[a-z0-9.\-]+\.[a-z]{2,}/i.test(u))return 'https://'+u;return ''}return u}

/* ---------- page detection ---------- */
var path=location.pathname.replace(/index\.html$/,'');
var m=/\/(services|about|portfolio|journal|reviews|contact|portal|book|admin)\/?$/.exec(path);
var PAGE=m?m[1]:'home';
var ROOT=PAGE==='home'?'':'../';
if(PAGE==='admin')ROOT='../';

/* ---------- field map: key -> [{sel, attr}] (real selectors from the built pages) ---------- */
var F={
 front:{
  heroEye:[{sel:'.hero .eyebrow'}],
  heroH1a:[{sel:'.hero h1 > span:not(.gold)'}],
  heroH1b:[{sel:'.hero h1 > span.gold'}],
  heroSub:[{sel:'.hero p.lede'}],
  heroBtn1:[{sel:'.hero .hero-cta .btn-gold'}],
  heroBtn2:[{sel:'.hero .hero-cta .btn-ghost'}],
  txEye:[{sel:'main > section:not(.hero):not(.tint):not(.hub-links):not(.greviews):not(.band):not([id]) .sec-head .eyebrow'}],
  txH:[{sel:'main > section:not(.hero):not(.tint):not(.hub-links):not(.greviews):not(.band):not([id]) .sec-head h2'}],
  apEye:[{sel:'section.tint .split .eyebrow'}],
  apH:[{sel:'section.tint .split h2'}],
  apP1:[{sel:'section.tint .split p.rv',idx:0}],
  apP2:[{sel:'section.tint .split p.rv',idx:1}],
  teamEye:[{sel:'main > section:not(.hero):not(.tint):not(.hub-links):not(.greviews):not(.band):not([id]) .sec-head .eyebrow',team:1}],
  teamH:[{sel:'main > section:not(.hero):not(.tint):not(.hub-links):not(.greviews):not(.band):not([id]) .sec-head h2',team:1}],
  tamName:[{sel:'.team article.person .bd h3',idx:0}],
  tamTitle:[{sel:'.team article.person .bd .cred',idx:0}],
  tamBio:[{sel:'.team article.person .bd > p',idx:0}],
  roryName:[{sel:'.team article.person .bd h3',idx:1}],
  roryTitle:[{sel:'.team article.person .bd .cred',idx:1}],
  roryBio:[{sel:'.team article.person .bd > p',idx:1}],
  hubEye:[{sel:'section.hub-links .sec-head .eyebrow'}],
  hubH:[{sel:'section.hub-links .sec-head h2'}],
  revEye:[{sel:'section.greviews .gr-head .eyebrow'}],
  revH:[{sel:'section.greviews .gr-head h2'}],
  faqEye:[{sel:'#botox-faq .sec-head .eyebrow'}],
  faqH:[{sel:'#botox-faq .sec-head h2'}],
  ctaH:[{sel:'section.band h2'}],
  ctaBtn:[{sel:'section.band .btn'}]
 },
 services:{eye:[{sel:'.phero .eyebrow',create:1}],h1:[{sel:'.phero h1'}],sub:[{sel:'.phero p.lede'}],btn:[{sel:'.svc .btn-gold',all:1}],
  ctaH:[{sel:'section.tint .center h2'}],ctaSub:[{sel:'section.tint .center p.lede'}],ctaBtn:[{sel:'section.tint .center .btn'}]},
 about:{eye:[{sel:'.phero .eyebrow'}],h1:[{sel:'.phero h1'}],
  storyEye:[{sel:'main > section .split:not(.rev) .eyebrow'}],storyH:[{sel:'main > section .split:not(.rev) h2'}],storyP:[{sel:'main > section .split:not(.rev) p'}],
  philEye:[{sel:'.split.rev .eyebrow'}],philH:[{sel:'.split.rev h2'}],philP:[{sel:'.split.rev p'}],
  teamEye:[{sel:'.sec-head .eyebrow'}],teamH:[{sel:'.sec-head h2'}],
  tamName:[{sel:'.team article.person .bd h3',idx:0}],tamTitle:[{sel:'.team article.person .bd .cred',idx:0}],tamBio:[{sel:'.team article.person .bd > p',idx:0}],
  roryName:[{sel:'.team article.person .bd h3',idx:1}],roryTitle:[{sel:'.team article.person .bd .cred',idx:1}],roryBio:[{sel:'.team article.person .bd > p',idx:1}],
  ctaH:[{sel:'section.band h2'}],ctaBtn:[{sel:'section.band .btn'}]},
 portfolio:{eye:[{sel:'.phero .eyebrow'}],h1:[{sel:'.phero h1'}],sub:[{sel:'.phero p.lede',create:1}],
  cta1H:[{sel:'.dual-cta .dc-card h2',idx:0}],cta1Btn:[{sel:'.dual-cta .dc-card .btn',idx:0}],
  cta2H:[{sel:'.dual-cta .dc-card h2',idx:1}],cta2Btn:[{sel:'.dual-cta .dc-card .btn',idx:1}]},
 journal:{eye:[{sel:'#jrMast .jm-kicker'}],h1:[{sel:'#jrMast h1'}],sub:[{sel:'#jrMast .jm-sub'}],
  cta1H:[{sel:'#jrDual .dc-card h2',idx:0}],cta1Btn:[{sel:'#jrDual .dc-card .btn',idx:0}],
  cta2H:[{sel:'#jrDual .dc-card h2',idx:1}],cta2Btn:[{sel:'#jrDual .dc-card .btn',idx:1}]},
 reviews:{eye:[{sel:'.phero .eyebrow'}],h1:[{sel:'.phero h1'}],sub:[{sel:'.phero p.lede',create:1}],
  ctaH:[{sel:'section.tint .split h2'}],ctaSub:[{sel:'section.tint .split p'}],ctaBtn:[{sel:'section.tint .split .btn-ghost'}]},
 contact:{eye:[{sel:'.phero .eyebrow'}],h1:[{sel:'.phero h1'}],sub:[{sel:'.phero p.lede',create:1}],
  askEye:[{sel:'#ask > .eyebrow'}],askH:[{sel:'#ask > h2'}],btn:[{sel:'#leadForm button'}]},
 portal:{eye:[{sel:'#ptRoot .pt-login .eyebrow'}],h1:[{sel:'#ptRoot .pt-login h1'}]},
 book:{eye:[{sel:'#bkView .eyebrow'}],h1:[{sel:'#bkView h1.bk-h'}],sub:[{sel:'#bkView p.bk-sub'}]}
};

function pick(t,k){
  var list=[].slice.call(document.querySelectorAll(t.sel));
  if(t.team){ // front page has two plain sections with .sec-head; the team one contains .team
    list=list.filter(function(e){var s=e.closest('section');return s&&s.querySelector('.team')})}
  else if(PAGE==='home'&&/^tx/.test(k||'')){list=list.filter(function(e){var s=e.closest('section');return !(s&&s.querySelector('.team'))})}
  if(t.idx!=null)return list[t.idx]?[list[t.idx]]:[];
  if(t.all)return list;
  return list.length?[list[0]]:[]}
function targets(g,k){var arr=(F[g]&&F[g][k])||[];var out=[];arr.forEach(function(t){t.key=k;var els=pick(t,k);
  if(!els.length&&t.create){ // page has no such element by default: add it (subtitle under the hero heading)
    var h=document.querySelector('.phero h1');if(h){var p=document.createElement('p');p.className='lede rv d2 sp-added';p.hidden=true;h.parentNode.insertBefore(p,h.nextSibling);els=[p]}}
  els.forEach(function(e){out.push(e)})});return out}

var ORIG=new WeakMap();
function orig(el){if(!ORIG.has(el))ORIG.set(el,el.textContent);return ORIG.get(el)}
function setText(el,v){orig(el);if(has(v)){if(el.textContent!==v)el.textContent=v;if(el.classList.contains('sp-added'))el.hidden=false}
  else{if(el.textContent!==orig(el))el.textContent=orig(el);if(el.classList.contains('sp-added'))el.hidden=true}}

/* ---------- brand / logo ---------- */
function css(){if(document.getElementById('spSiteCss'))return;var s=document.createElement('style');s.id='spSiteCss';
  s.textContent='.brand img.sp-logo{width:auto!important;height:auto!important;max-height:46px;max-width:190px;object-fit:contain}'+
  '.ftr img.logo.sp-logo{width:auto!important;max-width:190px;max-height:90px;object-fit:contain}'+
  '.ag-logo.sp-logo,.sb-brand img.sp-logo{object-fit:contain}'+
  'a.sp-flogo{display:inline-block}'+
  '.ftr .sp-phone{margin-top:6px}.ftr .sp-tag{margin-top:8px;color:inherit;opacity:.85}'+
  '@media(max-width:600px){.brand img.sp-logo{max-height:38px;max-width:150px}}';
  document.head.appendChild(s)}
function applyBrand(d){
  var B=grp(d,'brand');css();
  var logo=safeImg(B.logo);
  // header brand
  document.querySelectorAll('a.brand').forEach(function(a){
    var img=a.querySelector('img');
    if(img){if(!img.hasAttribute('data-sp-src'))img.setAttribute('data-sp-src',img.getAttribute('src')||'');
      var txt=a.querySelector('span');
      if(logo){img.src=logo;img.classList.add('sp-logo');if(txt)txt.hidden=true}
      else{img.src=img.getAttribute('data-sp-src');img.classList.remove('sp-logo');if(txt)txt.hidden=false}}
    if(!a.hasAttribute('data-sp-href'))a.setAttribute('data-sp-href',a.getAttribute('href')||'');
    var link=safeLink(B.logoLink);
    if(link){a.setAttribute('href',link);if(/^https?:/i.test(link)){a.setAttribute('target','_blank');a.setAttribute('rel','noopener')}else{a.removeAttribute('target');a.removeAttribute('rel')}}
    else{a.setAttribute('href',a.getAttribute('data-sp-href'));a.removeAttribute('target');a.removeAttribute('rel')}
    if(has(B.name)&&!logo){var sp=a.querySelector('span');if(sp&&sp.firstChild&&sp.firstChild.nodeType===3){if(!sp.hasAttribute('data-sp-name'))sp.setAttribute('data-sp-name',sp.firstChild.nodeValue);sp.firstChild.nodeValue=B.name.toUpperCase()}}
    else{var sp2=a.querySelector('span');if(sp2&&sp2.hasAttribute('data-sp-name')&&sp2.firstChild)sp2.firstChild.nodeValue=sp2.getAttribute('data-sp-name')}
  });
  // footer + admin logos
  document.querySelectorAll('footer.ftr img.logo, img.ag-logo, .sb-brand img').forEach(function(img){
    if(!img.hasAttribute('data-sp-src'))img.setAttribute('data-sp-src',img.getAttribute('src')||'');
    if(logo){img.src=logo;img.classList.add('sp-logo')}else{img.src=img.getAttribute('data-sp-src');img.classList.remove('sp-logo')}
  });
  // footer logo link
  document.querySelectorAll('footer.ftr img.logo').forEach(function(img){
    var link=safeLink(B.logoLink),a=img.parentNode;
    if(a&&a.tagName==='A'&&a.classList.contains('sp-flogo')){if(!link){a.parentNode.insertBefore(img,a);a.remove();return}a.setAttribute('href',link);return}
    if(link){var w=document.createElement('a');w.className='sp-flogo';w.href=link;w.setAttribute('aria-label',(B.name||'Monarch Astoria')+' home');
      if(/^https?:/i.test(link)){w.target='_blank';w.rel='noopener'}
      img.parentNode.insertBefore(w,img);w.appendChild(img)}
  });
  // footer contact block
  var fl=document.querySelector('footer.ftr img.logo');var box=fl?(fl.closest('a.sp-flogo')||fl).parentNode:null;
  if(box){
    var ps=[].slice.call(box.children).filter(function(e){return e.tagName==='P'&&!e.classList.contains('sp-phone')&&!e.classList.contains('sp-tag')});
    var addrP=ps[0],mailP=ps[1];
    if(addrP){if(!addrP.hasAttribute('data-sp-html'))addrP.setAttribute('data-sp-html',addrP.innerHTML);
      if(has(B.address)){addrP.innerHTML=esc(B.address.trim()).replace(/\r?\n/g,'<br>')}else addrP.innerHTML=addrP.getAttribute('data-sp-html')}
    if(mailP){var ma=mailP.querySelector('a[href^="mailto:"]');if(ma){if(!ma.hasAttribute('data-sp-mail'))ma.setAttribute('data-sp-mail',ma.getAttribute('href'));
      if(has(B.email)){ma.setAttribute('href','mailto:'+B.email.trim());ma.textContent=B.email.trim()}else{ma.setAttribute('href',ma.getAttribute('data-sp-mail'));ma.textContent=ma.getAttribute('data-sp-mail').replace(/^mailto:/,'')}}}
    var ph=box.querySelector('p.sp-phone');
    if(has(B.phone)){if(!ph){ph=document.createElement('p');ph.className='sp-phone';(mailP||addrP||fl).insertAdjacentElement('afterend',ph)}
      var dg=B.phone.replace(/[^\d+]/g,'');ph.innerHTML='<a href="tel:'+esc(dg)+'">'+esc(B.phone.trim())+'</a>'}
    else if(ph)ph.remove();
    var tg=box.querySelector('p.sp-tag');
    if(has(B.tagline)){if(!tg){tg=document.createElement('p');tg.className='sp-tag';box.appendChild(tg)}tg.textContent=B.tagline.trim()}
    else if(tg)tg.remove();
  }
  // social links (footer)
  document.querySelectorAll('footer.ftr .social a').forEach(function(a){
    if(!a.hasAttribute('data-sp-href'))a.setAttribute('data-sp-href',a.getAttribute('href')||'');
    var o=a.getAttribute('data-sp-href'),v='';
    if(/facebook\.com/i.test(o))v=safeSocial(B.facebook);
    else if(/instagram\.com\/tamskopek/i.test(o))v=safeSocial(B.instagram);
    else if(/instagram\.com\/roryskopek/i.test(o))v=safeSocial(B.instagramRory);
    a.setAttribute('href',v||o)});
  document.querySelectorAll('a.tag[href*="instagram.com"]').forEach(function(a){
    if(!a.hasAttribute('data-sp-href'))a.setAttribute('data-sp-href',a.getAttribute('href')||'');
    var o=a.getAttribute('data-sp-href'),v=/tamskopek/i.test(o)?safeSocial(B.instagram):(/roryskopek/i.test(o)?safeSocial(B.instagramRory):'');
    a.setAttribute('href',v||o)});
  // contact page: Visit tile address + maps
  if(PAGE==='contact'){
    document.querySelectorAll('.tile h3').forEach(function(h){if(h.textContent.trim()!=='Visit')return;var p=h.parentNode.querySelector('p');if(!p)return;
      if(!p.hasAttribute('data-sp-html'))p.setAttribute('data-sp-html',p.innerHTML);
      if(has(B.address))p.innerHTML=esc(B.address.trim()).replace(/\r?\n/g,'<br>');else p.innerHTML=p.getAttribute('data-sp-html');
      var q=encodeURIComponent((has(B.address)?B.address:p.textContent).replace(/\s+/g,' ').trim());
      var mp=h.parentNode.querySelector('a[href*="google.com/maps"]');if(mp)mp.href='https://www.google.com/maps/search/?api=1&query='+q;
      var ifr=document.querySelector('.map iframe');if(ifr){if(!ifr.hasAttribute('data-sp-src'))ifr.setAttribute('data-sp-src',ifr.getAttribute('src'));
        ifr.src=has(B.address)?('https://maps.google.com/maps?q='+q+'&z=16&output=embed'):ifr.getAttribute('data-sp-src')}});
  }
  if(PAGE==='home'){document.querySelectorAll('#np-trust p').forEach(function(p){if(!/La Mesa Blvd/.test(p.getAttribute('data-sp-txt')||p.textContent))return;
    if(!p.hasAttribute('data-sp-txt'))p.setAttribute('data-sp-txt',p.textContent);
    p.textContent=has(B.address)?B.address.replace(/\s*\n\s*/g,', ').trim():p.getAttribute('data-sp-txt')})}
  // copyright name
  document.querySelectorAll('footer.ftr .credit > span').forEach(function(s){if(s.id||s.classList.contains('tc-credit')||s.querySelector('#yr'))return;
    if(!s.hasAttribute('data-sp-txt'))s.setAttribute('data-sp-txt',s.textContent);
    if(/Monarch Astoria/.test(s.getAttribute('data-sp-txt')))s.textContent=has(B.name)?' '+B.name.trim():s.getAttribute('data-sp-txt')});
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ---------- images ---------- */
function applyImg(sel,v){var img=document.querySelector(sel);if(!img)return;
  if(!img.hasAttribute('data-sp-src'))img.setAttribute('data-sp-src',img.getAttribute('src')||'');
  var u=safeImg(v);img.src=u||img.getAttribute('data-sp-src')}

/* ---------- apply all ---------- */
var busy=false;
function apply(){
  if(busy)return;busy=true;
  try{
    var d=load();
    applyBrand(d);
    var g=PAGE==='home'?'front':PAGE;
    if(F[g]){var G=grp(d,g);
      Object.keys(F[g]).forEach(function(k){
        if(g==='book'){var st=document.getElementById('bkStep');if(st&&!/^1\b/.test(st.textContent.trim()))return}
        targets(g,k).forEach(function(el){setText(el,G[k])})})}
    if(PAGE==='home')applyImg('.hero-media > img',grp(d,'front').heroImg);
    if(PAGE==='about')applyImg('main .split:not(.rev) .media img',grp(d,'about').heroImg);
  }catch(e){/* never break the page */}
  busy=false}
window.MASite={KEY:KEY,load:load,save:save,apply:apply,page:PAGE,root:ROOT,fields:F,safeLink:safeLink,safeImg:safeImg,safeSocial:safeSocial,
  readDefaults:function(g){var out={};if(!F[g])return out;Object.keys(F[g]).forEach(function(k){var els=targets(g,k);out[k]=els.length?orig(els[0]).trim():''});return out}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
window.addEventListener('load',apply);
window.addEventListener('storage',function(e){if(!e.key||e.key===KEY)apply()});
// booking + portal render their headings with JavaScript (and re-render between steps)
if(PAGE==='book'||PAGE==='portal'){var root=document.getElementById(PAGE==='book'?'bkView':'ptRoot');
  if(root&&'MutationObserver' in window)new MutationObserver(function(){apply()}).observe(root,{childList:true,subtree:true})}
})();

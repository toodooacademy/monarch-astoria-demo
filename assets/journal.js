(function(){
'use strict';
var C=MA.c,R=document.getElementById('jrRoot'),cur='all',q=new URLSearchParams(location.search),aid=q.get('a');
function esc(s){return MA.x.esc(s)}
function catName(id){for(var i=0;i<C.JCATS.length;i++)if(C.JCATS[i][0]===id)return C.JCATS[i][1];return id}
function pub(){return C.journal().filter(function(a){return a.published!==false})}
function img(a){return '../assets/img/'+esc(a.img||'consult')+'.jpg'}
function embed(u){var m;
  if((m=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/)))return 'https://www.youtube.com/embed/'+m[1];
  if((m=u.match(/vimeo\.com\/(\d+)/)))return 'https://player.vimeo.com/video/'+m[1];
  return ''}
var AREAS=[['forehead','Forehead lines',150,62],['glabella','11s (glabella)',150,92],['crows','Crow’s feet',92,112],['crows2','',208,112],['bunny','Bunny lines',150,128],['lipflip','Lip flip',150,184],['masseter','Masseter',88,176],['masseter2','',212,176],['neck','Neck bands',150,262]];
function faceMap(){
  var dots=AREAS.map(function(a){var main=a[0].replace('2','');return '<g class="fm-dot" data-area="'+main+'" tabindex="0"><circle cx="'+a[2]+'" cy="'+a[3]+'" r="11" class="fm-halo"/><circle cx="'+a[2]+'" cy="'+a[3]+'" r="5.5" class="fm-core"/>'+(a[1]?'<text x="'+(a[2]<150?a[2]-16:a[2]>150?a[2]+16:a[2]) +'" y="'+(a[2]===150?a[3]-16:a[3]+4)+'" text-anchor="'+(a[2]<150?'end':a[2]>150?'start':'middle')+'">'+esc(a[1])+'</text>':'')+'</g>'}).join('');
  return '<div class="fmap" id="fmap"><div class="fmap-art"><svg viewBox="0 0 300 300" role="img" aria-label="Treatment area map">'+
   '<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf6ea"/><stop offset="1" stop-color="#f4e6cd"/></linearGradient></defs>'+
   '<path d="M150 22c-50 0-78 38-78 86 0 30 8 52 20 70 12 18 32 34 58 34s46-16 58-34c12-18 20-40 20-70 0-48-28-86-78-86z" fill="url(#fg)" stroke="#dcc59a" stroke-width="2"/>'+
   '<path d="M118 214c0 22-4 40-14 64h92c-10-24-14-42-14-64" fill="url(#fg)" stroke="#dcc59a" stroke-width="2"/>'+
   '<path d="M106 104c8-6 22-6 30 0M164 104c8-6 22-6 30 0" stroke="#b99a63" stroke-width="2.5" fill="none" stroke-linecap="round"/>'+
   '<path d="M108 116c6-5 20-5 26 0M166 116c6-5 20-5 26 0" stroke="#8a7350" stroke-width="2" fill="none" stroke-linecap="round"/>'+
   '<path d="M150 122v30c-4 4-8 5-10 3M150 152c3 3 8 3 11-1" stroke="#c9ad7c" stroke-width="2" fill="none" stroke-linecap="round"/>'+
   '<path d="M128 182c8-6 15-6 22-2 7-4 14-4 22 2-7 10-15 13-22 13s-15-3-22-13z" fill="#e7bfae" stroke="#cfa08d" stroke-width="1.5"/>'+
   dots+'</svg></div>'+
   '<div class="fmap-list">'+[['forehead','Forehead lines','Softens horizontal lines'],['glabella','11s (glabella)','Smooths frown lines'],['crows','Crow’s feet','Softens lines by the eyes'],['bunny','Bunny lines','Smooths lines on the nose'],['lipflip','Lip flip','Gently rolls the upper lip out'],['masseter','Masseter','Relaxes the jaw muscle'],['neck','Neck bands','Softens vertical neck bands']].map(function(a){return '<button type="button" class="fm-item" data-area="'+a[0]+'"><b>'+esc(a[1])+'</b><small>'+esc(a[2])+'</small></button>'}).join('')+'</div></div>'}
function bindMap(){var m=document.getElementById('fmap');if(!m)return;
  function hi(a){m.querySelectorAll('[data-area]').forEach(function(x){x.classList.toggle('on',x.dataset.area===a)})}
  m.querySelectorAll('[data-area]').forEach(function(x){x.addEventListener('mouseenter',function(){hi(x.dataset.area)});x.addEventListener('click',function(){hi(x.dataset.area)});x.addEventListener('focus',function(){hi(x.dataset.area)})});
  m.addEventListener('mouseleave',function(){hi('')})}
function card(a,i){return '<a class="jr-card" href="?a='+esc(a.id)+'"><div class="jr-ph"><img src="'+img(a)+'" alt="" loading="lazy"><span class="jr-num">'+String(i+1).padStart(2,'0')+'</span>'+(a.videoOn?'<span class="jr-vid">▶ Video guide</span>':'')+'</div><div class="jr-bd"><span class="jr-cat">'+esc(catName(a.cat))+'</span><h3>'+esc(a.title)+'</h3><p>'+esc(a.summary||'')+'</p><span class="jr-read">'+esc(a.read||3)+' min read · Read →</span></div></a>'}
function index(){
  var all=pub();
  var lead=all[0];
  var h='';
  if(lead&&cur==='all'){h+='<div class="wrap"><a class="jr-lead" href="?a='+esc(lead.id)+'"><div class="jr-lead-ph"><img src="'+img(lead)+'" alt=""></div><div class="jr-lead-bd"><span class="jr-cat">Featured · '+esc(catName(lead.cat))+'</span><h2>'+esc(lead.title)+'</h2><p>'+esc(lead.summary||'')+'</p><span class="jr-read">'+esc(lead.read||3)+' min read · Read the guide →</span></div></a></div>'}
  h+='<div class="wrap fmap-sec"><div class="sec-head"><div class="eyebrow">Visual guide</div><h2>Treatment area map</h2></div>'+faceMap()+'</div>';
  h+='<div class="wrap"><div class="fpills" id="jrFilters">'+[['all','All']].concat(C.JCATS).map(function(c){return '<button type="button" class="fp'+(cur===c[0]?' on':'')+'" data-c="'+c[0]+'">'+esc(c[1])+'</button>'}).join('')+'</div>';
  var list=all.filter(function(a){return cur==='all'||a.cat===cur});
  if(cur==='all')list=list.slice(1);
  h+='<div class="jr-grid">'+list.map(function(a){return card(a,all.indexOf(a))}).join('')+'</div></div>';
  R.innerHTML=h;
  R.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){cur=b.dataset.c;index();document.getElementById('jrFilters').scrollIntoView({block:'start'})}});
  bindMap();
}
function article(a){
  var all=pub(),i=all.indexOf(a),next=all[(i+1)%all.length];
  var vid='';
  if(a.videoOn){var e=a.video?embed(String(a.video)):'';
    vid=e?'<div class="pf-embed"><iframe src="'+esc(e)+'" allow="fullscreen; picture-in-picture" allowfullscreen title="'+esc(a.title)+'"></iframe></div>':(a.video&&/\.(mp4|webm|mov)(\?|$)/i.test(a.video)?'<div class="pf-embed"><video src="'+esc(a.video)+'" controls playsinline></video></div>':'<div class="vid-slot"><img src="'+img(a)+'" alt=""><span class="pf-play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="pf-soon">Video walkthrough coming soon</span></div>')}
  var h='<article class="wrap jr-art"><a class="jr-back" href="./">← All articles</a>'+
   '<div class="jr-art-head"><span class="jr-cat">'+esc(catName(a.cat))+'</span><h1>'+esc(a.title)+'</h1><p class="jr-deck">'+esc(a.summary||'')+'</p><div class="jr-by"><img src="../assets/img/butterfly.png" alt=""><span>Monarch Astoria · Tam &amp; Rory Skopek, NP</span><span>·</span><span>'+esc(a.read||3)+' min read</span></div></div>'+
   '<div class="jr-art-hero"><img src="'+img(a)+'" alt=""></div>'+vid+
   ((a.takeaways||[]).length?'<div class="tk-grid">'+a.takeaways.map(function(t,k){return '<div class="tk"><span>'+(k+1)+'</span><p>'+esc(t)+'</p></div>'}).join('')+'</div>':'')+
   (a.id==='j2'?'<div class="fmap-sec in-art">'+faceMap()+'</div>':'')+
   '<div class="jr-body">'+(a.body||[]).map(function(s){return '<h2>'+esc(s[0])+'</h2><p>'+esc(s[1])+'</p>'}).join('')+'</div>'+
   ((a.faq||[]).length?'<div class="jr-faq"><h2>Common questions</h2>'+a.faq.map(function(f){return '<details open><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('')+'</div>':'')+
   '<div class="jr-cta">'+(a.cta!=='treatment'?'<a class="btn btn-ghost" href="../book/?service=consult">New to this? Book a Consultation →</a>':'')+(a.cta!=='consult'?'<a class="btn btn-gold" href="../book/?service=botox">Done this before? Book with Tam or Rory →</a>':'')+'</div>'+
   (next&&next!==a?'<a class="jr-next" href="?a='+esc(next.id)+'"><small>Next article</small><b>'+esc(next.title)+'</b></a>':'')+'</article>';
  R.innerHTML=h;bindMap();
  document.title=a.title+' · The Monarch Journal';
}
var a=aid?pub().filter(function(x){return x.id===aid})[0]:null;
if(a)article(a);else index();
})();

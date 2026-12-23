(function(){
'use strict';
var C=MA.c,R=document.getElementById('jrRoot'),TOOLS=document.getElementById('jrTools'),MAST=document.getElementById('jrMast'),DUAL=document.getElementById('jrDual');
var q=new URLSearchParams(location.search),aid=q.get('a');
var cur='all',term='';
function esc(s){return MA.x.esc(s)}
function catName(id){for(var i=0;i<C.JCATS.length;i++)if(C.JCATS[i][0]===id)return C.JCATS[i][1];return id}
function pub(){return C.journal().filter(function(a){return a.published!==false})}
/* Journal covers: bespoke editorial artwork in assets/img/journal (never the Portfolio photos) */
var COVERS={j1:1,j2:1,j3:1,j4:1,j5:1,j6:1,j7:1,j8:1,j9:1,j10:1,j11:1,j12:1,j13:1,j14:1,j15:1,j16:1,j17:1,j18:1,j19:1,j20:1};
var PRESETS={'extra-01-hydration-serum':1,'extra-02-natural-glow':1,'extra-03-botanical-apothecary':1,'extra-04-calm-treatment-room':1,'extra-05-peptide-wellness':1,'extra-06-calm-aftercare':1};
function img(a){var c=a&&a.customImage;if(typeof c==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(c))return c;
  var pc=a&&a.cover;if(pc&&PRESETS[pc])return '../assets/img/journal/'+pc+'.jpg?v=p20';
  var id=String(a&&a.id||'');return '../assets/img/journal/'+(COVERS[id]?id:'cover')+'.jpg?v=p20'}
function idx(a,all){for(var i=0;i<all.length;i++)if(all[i].id===a.id)return i;return 0}
function no(a,all){var i=idx(a,all);return String(i+1).padStart(2,'0')}
function embed(u){var m;
  if((m=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/)))return 'https://www.youtube.com/embed/'+m[1];
  if((m=u.match(/vimeo\.com\/(\d+)/)))return 'https://player.vimeo.com/video/'+m[1];
  return ''}

/* ---------- Treatment Area Map (portrait coordinates on the 900x900 face-map.jpg) ---------- */
var AREAS=[
  ['forehead','Forehead lines',150,70,76,58,'end'],
  ['glabella','11s (glabella)',150,94,224,78,'start'],
  ['crows','Crow’s feet',100,108,68,108,'end'],
  ['crows2','',200,108,0,0,''],
  ['bunny','Bunny lines',150,118,224,118,'start'],
  ['lipflip','Lip flip',150,149,224,154,'start'],
  ['masseter','Masseter',110,152,68,158,'end'],
  ['masseter2','',190,152,0,0,''],
  ['neck','Neck bands',150,220,76,220,'end']
];
var AREA_INFO=[
  ['forehead','Forehead lines','Horizontal lines across the forehead that appear when you raise your brows.'],
  ['glabella','11s (glabella)','Vertical frown lines between the eyebrows, often treated together with the forehead.'],
  ['crows','Crow’s feet','Fine lines that fan out from the outer corners of the eyes, often seen when smiling.'],
  ['bunny','Bunny lines','Lines on the sides of the nose that can appear when you scrunch it.'],
  ['lipflip','Lip flip','A small amount of neuromodulator that gently rolls the upper lip outward.'],
  ['masseter','Masseter','The jaw muscle, treated to ease jaw tension or soften a square jawline.'],
  ['neck','Neck bands','Vertical bands in the neck that can be softened with careful placement.']
];
function faceMap(sfx){
  sfx=sfx||'';
  var dots=AREAS.map(function(a){
    var main=a[0].replace('2','');
    var line=a[1]?'<line x1="'+a[2]+'" y1="'+a[3]+'" x2="'+(a[6]==='end'?a[4]+6:a[4]-6)+'" y2="'+a[5]+'"/>':'';
    var lbl=a[1]?'<text x="'+a[4]+'" y="'+(a[5]+3.5)+'" text-anchor="'+a[6]+'">'+esc(a[1])+'</text>':'';
    return '<g class="fm-dot" data-area="'+main+'" tabindex="0" role="button" aria-label="'+esc(a[1]||main)+'">'+line+'<circle cx="'+a[2]+'" cy="'+a[3]+'" r="8.5" class="fm-halo"/><circle cx="'+a[2]+'" cy="'+a[3]+'" r="4.2" class="fm-core"/>'+lbl+'</g>';
  }).join('');
  var pills=AREA_INFO.map(function(a){return '<button type="button" class="fm-pill'+(a[0]==='forehead'?' on':'')+'" data-area="'+a[0]+'" aria-pressed="'+(a[0]==='forehead')+'"><i></i><span>'+esc(a[1])+'</span></button>'}).join('');
  return '<div class="fmap" id="fmap'+sfx+'" data-sel="forehead"><div class="fmap-art"><svg viewBox="0 0 300 300" role="img" aria-label="Treatment area map on an editorial portrait illustration">'+
   '<image href="../assets/img/face-map.jpg" x="0" y="0" width="300" height="300" preserveAspectRatio="xMidYMid meet"/>'+
   dots+'</svg></div>'+
   '<div class="fmap-side"><div class="fm-pills">'+pills+'</div>'+
   '<div class="fm-detail" aria-live="polite"><span class="jk">Selected area</span><h3></h3><p></p><a class="jlink" href="../book/?service=consult">Book consultation <span>→</span></a></div></div></div>'}
function bindMap(sfx){
  var m=document.getElementById('fmap'+(sfx||''));if(!m)return;
  function paint(a){m.querySelectorAll('[data-area]').forEach(function(x){x.classList.toggle('on',x.dataset.area===a)})}
  function select(a){m.dataset.sel=a;paint(a);
    var info=AREA_INFO.filter(function(x){return x[0]===a})[0];if(!info)return;
    m.querySelectorAll('.fm-pill').forEach(function(p){p.setAttribute('aria-pressed',p.dataset.area===a)});
    var d=m.querySelector('.fm-detail');d.querySelector('h3').textContent=info[1];d.querySelector('p').textContent=info[2];
    d.classList.remove('swap');void d.offsetWidth;d.classList.add('swap');}
  m.querySelectorAll('[data-area]').forEach(function(x){
    x.addEventListener('mouseenter',function(){paint(x.dataset.area)});
    x.addEventListener('focus',function(){select(x.dataset.area)});
    x.addEventListener('click',function(){select(x.dataset.area)});
    x.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();select(x.dataset.area)}});
  });
  m.addEventListener('mouseleave',function(){paint(m.dataset.sel)});
  select('forehead');
}
function mapSection(sfx){
  return '<section class="wrap jmap"><div class="jmap-card"><div class="jmap-head"><span class="jk">Visual guide</span><h2>Treatment Area Map</h2><p>Tap an area to see what it addresses.</p></div>'+faceMap(sfx)+'</div></section>'}

/* ---------- Index ---------- */
function tools(all){
  var cats=[['all','All']].concat(C.JCATS);
  TOOLS.innerHTML='<div class="wrap jtools-in"><div class="jpills" id="jrFilters" role="tablist">'+cats.map(function(c){
    var n=c[0]==='all'?all.length:all.filter(function(a){return a.cat===c[0]}).length;
    return '<button type="button" role="tab" class="jp'+(cur===c[0]?' on':'')+'" data-c="'+c[0]+'" aria-selected="'+(cur===c[0])+'">'+esc(c[1])+'<small>'+n+'</small></button>'}).join('')+'</div>'+
    '<label class="jsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input type="search" id="jrSearch" placeholder="Search guides" aria-label="Search guides" autocomplete="off" value="'+esc(term)+'"><button type="button" class="jsearch-x" id="jrClear" aria-label="Clear search"'+(term?'':' hidden')+'>×</button></label></div>';
  TOOLS.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){cur=b.dataset.c;paintTools();results(true)}});
  var inp=document.getElementById('jrSearch');
  inp.addEventListener('input',function(){term=inp.value;document.getElementById('jrClear').hidden=!term;results(false)});
  document.getElementById('jrClear').onclick=function(){term='';inp.value='';this.hidden=true;results(false);inp.focus()};
}
function paintTools(){TOOLS.querySelectorAll('[data-c]').forEach(function(b){var on=b.dataset.c===cur;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)})}
function card(a,all){
  return '<a class="jc" href="?a='+esc(a.id)+'"><div class="jc-ph"><img src="'+img(a)+'" alt="" loading="lazy">'+(a.videoOn?'<span class="jc-vid">▶ Video</span>':'')+'</div>'+
   '<div class="jc-bd"><div class="jc-meta"><span class="jk">'+esc(catName(a.cat))+'</span><span class="jc-dot">·</span><span class="jc-time">'+esc(a.read||3)+' min read</span></div>'+
   '<h3>'+esc(a.title)+'</h3><p>'+esc(a.summary||'')+'</p><span class="jlink">Read <span>→</span></span></div></a>'}
function featured(a){
  return '<section class="wrap jfeat-wrap"><a class="jfeat" href="?a='+esc(a.id)+'"><div class="jfeat-ph"><img src="'+img(a)+'" alt=""></div>'+
   '<div class="jfeat-bd"><span class="jk">Featured guide · '+esc(catName(a.cat))+'</span><h2>'+esc(a.title)+'</h2><p>'+esc(a.summary||'')+'</p>'+
   '<div class="jfeat-foot"><span class="jpill">'+esc(a.read||3)+' min read</span><span class="jlink">Read guide <span>→</span></span></div></div></a></section>'}
function matches(a){
  if(cur!=='all'&&a.cat!==cur)return false;
  if(!term)return true;
  var t=term.toLowerCase();
  return (a.title+' '+(a.summary||'')+' '+catName(a.cat)).toLowerCase().indexOf(t)>-1}
function results(animate){
  var all=pub(),filtered=cur!=='all'||!!term;
  var box=document.getElementById('jrResults');
  var h='';
  if(!filtered){if(all[0])h+=featured(all[0]);}
  var list=all.filter(matches);
  if(!filtered)list=list.slice(1);
  h+='<section class="wrap jlist">';
  if(filtered){
    h+='<div class="jlist-head"><h2>'+(cur==='all'?'Search results':esc(catName(cur)))+'</h2><span class="jcount">'+list.length+' guide'+(list.length===1?'':'s')+'</span><button type="button" class="jreset" id="jrReset">Show all</button></div>';
  }else{
    h+='<div class="jlist-head"><span class="jk">All guides</span><h2>Latest in the Journal</h2><span class="jcount">'+(all.length-1)+' more guides</span></div>';
  }
  h+=list.length?'<div class="jgrid">'+list.map(function(a){return card(a,all)}).join('')+'</div>':'<div class="jempty"><p>No guides match that search.</p><button type="button" class="jreset" id="jrReset">Show all guides</button></div>';
  h+='</section>';
  box.innerHTML=h;
  if(animate){box.classList.remove('jin');void box.offsetWidth;box.classList.add('jin')}
  var rs=box.querySelector('#jrReset');if(rs)rs.onclick=function(){cur='all';term='';var i=document.getElementById('jrSearch');if(i){i.value='';document.getElementById('jrClear').hidden=true}paintTools();results(true)};
}
function index(){
  var all=pub();
  document.body.classList.remove('jr-reading');
  MAST.hidden=false;TOOLS.hidden=false;if(DUAL)DUAL.hidden=false;
  tools(all);
  R.innerHTML='<div id="jrResults"></div>'+mapSection('');
  results(false);bindMap('');
}

/* ---------- Reader ---------- */
function article(a){
  var all=pub(),i=idx(a,all);
  var same=all.filter(function(x){return x.id!==a.id&&x.cat===a.cat}),rest=all.filter(function(x){return x.id!==a.id&&x.cat!==a.cat});
  var more=same.concat(rest.slice(i).concat(rest.slice(0,i))).slice(0,2);
  var vid='';
  if(a.videoOn){var e=a.video?embed(String(a.video)):'';
    vid=e?'<div class="pf-embed ja-vid"><iframe src="'+esc(e)+'" allow="fullscreen; picture-in-picture" allowfullscreen title="'+esc(a.title)+'"></iframe></div>':(a.video&&/\.(mp4|webm|mov)(\?|$)/i.test(a.video)?'<div class="pf-embed ja-vid"><video src="'+esc(a.video)+'" controls playsinline></video></div>':'<div class="vid-slot ja-vid"><img src="'+img(a)+'" alt=""><span class="pf-soon">Video walkthrough coming soon</span></div>')}
  MAST.hidden=true;TOOLS.hidden=true;if(DUAL)DUAL.hidden=true;
  document.body.classList.add('jr-reading');
  var h='<div class="jprog" aria-hidden="true"><i id="jrProg"></i></div>'+
   '<article class="ja" id="jrArt"><div class="wrap ja-top"><a class="ja-back" href="./">← All guides</a><span class="ja-no">Guide '+no(a,all)+' / '+String(all.length).padStart(2,'0')+'</span></div>'+
   '<header class="wrap ja-head"><div class="ja-meta"><span class="jk">'+esc(catName(a.cat))+'</span><span class="jpill">'+esc(a.read||3)+' min read</span></div>'+
   '<h1>'+esc(a.title)+'</h1>'+(a.summary?'<p class="ja-deck">'+esc(a.summary)+'</p>':'')+
   '<div class="ja-by"><img src="../assets/img/butterfly.png" alt=""><span>By Tam &amp; Rory Skopek, NP</span></div></header>'+
   '<div class="wrap ja-hero"><img src="'+img(a)+'" alt=""></div>'+
   '<div class="wrap ja-col">'+vid+
   ((a.takeaways||[]).length?'<aside class="ja-keys"><span class="jk">Key points</span><ul>'+a.takeaways.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></aside>':'')+
   (a.id==='j2'?'<div class="ja-map">'+faceMap('A')+'</div>':'')+
   '<div class="ja-body">'+(a.body||[]).map(function(s){return '<h2>'+esc(s[0])+'</h2><p>'+esc(s[1])+'</p>'}).join('')+'</div>'+
   ((a.faq||[]).length?'<section class="ja-faq"><span class="jk">Common questions</span>'+a.faq.map(function(f){return '<details open><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('')+'</section>':'')+
   '<div class="ja-review"><img src="../assets/img/butterfly.png" alt=""><div><b>Reviewed by Tam &amp; Rory Skopek, NP</b><span>Monarch Astoria Aesthetics · La Mesa</span></div></div>'+
   '<section class="ja-cta"><img class="ja-cta-bf" src="../assets/img/butterfly.png" alt=""><h2>Book a consultation</h2><p>Talk through your goals with Tam or Rory.</p><div class="ja-cta-acts">'+
   (a.cta!=='treatment'?'<a class="btn btn-gold" href="../book/?service=consult">Book a Consultation →</a>':'')+(a.cta!=='consult'?'<a class="btn ja-ghost" href="../book/?service=botox">Book with Tam or Rory →</a>':'')+'</div></section>'+
   '</div>'+
   (more.length?'<section class="wrap ja-more"><div class="jlist-head"><span class="jk">Keep reading</span><h2>Continue reading</h2></div><div class="ja-more-grid">'+more.map(function(m){return card(m,all)}).join('')+'</div></section>':'')+
   '</article>';
  R.innerHTML=h;bindMap('A');
  document.title=a.title+' · The Monarch Journal';
  var bar=document.getElementById('jrProg'),art=document.getElementById('jrArt');
  function prog(){var top=art.offsetTop,total=art.offsetHeight-window.innerHeight+top;var p=total>0?(window.scrollY)/total:1;bar.style.width=Math.max(0,Math.min(1,p))*100+'%'}
  window.addEventListener('scroll',prog,{passive:true});window.addEventListener('resize',prog);prog();
  window.scrollTo(0,0);
}
var a=aid?pub().filter(function(x){return x.id===aid})[0]:null;
if(a)article(a);else index();
window.addEventListener('popstate',function(){location.reload()});
})();

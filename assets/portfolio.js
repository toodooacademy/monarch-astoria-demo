(function(){
'use strict';
var C=MA.c,G=document.getElementById('pfGrid'),F=document.getElementById('pfFilters'),cur='all';
function esc(s){return MA.x.esc(s)}
function catName(id){for(var i=0;i<C.CATS.length;i++)if(C.CATS[i][0]===id)return C.CATS[i][1];return id}
var PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
function embed(u){var m;
  if((m=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/)))return 'https://www.youtube.com/embed/'+m[1]+'?autoplay=1';
  if((m=u.match(/vimeo\.com\/(\d+)/)))return 'https://player.vimeo.com/video/'+m[1]+'?autoplay=1';
  return ''}
function render(){
  var items=C.portfolio().filter(function(p){return p.visible!==false});
  F.innerHTML=[['all','All']].concat(C.CATS).map(function(c){return '<button type="button" class="fp'+(cur===c[0]?' on':'')+'" data-c="'+c[0]+'">'+esc(c[1])+'</button>'}).join('');
  var list=items.filter(function(p){return cur==='all'||p.cat===cur});
  G.innerHTML=list.map(function(p){return '<article class="pf-card" data-id="'+esc(p.id)+'"><button type="button" class="pf-frame" data-play="'+esc(p.id)+'" aria-label="Play '+esc(p.title)+'"><img src="../assets/img/'+esc(p.img||'consult')+'.jpg" alt="'+esc(p.title)+'" loading="lazy"><span class="pf-play">'+PLAY+'</span>'+(p.duration?'<span class="pf-dur">'+esc(p.duration)+'</span>':'')+'<span class="pf-badge">'+esc(catName(p.cat))+'</span></button>'+
    '<div class="pf-bd"><h3>'+esc(p.title)+'</h3>'+(p.caption?'<p>'+esc(p.caption)+'</p>':'')+(p.outcome?'<div class="pf-out"><span>✦</span>'+esc(p.outcome)+'</div>':'')+'</div></article>'}).join('')||'<div class="empty">More videos coming soon.</div>';
  F.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){cur=b.dataset.c;render()}});
  G.querySelectorAll('[data-play]').forEach(function(b){b.onclick=function(){open(b.dataset.play)}});
}
function open(id){var p=C.portfolio().filter(function(x){return x.id===id})[0];if(!p)return;
  var m=document.getElementById('pfModal');if(!m){m=document.createElement('div');m.id='pfModal';m.className='fm-modal';document.body.appendChild(m);m.addEventListener('click',function(e){if(e.target===m||e.target.closest('[data-close]'))close()})}
  var e=p.video?embed(String(p.video)):'';
  var media=e?'<div class="pf-embed"><iframe src="'+esc(e)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="'+esc(p.title)+'"></iframe></div>':(p.video&&/\.(mp4|webm|mov)(\?|$)/i.test(p.video)?'<div class="pf-embed"><video src="'+esc(p.video)+'" controls autoplay playsinline></video></div>':'<div class="pf-embed still"><img src="../assets/img/'+esc(p.img||'consult')+'.jpg" alt="'+esc(p.title)+'"><span class="pf-soon">Video coming soon</span></div>');
  m.innerHTML='<div class="fm-card pf-modal"><button type="button" class="fm-x" data-close aria-label="Close">×</button>'+media+'<div class="pf-mbody"><span class="pf-badge in">'+esc(catName(p.cat))+'</span><h2>'+esc(p.title)+'</h2>'+(p.caption?'<p>'+esc(p.caption)+'</p>':'')+(p.outcome?'<div class="pf-out"><span>✦</span>'+esc(p.outcome)+'</div>':'')+'<div class="pf-macts"><a class="btn btn-ghost" href="../book/?service=consult">Book a Consultation</a><a class="btn btn-gold" href="../book/?service=botox">Book Your Treatment</a></div></div></div>';
  m.classList.add('open');document.body.classList.add('fm-open');}
function close(){var m=document.getElementById('pfModal');if(m){m.classList.remove('open');m.innerHTML='';document.body.classList.remove('fm-open')}}
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
render();
window.addEventListener('storage',render);
})();

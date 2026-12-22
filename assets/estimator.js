/* Monarch Astoria: Botox unit calculator popup modal, first-timer FAQ accordion, booking estimate handoff */
(function(){
'use strict';
var AREAS=[
 {id:'forehead',name:'Forehead Lines',lo:10,hi:20,ic:'<path d="M4 8c5-3 11-3 16 0M4 12c5-3 11-3 16 0M4 16c5-3 11-3 16 0"/>'},
 {id:'glabella',name:'Frown Lines / 11s',lo:15,hi:25,ic:'<path d="M9 5v14M15 5v14"/>'},
 {id:'crows',name:"Crow's Feet",lo:12,hi:24,ic:'<path d="M5 12h6M11 12l6-6M11 12h8M11 12l6 6"/>'},
 {id:'brow',name:'Brow Lift',lo:4,hi:8,ic:'<path d="M4 14c3-5 13-5 16 0M12 9V4M9 6l3-3 3 3"/>'},
 {id:'lipflip',name:'Lip Flip',lo:4,hi:6,ic:'<path d="M3 12c3-3 6-3 9 0 3-3 6-3 9 0-3 4-6 5-9 5s-6-1-9-5zM12 5v4M10 7l2 2 2-2"/>'},
 {id:'bunny',name:'Bunny Lines',lo:4,hi:8,ic:'<path d="M12 4v9M9 15c-2 1-4 1-5-1M15 15c2 1 4 1 5-1M10 17h4"/>'},
 {id:'chin',name:'Chin Dimpling',lo:4,hi:6,ic:'<circle cx="12" cy="13" r="7"/><path d="M10 13h.01M14 13h.01M11 16h2"/>'},
 {id:'masseter',name:'Masseter / Jawline',lo:20,hi:40,ic:'<path d="M6 4v7a6 6 0 0 0 12 0V4M9 12h6"/>'}
];
var MED='Typical ranges for planning — Tam or Rory, NP will personalize your exact dosing in person.';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function byId(id){for(var i=0;i<AREAS.length;i++)if(AREAS[i].id===id)return AREAS[i];return null}
function totals(ids){var lo=0,hi=0;ids.forEach(function(id){var a=byId(id);if(a){lo+=a.lo;hi+=a.hi}});return {lo:lo,hi:hi}}
var CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';

/* estimator: compact inline launcher + light-mode popup modal */
var mounts=document.querySelectorAll('[data-bx-estimator]');
if(mounts.length){
  var base=mounts[0].getAttribute('data-book')||'book/';
  var sel=[];

  var modal=document.createElement('div');
  modal.className='bx-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','bxModalTitle');
  modal.hidden=true;
  modal.innerHTML=
    '<div class="bx-modal-bg" data-bx-close></div>'+
    '<div class="bx-modal-sheet">'+
      '<div class="bx-modal-hd">'+
        '<div><span class="bx-modal-eyebrow">Botox Unit Calculator</span><h3 id="bxModalTitle">Plan your Botox, area by area.</h3></div>'+
        '<button type="button" class="bx-modal-x" data-bx-close aria-label="Close calculator">×</button>'+
      '</div>'+
      '<div class="bx-modal-body">'+
        '<div class="bx-areas" role="group" aria-label="Treatment areas">'+
          AREAS.map(function(a){return '<button type="button" class="bx-area" data-a="'+a.id+'" aria-pressed="false"><span class="bx-ck" aria-hidden="true">'+CK+'</span><span class="bx-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+a.ic+'</svg></span><b>'+esc(a.name)+'</b><small>'+a.lo+'–'+a.hi+' units</small></button>'}).join('')+
        '</div>'+
        '<div class="bx-chips" data-chips></div>'+
        '<div class="bx-price"><b>Transparent pricing</b>Your exact cost is explained at your consultation, before anything begins.</div>'+
        '<p class="bx-med">'+esc(MED)+'</p>'+
      '</div>'+
      '<div class="bx-modal-ft" aria-live="polite">'+
        '<div class="bx-ft-tot"><span>Estimated units</span><b data-units>— <small>units</small></b></div>'+
        '<div class="bx-ft-act">'+
          '<button type="button" class="bx-reset" data-reset hidden>Clear</button>'+
          '<a class="btn btn-gold" data-book-btn href="'+base+'?service=botox" aria-disabled="true">Book This Estimate</a>'+
        '</div>'+
      '</div>'+
    '</div>';
  document.body.appendChild(modal);

  mounts.forEach(function(root){
    var rBase=root.getAttribute('data-book')||base;
    root.innerHTML=
      '<div class="bx-launch">'+
        '<div class="bx-launch-copy">'+
          '<div class="bx-launch-tags"><span>Forehead</span><span>Frown Lines / 11s</span><span>Crow’s Feet</span><span>Lip Flip</span><span>Masseter &amp; more</span></div>'+
          '<p class="bx-launch-status" data-launch-status>Pick the areas you’d like to soften to see your personalized unit range.</p>'+
        '</div>'+
        '<div class="bx-launch-act">'+
          '<button type="button" class="btn btn-gold" data-bx-open data-book="'+esc(rBase)+'">Open Botox Calculator</button>'+
        '</div>'+
      '</div>';
  });

  var chips=modal.querySelector('[data-chips]'),units=modal.querySelector('[data-units]'),btn=modal.querySelector('[data-book-btn]'),reset=modal.querySelector('[data-reset]');
  var activeBase=base;

  function paint(){
    modal.querySelectorAll('.bx-area').forEach(function(b){b.setAttribute('aria-pressed',sel.indexOf(b.dataset.a)>=0?'true':'false')});
    var statusText='Pick the areas you’d like to soften to see your personalized unit range.';
    var btnLabel='Open Botox Calculator';
    if(!sel.length){
      chips.innerHTML='<span class="bx-empty">Tap any area above to build your estimate.</span>';
      units.innerHTML='— <small>units</small>';
      btn.setAttribute('aria-disabled','true');
      btn.href=activeBase+'?service=botox';
      reset.hidden=true;
    }else{
      chips.innerHTML=sel.map(function(id){var a=byId(id);return '<span class="bx-chip">'+esc(a.name)+'<button type="button" data-rm="'+id+'" aria-label="Remove '+esc(a.name)+'">×</button></span>'}).join('');
      var t=totals(sel);
      units.innerHTML=t.lo+'–'+t.hi+' <small>units</small>';
      btn.removeAttribute('aria-disabled');
      btn.href=activeBase+'?service=botox&estimate='+encodeURIComponent(sel.join(','))+'&units='+t.lo+'-'+t.hi;
      reset.hidden=false;
      statusText='Selected '+sel.length+(sel.length===1?' area':' areas')+' · about '+t.lo+'–'+t.hi+' units';
      btnLabel='Edit Estimate ('+t.lo+'–'+t.hi+' units)';
    }
    mounts.forEach(function(root){
      var st=root.querySelector('[data-launch-status]');if(st)st.textContent=statusText;
      var ob=root.querySelector('[data-bx-open]');if(ob)ob.textContent=btnLabel;
    });
  }

  function openModal(customBase){
    if(customBase)activeBase=customBase;
    paint();
    modal.hidden=false;
    document.body.classList.add('bx-modal-open');
    var x=modal.querySelector('.bx-modal-x');if(x)x.focus();
  }
  function closeModal(){
    modal.hidden=true;
    document.body.classList.remove('bx-modal-open');
  }
  function toggle(id){
    var i=sel.indexOf(id);
    if(i>=0)sel.splice(i,1);else if(byId(id))sel.push(id);
    sel=AREAS.map(function(a){return a.id}).filter(function(x){return sel.indexOf(x)>=0});
    paint();
  }

  document.addEventListener('click',function(e){
    var op=e.target.closest('[data-bx-open]');
    if(op){e.preventDefault();openModal(op.getAttribute('data-book'));return}
    var lk=e.target.closest('a[href="#botox-estimator"]');
    if(lk){e.preventDefault();openModal(base);return}
  });
  modal.addEventListener('click',function(e){
    if(e.target.closest('[data-bx-close]')){closeModal();return}
    var rm=e.target.closest('[data-rm]');if(rm){toggle(rm.dataset.rm);return}
    var b=e.target.closest('.bx-area');if(b){toggle(b.dataset.a);return}
    if(e.target.closest('[data-reset]')){sel=[];paint()}
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!modal.hidden)closeModal();
  });
  paint();
}

/* FAQ accordion */
document.querySelectorAll('.bx-faq .bx-qb').forEach(function(b){
  b.addEventListener('click',function(){
    var item=b.closest('.bx-q'),open=b.getAttribute('aria-expanded')==='true';
    b.setAttribute('aria-expanded',open?'false':'true');item.classList.toggle('open',!open);
    var p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.setAttribute('aria-hidden',open?'true':'false');
  });
});

/* booking: read ?estimate= */
var BV=document.getElementById('bkView');
if(BV){
  var sp=new URLSearchParams(location.search),raw=sp.get('estimate');
  if(raw){
    var ids=[];raw.split(/[,+|;]/).forEach(function(v){v=v.trim().toLowerCase();if(byId(v)&&ids.indexOf(v)<0)ids.push(v)});
    if(ids.length){
      var t=totals(ids),names=ids.map(function(id){return byId(id).name});
      var noteText='Botox estimate: '+names.join(', ')+' · about '+t.lo+'–'+t.hi+' units';
      var SYR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2l4 4M17 7l3-3M19 9L9 19l-4 1 1-4L16 6zM14 8l2 2M11 11l2 2"/></svg>';
      var banner='<div class="bx-bk" id="bxEstBanner" role="status"><span class="ic" aria-hidden="true">'+SYR+'</span><div><b>Your Botox estimate · about '+t.lo+'–'+t.hi+' units</b><div class="chips">'+names.map(function(n){return '<span>'+esc(n)+'</span>'}).join('')+'</div><small>Botox is selected for your visit and your estimate is added to your notes. '+esc(MED)+'</small></div></div>';
      var mini='<div class="bx-bk bx-bk-mini" id="bxEstMini"><span class="ic" aria-hidden="true">'+SYR+'</span><div><b>Botox estimate · about '+t.lo+'–'+t.hi+' units</b><div class="chips">'+names.map(function(n){return '<span>'+esc(n)+'</span>'}).join('')+'</div><small>Shared with your provider in your visit notes.</small></div></div>';
      var touched=false;
      BV.addEventListener('input',function(e){if(e.target&&e.target.id==='b-note')touched=true});
      var busy=false;
      function apply(){
        if(busy)return;busy=true;
        try{
          var step=document.getElementById('bkStep'),lbl=step?step.textContent:'';
          var old=document.getElementById('bxEstBanner'),oldm=document.getElementById('bxEstMini');
          if(lbl.indexOf('1 of')===0){
            var ta=document.getElementById('b-note');
            if(ta&&!touched&&!ta.value.trim()){ta.value=noteText}
            if(!old){var h=BV.querySelector('.bk-h');if(h&&h.parentNode===BV)BV.insertBefore(tpl(banner),(h.nextElementSibling&&h.nextElementSibling.classList.contains('bk-sub'))?h.nextElementSibling.nextSibling:h.nextSibling);else if(h)h.insertAdjacentElement('afterend',tpl(banner));else BV.insertBefore(tpl(banner),BV.firstChild)}
            if(oldm)oldm.remove();
          }else if(lbl.indexOf('3 of')===0){
            if(old)old.remove();
            if(!oldm){var rs=BV.querySelector('.rv-strip');if(rs)rs.insertAdjacentElement('afterend',tpl(mini))}
          }else{if(old)old.remove();if(oldm)oldm.remove()}
        }finally{busy=false}
      }
      function tpl(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
      new MutationObserver(apply).observe(BV,{childList:true,subtree:true});
      apply();
    }
  }
}
})();

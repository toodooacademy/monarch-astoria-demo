(function(){
  var KEY='ma_demo_v1';
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}
  window.MA={load:load,save:save,KEY:KEY};
  // visit log (this browser only, feeds owner dashboard)
  try{
    var d=load();d.visits=d.visits||[];
    var sid=sessionStorage.getItem('ma_sid');
    if(!sid){sid=Math.random().toString(36).slice(2,10);sessionStorage.setItem('ma_sid',sid)}
    var page=location.pathname.replace(/^.*monarch-astoria-demo/,'')||'/';
    if(page.indexOf('/admin')!==0){
      d.visits.push({t:Date.now(),s:sid,p:page,ref:document.referrer?'link':'direct',m:window.innerWidth<760?'mobile':'desktop'});
      if(d.visits.length>500)d.visits=d.visits.slice(-500);
      save(d);
    }
  }catch(e){}
  // menu
  var mb=document.querySelector('.menu-btn'),dr=document.querySelector('.drawer');
  if(mb&&dr){mb.addEventListener('click',function(){var o=dr.classList.toggle('open');mb.setAttribute('aria-expanded',o?'true':'false')})}
  // reveal
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(el){io.observe(el)});
  }else{els.forEach(function(el){el.classList.add('in')})}
  // sticky book bar
  var bb=document.querySelector('.bookbar');
  if(bb){var onS=function(){bb.classList.toggle('show',window.scrollY>420)};window.addEventListener('scroll',onS,{passive:true});onS()}
  // contact form -> lead inbox
  var f=document.getElementById('leadForm');
  if(f){f.addEventListener('submit',function(ev){
    ev.preventDefault();var ok=true;
    ['name','contact'].forEach(function(n){var fl=f.querySelector('[name='+n+']');var w=fl.closest('.field');var bad=!fl.value.trim();if(n==='contact'&&!bad){bad=!/@|\d{7,}/.test(fl.value.replace(/[^\d@a-z.]/gi,''))}w.classList.toggle('bad',bad);if(bad)ok=false});
    if(!ok)return;
    var d=load();d.leads=d.leads||[];
    d.leads.unshift({id:'L'+Date.now(),t:Date.now(),name:f.name.value.trim(),contact:f.contact.value.trim(),topic:f.topic.value,msg:f.msg.value.trim(),status:'new',src:'Contact form'});
    save(d);f.reset();var k=document.getElementById('leadOk');k.classList.add('show');
  })}
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
})();

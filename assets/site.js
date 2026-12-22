(function(){
  var KEY='ma_demo_v1';
  function isObj(x){return !!x&&typeof x==='object'&&!Array.isArray(x)}
  // Repair malformed saved data (e.g. older visits that stored the wrong shape) so pages never render blank.
  // Performance: reuse the parsed store while the saved JSON is unchanged, so renders that read
  // data per row (52+ bookings) don't re-parse and re-repair ~44 KB of JSON hundreds of times.
  // Callers share the cached object (every caller treats load() as read, then writes through MA.save).
  // The cache is keyed on the raw stored string, so any write to this key refreshes it on the next read.
  var _raw, _parsed, _has=false;
  function load(){var raw=null;try{raw=localStorage.getItem(KEY)}catch(e){raw=null}
    if(_has&&raw===_raw)return _parsed;
    var d=parseStore(raw);
    _raw=raw;_parsed=d;_has=true;return d}
  function parseStore(raw){var d;try{d=JSON.parse(raw)}catch(e){d=null}
    if(!isObj(d))d={};
    ['bookings','leads','dropped','visits','capLeads','promoClaims','reviewClaims','reminderLog'].forEach(function(k){
      if(d[k]==null)return;
      if(!Array.isArray(d[k]))d[k]=isObj(d[k])?Object.keys(d[k]).map(function(x){return d[k][x]}):[];
      d[k]=d[k].filter(isObj)});
    ['profiles','crmClients','settings'].forEach(function(k){if(d[k]!=null&&!isObj(d[k]))d[k]={}});
    if(isObj(d.profiles))Object.keys(d.profiles).forEach(function(k){if(!isObj(d.profiles[k]))delete d.profiles[k]});
    if(isObj(d.crmClients))Object.keys(d.crmClients).forEach(function(k){if(!isObj(d.crmClients[k]))delete d.crmClients[k]});
    return d}
  function save(d){try{var s=JSON.stringify(d);localStorage.setItem(KEY,s);_raw=s;_parsed=d;_has=true}catch(e){_has=false}}
  window.MA={load:load,save:save,KEY:KEY};
  // visit log handled once, with source attribution, in client.js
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

  // ---- owner settings (treatments & hours), shared by the site, booking and owner backend ----
  var DEF_SERVICES=[
    {id:'botox',name:'Botox',sub:'Wrinkle relaxer',ic:'syringe',note:''},
    {id:'filler',name:'Filler',sub:'Dermal filler',ic:'drop',note:'Same-day treatment may be available'},
    {id:'peel',name:'Chemical Peel',sub:'VI Peel',ic:'sparkle',note:''},
    {id:'weight',name:'Weight Management',sub:'Medical program',ic:'heart',note:'Initial weight management consultation: coming soon'},
    {id:'skin',name:'Skin & Peptides',sub:'Prescriptive skin care',ic:'leaf',note:''}];
  var DEF_HOURS={days:[false,true,false,false,false,true,false],fourthSat:true,start:'09:00',end:'15:00',slot:30,closed:[]};
  var DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function clone(o){return JSON.parse(JSON.stringify(o))}
  function services(){var d=load(),sv=d.settings&&d.settings.services;return (sv&&sv.length)?clone(sv):clone(DEF_SERVICES)}
  function hours(){var d=load(),h=d.settings&&d.settings.hours;return Object.assign(clone(DEF_HOURS),h?clone(h):{})}
  function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function isOpenDay(d,H){H=H||hours();if((H.closed||[]).indexOf(ymd(d))>=0)return false;var w=d.getDay();
    if(w===6&&H.fourthSat){var n=d.getDate();if(n>=22&&n<=28)return true}
    return !!H.days[w]}
  function t12(t){var h=+t.slice(0,2),m=t.slice(3);return ((h+11)%12+1)+':'+m+(h<12?' AM':' PM')}
  function hoursLines(H){H=H||hours();var out=[],rng=t12(H.start)+' – '+t12(H.end);
    for(var w=0;w<7;w++){if(H.days[w])out.push([DN[w],rng])}
    if(H.fourthSat&&!H.days[6])out.push(['4th Saturday',rng]);
    return out}
  window.MA.settings={services:services,hours:hours,isOpenDay:isOpenDay,hoursLines:hoursLines,t12:t12,defaults:{services:DEF_SERVICES,hours:DEF_HOURS},days:DN,ymd:ymd};
  function applySettings(){
    var d=load();if(!d.settings)return;
    var H=hours(),L=hoursLines(H);
    document.querySelectorAll('h4').forEach(function(h4){if(h4.textContent.trim()!=='Hours')return;var box=h4.parentNode;
      var ps=[].slice.call(box.querySelectorAll(':scope > p'));ps.forEach(function(p){p.remove()});
      L.forEach(function(l){var p=document.createElement('p');p.textContent=l[0]+' · '+l[1];box.appendChild(p)});
      var q=document.createElement('p');q.textContent='By appointment only';box.appendChild(q)});
    document.querySelectorAll('.tile h3').forEach(function(h3){if(h3.textContent.trim()!=='Hours')return;var ul=h3.parentNode.querySelector('ul');if(!ul)return;
      ul.innerHTML=L.map(function(l){return '<li><span>'+l[0]+'</span><b>'+l[1]+'</b></li>'}).join('')});
    var sv=d.settings.services;if(sv&&sv.length){var by={};sv.forEach(function(s){by[s.id]=s});var DEF0=DEF_SERVICES;function by0(o){var t=o.textContent.trim();for(var i=0;i<DEF0.length;i++)if(DEF0[i].name===t)return by[DEF0[i].id];return null}
      document.querySelectorAll('a[href*="book/?service="]').forEach(function(a){var id=a.href.split('service=')[1].split('&')[0],s=by[id];if(!s)return;
        if(s.on===false){a.hidden=true;return}
        var h=a.querySelector('h3,h2');if(h&&h.tagName==='H3'&&a.classList.contains('card'))h.textContent=s.name;
        if(a.classList.contains('card')){var p=a.querySelector('p');if(p&&s.sub)p.textContent=s.sub}});
      sv.forEach(function(s){var blk=document.querySelector('.svc#'+s.id);if(!blk)return;if(s.on===false){blk.hidden=true;return}var h=blk.querySelector('h2');if(h&&s.name)h.textContent=s.name;var e=blk.querySelector('.eyebrow');if(e&&s.sub)e.textContent=s.sub});
      document.querySelectorAll('#leadForm select[name=topic] option').forEach(function(o){var s=by0(o);if(s&&s.on===false)o.remove()});
    }
  }
  try{applySettings()}catch(e){}
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
})();

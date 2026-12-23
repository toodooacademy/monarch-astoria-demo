/* Owner backend · Site & Pages: logo, logo link, clinic details, Front Page and every other page. Saves to localStorage "ma_site_content_v1"; assets/site-editor.js applies it on the live pages. */
(function(){
'use strict';
var S=window.MASite; if(!S)return;
var V=document.getElementById('view'); if(!V)return;
var TAB='sitepages', TITLE='Site & Pages';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(m,kind){var t=document.createElement('div');t.className='toast sp-toast'+(kind?' '+kind:'');t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2400)}
var ROOT='../';

/* ---------- defaults (the text/images exactly as the site was built) ---------- */
var DEF={
 brand:{name:'Monarch Astoria Aesthetics',address:'8055 La Mesa Blvd, Suite 101\nLa Mesa, CA 91942',phone:'',email:'info@monarchastoria.com',
  instagram:'https://www.instagram.com/tamskopek',instagramRory:'https://www.instagram.com/roryskopek',facebook:'https://www.facebook.com/profile.php?id=61593692842839',tagline:''},
 front:{heroEye:'La Mesa · Aesthetics & Wellness',heroH1a:'Refined results,',heroH1b:'naturally you.',
  heroSub:'We’ll listen to your goals, explain your options and costs, and help you choose what feels right for you.',
  heroBtn1:'Book now',heroBtn2:'Explore services',
  txEye:'Aesthetics, personalized',txH:'Treatments chosen for you.',
  apEye:'Our approach',apH:'Personal, not transactional.',apP1:'You’ll never be pressured into treatments, packages, or products you don’t need.',apP2:'Consultation and treatment can usually happen in the same visit.',
  teamEye:'Meet the team',teamH:'Two nurse practitioners. One shared passion.',
  tamName:'Tam Skopek',tamTitle:'FNP-C · FAMILY NURSE PRACTITIONER',tamBio:'Tam is a Family Nurse Practitioner with experience in both hospital and outpatient care. Alongside her work in family medicine, she brings a thoughtful, patient-centered approach to aesthetics at Monarch Astoria. She takes time to understand each person’s goals and favors treatments that help them feel confident while looking naturally like themselves.',
  roryName:'Rory Skopek',roryTitle:'FNP-C · FAMILY NURSE PRACTITIONER',roryBio:'Rory is a Family Nurse Practitioner with experience in hospital emergency medicine and outpatient family medicine. At Monarch Astoria, he brings a whole-person approach to care, taking time to understand each patient’s health, lifestyle, and goals. He believes in thoughtful, personalized care that helps people feel their best.',
  hubEye:'Explore',hubH:'See more, learn more.',
  revEye:'Google reviews',revH:'Loved by our clients.',
  faqEye:'First-time Botox & injectables',faqH:'Your questions, answered.',
  ctaH:'Ready when you are.',ctaBtn:'Reserve your consultation'},
 services:{eye:'',h1:'Thoughtful treatments. Natural-looking results.',sub:'Care centered around you.',btn:'Book a free consult',ctaH:'Pricing, explained at your consultation.',ctaSub:'Self-pay practice. You’ll know the cost before proceeding.',ctaBtn:'Book now'},
 about:{eye:'About us',h1:'Feel your best, still looking like you.',
  storyEye:'Our story',storyH:'Founded by Tam & Rory.',storyP:'Monarch Astoria was founded by Tam and Rory, two Family Nurse Practitioners who share a passion for helping people feel confident and cared for. Outside of work, we love exploring San Diego together.',
  philEye:'Our philosophy',philH:'Enhance, never change.',philP:'At Monarch Astoria, we believe aesthetic care should help you feel confident and comfortable in your own skin. We take time to listen, understand your goals, and recommend thoughtful treatments that enhance your natural features. Our aim is simple: to help you feel your best while still looking like you.',
  teamEye:'Meet the team',teamH:'Your providers.',
  tamName:'Tam Skopek',tamTitle:'FNP-C · FAMILY NURSE PRACTITIONER',tamBio:'Tam is a Family Nurse Practitioner with experience in both hospital and outpatient care. Alongside her work in family medicine, she brings a thoughtful, patient-centered approach to aesthetics at Monarch Astoria. She takes time to understand each person’s goals and favors treatments that help them feel confident while looking naturally like themselves.',
  roryName:'Rory Skopek',roryTitle:'FNP-C · FAMILY NURSE PRACTITIONER',roryBio:'Rory is a Family Nurse Practitioner with experience in hospital emergency medicine and outpatient family medicine. At Monarch Astoria, he brings a whole-person approach to care, taking time to understand each patient’s health, lifestyle, and goals. He believes in thoughtful, personalized care that helps people feel their best.',
  ctaH:'A refined approach begins with a conversation.',ctaBtn:'Book now'},
 portfolio:{eye:'Portfolio',h1:'See the care, up close.',sub:'',cta1H:'New to aesthetics?',cta1Btn:'Book a Consultation',cta2H:'Looking for an experienced NP?',cta2Btn:'Book Your Treatment'},
 journal:{eye:'Clinical Journal',h1:'The Journal',sub:'Botox & aesthetics, explained by nurse practitioners',cta1H:'New to this?',cta1Btn:'Book a Consultation →',cta2H:'Done this before?',cta2Btn:'Book with Tam or Rory →'},
 reviews:{eye:'Common questions',h1:'Honest answers, before you book.',sub:'',ctaH:'Still wondering?',ctaSub:'Send a question or book a free consult. We’ll talk it through.',ctaBtn:'Ask a question'},
 contact:{eye:'Location & hours',h1:'Ready when you are.',sub:'',askEye:'Ask a question',askH:'We’ll get back to you.',btn:'Send'},
 portal:{eye:'Client portal',h1:'Welcome back'},
 book:{eye:'Book a visit',h1:'Book your visit',sub:'Takes about a minute.'}
};
var IMGDEF={logo:'assets/img/logo-wordmark.png',logoHeader:'assets/img/butterfly.png',heroImg:'assets/img/hero-tam-rory.jpg',aboutImg:'assets/img/san-diego.jpg'};

/* field lists: [key,label,type] type: text | area */
var TEAM=[['tamName','Tam · Name','text'],['tamTitle','Tam · Title','text'],['tamBio','Tam · Bio','area'],['roryName','Rory · Name','text'],['roryTitle','Rory · Title','text'],['roryBio','Rory · Bio','area']];
var FRONT=[
 ['hero','Hero section',[['heroEye','Eyebrow','text'],['heroH1a','Main headline · line 1','text'],['heroH1b','Main headline · line 2 (gold italic)','text'],['heroSub','Subtitle','area'],['heroBtn1','Primary button text','text'],['heroBtn2','Secondary button text','text']], 'heroImg'],
 ['team','About & Providers',[['teamEye','Section eyebrow','text'],['teamH','Section heading','text']].concat(TEAM)],
 ['tx','Treatments intro',[['txEye','Eyebrow','text'],['txH','Heading','text']]],
 ['ap','Our approach',[['apEye','Eyebrow','text'],['apH','Heading','text'],['apP1','Paragraph 1','area'],['apP2','Paragraph 2','area']]],
 ['hub','Explore cards',[['hubEye','Eyebrow','text'],['hubH','Heading','text']]],
 ['rev','Reviews',[['revEye','Eyebrow','text'],['revH','Heading','text']]],
 ['faq','Questions',[['faqEye','Eyebrow','text'],['faqH','Heading','text']]],
 ['cta','Visit & booking call-to-action',[['ctaH','Heading','text'],['ctaBtn','Button text','text']]]
];
var PAGES=[
 ['services','Services','services/',[['eye','Page eyebrow (optional)','text'],['h1','Main heading','text'],['sub','Intro subtitle','area'],['btn','Treatment button text','text'],['ctaH','Pricing heading','text'],['ctaSub','Pricing text','area'],['ctaBtn','Pricing button text','text']]],
 ['about','About','about/',[['eye','Page eyebrow','text'],['h1','Main heading','text'],['storyEye','Our story · eyebrow','text'],['storyH','Our story · heading','text'],['storyP','Our story · text','area'],['philEye','Our philosophy · eyebrow','text'],['philH','Our philosophy · heading','text'],['philP','Our philosophy · text','area'],['teamEye','Team · eyebrow','text'],['teamH','Team · heading','text']].concat(TEAM).concat([['ctaH','Bottom call-to-action heading','text'],['ctaBtn','Bottom button text','text']]),'heroImg'],
 ['portfolio','Before & After Portfolio','portfolio/',[['eye','Page eyebrow','text'],['h1','Main heading','text'],['sub','Intro subtitle (optional)','area'],['cta1H','Left card heading','text'],['cta1Btn','Left card button text','text'],['cta2H','Right card heading','text'],['cta2Btn','Right card button text','text']]],
 ['journal','Journal','journal/',[['eye','Page eyebrow','text'],['h1','Main heading','text'],['sub','Intro subtitle','area'],['cta1H','Left card heading','text'],['cta1Btn','Left card button text','text'],['cta2H','Right card heading','text'],['cta2Btn','Right card button text','text']]],
 ['reviews','Questions','reviews/',[['eye','Page eyebrow','text'],['h1','Main heading','text'],['sub','Intro subtitle (optional)','area'],['ctaH','Bottom heading','text'],['ctaSub','Bottom text','area'],['ctaBtn','Bottom button text','text']]],
 ['contact','Contact & Location','contact/',[['eye','Page eyebrow','text'],['h1','Main heading','text'],['sub','Intro subtitle (optional)','area'],['askEye','Ask a question · eyebrow','text'],['askH','Ask a question · heading','text'],['btn','Send button text','text']]],
 ['book','Booking','book/',[['eye','Step eyebrow','text'],['h1','Main heading (step 1)','text'],['sub','Subtitle (step 1)','text']]],
 ['portal','Client Portal','portal/',[['eye','Sign-in eyebrow','text'],['h1','Sign-in heading','text']]]
];

/* ---------- state ---------- */
var sub='brand';try{sub=sessionStorage.getItem('ma_sp_sub')||'brand'}catch(e){}
if(['brand','front','other'].indexOf(sub)<0)sub='brand';
var openCards={};try{openCards=JSON.parse(sessionStorage.getItem('ma_sp_open')||'{}')||{}}catch(e){}
var pending={}; // unsaved image changes: key "brand.logo" / "front.heroImg" / "about.heroImg" -> dataURL or '' (reset)
function saved(){return S.load()}
function val(g,k){if(pending.hasOwnProperty(g+'.'+k))return pending[g+'.'+k];var d=saved(),G=d[g];return G&&typeof G[k]==='string'?G[k]:''}
function shown(g,k){var v=val(g,k);return v!==''?v:((DEF[g]&&DEF[g][k])||'')}

/* ---------- render ---------- */
function field(g,k,label,type){var v=shown(g,k),id='spf-'+g+'-'+k;
  return '<label class="sp-fl" for="'+id+'"><span>'+esc(label)+'</span>'+(type==='area'?'<textarea id="'+id+'" data-g="'+g+'" data-k="'+k+'" rows="3">'+esc(v)+'</textarea>':'<input id="'+id+'" data-g="'+g+'" data-k="'+k+'" value="'+esc(v)+'">')+'</label>'}
function imgBox(g,k,title,defSrc,note,png){var v=val(g,k),custom=!!v;
  return '<div class="sp-img'+(png?' logo':'')+'" data-img="'+g+'.'+k+'"><div class="sp-img-h"><b>'+esc(title)+'</b><small>'+(custom?'Custom':'Default')+'</small></div>'+
   '<div class="sp-img-prev"><img src="'+esc(custom?v:ROOT+defSrc)+'" alt="'+esc(title)+' preview"></div>'+
   '<input type="file" accept="image/*" hidden data-file="'+g+'.'+k+'" data-png="'+(png?1:0)+'">'+
   '<div class="sp-img-acts"><button type="button" class="btn gold sm" data-pick="'+g+'.'+k+'">'+(custom?'Replace image':'Upload image')+'</button>'+
   '<button type="button" class="btn sm" data-imgreset="'+g+'.'+k+'"'+(custom?'':' hidden')+'>Reset to default</button></div>'+
   (png?'<label class="sp-fl sp-url"><span>Or paste logo image URL</span><input data-imgurl="'+g+'.'+k+'" placeholder="https://" value="'+(custom&&!/^data:/.test(v)?esc(v):'')+'"></label>':'')+
   '<p class="sp-note">'+esc(note)+'</p></div>'}
function card(id,title,body,href,open){var isOpen=openCards.hasOwnProperty(id)?openCards[id]:!!open;
  return '<details class="sp-card" data-card="'+id+'"'+(isOpen?' open':'')+'><summary><span class="sp-card-t">'+esc(title)+'</span>'+(href?'<a class="sp-view" href="'+ROOT+href+'" target="_blank" rel="noopener" data-view>View page ↗</a>':'')+'<span class="sp-chev" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></span></summary><div class="sp-card-b">'+body+'<div class="sp-card-f"><button type="button" class="btn sm" data-reset="'+id+'">Reset section to default</button></div></div></details>'}
function actions(href){return '<div class="sp-actions"><button type="button" class="btn gold" data-save>Save changes</button>'+(href?'<a class="btn" href="'+ROOT+href+'" target="_blank" rel="noopener">View page ↗</a>':'')+'</div>'}

function brandView(){
  var h=card('brand-logo','Logo',
    '<div class="sp-logo-prev" id="spLogoPrev"></div>'+
    imgBox('brand','logo','Header & footer logo',IMGDEF.logo,'Used in the header and footer on every page. PNG with transparency stays transparent.','logo').replace('Upload image','Upload new logo')+
    '<label class="sp-fl" for="spf-brand-logoLink"><span>Logo link URL</span><input id="spf-brand-logoLink" data-g="brand" data-k="logoLink" inputmode="url" placeholder="https://monarchastoria.com or /" value="'+esc(val('brand','logoLink'))+'"></label>'+
    '<p class="sp-note">Where the header and footer logo goes when tapped, on every page. Leave blank for the home page.</p><p class="sp-err" id="spLinkErr" hidden></p>','', true);
  h+=card('brand-info','Clinic details',
    field('brand','name','Clinic name','text')+
    field('brand','address','Address','area')+
    '<div class="sp-two">'+field('brand','phone','Phone','text')+field('brand','email','Email','text')+'</div>'+
    field('brand','instagram','Instagram URL (Tam)','text')+
    field('brand','instagramRory','Instagram URL (Rory)','text')+
    field('brand','facebook','Facebook URL','text')+
    field('brand','tagline','Footer tagline (optional)','text'),'',false);
  return h+actions('');
}
function logoPrev(){var box=document.getElementById('spLogoPrev');if(!box)return;var v=val('brand','logo');
  box.innerHTML='<div class="sp-lp"><small>Header</small><div class="sp-lp-h">'+(v?'<img class="wide" src="'+esc(v)+'" alt="Header logo">':'<img src="'+ROOT+IMGDEF.logoHeader+'" alt=""><span>MONARCH ASTORIA<small>Aesthetics &amp; Wellness</small></span>')+'</div></div>'+
   '<div class="sp-lp"><small>Footer</small><div class="sp-lp-f"><img src="'+esc(v||ROOT+IMGDEF.logo)+'" alt="Footer logo"></div></div>'}
function frontView(){var h='<div class="sp-bar"><b>Front Page</b><a class="sp-view" href="'+ROOT+'" target="_blank" rel="noopener">View page ↗</a></div>';
  FRONT.forEach(function(c,i){var body=c[2].map(function(f){return field('front',f[0],f[1],f[2])}).join('');
    if(c[3])body=imgBox('front','heroImg','Hero photo',IMGDEF.heroImg,'Shows beside the headline on the Front Page.')+body;
    h+=card('front-'+c[0],c[1],body,'',i===0)});
  return h+actions('');
}
function otherView(){var h='';
  PAGES.forEach(function(p){var body=p[3].map(function(f){return field(p[0],f[0],f[1],f[2])}).join('');
    if(p[4])body=imgBox(p[0],'heroImg','Our story photo',IMGDEF.aboutImg,'Shows next to “Our story” on the About page.')+body;
    h+=card('page-'+p[0],p[1],body,p[2],false)});
  return h+actions('');
}
function render(){
  var pills=[['brand','Brand & Logo'],['front','Front Page'],['other','Other Pages']];
  V.innerHTML='<div class="sp" id="spRoot"><div class="sp-pills" role="tablist" aria-label="Site & Pages sections">'+pills.map(function(p){return '<button type="button" role="tab" data-sub="'+p[0]+'" class="'+(sub===p[0]?'on':'')+'" aria-selected="'+(sub===p[0])+'">'+p[1]+'</button>'}).join('')+'</div>'+
   '<div class="sp-body">'+(sub==='brand'?brandView():sub==='front'?frontView():otherView())+'</div></div>';
  bind();logoPrev();}

/* ---------- image processing ---------- */
function process(file,png,cb){var rd=new FileReader();rd.onerror=function(){cb(null)};rd.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){
  var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,max=png?600:1400,sc=png?Math.min(1,max/Math.max(w,1)):Math.min(1,max/Math.max(w,h,1));
  var cw=Math.max(1,Math.round(w*sc)),ch=Math.max(1,Math.round(h*sc));var cv=document.createElement('canvas');cv.width=cw;cv.height=ch;var cx=cv.getContext('2d');
  var out;
  if(png){var keep=/png|webp|svg|gif/i.test(file.type||'');cx.clearRect(0,0,cw,ch);cx.drawImage(im,0,0,cw,ch);
    out=keep?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',0.9);if(out.length>700000)out=cv.toDataURL('image/webp',0.9);}
  else{cx.fillStyle='#fff';cx.fillRect(0,0,cw,ch);cx.drawImage(im,0,0,cw,ch);out=cv.toDataURL('image/jpeg',0.82);if(out.length>900000)out=cv.toDataURL('image/jpeg',0.7)}
  cb(out)};im.src=rd.result};rd.readAsDataURL(file)}
function paintImg(key){var box=V.querySelector('[data-img="'+key+'"]');if(!box)return;var p=key.split('.'),v=val(p[0],p[1]),custom=!!v;
  var def=p[1]==='logo'?IMGDEF.logo:(p[0]==='about'?IMGDEF.aboutImg:IMGDEF.heroImg);
  box.querySelector('.sp-img-prev img').src=custom?v:ROOT+def;
  box.querySelector('.sp-img-h small').textContent=custom?'Custom':'Default';
  var pk=box.querySelector('[data-pick]');pk.textContent=custom?(p[1]==='logo'?'Replace logo':'Replace image'):(p[1]==='logo'?'Upload new logo':'Upload image');
  box.querySelector('[data-imgreset]').hidden=!custom;logoPrev()}

/* ---------- collect + save ---------- */
function collect(){var d=saved();var out=JSON.parse(JSON.stringify(d));
  V.querySelectorAll('[data-g]').forEach(function(i){var g=i.dataset.g,k=i.dataset.k,v=i.value.trim();
    out[g]=out[g]||{};
    var dv=(DEF[g]&&DEF[g][k])||'';
    if(k==='logoLink'){out[g][k]=v;return}
    if(v===String(dv).trim()||v===''){delete out[g][k]}else out[g][k]=v});
  Object.keys(pending).forEach(function(key){var p=key.split('.');out[p[0]]=out[p[0]]||{};if(pending[key])out[p[0]][p[1]]=pending[key];else delete out[p[0]][p[1]]});
  Object.keys(out).forEach(function(g){if(out[g]&&typeof out[g]==='object'&&!Object.keys(out[g]).length)delete out[g]});
  return out}
function persist(out){var before=null;try{before=localStorage.getItem(S.KEY)}catch(e){}
  if(!S.save(out)){return false}
  try{S.apply()}catch(e){}
  return true}
function sectionKeys(id){
  if(id==='brand-logo')return [['brand','logo'],['brand','logoLink']];
  if(id==='brand-info')return ['name','address','phone','email','instagram','instagramRory','facebook','tagline'].map(function(k){return ['brand',k]});
  if(id.indexOf('front-')===0){var c=FRONT.filter(function(x){return 'front-'+x[0]===id})[0];var a=c?c[2].map(function(f){return ['front',f[0]]}):[];if(c&&c[3])a.push(['front','heroImg']);return a}
  if(id.indexOf('page-')===0){var p=PAGES.filter(function(x){return 'page-'+x[0]===id})[0];var b=p?p[3].map(function(f){return [p[0],f[0]]}):[];if(p&&p[4])b.push([p[0],'heroImg']);return b}
  return []}

function bind(){
  V.querySelectorAll('[data-sub]').forEach(function(b){b.onclick=function(){sub=b.dataset.sub;try{sessionStorage.setItem('ma_sp_sub',sub)}catch(e){}render();window.scrollTo(0,0)}});
  V.querySelectorAll('details.sp-card').forEach(function(dt){dt.addEventListener('toggle',function(){openCards[dt.dataset.card]=dt.open;try{sessionStorage.setItem('ma_sp_open',JSON.stringify(openCards))}catch(e){}})});
  V.querySelectorAll('[data-view]').forEach(function(a){a.addEventListener('click',function(e){e.stopPropagation()})});
  V.querySelectorAll('[data-pick]').forEach(function(b){b.onclick=function(){var f=V.querySelector('[data-file="'+b.dataset.pick+'"]');if(f){f.value='';f.click()}}});
  V.querySelectorAll('[data-file]').forEach(function(f){f.onchange=function(){var file=f.files&&f.files[0];if(!file)return;var key=f.dataset.file,box=V.querySelector('[data-img="'+key+'"]'),note=box.querySelector('.sp-note');
    if(!/^image\//.test(file.type||'')&&!/\.(jpe?g|png|webp|heic|gif|svg)$/i.test(file.name||'')){note.textContent='Please choose an image (PNG, JPG or WebP).';return}
    note.textContent='Preparing image…';
    process(file,f.dataset.png==='1',function(durl){if(!durl){note.textContent='That image could not be read. Try a PNG or JPG.';return}
      pending[key]=durl;paintImg(key);box.querySelector('.sp-note').textContent='Image ready ('+Math.round(durl.length*0.75/1024)+' KB). Tap Save changes to publish it.'})}});
  V.querySelectorAll('[data-imgreset]').forEach(function(b){b.onclick=function(){pending[b.dataset.imgreset]='';paintImg(b.dataset.imgreset)}});
  V.querySelectorAll('[data-imgurl]').forEach(function(i){i.onchange=function(){var v=i.value.trim(),key=i.dataset.imgurl,box=V.querySelector('[data-img="'+key+'"]');
    if(!v)return;var ok=S.safeImg(v);if(!ok){box.querySelector('.sp-note').textContent='Please use an https:// image link.';return}
    pending[key]=ok;paintImg(key);box.querySelector('.sp-note').textContent='Image link ready. Tap Save changes to publish it.'}});
  V.querySelectorAll('[data-save]').forEach(function(b){b.onclick=function(){
    var li=document.getElementById('spf-brand-logoLink'),err=document.getElementById('spLinkErr');
    if(li&&li.value.trim()&&!S.safeLink(li.value)){if(err){err.hidden=false;err.textContent='Please use a web address starting with https:// or a page path like / or services/.'}li.focus();return}
    if(err)err.hidden=true;
    var out=collect();
    if(!persist(out)){toast('Could not save: storage is full. Try a smaller image.','bad');return}
    pending={};toast('Saved ✓ Changes are live on your site','ok');render()}});
  V.querySelectorAll('[data-reset]').forEach(function(b){b.onclick=function(){var id=b.dataset.reset,keys=sectionKeys(id);if(!keys.length)return;
    if(!confirm('Reset this section to the default content?'))return;
    var d=saved();keys.forEach(function(p){if(d[p[0]])delete d[p[0]][p[1]];delete pending[p[0]+'.'+p[1]]});
    Object.keys(d).forEach(function(g){if(d[g]&&typeof d[g]==='object'&&!Object.keys(d[g]).length)delete d[g]});
    if(!persist(d)){toast('Could not save: storage is full.','bad');return}
    toast('Section reset to default ✓','ok');render()}});
}

/* ---------- nav + tab switching ---------- */
var active=false;
function addNav(){var nav=document.getElementById('tabs');if(!nav||nav.querySelector('[data-tab="'+TAB+'"]'))return;
  var grp=nav.querySelector('.nav-grp[data-grp="Landing Pages"] .nav-grp-b');
  var b=document.createElement('button');b.type='button';b.dataset.tab=TAB;
  b.innerHTML='<i class="ni"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 9v11"/></svg></i><span class="nl">'+TITLE+'</span>';
  if(grp)grp.insertBefore(b,grp.firstChild);else nav.appendChild(b)}
function mark(){document.querySelectorAll('#tabs button[data-tab]').forEach(function(x){x.classList.toggle('on',x.dataset.tab===TAB)});
  var g=document.querySelector('#tabs button[data-tab="'+TAB+'"]');if(g){var gr=g.closest('.nav-grp');if(gr)gr.classList.remove('closed')}
  var t=document.getElementById('title');if(t)t.textContent=TITLE}
function open(){active=true;try{sessionStorage.setItem('ma_admin_custom',TAB)}catch(e){}mark();render();window.scrollTo(0,0);
  var sd=document.getElementById('side');if(sd)sd.classList.remove('open')}
addNav();
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('#tabs button[data-tab]');if(!b)return;
  if(b.dataset.tab===TAB){ev.preventDefault();ev.stopPropagation();open();return}
  if(active){active=false;try{if(sessionStorage.getItem('ma_admin_custom')===TAB)sessionStorage.removeItem('ma_admin_custom')}catch(e){}}},true);
// keep title while this tab is open (other scripts relabel the header)
var titleEl=document.getElementById('title');
if(titleEl)new MutationObserver(function(){if(active&&titleEl.textContent!==TITLE)titleEl.textContent=TITLE}).observe(titleEl,{childList:true});
var start='';try{start=sessionStorage.getItem('ma_admin_custom')||''}catch(e){}
if(start===TAB)open();
})();

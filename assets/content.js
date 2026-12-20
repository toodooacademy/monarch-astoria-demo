/* Monarch Astoria marketing content: SEO, social posts, portfolio videos, journal articles. Shared via localStorage (ma_demo_v1.settings). */
(function(){
'use strict';
var GMAPS='https://www.google.com/maps/place/Monarch+Astoria+Aesthetic+Nursing+%26+Wellness/@32.7631441,-117.0235712,17z/data=!3m1!4b1!4m6!3m5!1s0x80d957fa57893ff9:0x80dd740cb41dfc07!8m2!3d32.7631441!4d-117.0235712!16s%2Fg%2F11p24k_qrk';
var SEO={
 pages:{
  home:{label:'Home',title:'Monarch Astoria Aesthetics · Botox & Aesthetics in La Mesa'},
  services:{label:'Services',title:'Services · Monarch Astoria Aesthetics'},
  about:{label:'About',title:'About · Monarch Astoria Aesthetics'},
  portfolio:{label:'Portfolio',title:'Before & After Video Portfolio · Monarch Astoria Aesthetics'},
  journal:{label:'Journal',title:'The Monarch Journal · Botox & Aesthetics Guides'},
  contact:{label:'Contact',title:'Contact · Monarch Astoria Aesthetics'},
  book:{label:'Booking',title:'Book now · Monarch Astoria Aesthetics'}
 },
 description:'Nurse practitioner-led Botox, dermal fillers, VI Peels, weight management and medical-grade skincare in La Mesa, CA.',
 keywords:['Botox La Mesa','Botox San Diego','nurse practitioner injector La Mesa','dermal fillers La Mesa','VI Peel La Mesa','medical weight management La Mesa','aesthetics La Mesa CA'],
 reviewLink:GMAPS
};
var CATS=[['botox','Botox & Wrinkle Relaxers'],['filler','Dermal Fillers'],['peel','VI Peels'],['weight','Weight Management'],['skin','Skincare']];
var PORTFOLIO=[
 {id:'p1',title:'Botox treatment walkthrough',cat:'botox',img:'botox',video:'',caption:'What a Botox visit looks like with Tam, from consult to aftercare.',duration:'',outcome:'Softened expression lines while keeping natural movement.',visible:true},
 {id:'p2',title:'Dermal filler consultation',cat:'filler',img:'filler',video:'',caption:'How we plan filler around your features and goals.',duration:'',outcome:'Balanced, natural-looking volume.',visible:true},
 {id:'p3',title:'VI Peel application',cat:'peel',img:'peel',video:'',caption:'A look at the VI Peel process in our treatment room.',duration:'',outcome:'Brighter, smoother-looking skin over the following days.',visible:true},
 {id:'p4',title:'Weight management consultation',cat:'weight',img:'consult',video:'',caption:'How Rory builds a personalized medical weight management plan.',duration:'',outcome:'A plan built around your health and goals.',visible:true},
 {id:'p5',title:'Medical-grade skincare routine',cat:'skin',img:'skin',video:'',caption:'Prescriptive skincare chosen for your skin.',duration:'',outcome:'Healthier-looking skin with a routine that fits you.',visible:true},
 {id:'p6',title:'Meet Tam & Rory',cat:'botox',img:'hero-tam-rory',video:'',caption:'Two nurse practitioners, one personalized approach.',duration:'',outcome:'Care from experienced Family Nurse Practitioners.',visible:true}
];
function A(id,title,cat,img,read,summary,takeaways,body,faq,video){return {id:id,title:title,cat:cat,img:img,read:read,summary:summary,takeaways:takeaways,body:body,faq:faq,video:video||'',videoOn:!!video,published:true,cta:'both'}}
var JCATS=[['first','First visit'],['areas','Treatment areas'],['compare','Comparisons'],['after','Timeline & aftercare'],['wellness','Skin & wellness'],['safety','Safety']];
var JOURNAL=[
A('j1','First-Time Botox Guide: What Really Happens in a 20-Minute Visit','first','botox',4,'A calm walkthrough of your first Botox appointment, from hello to aftercare.',
 ['Your visit starts with a conversation about your goals.','Your provider reviews your health history before any treatment.','Injections are quick, and most people return to their day afterward.'],
 [['Before you arrive','Complete your pre-visit forms in the client portal so your provider can review them in advance.'],['Your consultation','Tam or Rory talks with you about what you would like to soften, looks at how your muscles move, and explains options and costs before anything begins.'],['The treatment','If treatment is right for you, small injections are placed in the planned areas. Most people describe a quick pinch.'],['Afterward','You receive aftercare guidance and can ask questions any time.']],
 [['Does it hurt?','Most clients describe brief pinches. Your provider can talk through comfort options with you.'],['Will I look frozen?','The goal is a natural, refreshed look. Your provider plans dosing around how you want to look and move.'],['When will I see results?','Results develop gradually over several days. Your provider will explain what to expect for your treatment.']]),
A('j2','Forehead Lines, 11s & Crow’s Feet: Visual Treatment Map','areas','botox',4,'See where common neuromodulator areas are and what each one addresses.',
 ['Forehead lines form across the forehead.','The “11s” sit between the brows (glabella).','Crow’s feet fan out from the outer corners of the eyes.'],
 [['Forehead','Horizontal lines that appear when you raise your brows.'],['Glabella (11s)','Vertical lines between the eyebrows that can look like a frown.'],['Crow’s feet','Fine lines at the outer corners of the eyes, often seen when smiling.'],['Planning','Areas are often treated together so results look balanced. Your provider maps a plan with you.']],
 [['Can I treat just one area?','Yes. Your provider will recommend what fits your goals and facial movement.'],['Will my brows change?','Placement matters. Your provider considers brow position when planning.']],true),
A('j3','Baby Botox vs. Standard Botox: Keeping Natural Movement','compare','treatment',3,'How a lighter approach differs from a standard treatment plan.',
 ['“Baby Botox” usually means smaller, lighter dosing.','Both aim for natural-looking results.','Your provider recommends an approach based on your muscles and goals.'],
 [['What it means','Baby Botox is an informal term for using smaller amounts to soften lines while keeping more movement.'],['Standard plans','A standard plan uses the amount your provider feels fits your muscle strength and goals.'],['Which is right for you?','It depends on your anatomy, goals and how you like to look.']],
 [['Is baby Botox better?','Neither is better for everyone. It is a personal choice guided by your provider.'],['Does lighter dosing last as long?','Duration can vary. Your provider will explain what to expect.']]),
A('j4','Botox vs. Dysport vs. Jeuveau: How Neuromodulators Compare','compare','botox',4,'A simple comparison of common wrinkle-relaxing treatments.',
 ['All three are neuromodulators that relax targeted muscles.','They differ in formulation and how they are measured.','Your provider helps choose what fits you.'],
 [['Same goal','Each relaxes specific muscles to soften expression lines.'],['Differences','Products differ in formulation, spread and unit measurement, so units are not interchangeable.'],['Choosing','Your provider considers your history, goals and experience.']],
 [['Are units the same across products?','No. Units are product-specific, which is why comparing unit counts can be misleading.'],['Can I switch products?','Talk with your provider about your history before switching.']]),
A('j5','Lip Flip vs. Lip Filler: Which Look Fits Your Goals?','compare','filler',3,'Two different approaches to the lips, explained simply.',
 ['A lip flip relaxes the muscle around the upper lip.','Lip filler adds volume with hyaluronic acid.','Your goals decide which approach fits.'],
 [['Lip flip','A small amount of neuromodulator relaxes the upper lip muscle so the lip can roll slightly outward.'],['Lip filler','Filler adds volume and shape to the lips.'],['Deciding','During a consultation your provider looks at your lips in motion and at rest.']],
 [['Which looks more natural?','Both can look natural when planned well. Your provider will show you options.'],['Can they be combined?','Sometimes, depending on your goals. Ask your provider.']]),
A('j6','Masseter Botox for Jaw Tension & Facial Slimming','areas','treatment',4,'How treatment of the jaw muscle is discussed and planned.',
 ['The masseter is the large chewing muscle at the jaw.','Some people clench or grind and notice a wider-looking jaw.'],
 [['What it is','Neuromodulator can be placed in the masseter muscle to relax it.'],['Consultation','Your provider checks your bite, jaw movement and goals.'],['Expectations','Changes develop gradually. Your provider will explain a realistic timeline.']],
 [['Is it for everyone?','No. A consultation helps decide if it is appropriate for you.'],['Will it affect chewing?','Your provider will discuss possible effects before treatment.']]),
A('j7','How Long Does Botox Last? Real Timeline (Day 1 to Month 4)','after','botox',3,'What to expect over the weeks after treatment.',
 ['Results appear gradually over days.','Results are temporary and fade over time.'],
 [['Days 1–3','You may notice small marks that settle quickly.'],['Days 3–14','Results gradually develop.'],['Following months','Results soften over time, and many clients plan follow-up visits with their provider.']],
 [['When should I book a follow-up?','Your provider can suggest timing based on your results.'],['Why did it wear off sooner?','Duration varies by person, area and dose.']]),
A('j8','Switching Aesthetic Providers: What to Look for in a Nurse Practitioner','safety','hero-tam-rory',3,'Questions and signs that help you choose a provider you trust.',
 ['Look for licensed medical providers with aesthetic training.','A good provider listens and explains options clearly.'],
 [['Credentials','Ask who will perform your treatment and about their training.'],['Consultation style','You should feel heard, not pressured.'],['Bring your history','Share prior treatments, products and timing if you know them.']],
 [['Should I tell my new provider about past treatments?','Yes. It helps your provider plan safely.'],['Can I continue my usual schedule?','Your provider will review your history and recommend timing.']]),
A('j9','Preventative Botox in Your 20s & 30s: Myths vs. Facts','first','botox',3,'Separating common myths from helpful facts.',
 ['Myth: Botox is only for older adults.','Fact: suitability depends on the person, not just age.'],
 [['Myth: it will change your face','Thoughtful dosing aims to keep you looking like you.'],['Myth: you must keep doing it forever','Treatments are optional and results are temporary.'],['Fact: consultation comes first','A provider helps you decide whether it makes sense for you.']],
 [['Am I too young?','A consultation is the best way to find out what fits your goals.'],['Will lines get worse if I stop?','Lines return gradually to how they would naturally be.']]),
A('j10','Pre-Visit & Aftercare Checklist: Dos and Don’ts for Best Results','after','questions',3,'Simple steps before and after your visit.',
 ['Tell your provider about medications and supplements.','Follow the aftercare instructions you are given.'],
 [['Before','Complete your forms, share your medication list, and arrive with clean skin if possible.'],['After','Follow your provider’s instructions and contact the practice with any concerns.'],['Questions','Write down questions ahead of time so you remember them.']],
 [['Can I exercise after?','Follow the guidance your provider gives you for your treatment.'],['What if I have a concern?','Contact the practice. Your care team is there to help.']]),
A('j11','Botox vs. Dermal Fillers: Relaxing Muscles vs. Restoring Volume','compare','filler',3,'Understand the difference between two popular treatments.',
 ['Botox relaxes muscles that cause expression lines.','Fillers restore or add volume.'],
 [['Neuromodulators','Work on movement-related lines such as forehead lines and crow’s feet.'],['Fillers','Add volume to areas like lips, cheeks and smile lines.'],['Together','Some plans combine both. Your provider will guide you.']],
 [['Which one do I need?','It depends on what you would like to address. A consultation helps.'],['Are results immediate?','Fillers show right away, while neuromodulators develop over days.']],true),
A('j12','Chin Dimpling, Bunny Lines & Neck Bands (Nefertiti Lift)','areas','treatment',4,'Lesser-known areas where neuromodulators may be used.',
 ['Bunny lines appear on the sides of the nose.','Chin dimpling can appear with chin movement.','Neck bands are vertical bands on the neck.'],
 [['Bunny lines','Small lines on the upper nose when scrunching.'],['Chin dimpling','A pebbled look on the chin when it tightens.'],['Neck bands','Your provider evaluates neck anatomy before recommending treatment.']],
 [['Can these be treated together?','Often areas are planned together for balance.'],['Is neck treatment for everyone?','No. Your provider assesses suitability first.']]),
A('j13','Gummy Smile Correction with Micro-Dosed Neuromodulators','areas','botox',3,'How a gummy smile can be evaluated and discussed.',
 ['A gummy smile shows more gum when smiling.','Small doses may relax the muscles that lift the upper lip.'],
 [['Evaluation','Your provider watches your smile and discusses your goals.'],['Approach','Conservative dosing helps keep a natural smile.']],
 [['Will my smile look different?','The goal is a subtle change. Your provider will explain what to expect.'],['How long does it last?','Duration varies by person.']]),
A('j14','Understanding Units: Why Two People Never Need the Exact Same Dose','safety','questions',3,'Why dosing is personal.',
 ['Muscle strength and facial movement differ.','Dosing is planned for each person.'],
 [['What is a unit?','A unit measures the amount of a specific neuromodulator product.'],['Why doses differ','Muscle size, strength, area and goals all play a role.'],['Comparing','Avoid comparing unit numbers with friends.']],
 [['Does more mean better?','Not necessarily. The right amount depends on you.'],['How is pricing decided?','Pricing is discussed at your consultation.']]),
A('j15','Pain, Bruising & Downtime: Honest Answers to Top First-Timer FAQs','first','consult',3,'Straight answers to the questions first-timers ask most.',
 ['Injections are quick.','Small bruises can happen and usually fade.'],
 [['Pain','Most describe brief pinches.'],['Bruising','Small bruises are possible. Tell your provider about blood thinners.'],['Downtime','Many people return to normal activities, following aftercare guidance.']],
 [['Can I wear makeup after?','Follow your provider’s aftercare instructions.'],['When can I work out?','Your provider will advise you.']],true),
A('j16','VI Peel Explained: Day-by-Day Peeling & Glow Timeline','wellness','peel',4,'What the days after a VI Peel can look like.',
 ['Peeling is expected over the following days.','Sun protection is important.'],
 [['Days 1–2','Skin may feel tight or look darker.'],['Days 3–5','Peeling often begins.'],['After peeling','Skin can look brighter and smoother.']],
 [['Can I pick the peeling skin?','No. Let it shed naturally.'],['How do I prepare?','Tell your provider about retinoids and recent sun exposure.']],true),
A('j17','Combining Botox & Medical-Grade Skincare for Longer-Lasting Results','wellness','skin',3,'How skincare supports your aesthetic treatments.',
 ['Skincare supports overall skin health.','Your provider can recommend products for your skin.'],
 [['Why skincare matters','Healthy skin complements treatment results.'],['Personalized','Prescriptive skincare is chosen for your skin and goals.']],
 [['Do I need a routine?','Not everyone does. Your provider can advise.'],['Can I use retinoids?','Ask your provider, especially around peels.']]),
A('j18','Medical Weight Management: How NP-Guided Programs Work','wellness','consult',4,'What to expect from a nurse practitioner-guided weight management consultation.',
 ['Programs start with a health review.','Plans are personalized and supported over time.'],
 [['Consultation','Rory reviews your health history, goals and lifestyle.'],['Plan','Your provider discusses options and whether medication is appropriate.'],['Support','Follow-up visits help track progress and adjust the plan.']],
 [['Is medication right for everyone?','No. Your provider screens for safety and suitability.'],['What should I bring?','A list of medications and your health history.']],true),
A('j19','How to Prepare for an Aesthetic Consultation (Questions to Ask)','first','consult',3,'Get the most out of your consultation.',
 ['Bring your questions and goals.','Share your health history honestly.'],
 [['Before','Think about what you would like to change and complete your pre-visit forms.'],['Questions to ask','Ask about options, expected results, timing, aftercare and costs.'],['During','Take your time. You will never be pressured.']],
 [['Do I need to decide the same day?','No. Take the time you need.'],['Can treatment happen the same day?','Consultation and treatment can usually happen in the same visit.']]),
A('j20','Safety First: Why Nurse Practitioner Training & Anatomy Matter','safety','hero-tam-rory',4,'Why who performs your treatment matters.',
 ['Facial anatomy knowledge supports safe treatment.','Licensed medical providers assess your health first.'],
 [['Anatomy','Understanding muscles, vessels and nerves guides placement.'],['Health review','Your provider reviews medications, allergies and history.'],['Follow-up','A care team you can reach matters.']],
 [['Who performs treatments at Monarch Astoria?','Tam Skopek, NP and Rory Skopek, NP, both Family Nurse Practitioners.'],['What is a Good Faith Exam?','A pre-treatment health review that helps confirm treatment is appropriate.']])
];
var SOCIAL=[
 {id:'s1',platform:'Instagram',format:'Reel / Video',hook:'First-time Botox? Let’s bust 3 myths.',caption:'Thinking about Botox for the first time? Here are 3 myths we hear all the time, and the truth behind them. Questions? Drop them below or book a consultation. #BotoxLaMesa #FirstTimeBotox',media:'botox',date:'',status:'Idea'},
 {id:'s2',platform:'Instagram + Facebook',format:'Photo Post',hook:'Nurse practitioner-led care, every visit.',caption:'At Monarch Astoria, your treatment is planned and performed by Tam or Rory, both Family Nurse Practitioners. Safety and listening come first. #NursePractitioner #LaMesa',media:'hero-tam-rory',date:'',status:'Idea'},
 {id:'s3',platform:'Instagram',format:'Carousel',hook:'VI Peel glow timeline, day by day.',caption:'Curious what the days after a VI Peel look like? Swipe for the day-by-day timeline. #VIPeel #GlowingSkin',media:'peel',date:'',status:'Draft'},
 {id:'s4',platform:'TikTok',format:'Reel / Video',hook:'Forehead lines vs. crow’s feet: what’s the difference?',caption:'A quick visual guide to common treatment areas. #BotoxEducation #SkincareTips',media:'botox',date:'',status:'Idea'},
 {id:'s5',platform:'Facebook',format:'Photo Post',hook:'Before your visit: a simple prep checklist.',caption:'Coming in soon? Finish your pre-visit forms in the client portal and bring your questions. We can’t wait to see you! #MonarchAstoria',media:'questions',date:'',status:'Draft'},
 {id:'s6',platform:'Instagram + Facebook',format:'Photo Post',hook:'Welcome offer for new website visitors.',caption:'New here? Claim our welcome offer on our website and book your consultation in La Mesa. #LaMesaAesthetics',media:'consult',date:'',status:'Idea'}
];
var META={appId:'',pageName:'Monarch Astoria Aesthetics',pageId:'',igHandle:'',igId:'',endpoint:''};
function clone(o){return JSON.parse(JSON.stringify(o))}
function load(){return window.MA?MA.load():{}}
function getS(k,def){var d=load(),s=d.settings&&d.settings[k];return s?clone(s):clone(def)}
function setS(k,v){var d=load();d.settings=d.settings||{};d.settings[k]=v;MA.save(d)}
function seo(){var s=getS('seo',SEO);s.pages=s.pages||{};Object.keys(SEO.pages).forEach(function(k){s.pages[k]=Object.assign({},SEO.pages[k],s.pages[k]||{})});if(!Array.isArray(s.keywords))s.keywords=clone(SEO.keywords);return s}
window.MA=window.MA||{};
MA.c={CATS:CATS,JCATS:JCATS,GMAPS:GMAPS,
 seo:seo,saveSeo:function(v){setS('seo',v)},
 portfolio:function(){var a=getS('portfolio',PORTFOLIO);return Array.isArray(a)?a:clone(PORTFOLIO)},savePortfolio:function(a){setS('portfolio',a)},
 journal:function(){var a=getS('journal',JOURNAL);return Array.isArray(a)?a:clone(JOURNAL)},saveJournal:function(a){setS('journal',a)},
 social:function(){var a=getS('social',SOCIAL);return Array.isArray(a)?a:clone(SOCIAL)},saveSocial:function(a){setS('social',a)},
 meta:function(){return Object.assign(clone(META),getS('meta',{}))},saveMeta:function(v){setS('meta',v)},
 defaults:{seo:SEO,portfolio:PORTFOLIO,journal:JOURNAL,social:SOCIAL,meta:META}};
// apply SEO to public pages
var pk=document.documentElement.getAttribute('data-seo');
if(pk){var S=seo(),pg=S.pages[pk];if(pg&&pg.title)document.title=pg.title;
  var m=document.querySelector('meta[name=description]');if(m&&S.description)m.setAttribute('content',S.description);
  if(S.keywords&&S.keywords.length){var kw=document.querySelector('meta[name=keywords]');if(!kw){kw=document.createElement('meta');kw.setAttribute('name','keywords');document.head.appendChild(kw)}kw.setAttribute('content',S.keywords.join(', '))}}
})();

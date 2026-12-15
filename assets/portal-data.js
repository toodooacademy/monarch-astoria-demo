(function(){
function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function isOpen(d){var w=d.getDay();if(w===1||w===5)return true;if(w===6){var n=d.getDate();return n>=22&&n<=28}return false}
function openBefore(daysAgo){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-daysAgo);for(var i=0;i<20;i++){if(isOpen(d))return ymd(d);d.setDate(d.getDate()-1)}}
function openAfter(daysAhead){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+daysAhead);for(var i=0;i<20;i++){if(isOpen(d))return ymd(d);d.setDate(d.getDate()+1)}}
var GEN='Sample instructions — the clinic provides your personal plan';
var DEF={
 botox:{areas:['Forehead','Between the brows'],products:[{name:'Botox',amount:'Sample: 20 units'}],notes:'Sample note: treatment discussed and completed during the visit.'},
 filler:{areas:['Cheeks'],products:[{name:'Juvederm',amount:'Sample: 1 syringe'}],notes:'Sample note: plan and amount discussed with the provider.'},
 peel:{areas:['Full face'],products:[{name:'VI Peel',amount:'Sample: 1 application'}],notes:'Sample note: formula chosen for skin type and goals.'},
 weight:{areas:['Consultation only'],products:[{name:'No product used',amount:'—'}],notes:'Sample note: health, goals and lifestyle reviewed.'},
 skin:{areas:['Skin analysis'],products:[{name:'Skin care recommendations',amount:'Sample: personalized list'}],notes:'Sample note: recommendations shared during the visit.'}
};
var CARE={
 botox:{title:'Botox aftercare',items:['Follow the timing and activity guidance your provider gave you at your visit.','Keep your follow-up appointment if your provider recommended one.','Write down any questions as they come up and send them to the clinic in Messages.','For anything urgent or an emergency, call 911.'],follow:['Read your aftercare plan','Check in with the clinic if you have questions','Book your follow-up if recommended']},
 filler:{title:'Filler aftercare',items:['Follow the timing and activity guidance your provider gave you at your visit.','Keep your follow-up appointment if your provider recommended one.','Note anything you would like to discuss at your follow-up and message the clinic.','For anything urgent or an emergency, call 911.'],follow:['Read your aftercare plan','Check in with the clinic if you have questions','Book your follow-up if recommended']},
 peel:{title:'Chemical peel aftercare',items:['Use only the skin care products your provider recommended.','Ask your provider before starting any new product.','Follow your provider’s guidance on sun protection and timing.','For anything urgent or an emergency, call 911.'],follow:['Read your aftercare plan','Check in with the clinic if you have questions','Book your next visit if recommended']},
 weight:{title:'Weight management follow-up',items:['Follow the plan you and your provider created together.','Bring your questions to your next check-in or send them in Messages.','For anything urgent or an emergency, call 911.'],follow:['Review your plan','Message the clinic with questions','Book your next check-in']},
 skin:{title:'Skin & peptides follow-up',items:['Use the personalized recommendations your provider shared with you.','Ask your provider before adding new products.','Send questions to the clinic in Messages.','For anything urgent or an emergency, call 911.'],follow:['Review your recommendations','Message the clinic with questions','Book your next visit if recommended']}
};
var P={
 patient:{id:'sample-patient',name:'Sample Patient',first:'Sample',email:'patient@example.com',phone:'(555) 010-0100',pw:'demo'},
 defaults:DEF,care:CARE,generic:GEN,
 cadence:{botox:{minMonths:3,maxMonths:4,label:'Botox touch-up'}},
 history:function(){return [
  {id:'V1',date:openBefore(104),time:'09:30',service:'botox',provider:'tam',areas:DEF.botox.areas,products:DEF.botox.products,notes:'Sample note: treatment completed at the consultation visit. Touch-up cadence is set by the clinic.',sample:true},
  {id:'V2',date:openBefore(49),time:'11:00',service:'filler',provider:'tam',areas:DEF.filler.areas,products:DEF.filler.products,notes:DEF.filler.notes,sample:true},
  {id:'V3',date:openBefore(21),time:'10:00',service:'peel',provider:'tam',areas:DEF.peel.areas,products:DEF.peel.products,notes:DEF.peel.notes,sample:true}]},
 upcoming:function(){return [{id:'U1',date:openAfter(14),time:'10:30',service:'skin',provider:'tam',status:'confirmed',sample:true,name:'Sample Patient',email:'patient@example.com',phone:'(555) 010-0100',src:'Sample'}]},
 forms:[
  {id:'history',kind:'form',title:'Medical history',sub:'Share before your first treatment'},
  {id:'c_treat',kind:'consent',title:'Treatment consent',sub:'Review and sign',text:'I understand that the treatment, its expected benefits and its possible risks have been or will be discussed with me by my provider, and that I have had the chance to ask questions before treatment begins.'},
  {id:'c_photo',kind:'consent',title:'Photo consent',sub:'For your before and after timeline',text:'I agree that my clinic may take photos of the treated areas for my personal record and my before and after timeline. I understand I can ask the clinic about how photos are used.'},
  {id:'c_comms',kind:'consent',title:'Reminders & communication',sub:'Text and email reminders',text:'I agree that my clinic may contact me by text message and email about my appointments, follow-ups and rebooking reminders. I can change my choices in my profile at any time.'}],
 seedMessages:function(){return [{id:'M0',sample:true,pid:'sample-patient',from:'clinic',t:Date.now()-86400e3*3,topic:'General',body:'Welcome to your patient portal. You can message us here with questions about your visits or aftercare.',read:true,pread:true}]}
};
window.MA_PORTAL=P;
})();

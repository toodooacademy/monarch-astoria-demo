/* Monarch Astoria branded email relay client. The Resend key lives only in the Cloudflare Worker secret. */
(function(){
'use strict';
var BASE='https://monarch-astoria-mail.toodoo-stories-app.workers.dev';
function send(type,to,payload){
  to=String(to||'').trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to))return Promise.resolve({ok:false,error:'invalid email'});
  return fetch(BASE+'/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:type,to:to,payload:payload||{}})})
    .then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok&&j.ok===true,status:r.status,id:j.id||null,error:j.error||null}})})
    .catch(function(e){return {ok:false,error:String(e&&e.message||e)}});
}
window.MAMail={base:BASE,send:send,preview:function(type,aud){return BASE+'/preview?type='+encodeURIComponent(type)+(aud?'&audience='+encodeURIComponent(aud):'')}};
})();

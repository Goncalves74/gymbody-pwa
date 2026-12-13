'use strict';
(function(){
 // Configure a deployed aggregate counter endpoint before enabling.
 const endpoint='';
 if(!endpoint)return;
 fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});
})();
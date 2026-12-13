'use strict';
(function(){
 // Count document openings without cookies or identifiers.
 const endpoint='https://gymbody-counter.goncalves74.workers.dev/access';
 if(!endpoint)return;
 fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});
})();
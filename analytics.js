'use strict';
(function(){
 const endpoint='https://gymbody-counter.goncalves74.workers.dev/access';
 const key='gymbody-analytics-consent', idKey='gymbody-analytics-id';
 const send=(url,body)=>fetch(url,{method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});
 send(endpoint);
 function distinct(){try{if(localStorage.getItem(key)!=='yes')return;let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id)}send(endpoint.replace('/access','/unique'),id)}catch(_){}}
 function setup(){try{
 const panel=document.createElement('details');panel.style.cssText='margin:12px;padding:8px;font-size:12px';const title=document.createElement('summary');title.textContent='Privacidade — estatísticas opcionais';panel.append(title);
 const p=document.createElement('p');p.textContent='Autoriza a contagem de instalações distintas através de um identificador aleatório guardado neste navegador? Não são enviados dados de clientes. Podes retirar a autorização a qualquer momento.';panel.append(p);
 const yes=document.createElement('button'),no=document.createElement('button');yes.type=no.type='button';yes.textContent='Autorizar';no.textContent='Não autorizar / retirar';const status=document.createElement('span');status.setAttribute('role','status');
 function refresh(){status.textContent=localStorage.getItem(key)==='yes'?' Autorizado':' Não autorizado'}
 yes.onclick=()=>{localStorage.setItem(key,'yes');distinct();refresh();panel.open=false};no.onclick=()=>{localStorage.setItem(key,'no');localStorage.removeItem(idKey);refresh();panel.open=false};panel.append(yes,no,status);document.body.append(panel);refresh();if(!localStorage.getItem(key))panel.open=true;
 }catch(_){}}
 distinct();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
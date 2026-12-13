'use strict';
(function(){
 const endpoint='https://gymbody-counter.goncalves74.workers.dev/access';
 const key='gymbody-analytics-consent', idKey='gymbody-analytics-id';
 const send=(url,body)=>fetch(url,{method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});
 send(endpoint);
 function distinct(){try{if(localStorage.getItem(key)!=='yes')return;let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id)}send(endpoint.replace('/access','/unique'),id)}catch(_){}}
 function setup(){try{
 const panel=document.createElement('details');panel.style.cssText='position:fixed;bottom:calc(12px + env(safe-area-inset-bottom));left:12px;right:12px;z-index:2147483647;padding:14px;background:#fff;color:#173b38;border:1px solid #b5c9c4;border-radius:12px;box-shadow:0 4px 24px #0003;font-size:14px;max-width:480px;margin:auto';const title=document.createElement('summary');title.textContent='Privacidade — estatísticas opcionais';panel.append(title);
 const p=document.createElement('p');p.textContent='Autoriza a contagem de instalações distintas através de um identificador aleatório guardado neste navegador? Não são enviados dados de clientes. Podes retirar a autorização a qualquer momento.';panel.append(p);
 const yes=document.createElement('button'),no=document.createElement('button');yes.type=no.type='button';for(const b of [yes,no])b.style.cssText='padding:10px;margin:4px;border:1px solid #527b75;border-radius:8px;background:#fff;color:#173b38;font-size:14px';yes.textContent='Autorizar';no.textContent='Não autorizar / retirar';const status=document.createElement('span');status.setAttribute('role','status');
 function refresh(){status.textContent=localStorage.getItem(key)==='yes'?' Autorizado':' Não autorizado'}
 yes.onclick=()=>{localStorage.setItem(key,'yes');distinct();refresh();panel.open=false};no.onclick=()=>{localStorage.setItem(key,'no');localStorage.removeItem(idKey);refresh();panel.open=false};panel.append(yes,no,status);document.body.append(panel);refresh();const collapse=()=>{panel.style.position='static';panel.style.margin='12px auto';};panel.addEventListener('toggle',()=>{if(!panel.open)collapse()});if(!localStorage.getItem(key))panel.open=true;else collapse();
 }catch(_){}}
 distinct();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
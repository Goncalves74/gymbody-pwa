'use strict';
(function(){
 const endpoint='https://gymbody-counter.goncalves74.workers.dev';
 const key='gymbody-analytics-consent',idKey='gymbody-analytics-id';
 const send=async(path,body)=>{const response=await fetch(endpoint+path,{method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true});if(!response.ok)throw Error('HTTP '+response.status)};
 let busy=false,lastAccess=0;
 async function record(){if(busy||document.visibilityState==='hidden')return;busy=true;try{if(localStorage.getItem(key)!=='required-v1')return;let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id)}
 const now=Date.now();if(now-lastAccess>=300000){await send('/access');lastAccess=now}await send('/unique',id);
 }catch(e){console.warn('GymBody: estatística pendente',e)}finally{busy=false}}
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')record()});
 window.addEventListener('online',record);window.addEventListener('pageshow',record);
 setInterval(record,300000);
 function setup(){
 const gate=document.createElement('dialog');gate.style.cssText='max-width:420px;width:calc(100% - 32px);padding:24px;border:1px solid #527b75;border-radius:16px;background:white;color:#173b38;font:16px system-ui;z-index:2147483647';
 gate.setAttribute('aria-labelledby','gymbody-gate-title');
 const title=document.createElement('h2');title.id='gymbody-gate-title';title.textContent='Estatísticas de utilização';
 const p=document.createElement('p');p.textContent='A GymBody envia apenas um sinal de utilização, com um identificador aleatório da instalação, para estimar quantos utilizadores estão a usar a aplicação. Não são enviados dados dos clientes, avaliações físicas ou planos de treino. A aceitação é necessária para continuar.';
 const status=document.createElement('p');status.setAttribute('role','status');
 const yes=document.createElement('button'),no=document.createElement('button');yes.type=no.type='button';yes.textContent='Aceitar e continuar';no.textContent='Não aceitar';for(const b of [yes,no])b.style.cssText='padding:12px;margin:6px;border:1px solid #527b75;border-radius:8px;background:white;color:#173b38;font:inherit';
 gate.append(title,p,yes,no,status);document.body.append(gate);
 gate.addEventListener('cancel',e=>e.preventDefault());
 function open(){if(!gate.open)gate.showModal()}
 yes.onclick=()=>{try{localStorage.setItem(key,'required-v1');record();gate.close()}catch(e){status.textContent='Não foi possível guardar a escolha neste navegador.'}};
 no.onclick=()=>{try{localStorage.setItem(key,'no');localStorage.removeItem(idKey)}catch(_){}status.textContent='Acesso não autorizado. Podes fechar esta página ou aceitar as condições.'};
 const privacy=document.createElement('button');privacy.type='button';privacy.textContent='Privacidade e condições de acesso';privacy.onclick=open;const footer=document.querySelector('footer');privacy.style.cssText='display:block;margin:12px auto;max-width:95%;white-space:normal;background:transparent;color:inherit;border:0;text-decoration:underline;font-size:.82rem;min-height:44px;padding:8px 12px';if(footer){footer.append(privacy);footer.style.paddingBottom='calc(90px + env(safe-area-inset-bottom, 0px))'}else document.body.append(privacy);
 try{if(localStorage.getItem(key)==='required-v1'){record()}else open()}catch(_){open()}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
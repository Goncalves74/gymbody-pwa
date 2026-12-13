'use strict';
(function(){
 const endpoint='https://gymbody-counter.goncalves74.workers.dev';
 const key='gymbody-analytics-consent',idKey='gymbody-analytics-id';
 const send=(path,body)=>fetch(endpoint+path,{method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});
 send('/access');
 function record(){let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id)}send('/unique',id)}
 function setup(){
 const gate=document.createElement('dialog');gate.style.cssText='max-width:420px;width:calc(100% - 32px);padding:24px;border:1px solid #527b75;border-radius:16px;background:white;color:#173b38;font:16px system-ui;z-index:2147483647';
 gate.setAttribute('aria-labelledby','gymbody-gate-title');
 const title=document.createElement('h2');title.id='gymbody-gate-title';title.textContent='Condições de acesso à GymBody';
 const p=document.createElement('p');p.textContent='A utilização desta versão requer aceitar a contagem estatística de instalações e atividade diária para avaliar a utilização e o potencial comercial. É guardado um identificador aleatório neste navegador e enviado ao servidor Cloudflare. Não são enviados nomes, treinos ou dados de clientes. Se não aceitares, não poderás utilizar esta versão.';
 const status=document.createElement('p');status.setAttribute('role','status');
 const yes=document.createElement('button'),no=document.createElement('button');yes.type=no.type='button';yes.textContent='Aceitar e entrar';no.textContent='Não aceitar';for(const b of [yes,no])b.style.cssText='padding:12px;margin:6px;border:1px solid #527b75;border-radius:8px;background:white;color:#173b38;font:inherit';
 gate.append(title,p,yes,no,status);document.body.append(gate);
 gate.addEventListener('cancel',e=>e.preventDefault());
 function open(){if(!gate.open)gate.showModal()}
 yes.onclick=()=>{try{localStorage.setItem(key,'required-v1');record();gate.close()}catch(e){status.textContent='Não foi possível guardar a escolha neste navegador.'}};
 no.onclick=()=>{try{localStorage.setItem(key,'no');localStorage.removeItem(idKey)}catch(_){}status.textContent='Acesso não autorizado. Podes fechar esta página ou aceitar as condições.'};
 const privacy=document.createElement('button');privacy.type='button';privacy.textContent='Privacidade e condições de acesso';privacy.onclick=open;document.body.append(privacy);
 try{if(localStorage.getItem(key)==='required-v1'){record()}else open()}catch(_){open()}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
'use strict';
/* Local birthday reminders. Never send messages or mark them sent automatically. */
(function(){
 const KEY_DAY='gymbody-birthday-confirmed-v1',MODAL='gymBirthdayReminder';
 let shownDay='',seenDb=null,memDay='',memIds=new Set(),lastHidden=0;
 const esc=h, day=()=>today(), pt=()=>String(db.config?.pt||'').trim();
 function isBirthday(c,d){
  const v=String(c.nascimento||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v>d)return false;
  const parsed=new Date(v+'T12:00:00');if(Number.isNaN(parsed.getTime())||parsed.getMonth()+1!==Number(v.slice(5,7))||parsed.getDate()!==Number(v.slice(8,10)))return false;
  return v.slice(5)===d.slice(5);
 }
 function readConfirmed(d){
  if(memDay!==d){memDay=d;memIds=new Set()}
  try{const x=JSON.parse(localStorage.getItem(KEY_DAY)||'null');if(x?.day===d&&Array.isArray(x.ids))for(const id of x.ids)if(typeof id==='string')memIds.add(id)}catch{}
  return memIds;
 }
 const pending=()=>{const d=day(),done=readConfirmed(d);return blocked?[]:db.clientes.filter(c=>isBirthday(c,d)&&!done.has(c.id))};
 function mark(id){const d=day(),ids=readConfirmed(d);ids.add(id);try{localStorage.setItem(KEY_DAY,JSON.stringify({day:d,ids:[...ids]}));return true}catch{return false}}
 function message(c){const name=String(c.nome||'').trim().split(/\s+/)[0]||'';
  return 'Feliz aniversário, '+name+'! 🎉\nDesejo-te um excelente dia, cheio de saúde, alegria e bons momentos. Que continues a alcançar todos os teus objetivos!\nUm abraço,\n'+pt();
 }
 function phone(value){
  const raw=String(value||'').trim();if(!raw||!/^\+?[\d\s().-]+$/.test(raw))return '';
  const digits=raw.replace(/\D/g,'');let n='';
  if(raw.startsWith('+'))n=digits;
  else if(digits.startsWith('00'))n=digits.slice(2);
  else if(/^[236789]\d{8}$/.test(digits))n='351'+digits;
  else if(/^(351|34)\d{9}$/.test(digits))n=digits;
  return /^[1-9]\d{7,14}$/.test(n)?n:'';
 }
 const numberInput=c=>{const n=phone(c.contacto);return n?'+'+n:String(c.contacto||'')};
 function link(number,body){const n=phone(number);return n&&String(body).trim()?'https://wa.me/'+n+'?text='+encodeURIComponent(body):''}
 function close(){const el=document.getElementById(MODAL);if(!el)return;const focus=el._previousFocus;el.remove();if(focus?.isConnected)focus.focus();updateHome();document.dispatchEvent(new Event('gymBirthdayClosed'))}
 function show(force=false){
  if(seenDb!==db){seenDb=db;shownDay='';memIds=new Set();memDay=''}
  const d=day(),people=pending();
  if(!people.length||document.getElementById(MODAL)||document.getElementById('gymBackupReminder')||(!force&&shownDay===d)||document.visibilityState==='hidden')return;
  shownDay=d;
  const overlay=document.createElement('div');overlay.id=MODAL;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','gymBirthdayTitle');overlay._previousFocus=document.activeElement;
  overlay.innerHTML='<div class="gym-birthday-dialog"><div class="gym-birthday-heading"><h2 id="gymBirthdayTitle">Aniversários de hoje</h2><span class="gym-birthday-count">'+people.length+'</span></div><p class="muted">Prepara os parabéns e envia pelo WhatsApp. O envio é sempre confirmado por ti na aplicação WhatsApp.</p>'+(!pt()?'<p class="gym-birthday-warning">Regista o nome do Personal Trainer nas Definições antes de enviar.</p>':'')+people.map((c,i)=>'<article class="gym-birthday-person" data-birthday-index="'+i+'"><h3>'+esc(c.nome)+'</h3><label for="gymBirthdayPhone'+i+'">Contacto WhatsApp (indicativo internacional)</label><input id="gymBirthdayPhone'+i+'" type="tel" value="'+esc(numberInput(c))+'" placeholder="+351 9XX XXX XXX"><label for="gymBirthdayMessage'+i+'">Mensagem de aniversário</label><textarea id="gymBirthdayMessage'+i+'" rows="5" maxlength="2000">'+esc(message(c))+'</textarea><p class="gym-birthday-warning" data-birthday-status role="status"></p><div class="actions"><a class="gym-birthday-send" data-birthday-send target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a><button type="button" class="secondary" data-birthday-mark>Marcar como enviado</button></div></article>').join('')+'<button type="button" id="gymBirthdayLater" class="secondary">Mais tarde</button></div>';
  document.body.appendChild(overlay);
  people.forEach((c,i)=>{
   const card=overlay.querySelector('[data-birthday-index="'+i+'"]'),number=card.querySelector('input'),body=card.querySelector('textarea'),send=card.querySelector('[data-birthday-send]'),status=card.querySelector('[data-birthday-status]');
   const sync=()=>{const href=pt()?link(number.value,body.value):'';if(href){send.href=href;send.removeAttribute('aria-disabled');send.tabIndex=0}else{send.removeAttribute('href');send.setAttribute('aria-disabled','true');send.tabIndex=-1}status.textContent=!pt()?'Falta o nome do PT.':!phone(number.value)?'Confirma o número com indicativo internacional.':!body.value.trim()?'Escreve a mensagem.':''};
   number.addEventListener('input',sync);body.addEventListener('input',sync);sync();
   send.addEventListener('click',e=>{if(!send.hasAttribute('href')){e.preventDefault();return}status.textContent='Depois de enviares no WhatsApp, volta aqui e marca como enviado.'});
   card.querySelector('[data-birthday-mark]').onclick=()=>{if(!confirm('Confirmas que já enviaste os parabéns a '+c.nome+'?'))return;const persisted=mark(c.id);if(!persisted){status.textContent='Não foi possível guardar a confirmação neste dispositivo. Não será repetida nesta abertura.';return}card.remove();const left=overlay.querySelectorAll('[data-birthday-index]').length;if(!left){close();return}overlay.querySelector('.gym-birthday-count').textContent=String(left);updateHome()};
  });
  overlay.querySelector('#gymBirthdayLater').onclick=close;
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}if(e.key==='Tab'){const controls=[...overlay.querySelectorAll('button,input,textarea,a[href]')].filter(x=>!x.disabled);if(!controls.length)return;if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus()}}});
  overlay.querySelector('#gymBirthdayLater').focus();
 }
 function updateHome(){
  document.getElementById('gymBirthdayHome')?.remove();
  if(view!=='inicio'||!pending().length)return;
  const box=document.createElement('section');box.id='gymBirthdayHome';box.innerHTML='<button type="button" class="secondary" style="width:100%">Aniversários de hoje ('+pending().length+')</button>';root.prepend(box);box.querySelector('button').onclick=()=>show(true);
 }
 const css=document.createElement('style');css.textContent='#gymBirthdayReminder{position:fixed;inset:0;z-index:10000;background:#061d22b9;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}#gymBirthdayReminder .gym-birthday-dialog{background:#fff;color:#173b40;width:min(100%,520px);max-height:88dvh;overflow:auto;overscroll-behavior:contain;border-radius:20px;padding:20px;box-shadow:0 20px 70px #0005;box-sizing:border-box}#gymBirthdayReminder .gym-birthday-heading{display:flex;align-items:center;gap:12px}#gymBirthdayReminder h2{margin:0;font-size:1.35rem}#gymBirthdayReminder h3{margin:0 0 12px}#gymBirthdayReminder .gym-birthday-count{font-weight:750;border:1px solid currentColor;border-radius:20px;padding:4px 11px}#gymBirthdayReminder .gym-birthday-person{padding:14px 0;border-top:1px solid #76968f80}#gymBirthdayReminder input,#gymBirthdayReminder textarea{width:100%;box-sizing:border-box;font-size:16px;margin:5px 0 10px}#gymBirthdayReminder .actions{display:flex;flex-wrap:wrap;gap:8px}#gymBirthdayReminder .gym-birthday-send{display:inline-flex;align-items:center;justify-content:center;min-height:44px;background:#137a43;color:#fff;text-decoration:none;border-radius:10px;padding:9px 13px;font-weight:700;box-sizing:border-box}#gymBirthdayReminder .gym-birthday-send[aria-disabled=true]{opacity:.5;pointer-events:none}#gymBirthdayReminder .gym-birthday-warning{font-size:.9rem;line-height:1.4}#gymBirthdayLater{width:100%;margin-top:12px}html[data-gym-theme=dark] #gymBirthdayReminder .gym-birthday-dialog{background:#1c292d;color:#eef8f6}';document.head.appendChild(css);
 const oldRender=render;render=function(){oldRender();updateHome()};
 window.GymBodyBirthdays={check:()=>show(true),pending:()=>pending().map(c=>c.id)};
 // App open/reopen uses the device calendar day. No background messages.
 function check(){updateHome();show()}
 if(document.readyState==='complete')check();else window.addEventListener('load',check,{once:true});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){lastHidden=Date.now();return}if(lastHidden&&Date.now()-lastHidden>=5*60*1000&&!document.getElementById(MODAL))shownDay='';check()});
 window.addEventListener('focus',check);
 document.addEventListener('gymBackupClosed',check);
})();
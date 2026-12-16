'use strict';
(function(){
const $=s=>root.querySelector(s), arr=k=>Array.isArray(db[k])?db[k]:[], norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' '), safe=h;
const button=(label,action,cls='')=>'<button type="button" class="'+cls+'" data-gb2-action="'+action+'">'+label+'</button>';
let clientKey='',challengeKey='',draftTargets=[{group:'',key:'',target:100}],draftPeople=[],draftTitle='',draftDate=today(),noteClient='',noteEditing='';
const noteDrafts=new Map();
const css=document.createElement('style');css.textContent='.gb2-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.gb2-grid button{min-height:54px;white-space:normal}.gb2-meter{height:12px;width:100%;border-radius:8px;overflow:hidden;background:var(--line,#ddd)}.gb2-meter span{display:block;height:100%;background:var(--primary)}.gb2-number{font-size:2rem;font-weight:800;letter-spacing:-.05em}.gb2-check{display:flex;align-items:center;gap:8px;padding:8px 0}.gb2-check input{width:auto;min-height:auto}.gb2-clientlist button{width:100%;text-align:left;margin:4px 0}.gb2-target{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) auto;gap:6px;align-items:end}.gb2-target input{min-width:0;width:100%;box-sizing:border-box}.gb2-target button{padding:10px}';document.head.appendChild(css);
const micIcon='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></svg>';
const voiceButton=(action)=>'<button type="button" class="gb2-voice-shortcut" data-gb2-action="'+action+'">'+micIcon+'<span>Notas rápidas (voz ou texto)</span></button>';
const voiceCss=document.createElement('style');voiceCss.textContent='.gb2-voice-shortcut{display:flex;align-items:center;justify-content:center;gap:10px;min-height:54px;width:100%;margin:8px 0;font-weight:750}.gb2-voice-shortcut svg{flex-shrink:0}#gb2-mic{display:inline-flex;align-items:center;gap:8px}#gb2-voice{border:2px solid var(--primary);scroll-margin-top:16px}';document.head.appendChild(voiceCss);
screens.voz2=()=>'<section><h2>'+micIcon+' Notas rápidas</h2><p>Escolhe o cliente para guardar uma nota livre, sem preencher exercícios nem séries.</p><label for="gb2-voice-client">Cliente</label><select id="gb2-voice-client">'+options('clientes')+'</select><div class="actions"><button type="button" data-gb2-action="openvoice">Abrir bloco de notas</button>'+button('Voltar ao início','voiceback','secondary')+'</div><p id="gb2-voice-client-error" role="alert"></p></section>';
function openVoice(key){if(!get('clientes',key)){go('voz2');return}noteClient=key;noteEditing='';go('notas2')}
function go(v){view=v;render();window.scrollTo(0,0)}
function openClient(key){if(!get('clientes',key))return;clientKey=key;go('cliente2')}

const profileFields=[['numero','Número de cliente','text',30,true],['nome','Nome completo','text',120,true],['nascimento','Data de nascimento','date',0,false],['contacto','Contacto telefónico / WhatsApp','tel',40,false],['email','Email','email',120,false],['inscricao','Data de inscrição','date',0,false]];
const displayDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||''))?v.split('-').reverse().join('/'):String(v||'');
function personalData(c){
 return '<section><h2>Dados pessoais</h2><dl class="gb2-personal-data">'+profileFields.map(([k,label,type])=>'<div><dt>'+label+'</dt><dd>'+safe((type==='date'?displayDate(c[k]):c[k])||'Por preencher')+'</dd></div>').join('')+'<div><dt>Notas administrativas</dt><dd style="white-space:pre-wrap">'+safe(c.notas||'Sem notas')+'</dd></div></dl>'+button('Editar dados do cliente','editprofile')+'</section>';
}
const profileStyle=document.createElement('style');profileStyle.textContent='.gb2-personal-data{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}.gb2-personal-data dt{font-size:.8rem;color:var(--muted)}.gb2-personal-data dd{margin:4px 0;font-weight:650;overflow-wrap:anywhere}.gb2-personal-data div:last-child{grid-column:1/-1}#gb2-edit-client input,#gb2-edit-client textarea{font-size:16px}#gb2-edit-client button{min-height:44px}';document.head.appendChild(profileStyle);
screens.editarcliente2=()=>{
 const c=get('clientes',clientKey);if(!c)return '<section><h2>Cliente indisponível</h2>'+button('Voltar a clientes','clients')+'</section>';
 return '<section><h2>Editar dados do cliente</h2><p class="muted">Atualiza os dados sem alterar o histórico, planos, avaliações, pagamentos ou notas de treino.</p><form id="gb2-edit-client"><div class="grid">'+profileFields.map(([k,label,type,max,required])=>'<div><label for="gb2-edit-'+k+'">'+label+'</label><input id="gb2-edit-'+k+'" name="'+k+'" type="'+type+'" value="'+safe(c[k])+'" '+(required?'required ':'')+(max?'maxlength="'+max+'" ':'')+(k==='nascimento'?'max="'+today()+'" ':'')+'></div>').join('')+'</div><label for="gb2-edit-notas">Notas administrativas</label><textarea id="gb2-edit-notas" name="notas" maxlength="500" rows="4">'+safe(c.notas)+'</textarea><p id="gb2-profile-error" role="alert" hidden></p><div class="actions"><button type="submit">Guardar alterações</button>'+button('Cancelar','canceledit','secondary')+'</div></form></section>';
};
function bindProfile(){
 const c=get('clientes',clientKey),form=$('#gb2-edit-client');
 if(!c||!form){$('[data-gb2-action="clients"]')?.addEventListener('click',()=>go('clientes'));return}
 const original=new FormData(form);
 $('[data-gb2-action="canceledit"]').onclick=()=>{const current=new FormData(form);if([...original.entries()].some(([k,v])=>current.get(k)!==v)&&!confirm('Descartar alterações não guardadas?'))return;openClient(c.id)};
 form.addEventListener('submit',e=>{
  e.preventDefault();const f=new FormData(form),changes={};for(const [k] of profileFields)changes[k]=String(f.get(k)||'').trim();changes.notas=String(f.get('notas')||'').trim();
  const fail=(message,k)=>{const err=$('#gb2-profile-error');err.hidden=false;err.textContent=message;err.style.border='1px solid currentColor';err.style.padding='10px';if(k)$('#gb2-edit-'+k)?.focus()};
  if(!changes.numero)return fail('Indica o número de cliente.','numero');
  if(!changes.nome)return fail('Indica o nome completo.','nome');
  if(db.clientes.some(x=>x.id!==c.id&&String(x.numero||'').trim().toLowerCase()===changes.numero.toLowerCase()))return fail('Este número de cliente já está atribuído a outro cliente.','numero');
  for(const k of ['nascimento','inscricao'])if(changes[k]&&!validChallengeDate(changes[k]))return fail('Indica uma data válida.',k);
  if(changes.nascimento&&changes.nascimento>today())return fail('A data de nascimento não pode estar no futuro.','nascimento');
  const old=db.clientes;const index=old.findIndex(x=>x.id===c.id);if(index<0)return fail('O cliente já não existe.');
  db.clientes=old.map(x=>x.id===c.id?{...x,...changes}:x);
  if(!save()){db.clientes=old;return}
  openClient(c.id);const heading=root.querySelector('section h2');if(heading)heading.insertAdjacentHTML('afterend','<p role="status" class="muted">Dados do cliente atualizados.</p>');
 });
}

function clientList(q=''){return db.clientes.filter(c=>norm(c.nome+' '+c.numero).includes(norm(q))).slice().sort((a,b)=>a.nome.localeCompare(b.nome,'pt')).map(c=>'<button type="button" class="secondary" data-gb2-client="'+safe(c.id)+'">'+safe(c.nome)+' · N.º '+safe(c.numero)+'</button>').join('')||'<p class="muted">Sem clientes encontrados.</p>'}
screens.cliente2=()=>{
const c=get('clientes',clientKey);if(!c)return '<section><h2>Cliente indisponível</h2>'+button('Voltar a clientes','clients')+'</section>';
const sessions=arr('sessoes').filter(x=>x.clienteId===c.id).sort((a,b)=>String(b.data).localeCompare(String(a.data))), plans=arr('planosDatados').filter(x=>x.clienteId===c.id).sort((a,b)=>String(b.data).localeCompare(String(a.data))), evals=arr('avaliacoes').filter(x=>x.clienteId===c.id).sort((a,b)=>String(b.data).localeCompare(String(a.data))), d=new Date(),paid=db.pagamentos?.[c.id+'|'+d.getFullYear()+'|'+(d.getMonth()+1)]===true;
return '<section>'+button('‹ Todos os clientes','clients','secondary')+'<h2>'+safe(c.nome)+'</h2><p>N.º '+safe(c.numero)+' · '+safe(c.contacto||'Sem contacto')+'</p><div class="gb2-grid"><div class="item"><strong>'+sessions.length+'</strong><p>Sessões</p></div><div class="item"><strong>'+plans.length+'</strong><p>Planos</p></div><div class="item"><strong>'+safe(evals[0]?.peso||'—')+'</strong><p>Último peso (kg)</p></div><div class="item"><strong>'+(paid?'Pago':'Em falta')+'</strong><p>Pagamento deste mês</p></div></div></section>'+personalData(c)+'<section><h2>Bloco de notas ('+notesFor(c.id).length+')</h2><p class="muted">Apontamentos de treino, separados do histórico oficial.</p>'+voiceButton('voice')+noteSummary(c.id)+'</section><section><h2>Preparar treino</h2><div class="gb2-grid">'+button('Trabalho por objetivo','objective')+button('Treino no ginásio','gym')+button('Treino em casa','home')+button('Gerador de treinos','generator','secondary')+button('Planos e PDF ilustrado','plans','secondary')+'</div></section><section><h2>Registar treino realizado</h2><div class="gb2-grid">'+button('Sessão livre','free','secondary')+button('Usar um plano','planned')+button('Avaliações','assessment','secondary')+button('Relatórios de evolução','reports','secondary')+button('Pagamentos','payments','secondary')+'</div></section><section><h2>Últimas sessões</h2>'+(sessions.slice(0,5).map(s=>'<article class="item"><strong>'+safe(s.data)+'</strong><p>'+safe(s.tipo==='grupo'?'Desafio de grupo: '+s.plano:s.plano||'Sessão livre')+' · '+(s.exercicios||[]).length+' exercícios</p>'+(s.tipo==='grupo'?(s.exercicios||[]).map(e=>'<p>'+safe(get('exercicios',e.exercicioId)?.nome||'Exercício')+': '+(e.series||[]).reduce((n,x)=>n+Number(x.reps||0),0)+' repetições</p>').join(''):'')+'</article>').join('')||'<p class="muted">Sem sessões registadas.</p>')+'<h2>Últimos planos</h2>'+(plans.slice(0,5).map(p=>'<article class="item"><strong>'+safe(p.data)+' · '+safe(p.tipo||p.nome)+'</strong><div class="actions"><button type="button" data-gb2-pdf="'+safe(p.id)+'">PDF ilustrado</button>'+(p.data>=today()?'<button type="button" data-gb2-share="'+safe(p.id)+'">Partilhar</button>':'')+'</div></article>').join('')||'<p class="muted">Sem planos guardados.</p>')+'</section>';
};
function clientAction(a){const k=clientKey;if(a==='clients')return go('clientes');if(!get('clientes',k))return;
if(a==='gym'||a==='home'||a==='plans')return window.GymBodyOpenClientPlans(k,a==='plans'?'history':'new',a==='home'?'casa':'ginasio');
if(a==='objective')return window.GymBodyOpenClientObjective?.(k);
if(a==='editprofile')return go('editarcliente2');
if(a==='voice')return openVoice(k);
if(a==='free'||a==='planned')return window.GymBodyOpenClientSession(k,a==='planned'?'plano':'livre');
if(a==='reports'){if(window.GymBodyOpenClientReport)return window.GymBodyOpenClientReport(k);selectedClient=k;go('relatorios');return}
if(a==='assessment'){go('avaliacoes');const el=$('#avaliacao [name="clienteId"]');if(el){el.value=k;el.dispatchEvent(new Event('change',{bubbles:true}))}return}
if(a==='payments')return go('pagamentos');
if(a==='generator'){go('gerador');const el=$('#genWorkout [name="clienteId"]');if(el)el.value=k}
}
const collection=()=>arr('desafiosGrupo');
// Challenges are the source of truth; personal sessions and legacy records are derived.
function projectChallenges(data){
 const challenges=data.desafiosGrupo;
 if(challenges===undefined)return data;
 if(!Array.isArray(challenges))throw Error('Desafios inválidos.');
 const catalog=(data.exercicios||[]).slice(), clients=new Set((data.clientes||[]).map(c=>c.id)), sessions=(data.sessoes||[]).filter(s=>!s.desafioGrupoId), records=(data.registos||[]).filter(r=>!r.desafioGrupoId);
 const unique=rows=>Array.isArray(rows)&&rows.every(x=>x&&typeof x.id==='string'&&x.id.trim())&&new Set(rows.map(x=>x.id)).size===rows.length;
 const singular=x=>norm(x).replace(/s$/,'');
 if(!unique(challenges))throw Error('Identificadores de desafios inválidos.');
 const migrated=challenges.map(c=>{
  if(typeof c.title!=='string'||!c.title.trim()||typeof c.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(c.date)||!unique(c.targets)||!c.targets.length||!unique(c.people)||!c.people.length||!unique(c.entries))throw Error('Estrutura de desafio inválida.');
  const targets=c.targets.map(t=>{
   if(typeof t.name!=='string'||!t.name.trim()||!Number.isInteger(t.target)||t.target<1)throw Error('Objetivo inválido.');
   let ex=t.exerciseId?catalog.find(x=>x.id===t.exerciseId):null;
   if(!ex){
    const exact=catalog.filter(x=>norm(x.nome)===norm(t.name)),similar=catalog.filter(x=>singular(x.nome)===singular(t.name));
    if(exact.length===1)ex=exact[0];else if(!exact.length&&similar.length===1)ex=similar[0];
    else if(exact.length>1||similar.length>1)throw Error('Exercício ambíguo: '+t.name+'. Seleciona o nome exato na biblioteca.');
    else {ex={id:'gb2-ex:'+c.id+':'+t.id,nome:t.name,grupo:'Outro',medicao:'reps',origem:'desafio'};if(catalog.some(x=>x.id===ex.id))throw Error('Identificador de exercício em conflito.');catalog.push(ex)}
   }
   if(ex.medicao==='tempo')throw Error('Os desafios de repetições não suportam exercícios medidos por tempo: '+t.name);
   return {...t,exerciseId:ex.id};
  });
  const personIds=new Set(c.people.map(p=>p.id)),targetIds=new Set(targets.map(t=>t.id));
  for(const e of c.entries)if(!personIds.has(e.personId)||!targetIds.has(e.targetId)||!Number.isInteger(e.reps)||e.reps<1||e.reps>1000000)throw Error('Contribuição inválida.');
  for(const p of c.people){
   const entries=c.entries.filter(e=>e.personId===p.id);if(!entries.length)continue;
   if(!clients.has(p.id))throw Error('Participante com contribuições não encontrado na lista de clientes.');
   const sessionId='gb2-session:'+c.id+':'+p.id;
   const byExercise=new Map();
   for(const e of entries){
    const t=targets.find(t=>t.id===e.targetId);
    if(!byExercise.has(t.exerciseId))byExercise.set(t.exerciseId,[]);
    byExercise.get(t.exerciseId).push({reps:e.reps,carga:null,done:true,desafioContribuicao:true,contribuicaoId:e.id});
    records.push({id:'gb2-record:'+c.id+':'+e.id,sessionId,clienteId:p.id,exercicioId:t.exerciseId,data:c.date,series:0,reps:e.reps,carga:null,medicao:'reps',notas:'Desafio de grupo: '+c.title,desafioGrupoId:c.id,contribuicaoId:e.id});
   }
   sessions.push({id:sessionId,clienteId:p.id,data:c.date,tipo:'grupo',plano:c.title,notas:'Desafio de grupo · carga e séries não especificadas',desafioGrupoId:c.id,exercicios:[...byExercise].map(([exercicioId,series])=>({exercicioId,medicao:'reps',series}))});
  }
  return {...c,targets};
 });
 if(!unique(catalog)||!unique(sessions)||!unique(records))throw Error('Identificadores em conflito ao atualizar o histórico.');
 return {...data,exercicios:catalog,sessoes:sessions,registos:records,desafiosGrupo:migrated};
}
window.GymBodyProjectChallenges=projectChallenges;
function updateChallenges(next,extraExercises=[]){
 const old={desafiosGrupo:db.desafiosGrupo,exercicios:db.exercicios,sessoes:db.sessoes,registos:db.registos};
 try{const projected=projectChallenges({...db,exercicios:[...db.exercicios,...extraExercises],desafiosGrupo:next});for(const key of Object.keys(old))db[key]=projected[key];if(!save()){Object.assign(db,old);return false}return true}
 catch(e){Object.assign(db,old);alert('Não foi possível atualizar o desafio: '+e.message);return false}
}
if(Array.isArray(db.desafiosGrupo)&&db.desafiosGrupo.length){
 try{const projected=projectChallenges(db);if(['desafiosGrupo','exercicios','sessoes','registos'].some(k=>JSON.stringify(projected[k])!==JSON.stringify(db[k])))updateChallenges(db.desafiosGrupo)}catch(e){alert('Não foi possível sincronizar o histórico de desafios: '+e.message)}
}
const total=(c,t)=>c.entries.filter(e=>e.targetId===t.id).reduce((n,e)=>n+e.reps,0);
const completed=c=>c.targets.every(t=>total(c,t)>=t.target);
const status=c=>c.closed?'Encerrado':completed(c)?'Objetivo alcançado':'Em curso';
const challenge=()=>collection().find(c=>c.id===challengeKey);
let groupRemote=[],groupRemoteLoading=false,groupRemoteError='';
const broadGroup=g=>({Quadríceps:'Pernas',Isquiotibiais:'Pernas',Glúteos:'Pernas',Gémeos:'Pernas',Bíceps:'Braços',Tríceps:'Braços',Antebraços:'Braços'})[g]||g||'Outro';
function groupCatalog(){
 const local=db.exercicios.filter(e=>e.medicao!=='tempo').map(e=>({...e,key:'local:'+e.id,source:'local'}));
 const atlas=(window.GymBodyExerciseCatalog?.catalog||[]).filter(e=>e.medicao!=='tempo'&&!db.exercicios.some(x=>(x.code&&x.code===e.code)||norm(x.nome)===norm(e.nome)||norm(x.nome)===norm(e.nomeAnterior))).map(e=>({...e,key:'atlas:'+e.code,source:'atlas'}));
 const remote=groupRemote.filter(e=>e.medicao!=='tempo'&&!db.exercicios.some(x=>x.repdbId===e.repdbId||norm(x.nome)===norm(e.nome))&&!atlas.some(x=>norm(x.nome)===norm(e.nome))).map(e=>({...e,key:'remote:'+e.repdbId,source:'remote'}));
 return [...local,...atlas,...remote].sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));
}
function groupsFor(all){const allGroups=new Set(all.flatMap(e=>[e.grupo||'Outro',broadGroup(e.grupo)]));const main=['Pernas','Peito','Costas','Ombros','Braços','Core','Cardio','Outro'];return [...main.filter(g=>allGroups.has(g)),...[...allGroups].filter(g=>!main.includes(g)).sort((a,b)=>a.localeCompare(b,'pt'))]}
function groupOptions(t,i,all){const group=t.group;return '<option value="">Selecionar exercício</option>'+all.filter(e=>!group||e.grupo===group||broadGroup(e.grupo)===group||e.key===t.key).map(e=>'<option value="'+safe(e.key)+'" '+(e.key===t.key?'selected':'')+'>'+safe(e.nome)+(e.nomeAnterior?' — '+safe(e.nomeAnterior):'')+'</option>').join('')}
function targetInputs(){const all=groupCatalog(),groups=groupsFor(all);return draftTargets.map((t,i)=>'<article class="item gb2-select-target"><strong>Exercício '+(i+1)+'</strong><label for="gb2-group-'+i+'">Grupo muscular</label><select id="gb2-group-'+i+'" data-gb2-group="'+i+'"><option value="">Todos os grupos</option>'+groups.map(g=>'<option value="'+safe(g)+'" '+(g===t.group?'selected':'')+'>'+safe(g)+'</option>').join('')+'</select><label for="gb2-exercise-'+i+'">Exercício</label><select id="gb2-exercise-'+i+'" data-gb2-exercise="'+i+'">'+groupOptions(t,i,all)+'</select><label for="gb2-target-'+i+'">Objetivo (repetições)</label><input id="gb2-target-'+i+'" type="number" min="1" max="1000000" step="1" inputmode="numeric" data-gb2-target="'+i+'" value="'+safe(t.target)+'"><div class="actions"><button type="button" class="secondary" data-gb2-remove="'+i+'">Retirar exercício</button></div></article>').join('')}
async function loadGroupRemote(){
 if(groupRemoteLoading)return;
 groupRemoteLoading=true;groupRemoteError='';const b=$('#gb2-load-atlas'),status=$('#gb2-atlas-status');if(b)b.disabled=true;if(status)status.textContent='A carregar Atlas online…';
 try{const rows=await window.GymBodyAllExercises();groupRemote=rows.map(x=>window.GymBodyRepDBInfo(x))}
 catch(e){groupRemoteError='Atlas online indisponível. Podes continuar com a biblioteca local e o catálogo base.'}
 finally{groupRemoteLoading=false;if(view==='desafios'&&challengeMode==='new'&&$('#gb2-title')){retainForm();render()}}
}
function formError(message,selector){const el=$('#gb2-form-error');if(el){el.hidden=false;el.textContent=message}const field=$(selector);if(field){field.focus();field.scrollIntoView({block:'center',behavior:'smooth'})}else el?.scrollIntoView({block:'center',behavior:'smooth'})}
function validChallengeDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T12:00:00');return !Number.isNaN(d.getTime())&&d.getFullYear()===Number(value.slice(0,4))&&d.getMonth()+1===Number(value.slice(5,7))&&d.getDate()===Number(value.slice(8,10))}
function challengeList(){return '<section><h2>Desafios de grupo</h2><p>Objetivos coletivos e contribuições individuais em tempo real. Cada contribuição atualiza automaticamente a ficha pessoal do participante.</p>'+button('Novo desafio','newchallenge')+'</section><section><h2>Histórico</h2>'+(collection().slice().reverse().map(c=>'<article class="item"><strong>'+safe(c.title)+'</strong><p>'+safe(c.date)+' · '+c.people.length+' participantes · '+status(c)+'</p><button type="button" data-gb2-challenge="'+safe(c.id)+'">Abrir desafio</button></article>').join('')||'<p class="muted">Ainda não existem desafios.</p>')+'</section>'}
function challengeForm(){return '<section>'+button('‹ Voltar','challengeList','secondary')+'<h2>Novo desafio de grupo</h2><label for="gb2-title">Nome (opcional)</label><input id="gb2-title" maxlength="100" value="'+safe(draftTitle)+'" placeholder="Desafio de grupo"><label for="gb2-date">Data</label><input id="gb2-date" type="date" value="'+safe(draftDate)+'"><h3>Participantes</h3><p class="muted" id="gb2-people-count">'+draftPeople.length+' selecionados</p>'+db.clientes.map(c=>'<label class="gb2-check"><input type="checkbox" data-gb2-person="'+safe(c.id)+'" '+(draftPeople.includes(c.id)?'checked':'')+'>'+safe(c.nome)+'</label>').join('')+'<h3>Objetivos coletivos</h3><p class="muted">Escolhe o grupo muscular e depois o exercício. A biblioteca local e o catálogo base estão disponíveis sem internet.</p><div class="actions"><button type="button" id="gb2-load-atlas" class="secondary" '+(groupRemoteLoading?'disabled':'')+'>Carregar Atlas completo online</button></div><p id="gb2-atlas-status" role="status">'+safe(groupRemoteError||(groupRemote.length?groupRemote.length+' exercícios do Atlas carregados.':groupRemoteLoading?'A carregar…':''))+'</p>'+targetInputs()+'<div class="actions">'+button('+ Exercício','addtarget','secondary')+button('Iniciar desafio','startchallenge')+'</div><p id="gb2-form-error" role="alert" hidden style="font-weight:700;color:inherit;border:2px solid #d7764b;padding:12px;border-radius:10px"></p></section>'}
function challengeDetail(c){return '<section>'+button('‹ Todos os desafios','challengeList','secondary')+'<h2>'+safe(c.title)+'</h2><p>'+safe(c.date)+' · '+status(c)+'</p>'+c.targets.map(t=>{const n=total(c,t);return '<article class="item"><strong>'+safe(t.name)+'</strong><div class="gb2-number">'+Math.max(0,t.target-n)+'</div><p>Em falta · '+n+' realizadas / '+t.target+' objetivo'+(n>t.target?' · '+(n-t.target)+' extra':'')+'</p><div class="gb2-meter" role="progressbar" aria-label="'+safe(t.name)+'" aria-valuenow="'+Math.min(n,t.target)+'" aria-valuemax="'+t.target+'"><span style="width:'+Math.min(100,n/t.target*100)+'%"></span></div></article>'}).join('')+'</section>'+(!c.closed?'<section><h2>Registar contribuição</h2><form id="gb2-entry"><label>Participante</label><select name="person" required><option value="">Selecionar</option>'+c.people.map(p=>'<option value="'+safe(p.id)+'">'+safe(p.name)+'</option>').join('')+'</select><label>Exercício</label><select name="target" required><option value="">Selecionar</option>'+c.targets.map(t=>'<option value="'+safe(t.id)+'">'+safe(t.name)+'</option>').join('')+'</select><label>Repetições realizadas</label><input name="reps" required type="number" inputmode="numeric" min="1" max="1000000" step="1"><div class="actions"><button>Registar e descontar</button>'+button('Encerrar desafio','closechallenge','secondary')+'</div></form></section>':'<section>'+button('Reabrir desafio','reopenchallenge','secondary')+'</section>')+'<section><h2>Contribuição por participante</h2>'+c.people.map(p=>'<article class="item"><strong>'+safe(p.name)+'</strong><p>'+c.targets.map(t=>safe(t.name)+': '+c.entries.filter(e=>e.personId===p.id&&e.targetId===t.id).reduce((n,e)=>n+e.reps,0)).join(' · ')+'</p></article>').join('')+'</section><section><h2>Registos</h2>'+(c.entries.slice().reverse().map(e=>'<article class="item"><strong>'+safe(c.people.find(p=>p.id===e.personId)?.name)+' · '+e.reps+' rep.</strong><p>'+safe(c.targets.find(t=>t.id===e.targetId)?.name)+'</p>'+(!c.closed?'<button type="button" class="danger" data-gb2-undo="'+safe(e.id)+'">Anular registo</button>':'')+'</article>').join('')||'<p class="muted">Sem contribuições.</p>')+'</section>'}
let challengeMode='list';
screens.desafios=()=>challengeMode==='new'?challengeForm():challengeMode==='detail'&&challenge()?challengeDetail(challenge()):challengeList();
function retainForm(){if(!$('#gb2-title'))return;draftTitle=$('#gb2-title').value;draftDate=$('#gb2-date').value;draftPeople=[...root.querySelectorAll('[data-gb2-person]:checked')].map(e=>e.dataset.gb2Person);draftTargets=draftTargets.map((t,i)=>({group:$('[data-gb2-group="'+i+'"]').value,key:$('[data-gb2-exercise="'+i+'"]').value,target:$('[data-gb2-target="'+i+'"]').value}))}
const replaceChallenge=c=>updateChallenges(collection().map(x=>x.id===c.id?c:x));
function challengeAction(a){
 if(a==='challengeList'){challengeMode='list';render()}
 else if(a==='newchallenge'){draftTitle='';draftDate=today();draftTargets=[{group:'',key:'',target:100}];draftPeople=[];challengeMode='new';render()}
 else if(a==='addtarget'){retainForm();draftTargets.push({group:'',key:'',target:100});render()}
 else if(a==='startchallenge'){
  retainForm();
  if(!validChallengeDate(draftDate))return formError('Seleciona uma data válida para o desafio.','#gb2-date');
  const people=draftPeople.map(k=>get('clientes',k)).filter(Boolean).map(c=>({id:c.id,name:c.nome}));
  if(!people.length)return formError('Seleciona pelo menos um participante.','[data-gb2-person]');
  const all=groupCatalog(),targets=[],extra=[],seen=new Set();
  for(let i=0;i<draftTargets.length;i++){
   const t=draftTargets[i];
   // An untouched extra row is not a selected exercise and must not prevent starting.
   if(!t.key&&!t.group&&Number(t.target)===100)continue;
   const ex=all.find(x=>x.key===t.key);
   if(!ex)return formError('Escolhe o exercício na linha '+(i+1)+'.','#gb2-exercise-'+i);
   const target=Number(t.target);
   if(!String(t.target).trim()||!Number.isInteger(target)||target<1||target>1000000)return formError('Indica um objetivo inteiro entre 1 e 1 000 000 para '+ex.nome+'.','#gb2-target-'+i);
   const canonical=norm(ex.nome);
   if(seen.has(ex.key)||seen.has('name:'+canonical))return formError('O exercício '+ex.nome+' já está no desafio.','#gb2-exercise-'+i);
   seen.add(ex.key);seen.add('name:'+canonical);
   let exerciseId=ex.id;
   if(ex.source!=='local'){exerciseId=id();const {key,source,id:ignored,...info}=ex;extra.push({...info,id:exerciseId,medicao:'reps'})}
   targets.push({id:id(),name:ex.nome,exerciseId,target});
  }
  if(!targets.length)return formError('Seleciona pelo menos um exercício.','#gb2-exercise-0');
  const c={id:id(),title:draftTitle.trim()||'Desafio de grupo — '+draftDate.slice(8)+'/'+draftDate.slice(5,7)+'/'+draftDate.slice(0,4),date:draftDate,targets,people,entries:[],closed:false};
  if(updateChallenges([...collection(),c],extra)){challengeKey=c.id;challengeMode='detail';render();window.scrollTo(0,0)}
 }else if(a==='closechallenge'||a==='reopenchallenge'){const c=challenge();if(!c)return;if(a==='closechallenge'&&!confirm('Encerrar este desafio?'))return;if(replaceChallenge({...c,closed:a==='closechallenge'}))render()}
}
function bindChallenge(){
$('#gb2-load-atlas')?.addEventListener('click',loadGroupRemote);
root.querySelectorAll('[data-gb2-group]').forEach(el=>el.addEventListener('change',()=>{const i=Number(el.dataset.gb2Group);retainForm();draftTargets[i].group=el.value;draftTargets[i].key='';const select=$('#gb2-exercise-'+i);select.innerHTML=groupOptions(draftTargets[i],i,groupCatalog());select.value=''}));
root.querySelectorAll('[data-gb2-person]').forEach(el=>el.addEventListener('change',()=>{const count=$('#gb2-people-count');if(count)count.textContent=root.querySelectorAll('[data-gb2-person]:checked').length+' selecionados'}));
root.querySelectorAll('[data-gb2-action]').forEach(b=>b.onclick=()=>challengeAction(b.dataset.gb2Action));
root.querySelectorAll('[data-gb2-challenge]').forEach(b=>b.onclick=()=>{challengeKey=b.dataset.gb2Challenge;challengeMode='detail';render()});
root.querySelectorAll('[data-gb2-remove]').forEach(b=>b.onclick=()=>{retainForm();if(draftTargets.length>1)draftTargets.splice(Number(b.dataset.gb2Remove),1);else draftTargets=[{group:'',key:'',target:100}];render()});
$('#gb2-entry')?.addEventListener('submit',e=>{e.preventDefault();const c=challenge(),f=new FormData(e.target),personId=String(f.get('person')),targetId=String(f.get('target')),reps=Number(f.get('reps'));if(!c||c.closed||!c.people.some(p=>p.id===personId)||!c.targets.some(t=>t.id===targetId)||!Number.isInteger(reps)||reps<1||reps>1000000)return alert('Confirma os dados da contribuição.');if(replaceChallenge({...c,entries:[...c.entries,{id:id(),personId,targetId,reps,at:new Date().toISOString()}]})){render();const form=$('#gb2-entry');if(form){form.elements.person.value=personId;form.elements.target.value=targetId;form.elements.reps.focus()}}});
root.querySelectorAll('[data-gb2-undo]').forEach(b=>b.onclick=()=>{const c=challenge();if(c&&!c.closed&&confirm('Anular esta contribuição?'))if(replaceChallenge({...c,entries:c.entries.filter(e=>e.id!==b.dataset.gb2Undo)}))render()});
}
// Free notes are independent of sessions, reports and challenge contributions.
const allNotes=()=>arr('notasRapidas');
const notesFor=key=>allNotes().filter(n=>n.clienteId===key).slice().sort((a,b)=>String(b.criadaEm).localeCompare(String(a.criadaEm)));
const officialFor=n=>arr('sessoes').find(s=>s.clienteId===n.clienteId&&s.notaRapidaId===n.id);
function saveNotes(next){const old=db.notasRapidas;db.notasRapidas=next;if(!save()){db.notasRapidas=old;return false}return true}
const noteDate=n=>{const d=new Date(n.criadaEm);return Number.isNaN(d.getTime())?'':d.toLocaleString('pt-PT',{dateStyle:'short',timeStyle:'short'})};
const noteSummary=key=>notesFor(key).slice(0,3).map(n=>'<article class="item"><small>'+safe(noteDate(n))+' · '+(officialFor(n)?'Registada':'Por tratar')+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+safe(n.texto.length>180?n.texto.slice(0,180)+'…':n.texto)+'</p></article>').join('');
const noteStyle=document.createElement('style');noteStyle.textContent='.gb2-note-text{white-space:pre-wrap;overflow-wrap:anywhere;font-size:1rem!important}.gb2-note-editor textarea{min-height:145px;font-size:16px}.gb2-note-editor button{min-height:44px}.gb2-note-status{font-size:.84rem;font-weight:650}';document.head.appendChild(noteStyle);
screens.notas2=()=>{
 const c=get('clientes',noteClient);if(!c)return '<section><h2>Cliente indisponível</h2>'+button('Voltar ao início','voiceback')+'</section>';
 const editing=notesFor(c.id).find(n=>n.id===noteEditing),notes=notesFor(c.id);
 return '<section class="gb2-note-editor">'+button('‹ Ficha do cliente','noteback','secondary')+'<h2>Notas rápidas · '+safe(c.nome)+'</h2><p class="muted">Toca no campo e usa o microfone do teclado do iPhone, ou escreve livremente. Não é necessário usar nomes exatos nem um formato especial.</p><label for="gb2-note-text">'+(editing?'Editar nota':'Nova nota')+'</label><textarea id="gb2-note-text" maxlength="4000" rows="5" placeholder="Ex.: Fez 3 séries de 10 agachamentos. Rever técnica no próximo treino.">'+safe(editing?editing.texto:noteDrafts.get(c.id)||'')+'</textarea><div class="actions"><button type="button" id="gb2-note-dictate" class="secondary">'+micIcon+' Ditar pelo teclado</button><button type="button" id="gb2-note-save">'+(editing?'Guardar alterações':'Guardar nota')+'</button>'+(editing?button('Cancelar edição','cancelnote','secondary'):'')+'</div><p id="gb2-note-status" role="status"></p></section><section><h2>Notas guardadas ('+notes.length+')</h2><p class="muted">Só entram no histórico oficial se criares e guardares uma sessão de treino. Podes apagar as notas sem apagar os treinos.</p>'+notes.map(n=>'<article class="item"><div class="gb2-note-status">'+safe(noteDate(n))+' · '+(officialFor(n)?'Registada no treino':'Por tratar')+'</div><p class="gb2-note-text">'+safe(n.texto)+'</p><div class="actions">'+(!officialFor(n)?'<button type="button" data-gb2-note-register="'+safe(n.id)+'">Criar registo oficial</button>':'')+'<button type="button" class="secondary" data-gb2-note-edit="'+safe(n.id)+'">Editar</button><button type="button" class="danger" data-gb2-note-delete="'+safe(n.id)+'">Eliminar nota</button></div></article>').join('')+(notes.length?'<div class="actions">'+button('Eliminar todas as notas','deleteallnotes','danger')+'</div>':'<p class="muted">Ainda não existem notas para este cliente.</p>')+'</section>';
};
function bindNotes(){
 const c=get('clientes',noteClient);if(!c){$('[data-gb2-action="voiceback"]')?.addEventListener('click',()=>go('inicio'));return}
 const input=$('#gb2-note-text'),status=$('#gb2-note-status');
 input.addEventListener('input',()=>{if(!noteEditing)noteDrafts.set(c.id,input.value)});
 $('#gb2-note-dictate').onclick=()=>{input.focus();status.textContent='Toca no microfone do teclado e dita livremente.'};
 $('#gb2-note-save').onclick=()=>{const text=input.value.trim();if(!text){status.textContent='Escreve ou dita uma nota antes de guardar.';input.focus();return}if(text.length>4000){status.textContent='Máximo de 4000 caracteres por nota.';return}const old=notesFor(c.id).find(n=>n.id===noteEditing);if(noteEditing&&!old){status.textContent='Nota já não existe.';return}const next=old?allNotes().map(n=>n.id===old.id?{...n,texto:text,alteradaEm:new Date().toISOString()}:n):[...allNotes(),{id:id(),clienteId:c.id,texto:text,data:today(),criadaEm:new Date().toISOString()}];if(saveNotes(next)){noteEditing='';if(!old)noteDrafts.delete(c.id);render();$('#gb2-note-status').textContent='Nota guardada.'}};
 $('[data-gb2-action="noteback"]').onclick=()=>{if(noteEditing&&input.value!==notesFor(c.id).find(n=>n.id===noteEditing)?.texto&&!confirm('Descartar alterações não guardadas?'))return;noteEditing='';openClient(c.id)};
 $('[data-gb2-action="cancelnote"]')?.addEventListener('click',()=>{noteEditing='';render()});
 root.querySelectorAll('[data-gb2-note-edit]').forEach(b=>b.onclick=()=>{if(noteEditing&&input.value!==notesFor(c.id).find(n=>n.id===noteEditing)?.texto&&!confirm('Descartar alterações não guardadas?'))return;noteEditing=b.dataset.gb2NoteEdit;render();$('#gb2-note-text').focus()});
 root.querySelectorAll('[data-gb2-note-delete]').forEach(b=>b.onclick=()=>{const n=notesFor(c.id).find(n=>n.id===b.dataset.gb2NoteDelete);if(!n||!confirm('Eliminar esta nota? Os treinos oficiais mantêm-se.'))return;if(saveNotes(allNotes().filter(x=>x.id!==n.id))){if(noteEditing===n.id)noteEditing='';render()}});
 $('[data-gb2-action="deleteallnotes"]')?.addEventListener('click',()=>{const count=notesFor(c.id).length;if(!count||!confirm('Eliminar as '+count+' notas deste cliente? Os treinos oficiais mantêm-se.'))return;if(saveNotes(allNotes().filter(n=>n.clienteId!==c.id))){noteEditing='';render()}});
 root.querySelectorAll('[data-gb2-note-register]').forEach(b=>b.onclick=()=>{const n=notesFor(c.id).find(n=>n.id===b.dataset.gb2NoteRegister);if(!n||officialFor(n))return;if(noteEditing&&input.value!==notesFor(c.id).find(n=>n.id===noteEditing)?.texto&&!confirm('Descartar alterações não guardadas?'))return;window.GymBodyOpenSessionFromNote(n.id)});
}
function noteReference(){if(view!=='sessoes'||!sessionSourceNote||$('#gb2-note-reference'))return;const n=notesFor(sessionClient).find(n=>n.id===sessionSourceNote);if(!n)return;const box=document.createElement('section');box.id='gb2-note-reference';box.innerHTML='<h2>Nota de referência</h2><p class="gb2-note-text">'+safe(n.texto)+'</p><p class="muted">Escolhe os exercícios, introduz as séries e confirma o que foi realizado. Só depois de guardar a sessão é criado o registo oficial.</p>'+button('Voltar às notas','backtonotes','secondary');root.querySelector('section')?.after(box);box.querySelector('button').onclick=()=>openVoice(sessionClient)}
window.GymBodyResetNoteDrafts=()=>{noteDrafts.clear();noteEditing=''};
window.GymBodyValidateNotes=function(data){const rows=data.notasRapidas;if(rows===undefined)return;const clients=new Set((data.clientes||[]).map(c=>c.id));if(!Array.isArray(rows)||rows.some(n=>!n||!clients.has(n.clienteId)||typeof n.texto!=='string'||!n.texto.trim()||n.texto.length>4000||typeof n.criadaEm!=='string'||!Number.isFinite(Date.parse(n.criadaEm))||typeof n.data!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(n.data)))throw Error('Notas rápidas inválidas.')};
function enhance(){
if(view==='editarcliente2')bindProfile();
if(view==='notas2')bindNotes();
if(view==='voz2'){
 $('[data-gb2-action="openvoice"]').onclick=()=>{const key=$('#gb2-voice-client').value;if(!get('clientes',key)){ $('#gb2-voice-client-error').textContent='Seleciona primeiro o cliente.';$('#gb2-voice-client').focus();return}openVoice(key)};
 $('[data-gb2-action="voiceback"]').onclick=()=>go('inicio');
}
if(view==='sessoes'&&!$('#gb2-session-voice-shortcut')){
 const picker=$('#sessionClient')?.closest('section');
 if(picker){const box=document.createElement('div');box.id='gb2-session-voice-shortcut';box.innerHTML=voiceButton('sessionvoice')+(!sessionClient?'<p class="muted">Seleciona o cliente para abrir o bloco de notas.</p>':'');picker.prepend(box);box.querySelector('button').onclick=()=>openVoice(sessionClient)}
}
if(view==='inicio'){const box=document.createElement('section');box.className='gb-home-client-picker';box.innerHTML='<h2>Encontrar cliente <small class="gb-client-count">'+db.clientes.length+'</small></h2><input id="gb2-search" type="search" placeholder="Nome ou número de cliente" aria-label="Pesquisar clientes"><div class="gb2-clientlist" id="gb2-clientlist" tabindex="0" role="region" aria-label="Lista de clientes com scroll">'+clientList()+'</div><div class="actions">'+button('Desafios de grupo','group')+'</div>';const hero=root.querySelector('.hero');const highlight=root.querySelector('.home-highlight');if(highlight)highlight.after(box);else if(hero)hero.after(box);else root.prepend(box);const quick=document.createElement('section');quick.id='gb2-home-voice';quick.innerHTML=voiceButton('homevoice')+'<p class="muted">Dita ou escreve apontamentos livres durante o treino.</p>';const notesShortcut=root.querySelector('[data-go="voz2"]');if(notesShortcut){const wrap=document.createElement('div');wrap.id='gb2-home-voice';wrap.style.cssText='display:flex;min-width:0';notesShortcut.before(wrap);wrap.append(notesShortcut);notesShortcut.style.width='100%'}else box.before(quick);quick.querySelector('button').onclick=()=>go('voz2');$('#gb2-search').oninput=e=>{const list=$('#gb2-clientlist');list.innerHTML=clientList(e.target.value);list.scrollTop=0};box.querySelector('[data-gb2-action="group"]').onclick=()=>{challengeMode='list';go('desafios')};const shortcut=root.querySelector('[data-go="desafios"]');if(shortcut){box.querySelector('[data-gb2-action="group"]').parentElement.remove();shortcut.dataset.gb2Action='group';shortcut.addEventListener('click',e=>{e.stopImmediatePropagation();challengeMode='list';go('desafios')},{capture:true})}}
if(view==='cliente2'){root.querySelectorAll('[data-gb2-action]').forEach(b=>b.onclick=()=>clientAction(b.dataset.gb2Action));root.querySelectorAll('[data-gb2-pdf],[data-gb2-share]').forEach(b=>b.onclick=async()=>{const p=arr('planosDatados').find(x=>x.id===(b.dataset.gb2Pdf||b.dataset.gb2Share)&&x.clienteId===clientKey);if(!p)return;try{b.disabled=true;await window.GymBodyDatedPDF.deliver(p,!!b.dataset.gb2Share)}catch(e){if(e.name!=='AbortError')alert(e.message)}finally{b.disabled=false}})}
if(view==='desafios')bindChallenge();
noteReference();
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-gb2-client]');if(b)openClient(b.dataset.gb2Client)});
const compactStyle=document.createElement('style');compactStyle.textContent='.gb-home-client-picker{padding:14px}.gb-home-client-picker h2{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.gb-client-count{font-size:.8rem;color:inherit;opacity:.8}.gb-home-client-picker #gb2-clientlist{max-height:clamp(100px,20vh,170px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:4px;padding:4px 3px 4px 0;margin-top:6px;scrollbar-width:thin}.gb-home-client-picker #gb2-clientlist button{flex:none;min-height:44px;text-align:left;background:transparent!important;color:var(--ink)!important;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:.88rem}.gb-home-client-picker #gb2-clientlist button:focus-visible{outline:2px solid var(--primary)}.gb-home-client-picker #gb2-search{margin:0}';document.head.appendChild(compactStyle);
const oldRender=render;render=function(){oldRender();enhance()};
enhance();
})();
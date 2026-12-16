'use strict';
/* GymBody: single PDF workflow for training plans, independent of print CSS. */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ascii=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\xFF]/g,'?');
const formatDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'Não definida';
const fmt=v=>String(v??'—').replace('.',',');
const clean=s=>ascii(s).replace(/[^a-zA-Z0-9_-]+/g,'_').slice(0,65);
const pdfColor=s=>{const m=/^#([0-9a-f]{6})$/i.exec(s||'');return m?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)):[8,111,104]};
function chosen(){
 const clientId=document.getElementById('shareClient')?.value,group=document.getElementById('shareGroup')?.value;
 if(!clientId||!group)throw Error('Seleciona um cliente e um treino.');
 const client=db.clientes.find(c=>c.id===clientId);
 const items=db.planos.filter(p=>p.clienteId===clientId&&p.sessao===group);
 if(!client||!items.length)throw Error('O plano selecionado não contém exercícios.');
 return {client,group,items};
}
async function logoData(){
 const src=db.config?.logo;if(!src||!/^data:image\/(png|jpeg|webp);base64,/.test(src))return null;
 const img=new Image();img.src=src;await img.decode();
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=250;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,960,250);
 const scale=Math.min(900/img.naturalWidth,210/img.naturalHeight);
 ctx.drawImage(img,(960-img.naturalWidth*scale)/2,(250-img.naturalHeight*scale)/2,img.naturalWidth*scale,img.naturalHeight*scale);
 return canvas.toDataURL('image/jpeg',.83);
}
async function buildPlan(p,plannedDate){
 if(!window.GymBodyIllustratedPDF)throw Error('Atualiza a aplicação para criar o plano ilustrado.');
 return window.GymBodyIllustratedPDF.build(p.client,p.group+' | '+formatDate(plannedDate),p.items.map(item=>({...item,ex:get('exercicios',item.exercicioId)||{exercicioId:item.exercicioId,nome:'Exercício removido'}})));
}
async function deliver(blob,filename,share){
 const file=new File([blob],filename,{type:'application/pdf'});
 if(share&&navigator.share&&navigator.canShare?.({files:[file]})){
  await navigator.share({files:[file],title:'Plano de treino em PDF'});return;
 }
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
 if(share)alert('PDF criado. Abre o ficheiro em Ficheiros e partilha-o no WhatsApp ou por e-mail.');
}
async function execute(btn,share){
 if(btn.disabled)return;
 btn.disabled=true;const old=btn.textContent;btn.textContent='A preparar PDF…';
 try{
  const p=chosen(),date=document.getElementById('sharePlanDate')?.value;
  if(!date)throw Error('Indica a data prevista do treino.');
  const result=await buildPlan(p,date);
  await deliver(result.blob,result.filename,share);
 }catch(e){if(e?.name!=='AbortError')alert('Não foi possível preparar o plano: '+(e?.message||e))}
 finally{btn.disabled=false;btn.textContent=old}
}
function enhance(){
 const panel=document.querySelector('.share-panel');
 if(!panel||panel.dataset.pdfV2)return;
 panel.dataset.pdfV2='1';
 const group=panel.querySelector('#shareGroup');
 const label=document.createElement('label');label.textContent='Data prevista do treino';label.htmlFor='sharePlanDate';
 const date=document.createElement('input');date.id='sharePlanDate';date.type='date';date.required=true;date.value=today();
 group.after(label,date);
 const actions=panel.querySelector('.actions');
 const pdf=panel.querySelector('#sharePdf'),wa=panel.querySelector('#shareWhatsapp');
 if(!pdf||!wa)return;
 const pdfNew=pdf.cloneNode(true),waNew=wa.cloneNode(true);
 pdf.replaceWith(pdfNew);wa.replaceWith(waNew);
 pdfNew.textContent='Gerar PDF / Guardar';waNew.textContent='Enviar PDF / WhatsApp';
 pdfNew.addEventListener('click',()=>execute(pdfNew,false));
 waNew.addEventListener('click',()=>execute(waNew,true));
 const hint=document.createElement('p');hint.className='muted';hint.textContent='É criado um ficheiro PDF real. No iPhone, a partilha abre as aplicações disponíveis, incluindo WhatsApp quando compatível.';actions.after(hint);
}
const previous=render;render=function(){previous();enhance()};enhance();
})();

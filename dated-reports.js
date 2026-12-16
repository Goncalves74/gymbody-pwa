'use strict';
/* Integrates dated plans with reporting and native PDF sharing. */
(function(){
const esc=h,fmtDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4):s;
const ascii=s=>String(s??'').replace(/[^\x20-\xFF]/g,'?');
const safe=s=>ascii(s).replace(/[^a-z0-9_-]+/gi,'_').slice(0,50);
const plans=()=>Array.isArray(db.planosDatados)?db.planosDatados:[];
window.GymBodyImageDimensions=window.GymBodyImageDimensions||new Map();
async function imageJPEG(src){
 if(!src)return null;
 try{
 const img=new Image();img.crossOrigin='anonymous';img.src=src;await img.decode();
 const w=Math.max(1,img.naturalWidth),hh=Math.max(1,img.naturalHeight),scale=Math.min(1,720/Math.max(w,hh));
 const canvas=document.createElement('canvas');canvas.width=Math.round(w*scale);canvas.height=Math.round(hh*scale);
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
 const data=canvas.toDataURL('image/jpeg',.8);window.GymBodyImageDimensions.set(data,{width:canvas.width,height:canvas.height});return {data,w:canvas.width,h:canvas.height};
 }catch(_){return null}
}
async function pdf(plan){
 if(!window.GymBodyPDF)throw Error('O gerador de PDF não está disponível.');
 const doc=new GymBodyPDF(),c=get('clientes',plan.clienteId),rows=plan.exercicios||[];
 const palette=window.GymBodyReportKit?.colors,ink=palette?.ink||[23,59,56],green=palette?.green||[12,112,104],pale=palette?.pale||[234,246,242],border=palette?.line||[195,218,211];
 const width=(v,size=9)=>Array.from(ascii(v)).reduce((sum,ch)=>sum+(ch===' '?0.25:ch==='i'||ch==='l'?0.27:ch==='W'||ch==='M'?0.9:0.52)*size/2.83465,0);
 const fit=(v,max,size=9)=>{const t=ascii(v);if(width(t,size)<=max)return t;let result=t;while(result.length&&width(result+'...',size)>max)result=result.slice(0,-1);return result+'...'};
 const txt=(v,x,y,size=9,bold=false,color=ink)=>{doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...color);doc.text(ascii(v),x,y)};
 const right=(v,rightX,y,size=9,bold=false,color=ink)=>{const t=ascii(v);txt(t,rightX-width(t,size),y,size,bold,color)};
 const setRows=row=>Array.from({length:Math.max(1,Math.min(20,Number(row.series)||1))},(_,i)=>row.seriesDetalhe?.[i]||{reps:row.reps,carga:row.carga});
 const exercises=rows.map(row=>get('exercicios',row.exercicioId)||{exercicioId:row.exercicioId,nome:'Exercício removido'});const lookup=await window.GymBodyExerciseImages.requireAll(exercises);const prepared=rows.map((row,i)=>{const ex=exercises[i],image=lookup(ex);window.GymBodyImageDimensions.set(image.data,{width:image.w,height:image.h});return {row,i,name:ex.nome,image,sets:setRows(row)}});
 const logo=await imageJPEG(db.config?.logo);
 const header=()=>{
 doc.setFillColor(25,34,38);doc.rect(0,0,210,29,'F');
 doc.setFillColor(...green);doc.rect(0,29,210,2,'F');
 txt(fit(db.config?.ginasio||'GymBody',logo?145:185,10),12,10,10,true,[255,255,255]);
 txt('GUIÃO INDIVIDUAL DE TREINO',12,22,15,true,[255,255,255]);
 if(logo){const scale=Math.min(28/logo.w,20/logo.h);doc.addImage(logo.data,'JPEG',168,4,logo.w*scale,logo.h*scale)}
 txt(fit('Cliente: '+(c?.nome||'Cliente removido'),185,10),12,39,10,true);
 txt(fit('PT: '+(db.config?.pt||'Não definido')+' | '+fmtDate(plan.data),185,9),12,46,9);
 txt(fit('Sessão: '+(plan.nome||'')+' | '+(plan.tipo||''),185,9),12,53,9);
 };
 let y=60,page=1;
 const footer=()=>{doc.setDrawColor(...border);doc.line(12,282,198,282);txt('GymBody | Guia individual',12,289,8);txt('Página '+page,180,289,8)};
 const ensure=h=>{if(y+h>278){footer();doc.addPage();page++;header();y=60}};
 header();
 for(const item of prepared){
 const {row,i,name,image,sets}=item;
 const timed=(row.medicao||get('exercicios',row.exercicioId)?.medicao)==='tempo';
 const notes=String(row.notasPT||'').trim();
 const noteLines=notes.match(/.{1,85}(?:\s|$)|.{1,85}/g)||[];
 const h=Math.max(38,19+sets.length*5+noteLines.length*5);
 ensure(h);
 doc.setDrawColor(...border);doc.rect(12,y,186,h);
 doc.setFillColor(...pale);doc.rect(12,y,186,10,'F');
 txt(fit((i+1)+'. '+name,180,11),15,y+7,11,true);
 if(image){const scale=Math.min(46/image.w,25/image.h);doc.addImage(image.data,'JPEG',15+(46-image.w*scale)/2,y+11,image.w*scale,image.h*scale)}
 else throw Error('Imagem indisponível: '+name);
 txt('Descanso: '+(row.descanso||0)+' s',65,y+15,9,true);
 sets.forEach((set,j)=>txt((j+1)+'. série | '+(timed?(set.tempo??row.tempo??45)+' s':(set.reps??row.reps??10)+' rep.')+' | '+(set.carga??0)+' kg'+(set.tipo?' | '+set.tipo:''),65,y+21+j*5,9));
 noteLines.forEach((n,j)=>txt(fit(n,130,8),65,y+21+sets.length*5+j*5,8));
 y+=h+4;
 }
 footer();
 const blob=doc.output('blob'),filename='GymBody_Treino_'+safe(c?.nome||'Cliente')+'_'+plan.data+'.pdf';
 return {blob,filename};
}
async function deliver(plan,share){
 const {blob,filename}=await pdf(plan);
 const file=new File([blob],filename,{type:'application/pdf'});
 if(share&&navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Guiao de treino '+fmtDate(plan.data)});return}
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 if(share)alert('PDF guardado. Podes enviá-lo pelo WhatsApp ou por e-mail a partir de Ficheiros.');
}
function sessions(){
 if(view!=='sessoes')return;
 const picker=document.querySelector('#sessionPlan');if(!picker)return;
 const client=document.querySelector('#sessionClient')?.value;
 const rows=plans().filter(p=>p.clienteId===client).sort((a,b)=>a.data.localeCompare(b.data));
 picker.innerHTML='<option value="">Selecionar treino agendado</option>'+rows.map(p=>'<option value="'+esc(p.id)+'">'+esc(fmtDate(p.data)+' · '+p.nome)+'</option>').join('');
 picker.addEventListener('change',event=>{
  const p=plans().find(x=>x.id===event.target.value);if(!p)return;
  sessionPlan=p.nome+' · '+fmtDate(p.data);
  sessionDraft=p.exercicios.map(x=>({exerciseId:x.exercicioId,planId:x.exercicioId,sets:Array.from({length:Number(x.series)||1},()=>({reps:Number(x.reps),carga:Number(x.carga),done:false}))}));
  sessionMode='livre';render();
  const date=document.querySelector('#sessionDate');if(date)date.value=p.data;
 },true);
}
window.GymBodyDatedPDF={deliver,makePdf:pdf};
// PDF sharing is invoked directly from each dated plan card.
})();

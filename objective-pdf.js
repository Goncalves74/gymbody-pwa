'use strict';
/* Programas de 12 semanas: PDF A4 vetorial, fotografias/esquemas do catálogo, sem impressão HTML. */
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const clean=s=>String(s??'').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/[^\x20-\x7e\xA0-\xFF]/g,'?');
const filename=s=>norm(s).replace(/[^a-z0-9_-]+/g,'_').slice(0,55)||'cliente';
const C={ink:[23,45,46],dark:[18,49,52],muted:[82,106,108],line:[208,224,222],pale:[239,247,246],white:[255,255,255]};
const accent=()=>{const m=/^#([0-9a-f]{6})$/i.exec(db.config?.cor||'');if(!m)return [8,111,104];const rgb=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16));return rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>190?[8,111,104]:rgb};
const value=v=>v===undefined||v===null||String(v).trim()===''?'A definir':clean(v);
const formatDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.split('-').reverse().join('/'):'A definir pelo PT';
const dateWeek=(start,n)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(start||''))return '';const d=new Date(start+'T12:00:00');if(!Number.isFinite(+d))return '';d.setDate(d.getDate()+7*(n-1));const a=d.toLocaleDateString('pt-PT');d.setDate(d.getDate()+6);return a+' - '+d.toLocaleDateString('pt-PT')};
function resolve(e){const cat=window.GymBodyExerciseCatalog?.catalog||[],same=x=>norm(x.nome)===norm(e.name)||norm(x.nomeAnterior)===norm(e.name);const local=(db.exercicios||[]).find(x=>x.id===e.exerciseId&&same(x))||(db.exercicios||[]).find(same);const base=cat.find(x=>local?.code&&local.code===x.code&&same(x))||cat.find(same);return {local,base,name:base?.nomeAnterior||e.name,group:local?.grupoBase||base?.grupoBase||local?.grupo||base?.grupo||e.group||'',photo:local?.foto||local?.repdbImage||base?.foto||base?.repdbImage||''}}
function raster(src){return new Promise(resolve=>{if(!src)return resolve(null);const im=new Image();let ended=false;const finish=v=>{if(ended)return;ended=true;clearTimeout(timer);resolve(v)};const timer=setTimeout(()=>finish(null),2500);im.crossOrigin='anonymous';im.onerror=()=>finish(null);im.onload=()=>{try{const scale=Math.min(1,420/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);finish({data:c.toDataURL('image/jpeg',.84),w:c.width,h:c.height})}catch{finish(null)}};im.src=src})}
async function art(e){const r=resolve(e);const src=r.photo;let im=null;if(typeof src==='string'&&(/^(data:image\/(?:jpeg|png|webp);base64,)/i.test(src)||/^https:\/\//i.test(src)))im=await raster(src);if(im)return {...r,im,label:'Fotografia da biblioteca'};if(r.base&&window.GymBodyExerciseCatalog?.diagram){const svg=window.GymBodyExerciseCatalog.diagram(r.base.grupoBase||r.base.grupo,r.base.nomeAnterior||r.base.nome).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="200" height="235" ');im=await raster('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));if(im)return {...r,im,label:'Esquema ilustrativo'}}return {...r,im:null,label:'Sem imagem validada'}}
function makePainter(doc,green){
 const ctx=document.createElement('canvas').getContext('2d');const measure=(s,size,bold=false)=>{ctx.font=(bold?'bold ':'')+size+'px Arial';return ctx.measureText(clean(s)).width/2.83465};
 const t=(s,x,y,size=10,bold=false,col=C.ink)=>{doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...col);doc.text(clean(s),x,y)};
 const fill=(x,y,w,h,col)=>{doc.setFillColor(...col);doc.rect(x,y,w,h,'F')};const stroke=(x,y,w,h,col=C.line)=>{doc.setDrawColor(...col);doc.setLineWidth(.25);doc.rect(x,y,w,h)};
 const rule=(x,y,x2,y2)=>{doc.setDrawColor(...C.line);doc.setLineWidth(.25);doc.line(x,y,x2,y2)};
 const fit=(s,x,y,w,size=10,bold=false,col=C.ink)=>{let v=clean(s);while(v.length&&measure(v,size,bold)>w)v=v.slice(0,-1);if(v!==clean(s))v=v.slice(0,-3)+'...';t(v,x,y,size,bold,col)};
 const wrap=(s,w,size=10,bold=false)=>{const rows=[];for(const para of clean(s).split(/\r?\n/)){let row='';for(let word of para.split(/\s+/)){if(!word)continue;if(row&&measure(row+' '+word,size,bold)>w){rows.push(row);row=''}while(word&&measure(word,size,bold)>w){let n=word.length;while(n>1&&measure(word.slice(0,n),size,bold)>w)n--;rows.push(word.slice(0,n));word=word.slice(n)}if(word)row+=(row?' ':'')+word}if(row)rows.push(row)}return rows};
 const cache=new Map();
 function image(im,x,y,w,h){if(!im)return;const ratio=Math.min(w/im.w,h/im.h),iw=im.w*ratio,ih=im.h*ratio,xx=x+(w-iw)/2,yy=y+(h-ih)/2;const prior=cache.get(im.data);if(prior){const mm=v=>(v*72/25.4).toFixed(3);doc.cmd('q '+mm(iw)+' 0 0 '+mm(ih)+' '+mm(xx)+' '+mm(297-yy-ih)+' cm /'+prior+' Do Q');return}const old=window.GymBodyImageDimensions;window.GymBodyImageDimensions={get:key=>key===im.data?{width:im.w,height:im.h}:old?.get?.(key)};try{doc.addImage(im.data,'JPEG',xx,yy,iw,ih);cache.set(im.data,doc.images.at(-1).name)}finally{window.GymBodyImageDimensions=old}}
 return {t,fill,stroke,rule,fit,wrap,image,green};
}
async function make(program,opt={}){
 const p=JSON.parse(JSON.stringify(program));if(!Array.isArray(p.weeks)||!p.weeks.length)throw Error('Programa sem semanas.');const client=(db.clientes||[]).find(c=>c.id===p.clientId);if(!client)throw Error('Cliente não encontrado.');
 const mode=opt.mode==='pt'?'pt':'client',weeks=p.weeks.filter(w=>!opt.week||Number(w.week)===Number(opt.week)).map(w=>({...w,sessions:w.sessions.filter(s=>!opt.session||Number(s.day)===Number(opt.session))}));if(!weeks.length||weeks.some(w=>!w.sessions.length))throw Error('Seleção sem sessões.');
 const rows=weeks.flatMap(w=>w.sessions.flatMap(s=>s.exercises)),keys=new Map(),key=e=>norm(e.name)+'|'+String(e.exerciseId||'');for(const e of rows)keys.set(key(e),e);
 const assets=new Map();if(mode==='client'){const pending=[...keys.entries()];for(let i=0;i<pending.length;i+=8)await Promise.all(pending.slice(i,i+8).map(async([k,e])=>assets.set(k,await art(e))))}else for(const [k,e] of keys)assets.set(k,resolve(e));
 const logo=await raster(db.config?.logo),doc=new window.GymBodyPDF(),{t,fill,stroke,rule,fit,wrap,image,green}=makePainter(doc,accent());
 const brand=db.config?.ginasio||'GymBody',pt=db.config?.pt||'Personal Trainer',scope=opt.week?'Semana '+opt.week+(opt.session?' | Sessão '+opt.session:''):'Programa completo';
 let page=0,y=0;
 function footer(){rule(12,281,198,281);fit('GymBody | '+pt,12,288,120,8,false,C.muted);t('Pág. '+page,180,288,8,false,C.muted)}
 function next(title,sub){if(page){footer();doc.addPage()}page++;fill(0,0,210,28,C.dark);fill(0,28,210,2,green);fit(brand,12,10,logo?148:186,10,true,C.white);fit(title,12,22,logo?148:186,16,true,C.white);if(logo){fill(168,4,30,20,C.white);image(logo,169,5,28,18)}fit(client.nome+' | '+p.goal,12,39,186,10,true);fit(sub||scope,12,46,186,9,false,C.muted);rule(12,50,198,50);y=56}
 function para(s,size=10){for(const line of wrap(s,182,size)){if(y>274)next('Informações',scope);t(line,13,y+4,size,false,C.muted);y+=5.2}y+=4}
 function heading(s){if(y+12>276)next('Informações',scope);fill(12,y,186,9,C.pale);fit(s,15,y+6.2,180,11,true);y+=13}
 function metrics(items){items.forEach(([label,v],i)=>{const x=12+i*63;fill(x,y,60,23,C.pale);fit(label,x+3,y+7,54,9,false,C.muted);fit(v,x+3,y+17,54,16,true,green)});y+=30}
 next('PROGRAMA INDIVIDUAL',mode==='pt'?'Versão técnica | '+scope:'Guia de treino | '+scope);
 fill(12,58,186,67,C.dark);fill(12,58,3,67,green);t('TRABALHO POR OBJETIVO',20,73,11,true,C.white);const goalLines=wrap(p.goal,170,24,true).slice(0,2);goalLines.forEach((v,i)=>t(v,20,91+i*11,24,true,C.white));fit('Preparado para '+client.nome,20,116,169,13,false,C.white);
 y=135;metrics([['Duração do ciclo','12 semanas'],['Frequência',p.days+' / semana'],['Sessão',p.duration+' min']]);heading('Informação do programa');para('Personal Trainer: '+pt);para('Início previsto: '+formatDate(p.startDate)+' | Emissão: '+new Date().toLocaleDateString('pt-PT'));para('Nível: '+({iniciante:'Iniciante',intermedio:'Intermédio',avancado:'Avançado'}[p.level]||p.level||'A definir')+' | '+scope);para('Validação e adaptação pelo PT antes da execução. A carga é individual; confirma os valores com o teu treinador.');
 next('MAPA DAS 12 SEMANAS','Visão geral do ciclo e orientações');
 const phases=[['Adaptação','Semanas 1-4'],['Desenvolvimento','Semanas 5-8'],['Consolidação','Semanas 9-12']];
 for(let i=0;i<3;i++){const x=12+i*63;fill(x,y,60,19,C.pale);fit(phases[i][0],x+3,y+7,54,10,true);fit(phases[i][1],x+3,y+14,54,9,false,C.muted)}y+=25;
 for(const w of p.weeks){if(y+10>276)next('MAPA DAS 12 SEMANAS','Continuação');fill(12,y,186,8,w.week%2?C.pale:C.white);fit('Semana '+w.week,15,y+5.6,29,9,true);fit(w.phase,47,y+5.6,93,9);fit(w.sessions.length+' sessões',151,y+5.6,44,9,false,C.muted);y+=9}
 y+=5;heading('Como interpretar o treino');para('RIR = repetições em reserva. Pausa = tempo entre séries, em segundos. Aumenta a carga apenas com técnica adequada e de acordo com o PT.');para('Reserva tempo para aquecimento e retorno à calma. Se existir dor, mal-estar ou fadiga fora do habitual, interrompe e informa o PT.');if(mode==='client')para('As imagens de catálogo são esquemas ilustrativos quando não existe uma fotografia. Não substituem a demonstração técnica do PT.');if(mode==='pt'&&p.notes){heading('Observações internas do PT');para(p.notes)}
 for(const w of weeks){
 const label='SEMANA '+w.week+' | '+w.phase,date=dateWeek(p.startDate,w.week);
 if(mode==='client'){
 for(const s of w.sessions){const sub='Sessão '+s.day+' | '+p.duration+' min'+(date?' | '+date:'');next(label,sub);heading('Guia da sessão '+s.day);
 for(let i=0;i<s.exercises.length;i++){const e=s.exercises[i],a=assets.get(key(e))||resolve(e);const names=wrap((i+1)+'. '+(a.name||e.name),119,12,true);const noteLines=wrap(e.notes||'',119,9);const n=Math.min(4,noteLines.length);const nameLines=Math.min(3,names.length);const h=Math.max(39,12+nameLines*5+13+n*4.5);
 if(y+h>277){next(label,sub+' | Continuação');heading('Guia da sessão '+s.day)}
 fill(12,y,186,h,C.pale);stroke(12,y,186,h);fill(15,y+3,47,h-6,C.white);if(a.im)image(a.im,16,y+4,45,h-13);fit(a.label||'Sem imagem validada',16,y+h-5,45,7,false,C.muted);
 names.slice(0,3).forEach((v,j)=>t(v,66,y+6+j*5,12,true));let yy=y+9+nameLines*5;
 fit('Séries: '+value(e.sets)+' | Repetições: '+value(e.reps),66,yy,128,10,true,green);yy+=6;fit('Pausa: '+value(e.rest)+' s | RIR: '+value(e.rir)+' | Carga: '+value(e.load),66,yy,128,9);yy+=5;
 noteLines.slice(0,n).forEach((v,j)=>t(v,66,yy+j*4.5,9,false,C.muted));y+=h+4;
 if(names.length>3||noteLines.length>4){heading('Complemento do exercício '+(i+1));if(names.length>3)para(a.name||e.name);if(noteLines.length>4)para(e.notes)}
 }
 if(y+10<277)para('Confirma com o PT a carga, a execução e eventuais adaptações desta sessão.',9)
 }
 }else{
 next(label,date||scope);
 for(const s of w.sessions){if(y+25>277)next(label,'Continuação');heading('Sessão '+s.day+' | '+p.duration+' min');const drawHead=()=>{fill(12,y,186,8,C.dark);[['Exercício',14],['Sér.',100],['Reps',117],['Pausa',141],['RIR',161],['Carga',177]].forEach(([v,x])=>t(v,x,y+5.6,8,true,C.white));y+=8};drawHead();for(const e of s.exercises){const a=assets.get(key(e)),lines=wrap(a?.name||e.name,82,9),h=Math.max(9,lines.length*4.4+3);if(y+h>277){next(label,'Sessão '+s.day+' | Continuação');drawHead()}fill(12,y,186,h,C.pale);lines.forEach((v,i)=>t(v,14,y+5+i*4.4,9));[[e.sets,100,15],[e.reps,117,22],[e.rest,141,18],[e.rir,161,13],[e.load,177,20]].forEach(([v,x,w])=>fit(v===''?' - ':value(v),x,y+5,w,8));y+=h+1;if(e.notes)para('Nota: '+e.notes,8)}y+=4}
 }
 }
 next('ACOMPANHAMENTO','Orientações e revisão do programa');heading('Próximos passos');para('Regista as sessões concluídas e comunica ao PT quaisquer alterações de esforço, desconforto ou disponibilidade. A evolução deve ser revista no final de cada fase.');para('Este programa é uma proposta individual de treino. Qualquer ajuste de carga ou execução deve ser validado pelo profissional responsável.');heading('Personal Trainer');para(pt+' | '+brand);if(db.config?.contacto)para(String(db.config.contacto));footer();
 const suffix=opt.week?'_semana_'+opt.week+(opt.session?'_sessao_'+opt.session:''):'_12_semanas';return {blob:doc.output('blob'),filename:'GymBody_'+filename(client.nome)+suffix+(mode==='pt'?'_PT':'')+'.pdf',pageCount:page,illustrated:[...assets.values()].filter(x=>x.im).length,missing:mode==='client'?[...assets.values()].filter(x=>!x.im).length:0};
}
async function deliver(result,share){const file=new File([result.blob],result.filename,{type:'application/pdf'});if(share&&navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Programa individual de treino'});return}const url=URL.createObjectURL(result.blob),a=document.createElement('a');a.href=url;a.download=result.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);if(share)alert('PDF criado. Abre o ficheiro descarregado para o partilhares.')}
window.GymBodyObjectivePDF={make,deliver};
})();
'use strict';
(function(){
const colors={dark:[25,34,38],green:[8,125,116],pale:[233,246,242],ink:[23,59,56],muted:[91,115,111],line:[208,225,220],white:[255,255,255]};
const num=v=>{if(v===null||v===undefined||String(v).trim()==='')return null;const n=Number(String(v).replace(',','.'));return Number.isFinite(n)&&n>=0?n:null};
const fmt=v=>v===null||v===undefined?'—':Number(v).toLocaleString('pt-PT',{maximumFractionDigits:2});
const date=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?d.split('-').reverse().join('/'):String(d||'—');
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const month=(offset=0)=>{const d=new Date();return {from:iso(new Date(d.getFullYear(),d.getMonth()+offset,1)),to:iso(new Date(d.getFullYear(),d.getMonth()+offset+1,0))}};
const range=(a,b)=>a||b?(a?date(a):'Início')+' a '+(b?date(b):'Hoje'):'Todo o histórico';
function previous(a,b){if(!a||!b||a>b)return null;const start=new Date(a+'T12:00:00'),end=new Date(b+'T12:00:00');if(!Number.isFinite(+start)||!Number.isFinite(+end))return null;
 const last=new Date(start.getFullYear(),start.getMonth()+1,0);
 if(start.getDate()===1&&iso(last)===b)return {from:iso(new Date(start.getFullYear(),start.getMonth()-1,1)),to:iso(new Date(start.getFullYear(),start.getMonth(),0))};
 const days=Math.round((Date.UTC(end.getFullYear(),end.getMonth(),end.getDate())-Date.UTC(start.getFullYear(),start.getMonth(),start.getDate()))/86400000)+1;
 const f=new Date(start),t=new Date(start);f.setDate(f.getDate()-days);t.setDate(t.getDate()-1);return {from:iso(f),to:iso(t)};
}
const zero=()=>({series:0,repeticoes:0,tempo:0,volume:0,contribuicoes:0,loadSum:0,loadCount:0,cargaMax:null,cargaMedia:null,registos:0});
function addSet(a,set,measure){const group=!!set.desafioContribuicao,n=num(set.reps)||0,l=num(set.carga);if(group)a.contribuicoes++;else a.series++;
 if(measure==='tempo')a.tempo+=num(set.tempo)||0;else {a.repeticoes+=n;if(!group&&l!==null)a.volume+=n*l}
 if(!group&&l!==null){a.loadSum+=l;a.loadCount++;a.cargaMax=a.cargaMax===null?l:Math.max(a.cargaMax,l);a.cargaMedia=a.loadSum/a.loadCount}
}
function add(a,b){for(const k of ['series','repeticoes','tempo','volume','contribuicoes','loadSum','loadCount','registos'])a[k]+=b[k];if(b.cargaMax!==null)a.cargaMax=a.cargaMax===null?b.cargaMax:Math.max(a.cargaMax,b.cargaMax);a.cargaMedia=a.loadCount?a.loadSum/a.loadCount:null;return a}
function collect(client,from='',to='',exercise=''){
 const data=[];const include=d=>typeof d==='string'&&(!from||d>=from)&&(!to||d<=to);
 function row(id,dataDate,kind,entries){if(!entries.length)return;const stats=zero();for(const e of entries){e.stats=zero();for(const set of e.sets)addSet(e.stats,set,e.medicao);e.stats.registos=1;add(stats,e.stats)}data.push({...stats,id,data:dataDate,kind,entries,exercicios:entries.length})}
 for(const s of db.sessoes||[]){if(s.clienteId!==client||!include(s.data)||!Array.isArray(s.exercicios))continue;const entries=s.exercicios.filter(e=>!exercise||e.exercicioId===exercise).map(e=>({id:e.exercicioId,medicao:e.medicao||get('exercicios',e.exercicioId)?.medicao||'reps',sets:(e.series||[]).filter(x=>x.done===true)})).filter(e=>e.sets.length);row(s.id,s.data,s.tipo==='grupo'?'Grupo':'Sessão',entries)}
 for(const r of db.registos||[]){if(r.clienteId!==client||r.sessionId||r.desafioGrupoId||!include(r.data)||(exercise&&r.exercicioId!==exercise))continue;const count=num(r.series);if(!Number.isInteger(count)||count<1||count>1000)continue;row(r.id,r.data,'Manual',[{id:r.exercicioId,medicao:r.medicao||get('exercicios',r.exercicioId)?.medicao||'reps',sets:Array.from({length:count},()=>({reps:r.reps,tempo:r.tempo,carga:r.carga,done:true}))}])}
 return data.sort((a,b)=>a.data.localeCompare(b.data));
}
function summary(rows){const total=zero(),map=new Map();for(const r of rows){add(total,r);const seen=new Set();for(const e of r.entries){let v=map.get(e.id);if(!v){v={...zero(),id:e.id,nome:get('exercicios',e.id)?.nome||'Exercício removido',ultimo:null};map.set(e.id,v)}add(v,e.stats);if(!seen.has(e.id)){seen.add(e.id)}const loads=e.sets.filter(s=>!s.desafioContribuicao).map(s=>num(s.carga)).filter(n=>n!==null);if(loads.length)v.ultimo=loads.at(-1)}}
 return {total,exercises:[...map.values()].sort((a,b)=>a.nome.localeCompare(b.nome,'pt')),sessions:rows.filter(r=>r.kind!=='Manual').length,manual:rows.filter(r=>r.kind==='Manual').length};
}
const delta=(a,b)=>b>0?(a-b)/b*100:null;
const change=(a,b)=>b===null||b===undefined?'—':b===0?(a>0?'Novo':'0%'):(a-b>0?'+':'')+fmt(delta(a,b))+'%';
const clean=v=>String(v??'').replace(/[—–]/g,'-').replace(/\u00a0|\u202f/g,' ').replace(/[^\x20-\x7e\xA0-\xFF]/g,'?');
const width=(v,size)=>Array.from(clean(v)).reduce((n,c)=>n+(c===' '?0.25:c==='i'||c==='l'?0.27:c==='W'||c==='M'?0.9:0.52)*size/2.83465,0);
function wrap(v,w,size){const lines=[];let row='';for(const word of clean(v).split(/\s+/)){let part=word;while(width(part,size)>w&&part.length>1){let n=1;while(n<part.length&&width(part.slice(0,n+1),size)<=w)n++;if(row){lines.push(row);row=''}lines.push(part.slice(0,n));part=part.slice(n)}const next=row?row+' '+part:part;if(row&&width(next,size)>w){lines.push(row);row=part}else row=next}if(row||!lines.length)lines.push(row);return lines}
async function logo(){try{const raw=db.config?.logo;if(typeof raw!=='string'||!/^data:image\/(?:png|jpeg|webp);base64,/.test(raw))return null;const img=new Image();img.src=raw;await img.decode();const canvas=document.createElement('canvas'),ratio=Math.min(1,240/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);return {data:canvas.toDataURL('image/jpeg',.9),w:canvas.width,h:canvas.height}}catch{return null}}
async function make(title,client,period){
 const doc=new GymBodyPDF(),logoImage=await logo();let y=0,page=0;
 const text=(v,x,yy,size=9,bold=false,color=colors.ink)=>{doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...color);doc.text(clean(v),x,yy)};
 const rect=(x,yy,w,h,color)=>{doc.setFillColor(...color);doc.rect(x,yy,w,h,'F')};
 const rule=(x,yy,x2,yy2,color=colors.line)=>{doc.setDrawColor(...color);doc.setLineWidth(.3);doc.line(x,yy,x2,yy2)};
 function linefit(v,x,yy,w,size=9,bold=false,color=colors.ink){let z=clean(v);while(z.length&&width(z,size)>w)z=z.slice(0,-1);if(z!==clean(v)&&z.length>3)z=z.slice(0,-3)+'...';text(z,x,yy,size,bold,color)}
 function header(){page++;rect(0,0,210,29,colors.dark);rect(0,29,210,2,colors.green);linefit(db.config?.ginasio||'GymBody',12,10,logoImage?151:186,10,true,colors.white);linefit(title,12,22,logoImage?151:186,16,true,colors.white);
 if(logoImage){const ratio=Math.min(28/logoImage.w,20/logoImage.h),w=logoImage.w*ratio,h=logoImage.h*ratio;rect(166,4,32,23,colors.white);const prior=window.GymBodyImageDimensions;window.GymBodyImageDimensions={get:key=>key===logoImage.data?{width:logoImage.w,height:logoImage.h}:prior?.get?.(key)};try{doc.addImage(logoImage.data,'JPEG',168+(28-w)/2,5+(20-h)/2,w,h)}finally{window.GymBodyImageDimensions=prior}}
 linefit('Cliente: '+(client?.nome||'—')+'  |  N.º '+(client?.numero||'—'),12,39,186,10,true);linefit('PT: '+(db.config?.pt||'Não definido')+'  |  '+period,12,46,186,8,false,colors.muted);rule(12,50,198,50);y=56;
 }
 function footer(){rule(12,282,198,282);text('GymBody  |  Relatório individual  |  '+date(today()),12,289,8,false,colors.muted);text('Pág. '+page,181,289,8,false,colors.muted)}
 function next(){footer();doc.addPage();header()}
 function ensure(n){if(y+n>278)next()}
 function section(label){ensure(14);rect(12,y,186,9,colors.dark);linefit(label,15,y+6.1,180,10,true,colors.white);y+=13}
 function paragraph(v){for(const l of wrap(v,186,9)){ensure(6);text(l,12,y+4,9,false,colors.muted);y+=5}y+=3}
 function cards(items){for(let i=0;i<items.length;i+=3){ensure(23);const group=items.slice(i,i+3);group.forEach(([label,value],j)=>{const x=12+j*63;rect(x,y,60,20,colors.pale);linefit(label,x+3,y+6,54,8,false,colors.muted);linefit(value,x+3,y+15,54,15,true,colors.green)});y+=23}}
 function table(headers,rows,widths){const drawHead=()=>{rect(12,y,186,9,colors.pale);let x=12;headers.forEach((v,i)=>{linefit(v,x+2,y+6,widths[i]-4,7.8,true);x+=widths[i]});y+=9};ensure(22);drawHead();rows.forEach((r,i)=>{const wrapped=r.map((v,j)=>wrap(v,widths[j]-4,8));const h=Math.max(7,Math.max(...wrapped.map(a=>a.length))*4.3+3);if(y+h>278){next();drawHead()}if(i%2===1)rect(12,y,186,h,colors.pale);let x=12;wrapped.forEach((ls,j)=>{ls.forEach((l,k)=>text(l,x+2,y+4.8+k*4.3,8,j===0));x+=widths[j]});rule(12,y+h,198,y+h);y+=h});y+=5}
 function graph(label,points){const pts=points.filter(p=>p.value!==null&&Number.isFinite(p.value));ensure(65);linefit(label,12,y+5,186,10,true);if(!pts.length){y+=8;paragraph('Sem valores registados para este indicador.');return}const left=27,right=195,top=y+12,bottom=y+48,max=Math.max(1,...pts.map(p=>p.value));for(const t of [0,.5,1]){const yy=bottom-t*(bottom-top);rule(left,yy,right,yy);text(fmt(max*t),12,yy+1,7,false,colors.muted)}const xx=i=>pts.length===1?(left+right)/2:left+i*(right-left)/(pts.length-1),yy=v=>bottom-v/max*(bottom-top);doc.setDrawColor(...colors.green);doc.setLineWidth(.7);for(let i=1;i<pts.length;i++)doc.line(xx(i-1),yy(pts[i-1].value),xx(i),yy(pts[i].value));doc.setFillColor(...colors.green);pts.forEach((p,i)=>doc.circle(xx(i),yy(p.value),1.2,'F'));linefit(pts[0].label,left,bottom+5,75,7,false,colors.muted);if(pts.length>1)linefit(pts.at(-1).label,right-35,bottom+5,35,7,false,colors.muted);y+=59}
 function exerciseCard(label,detail,notes,im){const title=wrap(label,126,11),lines=wrap(notes||'',126,9);const height=Math.max(42,14+title.length*5+lines.length*5);ensure(height+4);rect(12,y,186,height,colors.pale);rect(15,y+3,45,height-6,colors.white);if(im){const scale=Math.min(43/im.w,(height-8)/im.h),w=im.w*scale,h=im.h*scale,prior=window.GymBodyImageDimensions;window.GymBodyImageDimensions={get:key=>key===im.data?{width:im.w,height:im.h}:prior?.get?.(key)};try{doc.addImage(im.data,'JPEG',16+(43-w)/2,y+4+(height-8-h)/2,w,h)}finally{window.GymBodyImageDimensions=prior}}title.forEach((v,i)=>text(v,65,y+7+i*5,11,true));let yy=y+9+title.length*5;linefit(detail,65,yy,130,10,true,colors.green);yy+=6;lines.forEach((v,i)=>text(v,65,yy+i*5,9,false,colors.muted));y+=height+4}
 header();return {section,paragraph,cards,table,graph,exerciseCard,finish(){footer();return doc.output('blob')}};
}
async function deliver(blob,filename,title){const file=new File([blob],filename,{type:'application/pdf'});try{if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title});return}}catch(e){if(e?.name==='AbortError')return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
const filename=(type,c)=>'GymBody_'+type+'_'+String(c?.nome||'Cliente').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'_')+'_'+today()+'.pdf';
window.GymBodyReportKit={colors,num,fmt,date,month,range,previous,collect,summary,change,make,deliver,filename};
})();
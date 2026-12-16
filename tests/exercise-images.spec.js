const {test,expect}=require('@playwright/test');
test('existing catalog images are resolved across exercise aliases and training PDF formats',async({page})=>{
 const requested=[];
 await page.route('https://raw.githubusercontent.com/hitmanrepo/open-exercise-illustrations/**',r=>{requested.push(r.request().url());return r.fulfill({status:200,contentType:'image/svg+xml',headers:{'Access-Control-Allow-Origin':'*'},body:'<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="#227766"/></svg>'})});
 await page.addInitScript(()=>{if(!localStorage.getItem('gymbody-data-v1'))localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:[{id:'p',nome:'Atleta',numero:'1'}],exercicios:[{id:'a',nome:'Barbell Biceps Curl',grupo:'Bíceps',code:'ARM01'},{id:'b',nome:'Machine Row',grupo:'Costas',code:'BAC07'},{id:'c',nome:'Hammer Curl',grupo:'Bíceps',code:'ARM03'},{id:'d',nome:'Seated Cable Row',grupo:'Costas',code:'BAC02'}],planos:[],avaliacoes:[],registos:[],config:{pt:'PT',ginasio:'GymBody'}}));localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()))});
 await page.goto('/');
 const result=await page.evaluate(async()=>{const api=window.GymBodyExerciseImages,ex=db.exercicios.slice(0,4);const lookup=await api.requireAll(ex);const alias=await api.resolve({name:'Curl de bíceps com barra'});const rows=ex.map(e=>({ex:e,series:2,reps:10,carga:0,descanso:60}));const proposal=await window.GymBodyIllustratedPDF.build(db.clientes[0],'Proposta',rows);const dated=await window.GymBodyDatedPDF.makePdf({clienteId:'p',data:'2027-01-04',nome:'Treino',exercicios:ex.map(e=>({exercicioId:e.id,series:2,reps:10,carga:0,descanso:60}))});const check=async f=>{const s=new TextDecoder('windows-1252').decode(await f.blob.arrayBuffer());return {pdf:s.startsWith('%PDF'),image:s.includes('/Subtype /Image'),placeholder:/Sem fotografia|Sem imagem validada/.test(s)}};return {all:ex.every(e=>lookup(e).w>0),alias:!!alias,proposal:await check(proposal),dated:await check(dated)}});
 expect(result).toEqual({all:true,alias:true,proposal:{pdf:true,image:true,placeholder:false},dated:{pdf:true,image:true,placeholder:false}});
 expect(requested.some(u=>u.includes('/barbell-curl/'))).toBe(true);
 expect(requested.some(u=>u.includes('/machine-row/'))).toBe(true);
});
test('unknown exercises export with blank image areas and do not borrow another exercise image',async({page})=>{
 await page.route('https://exercise-dataset.com/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:'{"exercises":[]}'}));
 await page.goto('/');
 const r=await page.evaluate(async()=>{const api=window.GymBodyExerciseImages,ex={id:'missing-test',nome:'Movimento sem correspondência 999',personalizado:true};db.exercicios.push(ex);const client={id:'missing-client',nome:'Atleta'};db.clientes.push(client);const lookup=await api.requireAll([ex]);const proposal=await window.GymBodyIllustratedPDF.build(client,'Proposta',[{ex,series:2,reps:10}]);const dated=await window.GymBodyDatedPDF.makePdf({clienteId:client.id,data:'2027-01-04',nome:'Treino',exercicios:[{exercicioId:ex.id,series:2,reps:10}]});return {blank:lookup(ex)===null,source:api.src(ex),proposal:proposal.blob.type,dated:dated.blob.type}});
 expect(r).toEqual({blank:true,source:'',proposal:'application/pdf',dated:'application/pdf'});
});

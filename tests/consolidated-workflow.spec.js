const {test,expect}=require('@playwright/test');
test('large client list stays bounded and searchable on home',async({page})=>{
 await page.addInitScript(()=>{if(!localStorage.getItem('gymbody-data-v1'))localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:Array.from({length:50},(_,i)=>({id:'c'+i,nome:'Atleta '+String(i).padStart(2,'0'),numero:String(i)})),exercicios:[],planos:[],avaliacoes:[],registos:[],config:{pt:'PT',ginasio:'GymBody'}}));localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()))});
 await page.goto('/');const list=page.locator('#gb2-clientlist');await expect(list.locator('button')).toHaveCount(50);
 const dimensions=await list.evaluate(e=>({height:e.clientHeight,scroll:e.scrollHeight,overflow:getComputedStyle(e).overflowY}));expect(dimensions.height).toBeLessThanOrEqual(175);expect(dimensions.scroll).toBeGreaterThan(dimensions.height);expect(dimensions.overflow).toBe('auto');
 await page.locator('#gb2-search').fill('Atleta 49');await expect(list.locator('button')).toHaveCount(1);await list.locator('button').click();await page.locator('[data-gb2-action="objective"]').click();await expect(page.locator('#objective-form [name=clientId]')).toHaveValue('c49');
});
test('program followup uses due sessions only, reports evaluation changes and detects broken links',async({page})=>{
 await page.addInitScript(()=>{if(!localStorage.getItem('gymbody-data-v1')){const p={id:'p1',clientId:'c',goal:'Perda de peso',status:'ativo',startDate:'2025-01-06',duration:45,days:2,weeks:Array.from({length:12},(_,i)=>({week:i+1,sessions:[1,2].map(day=>({day,exercises:[{name:'Push-Up',sets:2,reps:'10-12',rest:60,rir:2}]}))}))};const plan=(id,date,day)=>({id,clienteId:'c',data:date,objectiveProgramId:'p1',objectiveWeek:1,objectiveDay:day,exercicios:[{exercicioId:'e',series:2,reps:10,carga:0}]});localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:[{id:'c',nome:'Atleta',numero:'1'}],exercicios:[{id:'e',nome:'Push-Up',grupo:'Peito'}],planos:[],avaliacoes:[{id:'a',clienteId:'c',data:'2025-01-05',peso:80},{id:'b',clienteId:'c',data:'2025-01-07',peso:79}],registos:[],objectivePrograms:[p],planosDatados:[plan('d1','2025-01-06',1),plan('d2','2025-01-09',2)],sessoes:[{id:'s',clienteId:'c',planoId:'d1',data:'2025-01-06',exercicios:[{exercicioId:'e',series:[{done:true},{done:true}]}]}],config:{pt:'PT',ginasio:'GymBody'}}))}localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()))});
 await page.goto('/');
 const r=await page.evaluate(async()=>{const p=db.objectivePrograms[0],q=window.GymBodyFollowup.calculate(p,'2025-01-07'),bad=JSON.parse(JSON.stringify(db));bad.planosDatados[0].objectiveProgramId='missing';let rejected=false;try{window.GymBodyIntegrity.validateImport(bad)}catch{rejected=true}const pdf=await window.GymBodyFollowup.pdf(p);return {due:q.due,complete:q.complete,adherence:q.adherence,change:q.measures[0].change,rejected,pdfType:pdf.blob.type,issues:window.GymBodyIntegrity.audit(db).length}});
 expect(r).toMatchObject({due:1,complete:1,adherence:100,change:-1,rejected:true,pdfType:'application/pdf',issues:0});
});
test('data tools remain accessible without password prompts',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now())));
 await page.goto('/');await page.locator('[data-go="dados"]').click();
 await expect(page.locator('#gb-integrity')).toBeVisible();
 await expect(page.locator('#export')).toBeVisible();
 await expect(page.locator('#import')).toBeAttached();
 await expect(page.locator('input[type="password"]')).toHaveCount(0);
 await expect(page.locator('#gb-protected-backup')).toHaveCount(0);
 expect(await page.evaluate(()=>typeof window.GymBodyProtectedBackup)).toBe('undefined');
});
test('stale tab save cannot overwrite a more recent local database',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now())));await page.goto('/');
 page.on('dialog',d=>d.accept());const r=await page.evaluate(()=>{const external=JSON.parse(JSON.stringify(db));external.config.pt='Updated elsewhere';localStorage.setItem('gymbody-data-v1',JSON.stringify(external));db.config.pt='Stale local edit';const saved=save();return {saved,current:JSON.parse(localStorage.getItem('gymbody-data-v1')).config.pt}});expect(r).toEqual({saved:false,current:'Updated elsewhere'});
});
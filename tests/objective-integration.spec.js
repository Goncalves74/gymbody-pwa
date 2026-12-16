const {test,expect}=require('@playwright/test');
test('approved program creates dated plans and agenda appointments without duplicates',async({page})=>{
 await page.route('https://gymbody-counter.goncalves74.workers.dev/**',r=>r.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*'}}));
 await page.addInitScript(()=>{if(!localStorage.getItem('gymbody-data-v1')){const p={id:'program1',clientId:'p',goal:'Hipertrofia',status:'ativo',startDate:'2027-01-04',duration:45,days:2,weeks:Array.from({length:12},(_,i)=>({week:i+1,sessions:[1,2].map(day=>({day,exercises:[{name:'Push-Up',sets:2,reps:'10–12',rest:60,rir:2,load:''}]}))}))};localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:[{id:'p',nome:'Cliente Teste',numero:'1'}],exercicios:[{id:'x',nome:'Push-Up',grupo:'Peito'}],planos:[],avaliacoes:[],registos:[],objectivePrograms:[p],config:{pt:'PT',ginasio:'GymBody'}}))}localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()))});
 await page.goto('/');
 const result=await page.evaluate(()=>{const p=db.objectivePrograms[0],api=window.GymBodyObjectiveIntegration;const first=api.schedule(p,{start:p.startDate,offsets:[0,3],hour:'10:00'});const again=api.schedule(p,{start:p.startDate,offsets:[0,3],hour:'10:00'});return {first,again,progress:api.progress(p),firstDate:db.planosDatados[0].data,lastDate:db.planosDatados.at(-1).data,bookings:db.marcacoes.length}});
 expect(result.first.created).toBe(24);expect(result.again.created).toBe(0);expect(result.bookings).toBe(24);expect(result.firstDate).toBe('2027-01-04');expect(result.lastDate).toBe('2027-03-25');expect(result.progress.completed).toBe(0);
 await page.evaluate(()=>window.GymBodyOpenSessionFromAgenda('p',db.planosDatados[0].id));
 await expect(page.locator('#saveSession')).toBeVisible();
 for(const cb of await page.locator('[data-field="done"]').all())await cb.check();
 page.once('dialog',d=>d.accept());await page.locator('#saveSession').click();
 const saved=await page.evaluate(()=>({progress:window.GymBodyObjectiveIntegration.progress(db.objectivePrograms[0]),state:db.marcacoes[0].estado,count:db.sessoes.length}));expect(saved.progress.completed).toBe(1);expect(saved.state).toBe('realizado');expect(saved.count).toBe(1);
});
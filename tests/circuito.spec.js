const {test,expect}=require('@playwright/test');
test('Circuito supports timed and repetition rounds, saving and group rotation',async({page})=>{
 await page.route('https://raw.githubusercontent.com/**',r=>r.abort());
 await page.route('https://exercise-dataset.com/**',r=>r.fulfill({json:{exercises:[]},headers:{'Access-Control-Allow-Origin':'*'}}));
 await page.route('**/image-library/manifest.json',r=>r.abort());
 await page.addInitScript(()=>localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now())));
 await page.goto('/');await page.locator('[data-go="circuito"]').click();
 page.on('dialog',d=>d.accept());await page.locator('#circuit-example').click();
 await expect(page.locator('[data-circuit-pick]')).toHaveCount(8);
 const info=await page.evaluate(()=>{const api=window.GymBodyCircuit,c={stations:Array.from({length:8},()=>({reps:12})),participants:8,mode:'tempo',work:60,rounds:4,transition:10,rest:60};return {stats:api.stats(c),rotation:api.rotation(c,7)}});
 expect(info.stats).toMatchObject({visits:32,total:2380,groups:8,maxGroup:1});expect(info.rotation[0].station).toBe(8);expect(info.rotation[1].station).toBe(1);
 await page.locator('[data-circuit-field="mode"]').selectOption('reps');
 await page.locator('[data-circuit-field="rounds"]').fill('1');
 await page.locator('[data-circuit-field="transition"]').fill('0');await page.locator('[data-circuit-field="rest"]').fill('0');
 await page.locator('[data-circuit-reps="0"]').fill('15');
 await page.locator('#circuit-save').click();await expect(page.locator('#circuit-message')).toHaveText('Circuito guardado.');
 const saved=await page.evaluate(()=>db.circuitos[0]);expect(saved.mode).toBe('reps');expect(saved.stations[0].reps).toBe(15);
 await page.locator('#circuit-start').click();await expect(page.locator('#circuit-clock')).toHaveText('Repetições');
 await page.locator('#circuit-pause').click();await expect(page.locator('#circuit-next')).toBeDisabled();await page.locator('#circuit-pause').click();
 for(let i=0;i<8;i++)await page.locator('#circuit-next').click();await expect(page.locator('#circuit-clock')).toHaveText('Fim');
 await page.locator('#circuit-stop').click();await page.reload();await page.locator('[data-go="circuito"]').click();await expect(page.locator('[data-circuit-open]')).toHaveCount(1);await page.locator('[data-circuit-open]').click();await expect(page.locator('[data-circuit-reps="0"]')).toHaveValue('15');
});
test('Circuito PDF uses library photos and backs up valid templates',async({page})=>{
 await page.goto('/');
 const r=await page.evaluate(async()=>{const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;const ctx=canvas.getContext('2d');ctx.fillStyle='#175c4f';ctx.fillRect(0,0,32,32);const e={id:'circuit-ex',nome:'Exercício de teste',personalizado:true,foto:canvas.toDataURL('image/png')};db.exercicios.push(e);const c={id:'circuit-1',nome:'Grupo funcional',mode:'reps',rounds:4,work:60,reps:12,transition:10,rest:60,participants:8,stations:[{exercise:e,reps:12,notes:'Técnica'},{exercise:e,reps:10,notes:''}]};db.circuitos=[c];const result=await window.GymBodyCircuit.pdf(c);const t=new TextDecoder('windows-1252').decode(await result.blob.arrayBuffer());return {pdf:result.blob.type,image:t.includes('/Subtype /Image'),title:t.includes('Grupo funcional'),reps:t.includes('12 repeti'),issues:window.GymBodyIntegrity.audit(db).filter(x=>x.where==='circuitos').length}});
 expect(r).toEqual({pdf:'application/pdf',image:true,title:true,reps:true,issues:0});
});
test('coverage button reports ambiguous names and missing photos without guessing',async({page})=>{
 await page.route('**/image-library/manifest.json',r=>r.abort());await page.route('https://exercise-dataset.com/**',r=>r.fulfill({json:{exercises:[]},headers:{'Access-Control-Allow-Origin':'*'}}));
 await page.addInitScript(()=>{localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()));if(!localStorage.getItem('gymbody-data-v1'))localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:[],exercicios:[{id:'m1',nome:'Movimento ambíguo',grupo:'Core',personalizado:true},{id:'m2',nome:'Movimento ambíguo',grupo:'Core',personalizado:true},{id:'m3',nome:'Movimento sem fotografia 987',grupo:'Core',personalizado:true}],planos:[],avaliacoes:[],registos:[],config:{pt:'PT',ginasio:'GymBody'}}))});
 await page.goto('/');await page.locator('[data-go="exercicios"]').click();await page.locator('#gb-img-audit-btn').click();const report=page.locator('#gb-img-audit-results');await expect(report.locator('details').first().locator('strong').filter({hasText:'Movimento ambíguo'})).toHaveCount(2);await expect(report).toContainText('Movimento sem fotografia 987');
 const matches=await page.evaluate(()=>{const a=window.GymBodyExerciseImages;return {plank:!!a.src({nome:'Prancha frontal'}),pec:!!a.src({nome:'Crucifixo na máquina'}),ambiguous:a.inspectIdentity({nome:'Movimento ambíguo'}).ambiguous,weighted:a.inspectIdentity({nome:'Dumbbell Step-Up',code:'GLU05'}).ambiguous,legacy:a.inspectIdentity({nome:'Step-Up'}).ambiguous}});expect(matches).toEqual({plank:true,pec:true,ambiguous:true,weighted:false,legacy:true});
});
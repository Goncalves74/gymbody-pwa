const {test,expect}=require('@playwright/test');
async function seed(page){
 await page.goto('/');
 await page.evaluate(()=>{db.clientes.push({id:'c68a',nome:'Ana Teste',numero:'68A'},{id:'c68b',nome:'Bruno Teste',numero:'68B'});db.exercicios.push({id:'e68',nome:'Agachamento',grupo:'Pernas'});save();view='inicio';render()});
 await page.locator('#gymBackupLater').click({timeout:1000}).catch(()=>{});
}
test('client hub opens preselected home plan and free session',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await seed(page);
 await page.locator('[data-gb2-client="c68a"]').click();
 await expect(page.locator('#app')).toContainText('Ana Teste');
 await page.locator('[data-gb2-action="home"]').click();
 await expect(page.locator('#datedClient')).toHaveValue('c68a');
 await expect(page.locator('#datedTipo')).toHaveValue('Treino em casa');
 await page.evaluate(()=>{view='inicio';render()});
 await page.locator('[data-gb2-client="c68a"]').click();
 await page.locator('[data-gb2-action="free"]').click();
 await expect(page.locator('#sessionClient')).toHaveValue('c68a');
 expect(errors).toEqual([]);
});
test('voice text review becomes completed sets only after confirmation',async({page})=>{
 await seed(page);page.on('dialog',d=>d.accept());
 await page.locator('[data-gb2-client="c68a"]').click();
 await page.locator('[data-gb2-action="free"]').click();
 await page.locator('#gb2-voice-text').fill('Agachamento, 3 séries de 12 repetições com 20 kg');
 await page.locator('#gb2-parse').click();
 await expect(page.locator('#gb2-voice-preview')).toContainText('3 × 12 rep. · 20 kg');
 await page.locator('#gb2-voice-apply').click();
 await expect(page.locator('[data-field="done"]:checked')).toHaveCount(3);
 await page.locator('#saveSession').click();
 expect(await page.evaluate(()=>db.sessoes.find(s=>s.clienteId==='c68a').exercicios[0].series.map(x=>[x.reps,x.carga,x.done]))).toEqual([[12,20,true],[12,20,true],[12,20,true]]);
});
test('group challenge decrements, persists and reverses contributions',async({page})=>{
 await seed(page);page.on('dialog',d=>d.accept());
 await page.locator('[data-gb2-action="group"]').click();
 await page.locator('[data-gb2-action="newchallenge"]').click();
 await page.locator('#gb2-title').fill('Desafio 800');
 await page.locator('[data-gb2-person="c68a"]').check();
 await page.locator('[data-gb2-person="c68b"]').check();
 await page.locator('[data-gb2-name="0"]').fill('Agachamentos');
 await page.locator('[data-gb2-target="0"]').fill('800');
 await page.locator('[data-gb2-action="addtarget"]').click();
 await page.locator('[data-gb2-name="1"]').fill('Búlgaros');
 await page.locator('[data-gb2-target="1"]').fill('400');
 await page.locator('[data-gb2-action="startchallenge"]').click();
 const form=page.locator('#gb2-entry');
 await form.locator('[name="person"]').selectOption('c68a');
 await form.locator('[name="target"]').selectOption({label:'Agachamentos'});
 await form.locator('[name="reps"]').fill('40');
 await form.locator('button[type="submit"],button:not([type])').click();
 await expect(page.locator('.gb2-number').first()).toHaveText('760');
 await page.reload();
 await page.locator('[data-gb2-action="group"]').click();
 await page.locator('[data-gb2-challenge]').click();
 await expect(page.locator('.gb2-number').first()).toHaveText('760');
 await page.locator('[data-gb2-undo]').click();
 await expect(page.locator('.gb2-number').first()).toHaveText('800');
});
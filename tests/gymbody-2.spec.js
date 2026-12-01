const {test,expect}=require('@playwright/test');
async function seed(page){
 // The backup reminder has independent coverage; do not allow its delayed modal to obscure these scenarios.
 await page.addInitScript(()=>localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now())));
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
test('free notes do not count as training until a selected note becomes a completed session',async({page})=>{
 await seed(page);page.on('dialog',d=>d.accept());
 await page.locator('[data-gb2-client="c68a"]').click();
 await page.locator('[data-gb2-action="voice"]').click();
 for(const text of ['10 agachamentos três séries 10 repetições','Rever técnica','Nota sem formato e sem exercícios']){await page.locator('#gb2-note-text').fill(text);await page.locator('#gb2-note-save').click()}
 expect(await page.evaluate(()=>[(db.notasRapidas||[]).length,db.sessoes.length,db.registos.length])).toEqual([3,0,0]);
 await page.reload();await page.locator('[data-gb2-client="c68a"]').click();
 await expect(page.locator('#app')).toContainText('Bloco de notas (3)');
 await page.locator('[data-gb2-action="voice"]').click();
 const first=page.locator('article').filter({hasText:'10 agachamentos três séries 10 repetições'});
 await first.locator('[data-gb2-note-register]').click();
 await expect(page.locator('#gb2-note-reference')).toContainText('10 agachamentos');
 await page.locator('#sessionExercise').selectOption('e68');await page.locator('#addExercise').click();
 await page.locator('[data-field="done"]').check();await page.locator('#saveSession').click();
 expect(await page.evaluate(()=>[db.sessoes.length,db.registos.length,db.notasRapidas.length,!!db.sessoes[0].notaRapidaId])).toEqual([1,1,3,true]);
 await page.locator('#gb2-session-voice-shortcut button').click();
 await expect(page.locator('article').filter({hasText:'10 agachamentos três séries 10 repetições'})).toContainText('Registada no treino');
 await expect(page.locator('[data-gb2-note-register]')).toHaveCount(2);
 await page.locator('[data-gb2-action="deleteallnotes"]').click();
 expect(await page.evaluate(()=>[db.notasRapidas.length,db.sessoes.length,db.registos.length])).toEqual([0,1,1]);
 await page.reload();expect(await page.evaluate(()=>[db.notasRapidas.length,db.sessoes.length,db.registos.length])).toEqual([0,1,1]);
});

test('group challenge decrements, persists and reverses contributions',async({page})=>{
 await seed(page);page.on('dialog',d=>d.accept());
 await page.locator('[data-gb2-action="group"]').click();
 await page.locator('[data-gb2-action="newchallenge"]').click();
 await page.locator('#gb2-title').fill('Desafio 800');
 await page.locator('[data-gb2-person="c68a"]').check();
 await page.locator('[data-gb2-person="c68b"]').check();
 await page.locator('[data-gb2-exercise="0"]').selectOption('local:e68');
 await page.locator('[data-gb2-target="0"]').fill('800');
 await page.locator('[data-gb2-action="addtarget"]').click();
 await page.locator('[data-gb2-group="1"]').selectOption('Pernas');
 await page.locator('[data-gb2-exercise="1"]').selectOption('atlas:LEG08');
 await page.locator('[data-gb2-target="1"]').fill('400');
 await page.locator('[data-gb2-action="startchallenge"]').click();
 const form=page.locator('#gb2-entry');
 await form.locator('[name="person"]').selectOption('c68a');
 await form.locator('[name="target"]').selectOption({label:'Agachamento'});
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

test('group entries generate one personal session per client, without duplicates',async({page})=>{
 await seed(page);page.on('dialog',d=>d.accept());
 await page.locator('[data-gb2-action="group"]').click();
 await page.locator('[data-gb2-action="newchallenge"]').click();
 await page.locator('#gb2-title').fill('Desafio individual');
 await page.locator('[data-gb2-person="c68a"]').check();
 await page.locator('[data-gb2-person="c68b"]').check();
 await page.locator('[data-gb2-exercise="0"]').selectOption('local:e68');
 await page.locator('[data-gb2-target="0"]').fill('800');
 await page.locator('[data-gb2-action="startchallenge"]').click();
 const form=page.locator('#gb2-entry');
 async function add(person,reps){await form.locator('[name="person"]').selectOption(person);await form.locator('[name="target"]').selectOption({label:'Agachamento'});await form.locator('[name="reps"]').fill(String(reps));await form.locator('button:not([type])').click()}
 await add('c68a',40);await add('c68b',25);await add('c68a',30);
 const stats=()=>page.evaluate(()=>db.sessoes.filter(s=>s.tipo==='grupo').map(s=>[s.clienteId,s.exercicios[0].exercicioId,s.exercicios[0].series.reduce((n,x)=>n+x.reps,0)]).sort());
 expect(await stats()).toEqual([['c68a','e68',70],['c68b','e68',25]]);
 await expect(page.locator('.gb2-number').first()).toHaveText('705');
 await page.reload();expect(await stats()).toEqual([['c68a','e68',70],['c68b','e68',25]]);
 await page.locator('[data-gb2-client="c68a"]').click();
 await expect(page.locator('#app')).toContainText('Agachamento: 70 repetições');
 await page.locator('[data-gb2-action="reports"]').click();
 await expect(page.locator('#trainingClient')).toHaveValue('c68a');
 await expect(page.locator('.stat').filter({hasText:'Repetições'})).toContainText('70');
 await page.evaluate(()=>{view='inicio';render()});
 await page.locator('[data-gb2-action="group"]').click();
 await page.locator('[data-gb2-challenge]').click();
 await page.locator('[data-gb2-undo]').first().click();
 expect(await stats()).toEqual([['c68a','e68',40],['c68b','e68',25]]);
 await expect(page.locator('.gb2-number').first()).toHaveText('735');
 expect(await page.evaluate(()=>db.registos.filter(r=>r.desafioGrupoId).length)).toBe(2);
});


test('group picker filters broad muscle group, validates specific fields and starts without title',async({page})=>{
 await seed(page);
 await page.locator('[data-gb2-action="group"]').click();
 await page.locator('[data-gb2-action="newchallenge"]').click();
 await page.locator('[data-gb2-action="startchallenge"]').click();
 await expect(page.locator('#gb2-form-error')).toContainText('pelo menos um participante');
 await page.locator('[data-gb2-person="c68a"]').check();
 await page.locator('[data-gb2-person="c68b"]').check();
 await page.locator('[data-gb2-action="startchallenge"]').click();
 await expect(page.locator('#gb2-form-error')).toContainText('pelo menos um exercício');
 await page.locator('[data-gb2-group="0"]').selectOption('Pernas');
 await expect(page.locator('[data-gb2-exercise="0"] option[value="atlas:LEG06"]')).toHaveCount(1);
 await expect(page.locator('[data-gb2-exercise="0"] option[value="atlas:CHE01"]')).toHaveCount(0);
 await page.locator('[data-gb2-exercise="0"]').selectOption('atlas:LEG06');
 await page.locator('[data-gb2-target="0"]').fill('0');
 await page.locator('[data-gb2-action="startchallenge"]').click();
 await expect(page.locator('#gb2-form-error')).toContainText('objetivo inteiro');
 await page.locator('[data-gb2-target="0"]').fill('800');
 await page.locator('[data-gb2-action="addtarget"]').click();
 await page.locator('[data-gb2-action="startchallenge"]').click();
 await expect(page.locator('.gb2-number').first()).toHaveText('800');
 expect(await page.evaluate(()=>{const c=db.desafiosGrupo.at(-1),e=db.exercicios.find(x=>x.id===c.targets[0].exerciseId);return [c.targets.length,e.nome,c.people.length,c.title.startsWith('Desafio de grupo')]})).toEqual([1,'Romanian Deadlift',2,true]);
});


test('quick notes are accessible, editable and isolated by client',async({page})=>{
 await seed(page);page.on('dialog',d=>d.accept());
 await page.locator('#gb2-home-voice button').click();
 await page.locator('[data-gb2-action="openvoice"]').click();
 await expect(page.locator('#gb2-voice-client-error')).toContainText('Seleciona primeiro o cliente');
 await page.locator('#gb2-voice-client').selectOption('c68a');await page.locator('[data-gb2-action="openvoice"]').click();
 await page.locator('#gb2-note-text').fill('Apontamento livre');await page.locator('#gb2-note-save').click();
 await page.locator('[data-gb2-note-edit]').click();await page.locator('#gb2-note-text').fill('Apontamento corrigido');await page.locator('#gb2-note-save').click();
 await expect(page.locator('article')).toContainText('Apontamento corrigido');
 await page.evaluate(()=>{view='inicio';render()});await page.locator('[data-gb2-client="c68b"]').click();await page.locator('[data-gb2-action="voice"]').click();
 await expect(page.locator('[data-gb2-note-register]')).toHaveCount(0);await expect(page.locator('#gb2-note-text')).toHaveValue('');
 await page.locator('[data-gb2-action="noteback"]').click();await page.locator('[data-gb2-action="free"]').click();
 await expect(page.locator('#gb2-session-voice-shortcut button')).toBeVisible();
 await page.locator('#gb2-session-voice-shortcut button').click();await expect(page.locator('#gb2-note-text')).toBeVisible();
});

const {test,expect}=require('@playwright/test');
async function seed(page){
 await page.addInitScript(()=>{
  if(!localStorage.getItem('gymbody-data-v1'))localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:[{id:'cp1',nome:'Ana Original',numero:'P1',contacto:'',nascimento:'',email:'',inscricao:'2024-01-10',notas:'Antiga',extra:'preservar'},{id:'cp2',nome:'Outro Cliente',numero:'P2'}],exercicios:[{id:'e1',nome:'Agachamento',grupo:'Pernas'}],planos:[],registos:[{id:'r1',clienteId:'cp1',exercicioId:'e1',data:'2025-01-10',series:1,reps:10,carga:5}],avaliacoes:[{id:'a1',clienteId:'cp1',data:'2025-01-10',peso:'70'}],sessoes:[{id:'s1',clienteId:'cp1',data:'2025-01-10',tipo:'livre',exercicios:[{exercicioId:'e1',series:[{reps:10,carga:5,done:true}]}]}],planosDatados:[{id:'p1',clienteId:'cp1',data:'2025-01-10',nome:'Treino',exercicios:[]}],notasRapidas:[{id:'n1',clienteId:'cp1',texto:'Nota de treino',data:'2025-01-10',criadaEm:'2025-01-10T09:00:00Z'}],pagamentos:{'cp1|2025|1':true},config:{pt:'Miguel'}}));
  localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()));
 });
 await page.goto('/');
}
test('edit personal fields preserves client ID and all associated data',async({page})=>{
 await seed(page);
 await page.locator('[data-gb2-client="cp1"]').click();
 await expect(page.locator('.gb2-personal-data')).toContainText('Por preencher');
 const before=await page.evaluate(()=>JSON.stringify([db.registos,db.avaliacoes,db.sessoes,db.planosDatados,db.notasRapidas,db.pagamentos]));
 await page.locator('[data-gb2-action="editprofile"]').click();
 await expect(page.locator('#gb2-edit-nome')).toHaveValue('Ana Original');
 await page.locator('#gb2-edit-numero').fill('P2');await page.locator('#gb2-edit-client button[type=submit]').click();
 await expect(page.locator('#gb2-profile-error')).toContainText('já está atribuído');
 await page.locator('#gb2-edit-numero').fill('P10');await page.locator('#gb2-edit-nome').fill('Ana Atualizada');
 await page.locator('#gb2-edit-nascimento').fill('1990-05-12');await page.locator('#gb2-edit-contacto').fill('+34 612345678');await page.locator('#gb2-edit-email').fill('ana@example.test');
 await page.locator('#gb2-edit-inscricao').fill('2023-02-01');await page.locator('#gb2-edit-notas').fill('Nova nota administrativa');
 await page.locator('#gb2-edit-client button[type=submit]').click();
 await expect(page.locator('.gb2-personal-data')).toContainText('12/05/1990');
 await expect(page.locator('#app')).toContainText('Ana Atualizada');
 expect(await page.evaluate(()=>JSON.stringify([db.registos,db.avaliacoes,db.sessoes,db.planosDatados,db.notasRapidas,db.pagamentos]))).toBe(before);
 expect(await page.evaluate(()=>[db.clientes.length,db.clientes.find(c=>c.id==='cp1').extra])).toEqual([2,'preservar']);
 await page.reload();await page.locator('[data-gb2-client="cp1"]').click();
 await expect(page.locator('.gb2-personal-data')).toContainText('ana@example.test');
 await page.locator('[data-gb2-action="editprofile"]').click();await page.locator('#gb2-edit-nome').fill('Não guardar');
 page.once('dialog',d=>d.accept());await page.locator('[data-gb2-action="canceledit"]').click();await expect(page.locator('#app')).toContainText('Ana Atualizada');
});
test('editing birthday to today triggers reminder on next opening',async({page})=>{
 await seed(page);await page.locator('[data-gb2-client="cp1"]').click();await page.locator('[data-gb2-action="editprofile"]').click();
 const birthday=await page.evaluate(()=>String(Number(today().slice(0,4))-30)+today().slice(4));await page.locator('#gb2-edit-nascimento').fill(birthday);
 await page.locator('#gb2-edit-contacto').fill('+351912345678');await page.locator('#gb2-edit-client button[type=submit]').click();
 await page.reload();await expect(page.locator('#gymBirthdayReminder')).toContainText('Ana Original');await expect(page.locator('#gymBirthdayReminder textarea')).toHaveValue(/Feliz aniversário, Ana![\s\S]*Miguel$/);
});

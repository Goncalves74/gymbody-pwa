const {test,expect}=require('@playwright/test');
async function seed(page,pt='Miguel Silva'){
 await page.addInitScript(({pt})=>{
  const d=new Date(),date=[d.getFullYear()-25,String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  if(!localStorage.getItem('gymbody-data-v1'))localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:[{id:'a',nome:'Ana Teste',numero:'1',nascimento:date,contacto:'912 345 678'},{id:'b',nome:'Bruno Teste',numero:'2',nascimento:date,contacto:'+34 612 345 678'},{id:'c',nome:'Carla',numero:'3',nascimento:'',contacto:''}],exercicios:[],planos:[],registos:[],avaliacoes:[],config:{pt}}));
  localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()));
 },{pt});
 await page.goto('/');
}
test('birthday popup opens for both clients, prepares signed WhatsApp message, confirms independently',async({page})=>{
 await seed(page);page.on('dialog',d=>d.accept());
 const modal=page.locator('#gymBirthdayReminder');await expect(modal).toBeVisible();
 await expect(modal.locator('[data-birthday-index]')).toHaveCount(2);
 await expect(modal).not.toContainText('Carla');
 const a=modal.locator('[data-birthday-index="0"]'),b=modal.locator('[data-birthday-index="1"]');
 await expect(a.locator('textarea')).toHaveValue(/Feliz aniversário, Ana!.*\n[\s\S]*Miguel Silva$/);
 const href=await a.locator('[data-birthday-send]').getAttribute('href');expect(href).toMatch(/^https:\/\/wa.me\/351912345678\?text=/);expect(decodeURIComponent(href)).toContain('Miguel Silva');
 await expect(b.locator('[data-birthday-send]')).toHaveAttribute('href',/^https:\/\/wa.me\/34612345678\?text=/);
 await a.locator('textarea').fill('Parabéns Ana! — Miguel Silva');
 expect(decodeURIComponent(await a.locator('[data-birthday-send]').getAttribute('href'))).toContain('Parabéns Ana!');
 await a.locator('[data-birthday-mark]').click();await expect(modal.locator('[data-birthday-index]')).toHaveCount(1);
 await page.reload();await expect(modal.locator('[data-birthday-index]')).toHaveCount(1);await expect(modal).toContainText('Bruno Teste');
 await modal.locator('#gymBirthdayLater').click();await expect(modal).toHaveCount(0);await page.locator('#gymBirthdayHome button').click();
 await modal.locator('[data-birthday-mark]').click();await expect(modal).toHaveCount(0);
 await page.reload();await expect(modal).toHaveCount(0);expect(await page.evaluate(()=>window.GymBodyBirthdays.pending())).toEqual([]);
});
test('missing PT prevents WhatsApp opening; phone input is editable and invalid numbers are blocked',async({page})=>{
 await seed(page,'');const modal=page.locator('#gymBirthdayReminder');
 await expect(modal).toBeVisible();await expect(modal).toContainText('Regista o nome do Personal Trainer');
 await expect(modal.locator('[data-birthday-send]').first()).toHaveAttribute('aria-disabled','true');
 await modal.locator('#gymBirthdayLater').click();
 await page.evaluate(()=>{db.config.pt='Miguel';save();window.GymBodyBirthdays.check()});
 const a=modal.locator('[data-birthday-index="0"]');
 await a.locator('input').fill('inválido');await expect(a.locator('[data-birthday-send]')).toHaveAttribute('aria-disabled','true');
 await a.locator('input').fill('+34 622 111 222');await expect(a.locator('[data-birthday-send]')).toHaveAttribute('href',/^https:\/\/wa.me\/34622111222\?text=/);
});

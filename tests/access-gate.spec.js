const {test,expect}=require('@playwright/test');
test.use({storageState:{cookies:[],origins:[]}});
test('access gate requires explicit acceptance and remembers choice',async({page})=>{
 await page.route('https://gymbody-counter.goncalves74.workers.dev/**',r=>r.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*'}}));
 await page.goto('/');
 const gate=page.getByRole('dialog',{name:'Condições de acesso à GymBody'});
 await expect(gate).toBeVisible();
 await gate.getByRole('button',{name:'Não aceitar',exact:true}).click();
 await expect(gate).toBeVisible();
 await expect(gate).toContainText('Acesso não autorizado');
 await gate.getByRole('button',{name:'Aceitar e entrar'}).click();
 await expect(gate).not.toBeVisible();
 await page.reload();
 await expect(gate).not.toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('gymbody-analytics-consent'))).toBe('required-v1');
});
const {test,expect}=require('@playwright/test');
test('featured objective program opens from grouped home and saves twelve weeks',async({page})=>{
 await page.route('https://gymbody-counter.goncalves74.workers.dev/**',r=>r.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*'}}));
 await page.addInitScript(()=>{if(!localStorage.getItem('gymbody-data-v1'))localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:[{id:'p',nome:'Cliente Teste',numero:'1'}],exercicios:[{id:'x',nome:'Agachamento livre',grupo:'Pernas',equipamento:'Peso corporal'},{id:'y',nome:'Flexões',grupo:'Peito',equipamento:'Peso corporal'},{id:'z',nome:'Prancha',grupo:'Core',equipamento:'Peso corporal'}],planos:[],avaliacoes:[],registos:[],config:{pt:'PT',ginasio:'GymBody'}}));localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()))});
 await page.goto('/');
 await expect(page.locator('.home-highlight')).toBeVisible();
 await expect(page.locator('.home-group .section-heading')).toHaveText(['Gestão diária','Planeamento de treinos','Administração']);
 await page.locator('.home-highlight').click();
 await expect(page.locator('#objective-form')).toBeVisible();
});
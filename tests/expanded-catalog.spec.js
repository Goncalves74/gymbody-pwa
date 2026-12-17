const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const catalog=JSON.parse(fs.readFileSync('image-library/expanded-catalog.json','utf8'));
test('expanded data contains 1324 unique metadata records without protected media',()=>{
 expect(catalog.records).toHaveLength(1324);
 expect(new Set(catalog.records.map(r=>r.id)).size).toBe(1324);
 const central=JSON.parse(fs.readFileSync('image-library/catalog.json','utf8'));
 for(const r of catalog.records){expect(Object.keys(r).sort()).toEqual(['equipment','group','id','imageKey','name','secondary','state','target']);if(r.state==='associated')expect(central.index[r.imageKey]).toBeTruthy();else expect(r.imageKey).toBe('')}
 const counts=Object.fromEntries(['associated','missing','ambiguous','review'].map(k=>[k,catalog.records.filter(r=>r.state===k).length]));
 expect(counts).toEqual(catalog.counts);
 const parts=Array.from({length:4},(_,i)=>JSON.parse(fs.readFileSync('image-library/instructions-en-'+i+'.json','utf8')));for(const r of catalog.records){expect(typeof parts[Number(r.id)%4][r.id]).toBe('string')}
});
test('expanded catalog is loaded on demand, paginated and imports only linked exercises',async({page})=>{
 let calls=0;
 await page.route('**/image-library/expanded-catalog.json',r=>{calls++;return r.fulfill({json:catalog})});
 await page.route('**/image-library/manifest.json',r=>r.abort());
 await page.route('https://raw.githubusercontent.com/**',r=>r.fulfill({status:200,contentType:'image/svg+xml',headers:{'Access-Control-Allow-Origin':'*'},body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#227766"/></svg>'}));
 await page.route('https://exercise-dataset.com/**',r=>r.fulfill({json:{exercises:[]},headers:{'Access-Control-Allow-Origin':'*'}}));
 await page.addInitScript(()=>{localStorage.setItem('gymbody-backup-last-reminder-v1',String(Date.now()));if(!localStorage.getItem('gymbody-data-v1'))localStorage.setItem('gymbody-data-v1',JSON.stringify({clientes:[],exercicios:[],planos:[],avaliacoes:[],registos:[],config:{pt:'PT',ginasio:'GymBody'}}))});
 await page.goto('/');expect(calls).toBe(0);
 await page.locator('[data-go="exercicios"]').click();expect(calls).toBe(0);
 await page.locator('#expanded-entry button').click();
 await expect(page.locator('#expanded-results')).toContainText('67 resultados');expect(calls).toBe(1);
 await expect(page.locator('[data-expanded-detail]')).toHaveCount(30);
 await page.locator('#expanded-search').fill('ankle circles');
 await page.locator('[data-expanded-detail]').click();await expect(page.locator('#expanded-add')).toBeEnabled();await page.locator('#expanded-add').click();await expect(page.locator('#expanded-message')).toHaveText('Exercício guardado.');
 const saved=await page.evaluate(()=>db.exercicios.find(e=>e.expandedId==='1368'));expect(saved.imageCatalogKey).toBe('ankle circles');expect(saved.expandedManual).toBe(true);
 await page.locator('#expanded-back').click();await page.locator('#expanded-search').fill('');await page.locator('#expanded-status').selectOption('missing');await page.locator('[data-expanded-detail]').first().click();await expect(page.locator('#expanded-add')).toBeDisabled();
});

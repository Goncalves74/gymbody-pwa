const {test,expect}=require('@playwright/test');
const path='images/barbell-curl/start.webp',asset='assets/'+'a'.repeat(64)+'.webp';
const catalog={schema:1,source:{repository:'hitmanrepo/open-exercise-illustrations',license:'CC0-1.0'},index:{'barbell curl':[path]},aliases:{'barbell biceps curl':'barbell curl'},codes:{ARM01:['barbell biceps curl','curl de biceps com barra']},assets:{[path]:{file:asset,bytes:100,sha256:'a'.repeat(64)}}};
test('central image library loads only on demand and uses independent catalog',async({page})=>{
 let manifestCalls=0,assets=0,external=0;
 await page.route('**/image-library/manifest.json',r=>{manifestCalls++;return r.fulfill({json:catalog})});
 await page.route('**/image-library/assets/**',r=>{assets++;return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="#227766"/></svg>'})});
 await page.route('https://raw.githubusercontent.com/hitmanrepo/**',r=>{external++;return r.abort()});
 await page.goto('/');await expect(page.locator('.home-highlight')).toBeVisible();
 expect(manifestCalls).toBe(0);expect(assets).toBe(0);
 const result=await page.evaluate(async()=>{const api=window.GymBodyExerciseImages;const x=await api.resolve({nome:'Curl de bíceps com barra'});const stats=await api.cacheInfo();return {image:!!x,stats}});
 expect(result.image).toBe(true);expect(result.stats.centralMappings).toBe(1);expect(result.stats.centralFiles).toBe(1);expect(manifestCalls).toBe(1);expect(assets).toBe(1);expect(external).toBe(0);
 expect(result.stats.bytes).toBeLessThanOrEqual(5*1024*1024);
 await page.reload();await expect(page.locator('.home-highlight')).toBeVisible();await page.context().setOffline(true);
 const offline=await page.evaluate(async()=>!!await window.GymBodyExerciseImages.resolve({nome:'Curl de bíceps com barra'}));
 expect(offline).toBe(true);
});
test('central library failure does not stop app or PDF generation',async({page})=>{
 await page.route('**/image-library/**',r=>r.abort());
 await page.route('https://raw.githubusercontent.com/hitmanrepo/**',r=>r.abort());
 await page.route('https://exercise-dataset.com/**',r=>r.abort());
 await page.goto('/');await expect(page.locator('.home-highlight')).toBeVisible();
 const r=await page.evaluate(async()=>{const ex={id:'missing',nome:'Movimento sem imagem',personalizado:true};db.exercicios.push(ex);const f=await window.GymBodyIllustratedPDF.build({nome:'Cliente'},'Proposta',[{ex,series:2,reps:10}]);return {pdf:f.blob.type,missing:(await window.GymBodyExerciseImages.requireAll([ex]))(ex)===null}});
 expect(r).toEqual({pdf:'application/pdf',missing:true});
});
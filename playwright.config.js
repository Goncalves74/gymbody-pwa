const { defineConfig, devices } = require('@playwright/test');
module.exports=defineConfig({
 testDir:'./tests',timeout:30000,expect:{timeout:7000},
 retries:process.env.CI?1:0,workers:process.env.CI?2:undefined,
 reporter:process.env.CI?[['list'],['html',{open:'never'}]]:'list',
 use:{storageState:{cookies:[],origins:[{origin:'http://127.0.0.1:8765',localStorage:[{name:'gymbody-analytics-consent',value:'required-v1'}]}]},baseURL:'http://127.0.0.1:8765',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[
 {name:'mobile-light',use:{...devices['iPhone 13'],browserName:'chromium',colorScheme:'light'}},
 {name:'mobile-dark',use:{...devices['iPhone 13'],browserName:'chromium',colorScheme:'dark'}},
 {name:'desktop-light',use:{...devices['Desktop Chrome'],colorScheme:'light'}}
 ],
 webServer:{command:'python3 -m http.server 8765 --bind 127.0.0.1',url:'http://127.0.0.1:8765',reuseExistingServer:!process.env.CI,timeout:20000}
});

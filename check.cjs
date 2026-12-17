function fail(...args) { process.exitCode = 1; console.error(...args); }
const fs = require('fs');
process.env.BEAUMONT_INBOX = require('path').join(require('os').tmpdir(), 'test-'+Date.now()+'.jsonl');
const server = require('./server.js');
server.listen(0,'127.0.0.1',async () => {
 const browser = await require('playwright-core').chromium.launch({channel:'chrome'});
 try {
  const page = await browser.newPage({reducedMotion:'reduce'});
  if (!process.env.ONLINE) await page.route('https://**', route => route.abort());
  page.on('pageerror', error => fail(error.message));
  page.on('response', response => {if(response.status()>=400) fail(response.url())});
  const files = fs.readdirSync('.',{recursive:true}).filter(f=>f.endsWith('.html') && !f.includes('node_modules'));
  for(const file of files){
   await page.goto('http://127.0.0.1:'+server.address().port+'/'+file.replaceAll('\\','/'));
   for(const width of [1440,390]){
    await page.setViewportSize({width,height:850});
    const errors = await page.evaluate(()=>{
     const errors = [];
     if(document.documentElement.scrollWidth>innerWidth+2) errors.push(document.documentElement.scrollWidth);
     for(const [selector,state] of [['.burger-menu','.burger-menu.is-open'],['.accordion-toggle','.accordion.is-open'],['a.w-lightbox','.verneto-lightbox.is-active'],['.w-tab-link:last-child','.w-tab-link:last-child.w--current']]){
      const el=document.querySelector(selector);
      if(!el) continue;
      el.click();
      if(!document.querySelector(state)) errors.push(selector);
      if(selector.includes('lightbox')) document.querySelector('.verneto-lightbox-close')?.click();
      else if(!selector.includes('tab')) el.click();
     }
     return errors;
    });
    if(errors.length) fail(file,width,errors);
   }
   if(['book-an-appointment.html','magazine.html'].includes(file)){
    await page.evaluate(()=>{
     const form=document.forms[0];
     for(const el of form.elements){
      if(el.type==='checkbox') el.checked=true;
      else if(!['submit','radio'].includes(el.type)) el.value=el.type==='email'?'test@example.org':el.type==='tel'?'1234567890':'Test';
     }
     form.requestSubmit();
    });
    await page.waitForSelector('form:first-of-type',{state:'hidden',timeout:2000}).catch(()=>{});
    console.log(file,await page.locator('.request-status').first().textContent());
   }
  }
  console.log(files.length,'pages',fs.readFileSync(process.env.BEAUMONT_INBOX,'utf8').trim().split('\n').length,'requests');
 } finally {await browser.close(); server.close()}
});

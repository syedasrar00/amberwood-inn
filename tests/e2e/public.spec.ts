import {expect,test} from '@playwright/test';

for(const width of [360,390,768,1024,1440,1920]){
 test('homepage at '+width,async({page})=>{
  await page.setViewportSize({width,height:width<800?844:960});
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Where Every Stay Feels Like Home.'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await expect(page.getByRole('link',{name:'Explore Our Rooms',exact:true})).toBeVisible();
  if(width===1440||width===390)await page.screenshot({path:'artifacts/home-'+width+'.png',fullPage:true,animations:'disabled'});
 });
}
test('mobile navigation, gallery keyboard controls and reduced motion',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 await page.getByRole('button',{name:'Open menu'}).click();
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Gallery'}).click();
 await page.getByRole('button',{name:'garden',exact:true}).click();
 await page.getByRole('button',{name:'View Wicker seating and a parasol on the hotel lawn'}).click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.keyboard.press('ArrowRight');
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toBeHidden();
 expect(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
});
test('unauthenticated administration access is redirected',async({page})=>{
 await page.goto('/admin/reservations');
 await expect(page).toHaveURL(/\/admin\/login/);
 await expect(page.getByRole('heading',{name:'Administration'})).toBeVisible();
});
test('photo carousel and guest page anchors work on mobile',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 const secondPhoto=page.getByRole('button',{name:/Show photo 2/});
 await secondPhoto.click();
 await expect(secondPhoto).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('heading',{level:1,name:'Take a Moment to Slow Down.'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Explore the Grounds',exact:true}).first()).toHaveAttribute('href','/amenities');
 await secondPhoto.press('ArrowRight');
 await expect(page.getByRole('heading',{level:1,name:'Settle In and Unwind.'})).toBeVisible();
 await page.getByRole('button',{name:'Previous hero slide'}).click();
 await expect(secondPhoto).toHaveAttribute('aria-pressed','true');
 await page.goto('/reservation');
 await page.getByRole('link',{name:'Start your enquiry'}).click();
 await expect(page).toHaveURL(/#stay-details$/);
 await expect(page.getByRole('heading',{name:'Your stay details'})).toBeVisible();
 await page.goto('/contact');
 await page.getByRole('link',{name:'Write to us'}).click();
 await expect(page.getByRole('heading',{name:'How can we help?'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
test('scroll reveals activate once and honor reduced motion',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/');
 const photo=page.locator('#welcome .layered');
 await photo.scrollIntoViewIfNeeded();
 await expect(photo).toHaveAttribute('data-scroll-reveal','image');
 await page.evaluate(()=>window.scrollTo(0,0));
 await expect(photo).toHaveAttribute('data-scroll-reveal','image');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.reload();
 await photo.scrollIntoViewIfNeeded();
 await expect(photo).not.toHaveAttribute('data-scroll-reveal','image');
});
test('hero advances automatically and can be paused',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.clock.install();
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1,name:'Where Every Stay Feels Like Home.'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Pause hero slideshow'})).toBeVisible();
 await expect(page.getByRole('heading',{level:1,name:'Take a Moment to Slow Down.'})).toBeVisible({timeout:12000});
 await page.getByRole('button',{name:'Pause hero slideshow'}).focus();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('button',{name:'Play hero slideshow'})).toBeVisible();
 await page.clock.fastForward(7000);
 await expect(page.getByRole('heading',{level:1,name:'Take a Moment to Slow Down.'})).toBeVisible();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('button',{name:'Pause hero slideshow'})).toBeVisible();
 await page.clock.fastForward(7000);
 await expect(page.getByRole('heading',{level:1,name:'Settle In and Unwind.'})).toBeVisible();
});

test('booking dates and submit button fit the opening screen',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 const panel=page.locator('.reserve-bar');
 await expect(panel).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080]]){
  await page.setViewportSize({width,height});
  await expect.poll(async()=>panel.evaluate(el=>Math.round(innerHeight-el.getBoundingClientRect().bottom)),{message:width+' x '+height}).toBeGreaterThanOrEqual(0);
  await expect.poll(async()=>panel.evaluate(el=>Math.round(innerHeight-el.getBoundingClientRect().bottom))).toBeLessThanOrEqual(20);
 }
});
test('guests can request availability without a published category',async({page})=>{
 test.skip(process.env.E2E_SUPABASE==='1','Requires the empty catalogue fixture');
 await page.goto('/rooms');
 await page.getByRole('link',{name:'Ask about availability'}).click();
 await expect(page.getByRole('button',{name:'Ask about availability'})).toBeVisible();
 await page.goto('/');
 const date=(days:number)=>new Date(Date.now()+days*86400000).toISOString().slice(0,10);
 await page.getByLabel('Check-in').fill(date(10));
 await page.getByLabel('Check-out').fill(date(14));
 await page.getByLabel('Adults').selectOption('3');
 await page.getByRole('button',{name:'Enquire Now'}).click();
 await expect(page.getByLabel('Check-in')).toHaveValue(date(10));
 await expect(page.getByLabel('Check-out')).toHaveValue(date(14));
 await expect(page.getByLabel('Adults')).toHaveValue('3');
 await expect(page.getByLabel('Room category')).toHaveCount(0);
 await page.getByLabel('Full name').fill('Local Guest');
 await page.getByLabel('Email',{exact:true}).fill('local@example.com');
 await page.getByRole('checkbox').check();
 await page.getByLabel('Check-out').fill(date(10));
 await page.getByRole('button',{name:'Ask about availability'}).click();
 await expect(page.getByText('Choose a stay of 1 to 90 nights.')).toBeVisible();
});

test('search crawlers receive canonical public URLs and noindex for missing pages',async({browser,baseURL})=>{
 const context=await browser.newContext({baseURL,javaScriptEnabled:false,userAgent:'Googlebot'});
 try{
  const page=await context.newPage();
  for(const path of ['/?slide=2','/rooms?sort=low','/reservation?adults=2','/gallery','/contact','/about','/amenities','/privacy-policy']){
   await page.goto(path);
   const canonical=await page.locator('link[rel=canonical]').getAttribute('href');
   expect(new URL(canonical!).pathname).toEqual(path.split('?')[0]);
   expect(new URL(canonical!).search).toBe('');
   await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content',canonical!);
   await expect(page.locator('meta[name=description]')).toHaveAttribute('content',/.+/);
   await expect(page.locator('h1')).toHaveCount(1);
   const graph=JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
   expect(graph['@graph'][0]['@type']).toEqual('Hotel');
  }
  await page.goto('/unpublished-route-seo-check');
  await expect(page.locator('meta[name=robots]').first()).toHaveAttribute('content',/noindex/);
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
 }finally{await context.close()}
});

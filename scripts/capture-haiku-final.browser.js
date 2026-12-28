async page => {
 await page.setViewportSize({width:1440,height:1000});
 const root='C:/projects/ernurs projects/haiku-java-lab/.impeccable/review/';
 for(const [name,path] of [['desktop','/'],['course','/learn'],['lesson','/learn/foundations/java-values'],['editor','/practice']]){await page.goto('http://127.0.0.1:4326'+path);await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:root+name+'.png',fullPage:true,animations:'disabled'});}
 await page.setViewportSize({width:390,height:844});
 for(const [name,path] of [['mobile','/'],['mobile-course','/learn'],['mobile-lesson','/learn/foundations/java-values?task=java-values-remaining']]){await page.goto('http://127.0.0.1:4326'+path);await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:root+name+'.png',fullPage:true,animations:'disabled'});}
 await page.setViewportSize({width:768,height:1000});await page.goto('http://127.0.0.1:4326/learn');await page.locator('h1').waitFor();await page.screenshot({path:root+'tablet.png',fullPage:true,animations:'disabled'});
 await page.setViewportSize({width:360,height:800});await page.goto('http://127.0.0.1:4326/learn/foundations/java-values?task=java-values-remaining');await page.locator('h1').waitFor();await page.screenshot({path:root+'phone-360.png',fullPage:true,animations:'disabled'});
 return 'Captured desktop, course, theory, editor, mobile, tablet and 360px task';
}

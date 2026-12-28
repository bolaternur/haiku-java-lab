async page => {
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('http://127.0.0.1:4326/');
 await page.screenshot({path:'C:/projects/ernurs projects/outputs/haiku-java-lab/home-desktop.png',fullPage:true});
 await page.goto('http://127.0.0.1:4326/learn');
 await page.screenshot({path:'C:/projects/ernurs projects/outputs/haiku-java-lab/course-desktop.png',fullPage:true});
 await page.goto('http://127.0.0.1:4326/learn/foundations/java-values?task=java-values-remaining');
 await page.getByRole('button',{name:'Проверить решение',exact:true}).waitFor();
 await page.screenshot({path:'C:/projects/ernurs projects/outputs/haiku-java-lab/task-desktop.png',fullPage:true});
 return {title:await page.title(),overflow:await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,textarea:document.querySelector('textarea').getBoundingClientRect().toJSON()}))};
}

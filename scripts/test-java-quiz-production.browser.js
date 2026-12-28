async page => {
 await page.setViewportSize({width:1440,height:1000});await page.goto('http://127.0.0.1:4327/learn/foundations/java-values?quiz=java-values-quiz');await page.getByRole('heading',{name:'Квиз по уроку',exact:true}).waitFor();
 const old=await page.evaluate(()=>({solved:JSON.parse(localStorage.getItem('haiku:java:progress:v1')).solved,draft:localStorage.getItem('haiku:java:draft:v1:java-values-remaining')}));
 await page.locator('.quiz-options input').nth(1).check();await page.getByRole('button',{name:'Проверить ответ',exact:true}).click();await page.getByText('Верно',{exact:true}).waitFor();await page.reload();await page.getByText('Верно',{exact:true}).waitFor();if(await page.locator('.quiz-options input:checked').count()!==1)throw new Error('Production selection lost');
 const after=await page.evaluate(()=>({solved:JSON.parse(localStorage.getItem('haiku:java:progress:v1')).solved,draft:localStorage.getItem('haiku:java:draft:v1:java-values-remaining')}));if(JSON.stringify(old)!==JSON.stringify(after))throw new Error('Legacy progress/draft changed');
 await page.screenshot({path:'C:/projects/ernurs projects/outputs/haiku-java-lab/quiz-desktop.png',fullPage:true,animations:'disabled'});await page.setViewportSize({width:390,height:844});await page.screenshot({path:'C:/projects/ernurs projects/outputs/haiku-java-lab/quiz-mobile.png',fullPage:true,animations:'disabled'});
 return {production:true,answerRestored:true,legacyProgressRetained:true,legacyDraftRetained:true};
}

async page => {
 const base='http://127.0.0.1:4327';const checks=[];const assert=(value,message)=>{if(!value)throw new Error(message);checks.push(message);};
 await page.goto(base);await page.evaluate(()=>localStorage.clear());
 const task='/learn/foundations/java-values?task=java-values-remaining';
 await page.goto(base+task);const editor=page.getByRole('textbox',{name:'Код Java',exact:true});
 const valid='public class Solution {public static int remaining(int capacity,int used){return -used+capacity;}}';
 const invalid='public class Solution {public static int remaining(int capacity,int used){return ;}}';
 await editor.fill(valid);await page.getByRole('button',{name:'Проверить решение',exact:true}).click();await page.getByText('Все проверки пройдены',{exact:true}).waitFor({timeout:90000});
 await editor.fill(invalid);await page.getByText('Код изменён. Проверь решение ещё раз.',{exact:true}).waitFor();assert(await page.locator('.output-content').getByText('Все проверки пройдены',{exact:true}).count()===0,'Editing hides previous successful result');
 await page.getByRole('button',{name:'Проверить решение',exact:true}).click();await page.getByText('Не удалось выполнить',{exact:true}).waitFor({timeout:90000});assert(await page.locator('.output-content').getByText('Все проверки пройдены',{exact:true}).count()===0,'Invalid edited code is rejected by real Java');
 await editor.fill(valid);await page.getByRole('button',{name:'Проверить решение',exact:true}).click();await editor.fill(invalid+' // changed during run');await page.getByRole('button',{name:'Проверить решение',exact:true}).waitFor({timeout:90000});await page.getByText('Код изменён. Проверь решение ещё раз.',{exact:true}).waitFor();checks.push('Editing during execution does not attach the old result to new code');
 await page.reload();await editor.waitFor();assert((await editor.inputValue()).includes('changed during run'),'Draft survives reload');
 const quizUrl='/learn/foundations/java-values?quiz=java-values-quiz';const answers=[[1],[2],[0,2],[3],[0,2],[1]];
 await page.goto(base+quizUrl);await page.getByRole('heading',{name:'Квиз по уроку',exact:true}).waitFor();
 for(let i=0;i<answers.length;i++){
  for(const index of answers[i])await page.locator('.quiz-options input').nth(index).check();
  const submit=page.getByRole('button',{name:'Проверить ответ',exact:true});await submit.focus();await submit.press('Enter');
  if(i<5){await page.locator('.quiz-feedback').waitFor();assert(await page.evaluate(()=>document.activeElement===document.querySelector('.quiz-feedback')),'Keyboard focus reaches feedback '+(i+1));const next=page.getByRole('button',{name:'Следующий вопрос',exact:true});await next.focus();await next.press('Enter');assert(await page.evaluate(()=>document.activeElement===document.querySelector('.lesson-quiz legend')),'Keyboard focus reaches next question '+(i+2));}
 }
 await page.getByRole('heading',{name:'Квиз зачтён',exact:true}).waitFor();assert(await page.evaluate(()=>document.activeElement===document.querySelector('.quiz-summary h3')),'Keyboard focus reaches final score');
 const storageKey='haiku:java:progress:v1';let progress=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey);assert(progress.quizResults['java-values-quiz@1'].count===1,'One completion records exactly one result');
 await page.getByRole('button',{name:'Пройти ещё раз',exact:true}).click();assert(await page.evaluate(()=>document.activeElement===document.querySelector('.lesson-quiz legend')),'Restart focuses first question');
 for(let i=0;i<answers.length;i++){
  const wrong=[0,1,2,3].find(index=>!answers[i].includes(index));await page.locator('.quiz-options input').nth(wrong).check();await page.getByRole('button',{name:'Проверить ответ',exact:true}).click();if(i<5)await page.getByRole('button',{name:'Следующий вопрос',exact:true}).click();
 }
 await page.getByRole('heading',{name:'Нужно повторить материал',exact:true}).waitFor();
 await page.evaluate(key=>{const p=JSON.parse(localStorage.getItem(key));p.quizAttempts=Array.from({length:100},(_,i)=>({id:'later-'+i,quizId:'java-conditions-quiz',moduleId:'foundations',lessonId:'java-conditions',revision:1,at:Date.now()+i,correct:6,total:6,passed:true}));localStorage.setItem(key,JSON.stringify(p));},storageKey);
 await page.goto(base+'/progress');await page.getByRole('heading',{name:'Твой прогресс',exact:true}).waitFor();const history=page.locator('.quiz-history article').filter({has:page.locator('a[href="'+quizUrl+'"]')});await history.waitFor();assert((await history.innerText()).includes('Последний результат: 0/6 · лучший: 6/6 · сохранённых попыток: 2'),'Lifetime best and last remain after journal eviction and failed retake');assert((await history.innerText()).includes('Квиз зачтён'),'Progress retains passed status');
 await page.reload();await page.getByRole('heading',{name:'Твой прогресс',exact:true}).waitFor();assert((await history.innerText()).includes('сохранённых попыток: 2'),'Reload does not double count results');
 await page.goto(base+'/learn/foundations');const lesson=page.locator('.lesson-list article').filter({has:page.getByRole('link',{name:'Первая программа и значения',exact:false})});await lesson.waitFor();assert((await lesson.innerText()).includes('квиз: 6 вопросов · зачтён'),'Module overview retains quiz credit');
 await page.goto(base+quizUrl);await page.getByRole('heading',{name:'Нужно повторить материал',exact:true}).waitFor();assert(await page.locator('.lesson-nav button[aria-current="step"] svg').count()===1,'Lesson navigation retains passed checkmark');
 await page.goto(base+'/learn/teleop/teleop-lifecycle?step=teleop-lifecycle-sdk');const download=page.getByRole('link',{name:'Скачать HaikuFirstTeleOp.java',exact:true});await download.waitFor();const href=await download.getAttribute('href');const downloading=page.waitForEvent('download');await download.click();const file=await downloading;assert(file.suggestedFilename()==='HaikuFirstTeleOp.java','SDK example download has correct filename');await file.path();const response=await page.request.get(base+href);assert(response.ok(),'SDK download URL responds successfully');const shown=await page.locator('.worked-example code').textContent();assert((await response.text()).replace(/\r/g,'').trim()===shown.replace(/\r/g,'').trim(),'Downloaded SDK source matches the lesson');
 for(const width of [360,390,768,1440]){await page.setViewportSize({width,height:900});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'SDK lesson fits width '+width);await page.goto(base+quizUrl);await page.getByRole('heading',{name:'Квиз по уроку',exact:true}).waitFor();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Quiz fits width '+width);await page.goto(base+'/learn/teleop/teleop-lifecycle?step=teleop-lifecycle-sdk');await download.waitFor();}
 return {passed:checks.length,checks};
}

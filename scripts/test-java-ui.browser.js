async page => {
 const checks=[];const assert=(v,label)=>{if(!v)throw new Error(label);checks.push(label);};
 await page.goto('http://127.0.0.1:4326/learn/foundations/java-values');
 await page.getByRole('button',{name:'Разобрался, дальше'}).click();
 await page.getByRole('button',{name:'Разобрался, дальше'}).click();
 const code=page.getByRole('textbox',{name:'Код Java'});await code.fill('public class Solution { public static int remaining(int capacity, int used) { return capacity + used; } }');
 await page.getByRole('button',{name:'Проверить решение',exact:true}).click();await page.getByText('Есть ошибки в решении',{exact:true}).waitFor({timeout:90000});checks.push('Wrong solution rejected in lesson UI');
 await code.fill('public class Solution { public static int remaining(int capacity, int used) { return -used + capacity; } }');
 await page.getByRole('button',{name:'Проверить решение',exact:true}).click();await page.getByText('Все проверки пройдены',{exact:true}).waitFor({timeout:90000});checks.push('Correct alternative accepted in lesson UI');
 await page.reload();await page.getByRole('textbox',{name:'Код Java'}).waitFor();assert((await page.getByRole('textbox',{name:'Код Java'}).inputValue()).includes('-used + capacity'),'Draft restored after reload');
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('haiku:java:progress:v1')));assert(Object.keys(progress.read).length===2,'Theory tracked independently');assert(progress.solved['java-values-remaining'].independent,'Independent solution recorded');assert(progress.attempts.filter(a=>a.taskId==='java-values-remaining').length===2,'One attempt per run');
 await page.goto('http://127.0.0.1:4326/');await page.getByRole('link',{name:'Продолжить обучение',exact:false}).click();assert(page.url().includes('task=java-values-remaining'),'Home resumes exact saved task');
 await page.goto('http://127.0.0.1:4326/practice');await page.getByRole('textbox',{name:'Код Java'}).fill('public class Main { public static void main(String[] args) { while (true) {} } }');await page.getByRole('button',{name:'Запустить',exact:true}).click();await page.getByRole('button',{name:'Остановить',exact:true}).click();await page.getByText('Выполнение остановлено',{exact:true}).waitFor({timeout:15000});checks.push('Stop terminates execution in UI');
 for(const width of [360,390,768,1440]){await page.setViewportSize({width,height:900});for(const path of ['/','/learn','/learn/teleop/teleop-gamepad','/practice','/progress','/guide']){await page.goto('http://127.0.0.1:4326'+path);await page.locator('h1').waitFor();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow '+width+' '+path);}}
 await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:4326/');await page.getByRole('button',{name:'Открыть меню'}).click();assert(await page.getByRole('dialog').isVisible(),'Mobile menu opens');await page.keyboard.press('Escape');assert(!(await page.getByRole('dialog').isVisible()),'Escape closes menu');assert(await page.getByRole('button',{name:'Открыть меню'}).evaluate(e=>e===document.activeElement),'Menu returns keyboard focus');
 return {passed:checks.length,checks};
}

async page => {
 const base='http://127.0.0.1:4327';const checks=[];const errors=[];
 const assert=(v,s)=>{if(!v)throw new Error(s);checks.push(s);};
 page.on('pageerror',e=>errors.push(String(e)));
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('http://127.0.0.1:4326/learn');
 const modules=await page.evaluate(async()=>{const {MODULES}=await import('/src/java/catalog-data.ts');return Promise.all(MODULES.map(async meta=>{const m=(await import('/src/java/course/'+meta.id+'.ts')).default;return {id:m.id,title:m.title,track:meta.track,lessons:m.lessons.map(l=>({id:l.id,title:l.title,steps:l.steps.map(s=>({id:s.id,title:s.title,examples:s.examples.length})),tasks:l.exercises.map(t=>({id:t.id,title:t.title,kind:t.kind})),quiz:{id:l.quiz.id,answers:l.quiz.questions.map(q=>q.options.map((o,i)=>q.correct.includes(o.id)?i:-1).filter(i=>i>=0))}}))};}));});
 await page.goto(base);await page.evaluate(()=>localStorage.clear());
 await page.goto(base+'/learn');await page.getByRole('heading',{name:'Java: от основ к FTC',exact:true}).waitFor();
 assert(await page.locator('.module-entry').count()===11,'All 11 modules displayed');
 for(const [name,count] of [['Обычная Java',5],['Продвинутая Java',3],['Java для FTC',3]]){await page.getByRole('button',{name,exact:true}).click();assert(await page.locator('.module-entry').count()===count,'Track filter '+name);}
 await page.getByRole('button',{name:'Все направления',exact:true}).click();
 const search=page.getByRole('searchbox',{name:'Поиск по урокам и заданиям'});
 await search.fill('Класс изменяемого счётчика');const found=page.locator('.exercise-search-results a');assert(await found.count()===1,'Search finds a task title');await found.click();await page.getByRole('textbox',{name:'Код Java',exact:true}).waitFor();assert(page.url().includes('task=objects-state-task-counter'),'Search opens exact task');
 await page.goto(base+'/learn');await search.fill('zz-not-a-topic');await page.getByRole('heading',{name:'Тема не найдена',exact:true}).waitFor();await page.getByRole('button',{name:'Сбросить фильтры',exact:true}).click();assert(await page.locator('.module-entry').count()===11,'Reset restores catalog');
 let stepCount=0,taskCount=0,questions=0;
 for(const m of modules){
  await page.goto(base+'/learn/'+m.id);await page.getByRole('heading',{name:m.title,exact:true,level:1}).waitFor();assert(await page.locator('.lesson-list article').count()===m.lessons.length,'Overview '+m.id);
  for(const l of m.lessons){
   const path=base+'/learn/'+m.id+'/'+l.id;
   for(const s of l.steps){await page.goto(path+'?step='+s.id);await page.locator('.theory').getByRole('heading',{name:s.title,exact:true}).waitFor();assert(await page.locator('.worked-example').count()===s.examples,'Theory examples '+s.id);stepCount++;}
   for(const t of l.tasks){await page.goto(path+'?task='+t.id);await page.locator('.lesson-work').getByRole('heading',{name:t.title,exact:true}).waitFor();assert(await page.locator('.task-prompt').innerText()!=='','Task condition '+t.id);if(t.kind==='code')await page.getByRole('textbox',{name:'Код Java',exact:true}).waitFor();else if(t.kind==='predict')await page.getByRole('textbox',{name:'Точный вывод',exact:true}).waitFor();else await page.getByRole('group',{name:'Отметь все подходящие варианты'}).waitFor();taskCount++;}
   await page.goto(path+'?quiz='+l.quiz.id);await page.getByRole('heading',{name:'Квиз по уроку',exact:true}).waitFor();
   for(let i=0;i<l.quiz.answers.length;i++){
    for(const index of l.quiz.answers[i])await page.locator('.quiz-options input').nth(index).check();
    await page.getByRole('button',{name:'Проверить ответ',exact:true}).click();questions++;
    if(i<l.quiz.answers.length-1){await page.locator('.quiz-feedback').waitFor();assert(await page.evaluate(()=>document.activeElement===document.querySelector('.quiz-feedback')),'Feedback focus '+l.id+' #'+i);await page.getByRole('button',{name:'Следующий вопрос',exact:true}).click();}
   }
   await page.getByRole('heading',{name:'Квиз зачтён',exact:true}).waitFor();assert(await page.locator('.quiz-score').innerText()===l.quiz.answers.length+' из '+l.quiz.answers.length,'Full quiz '+l.id);
  }
 }
 for(const width of [360,390,768,1440]){await page.setViewportSize({width,height:900});for(const path of ['/','/learn','/learn/java-functional','/learn/objects/objects-state','/learn/objects/objects-state?task=objects-state-task-counter','/learn/java-functional/functional-generics?quiz=functional-generics-quiz','/practice','/progress']){await page.goto(base+path);await page.locator('h1').waitFor();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Fits '+width+' '+path);}}
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/learn/objects/objects-state');const toggle=page.getByRole('button',{name:'Содержание урока',exact:false});await toggle.click();assert(await toggle.getAttribute('aria-expanded')==='true','Mobile lesson outline opens');await page.locator('.lesson-nav').getByRole('button',{name:'Класс изменяемого счётчика',exact:true}).click();assert(await toggle.getAttribute('aria-expanded')==='false','Selecting task closes mobile outline');await page.getByRole('textbox',{name:'Код Java',exact:true}).waitFor();
 await page.getByRole('button',{name:'Открыть меню',exact:true}).click();assert(await page.getByRole('dialog').isVisible(),'Mobile menu opens');await page.keyboard.press('Escape');assert(!await page.getByRole('dialog').isVisible(),'Escape closes menu');assert(await page.getByRole('button',{name:'Открыть меню',exact:true}).evaluate(e=>e===document.activeElement),'Menu returns focus');
 await page.goto(base+'/guide');await page.waitForURL(base+'/learn');assert(page.url().endsWith('/learn'),'Old guide link redirects');
 assert(errors.length===0,'No unhandled browser errors');
 return {passed:checks.length,modules:modules.length,steps:stepCount,tasks:taskCount,quizQuestions:questions,errors,checks};
}

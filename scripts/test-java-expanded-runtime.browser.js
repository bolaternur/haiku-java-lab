async page => {
 const base='http://127.0.0.1:4326';
 if(!page.url().endsWith('/expanded-qa.html')){await page.route('**/expanded-qa.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Authored Java course checks</title>'}));await page.goto(base+'/expanded-qa.html');}
 return page.evaluate(async()=>{
  const {runJava}=await import('/src/java/runtime/index.ts');const {MODULES}=await import('/src/java/catalog-data.ts?v='+Date.now());
  const modules=await Promise.all(MODULES.map(m=>import('/src/java/course/'+m.id+'.ts?v='+Date.now()).then(m=>m.default)));
  const qa=globalThis.__extendedQA||{done:0,failures:[],completed:{}};globalThis.__extendedQA=qa;if(qa.running)return 'already running';
  const jobs=[];const program=code=>code.startsWith('public class Main')?code:'public class Main {public static void main(String[] args){\n'+code+'\n}}';
  for(const m of modules)for(const l of m.lessons){for(const s of l.steps)for(const e of s.examples)if(e.environment!=='ftc-sdk')jobs.push({id:e.id,type:'example',code:e.code,output:e.output});for(const t of l.exercises){if(t.kind==='code')for(const [type,code,expected] of [['reference',t.reference,true],['alternative',t.alternative,true],['starter',t.initialCode,false],...t.wrongSolutions.map((w,i)=>['wrong-'+i,w.code,false])])jobs.push({id:t.id,type,code,tests:t.tests,expected});if(t.kind==='predict')jobs.push({id:t.id,type:'prediction',code:program(t.initialCode),output:t.answer});}for(const q of l.quiz.questions)if(q.execution)jobs.push({id:q.id,type:'quiz',code:program(q.execution.body),output:q.execution.expectedOutput});}
  const pending=jobs.filter(j=>qa.completed[j.id+'/'+j.type]!==JSON.stringify(j));qa.total=jobs.length;qa.pending=pending.length;qa.failures=[];qa.running=true;let next=0;
  void Promise.all([0,1].map(async()=>{while(next<pending.length){const job=pending[next++];try{const r=await runJava({code:job.code,tests:job.tests});const passed=job.tests?r.passed===job.expected:r.status==='completed'&&r.output.trimEnd()===job.output.trimEnd();if(passed)qa.completed[job.id+'/'+job.type]=JSON.stringify(job);else qa.failures.push({id:job.id,type:job.type,result:r,expected:job.output??job.expected});}catch(e){qa.failures.push({id:job.id,error:String(e)});}qa.done++;qa.pending--;qa.current=job.id+'/'+job.type;}})).finally(()=>{qa.running=false;});return {jobs:qa.total,pending:pending.length};
 });
}

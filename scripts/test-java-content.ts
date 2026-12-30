import assert from 'node:assert/strict';
import fs from 'node:fs';
import foundations from '../src/java/course/foundations';
import teleop from '../src/java/course/teleop';
import autonomous from '../src/java/course/autonomous';
import {MODULES} from '../src/java/catalog';
const modules=[foundations,teleop,autonomous];const ids=new Set<string>();
function unique(id:string){assert.match(id,/^[a-z][a-z0-9-]+$/);assert(!ids.has(id),'Duplicate '+id);ids.add(id);}
const lessons=modules.flatMap(m=>m.lessons);const lessonIds=new Set(lessons.map(l=>l.id));
let examples=0,code=0,concept=0,cases=0,quizzes=0,quizQuestions=0,quizExecutions=0;
const readiness:Record<string,unknown>[]=[];
for(const m of modules){unique(m.id);assert(MODULES.find(x=>x.id===m.id));let exampleCount=0,codeCount=0,conceptCount=0,moduleQuizQuestions=0;
 for(const l of m.lessons){unique(l.id);assert(l.goal&&l.steps.length>=2&&l.exercises.length>=3);assert(MODULES.find(x=>x.id===m.id)?.lessons.some(x=>x[0]===l.id));for(const p of l.prerequisites)assert(lessonIds.has(p),'Unknown prerequisite '+p);

 assert(l.quiz,'Missing quiz '+l.id);const quiz=l.quiz!;unique(quiz.id);quizzes++;assert.equal(quiz.lessonId,l.id);assert.equal(quiz.questions.length,6);assert.equal(quiz.passCount,5);assert.equal(quiz.revision,1);
 const prompts=new Set<string>();
 for(const q of quiz.questions){unique(q.id);quizQuestions++;moduleQuizQuestions++;assert(q.skill&&q.prompt&&q.explanation);assert(!prompts.has(q.prompt),'Repeated prompt '+q.id);prompts.add(q.prompt);assert(l.steps.some(s=>s.id===q.reviewStep),'Unknown review link '+q.reviewStep);assert(q.options.length===4);assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);assert(q.correct.length>0&&q.correct.length<q.options.length);assert(q.correct.every(id=>q.options.some(o=>o.id===id)));assert.equal(q.kind,q.correct.length>1?'multiple':'single');assert.equal(new Set(q.options.map(o=>o.text)).size,q.options.length);if(q.execution){assert(q.execution.body&&q.execution.expectedOutput!==undefined);quizExecutions++;}}
 for(const s of l.steps){unique(s.id);assert(s.goal&&s.paragraphs.length>=2);for(const e of s.examples){unique(e.id);assert(e.code&&e.explanation&&e.output!==undefined);if(e.download){assert.match(e.download.url,/^\/ftc-examples\/[A-Za-z0-9]+\.java$/);assert.equal(e.download.url.split('/').at(-1),e.download.filename);assert.equal(fs.readFileSync('public'+e.download.url,'utf8').replace(/\r/g,'').trim(),e.code.replace(/\r/g,'').trim(),'Downloaded example must match lesson '+e.id);}exampleCount++;}}
 for(const t of l.exercises){unique(t.id);assert(t.goal&&t.prompt&&t.inputFormat&&t.outputFormat&&t.constraints);assert(t.examples.length&&t.hints.length===3&&t.solutionExplanation.length);for(const p of t.prerequisites)assert(lessonIds.has(p),'Unknown prerequisite '+p);
 if(t.kind==='code'){codeCount++;assert(t.initialCode&&t.reference&&t.alternative);assert(t.reference!==t.alternative);assert(t.tests&&t.tests.length>=3);assert(t.wrongSolutions&&t.wrongSolutions.length>=2);for(const c of t.tests!){unique(c.id);assert(c.expression.startsWith('Solution.'));assert(!c.expression.includes('System.out'));cases++;}}
 else{conceptCount++;assert(t.answer!==undefined);if(t.kind==='choice'){assert(Array.isArray(t.answer));for(const a of t.answer as string[])assert(t.choices?.some(c=>c.id===a));}}
 }}examples+=exampleCount;code+=codeCount;concept+=conceptCount;readiness.push({module:m.id,lessons:m.lessons.length,examples:exampleCount,code:codeCount,concept:conceptCount,assessment:m.lessons.some(l=>l.role==='assessment'),project:m.lessons.some(l=>l.role==='project'),quizzes:m.lessons.length,quizQuestions:moduleQuizQuestions});}
console.log(JSON.stringify({modules:modules.length,lessons:lessons.length,examples,code,concept,tasks:code+concept,cases,quizzes,quizQuestions,quizExecutions,readiness},null,2));
fs.writeFileSync('docs/java-content-readiness.json',JSON.stringify({modules:modules.length,lessons:lessons.length,examples,code,concept,tasks:code+concept,cases,quizzes,quizQuestions,quizExecutions,readiness},null,2));

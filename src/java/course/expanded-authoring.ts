import type {JavaLesson,JavaExercise,JavaCase} from './types';
import {methodTask,javaExample,prediction} from './authoring';
import {quiz,question} from './quizzes/authoring';

type Example=[title:string,body:string,output:string,explanation:string,options?:{environment:'ftc-sdk';download:{url:string;filename:string}}];
type Section={slug:string;title:string;goal:string;paragraphs:string[];examples:Example[]};
type Case=[expression:string,expected:string,description:string,setup?:string];
type Task=Omit<Parameters<typeof methodTask>[0],'id'|'lesson'|'cases'> & {slug:string;cases:Case[];classBody?:boolean;starter?:string};
type Question=[slug:string,skill:string,prompt:string,options:string[],correct:number[],explanation:string,review:string,body?:string,output?:string];
export function lesson(spec:{id:string;title:string;goal:string;prerequisites:string[];steps:Section[];tasks:Task[];prediction:{title:string;goal:string;code:string;answer:string;hints:[string,string,string];explanation:string[]};questions:Question[];role?:JavaLesson['role'];minutes?:number}):JavaLesson{
 const exercises:JavaExercise[]=spec.tasks.map(t=>{
  const task=methodTask({...t,id:spec.id+'-task-'+t.slug,lesson:spec.id,cases:t.cases.map(c=>[c[0],c[1],c[2]])});
  task.tests=task.tests!.map((c,i)=>({...c,...(t.signature.startsWith('double ')?{tolerance:1e-9}:{}),...(t.cases[i][3]?{setup:t.cases[i][3]}:{})}));
  if(t.classBody){const source=(body:string)=>'public class Solution {\n'+body+'\n}';task.initialCode=source(t.starter!);task.reference=source(t.body);task.alternative=source(t.alternative);task.wrongSolutions=t.wrong.map(([body,why])=>({code:source(body),why}));task.inputFormat='Реализуй класс Solution по указанному контракту. Тесты создают экземпляры и вызывают твои методы; main не нужен.';task.outputFormat='Сохраняй состояние объекта и возвращай значения по контракту. Печатать результат не нужно.';}
  task.examples=task.tests!.slice(0,2).map(c=>({call:(c.setup?c.setup+"\n":"")+c.expression,output:c.expectedOutput,explanation:c.description}));
  return task;
 });
 const p=spec.prediction;exercises.push(prediction({id:spec.id+'-predict',lesson:spec.id,title:p.title,goal:p.goal,code:p.code,answer:p.answer,hint:p.hints,explanation:p.explanation}));
 return {id:spec.id,title:spec.title,goal:spec.goal,prerequisites:spec.prerequisites,role:spec.role||'lesson',minutes:spec.minutes||35,steps:spec.steps.map(s=>({id:spec.id+'-'+s.slug,title:s.title,goal:s.goal,paragraphs:s.paragraphs,examples:s.examples.map((e,i)=>(e[1].startsWith('public class Main')||e[4])?{id:spec.id+'-'+s.slug+'-example-'+(i+1),title:e[0],code:e[1],output:e[2],explanation:e[3],environment:e[4]?.environment||'java' as const,download:e[4]?.download}:javaExample(spec.id+'-'+s.slug+'-example-'+(i+1),e[0],e[1],e[2],e[3]))})),exercises,quiz:quiz(spec.id,spec.questions.map(q=>question(spec.id+'-'+q[0],q[1],q[2],q[3],q[4],q[5],spec.id+'-'+q[6],q[7],q[8])))};
}

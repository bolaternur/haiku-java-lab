import type {JavaQuiz} from './course/types';
import {newQuizSession,scoreQuiz,compatibleSession,retainQuizResult,quizResultKey,type QuizResult,type QuizSession,type QuizAttempt} from './quiz';
import {useSyncExternalStore} from 'react';
export const STORAGE_KEY='haiku:java:progress:v1';
export interface Attempt{id:string;taskId:string;lessonId:string;moduleId:string;title:string;at:number;passed:boolean;assisted:boolean;detail:string;code?:string}
export interface Progress{version:1;quizResults:Record<string,QuizResult>;quizSessions:Record<string,QuizSession>;quizAttempts:QuizAttempt[];read:Record<string,number>;solved:Record<string,{at:number;independent:boolean}>;solutions:Record<string,number>;bookmarks:string[];attempts:Attempt[];location?:{moduleId:string;lessonId:string;item?:string;isTask:boolean;isQuiz?:boolean;title:string};}
export const emptyProgress=():Progress=>({version:1,quizResults:{},quizSessions:{},quizAttempts:[],read:{},solved:{},solutions:{},bookmarks:[],attempts:[]});
export function sanitize(value:unknown):Progress{
 const p=emptyProgress();if(!value||typeof value!=='object'||(value as Progress).version!==1)return p;const v=value as Progress;
 const time=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<8640000000000000;
 const times=(x:unknown)=>Object.fromEntries(Object.entries(x&&typeof x==='object'?x:{}).filter(([id,n])=>/^[a-z][a-z0-9-]+$/.test(id)&&time(n)));
 p.read=times(v.read);p.solutions=times(v.solutions);
 const idOK=(id:unknown)=>typeof id==='string'&&/^[a-z][a-z0-9-]*$/.test(id);
 if(v.quizSessions&&typeof v.quizSessions==='object')for(const [id,raw] of Object.entries(v.quizSessions)){
  if(!idOK(id)||!raw||typeof raw!=='object'||typeof raw.id!=='string'||!Number.isInteger(raw.revision)||!Number.isInteger(raw.index)||raw.index<0||!Array.isArray(raw.checked)||typeof raw.finished!=='boolean'||!raw.answers||typeof raw.answers!=='object')continue;
  const answers=Object.fromEntries(Object.entries(raw.answers).filter(([qid,a])=>idOK(qid)&&Array.isArray(a)&&a.length<=8&&a.every(idOK)));
  p.quizSessions[id]={id:raw.id.slice(0,100),revision:raw.revision,index:raw.index,finished:raw.finished,checked:[...new Set(raw.checked.filter(idOK))].slice(0,30),answers};
 }
 const validAttempt=(a:QuizAttempt)=>a&&typeof a.id==='string'&&idOK(a.quizId)&&idOK(a.moduleId)&&idOK(a.lessonId)&&time(a.at)&&Number.isInteger(a.correct)&&Number.isInteger(a.total)&&a.total>0&&a.correct>=0&&a.correct<=a.total&&Number.isInteger(a.revision)&&typeof a.passed==='boolean';
 const history=Array.isArray(v.quizAttempts)?v.quizAttempts.filter(validAttempt):[];
 if(v.quizResults&&typeof v.quizResults==='object')for(const [key,r] of Object.entries(v.quizResults)){
  if(!r||!validAttempt(r.last)||!validAttempt(r.best)||!Number.isSafeInteger(r.count)||r.count<1)continue;
  if(key!==quizResultKey(r.last.quizId,r.last.revision)||key!==quizResultKey(r.best.quizId,r.best.revision)||r.last.moduleId!==r.best.moduleId||r.last.lessonId!==r.best.lessonId||r.last.total!==r.best.total||r.best.correct<r.last.correct)continue;
  p.quizResults[key]={last:r.last,best:r.best,count:r.count};
 }
 // Older storage has only a journal. Migrate before trimming, and do not count
 // the same journal again when an already migrated record is reloaded.
 const existing=new Set(Object.keys(p.quizResults));
 for(const attempt of history)if(!existing.has(quizResultKey(attempt.quizId,attempt.revision)))p.quizResults=retainQuizResult(p.quizResults,attempt);
 p.quizAttempts=history.slice(-100);

 p.solved=Object.fromEntries(Object.entries(v.solved&&typeof v.solved==='object'?v.solved:{}).filter(([id,r])=>/^[a-z][a-z0-9-]+$/.test(id)&&r&&time(r.at)&&typeof r.independent==='boolean'));
 p.bookmarks=Array.isArray(v.bookmarks)?[...new Set(v.bookmarks.filter(x=>typeof x==='string'&&x.startsWith('/learn/')))]:[];
 p.attempts=Array.isArray(v.attempts)?v.attempts.filter(a=>a&&typeof a.id==='string'&&typeof a.taskId==='string'&&typeof a.title==='string'&&typeof a.lessonId==='string'&&typeof a.moduleId==='string'&&time(a.at)&&typeof a.passed==='boolean'&&typeof a.assisted==='boolean'&&typeof a.detail==='string'&&(a.code===undefined||typeof a.code==='string')).slice(-200):[];
 if(v.location&&typeof v.location.moduleId==='string'&&typeof v.location.lessonId==='string'&&typeof v.location.title==='string'&&typeof v.location.isTask==='boolean')p.location=v.location;
 return p;
}
function stored(){try{return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'));}catch{return emptyProgress();}}
let snapshot={progress:stored(),saved:true};const listeners=new Set<()=>void>();
const emit=()=>listeners.forEach(fn=>fn());
if(typeof window!=='undefined')window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY&&snapshot.saved){snapshot={progress:stored(),saved:true};emit();}});
export function updateProgress(change:(p:Progress)=>Progress){const progress=change(snapshot.progress);let saved=true;try{localStorage.setItem(STORAGE_KEY,JSON.stringify(progress));}catch{saved=false;}snapshot={progress,saved};emit();return saved;}
export function useProgress(){return useSyncExternalStore(fn=>{listeners.add(fn);return()=>listeners.delete(fn);},()=>snapshot);}
export function recordAttempt(attempt:Omit<Attempt,'id'|'at'|'assisted'>){updateProgress(p=>{const entry:Attempt={...attempt,id:crypto.randomUUID(),at:Date.now(),assisted:Boolean(p.solutions[attempt.taskId]),code:attempt.code?.slice(0,6000),detail:attempt.detail.slice(0,1500)};return{...p,attempts:[...p.attempts,entry].slice(-200),solved:entry.passed?{...p.solved,[entry.taskId]:{at:entry.at,independent:Boolean(p.solved[entry.taskId]?.independent||!entry.assisted)}}:p.solved};});}
export const draftKey=(id:string)=>'haiku:java:draft:v1:'+id;
export function readDraft(id:string,initial:string){try{return localStorage.getItem(draftKey(id))??initial;}catch{return initial;}}
export function saveDraft(id:string,code:string){try{localStorage.setItem(draftKey(id),code);return true;}catch{return false;}}

export function startQuiz(quiz:JavaQuiz,restart=false){updateProgress(p=>{
 if(!restart&&compatibleSession(quiz,p.quizSessions[quiz.id]))return p;
 return{...p,quizSessions:{...p.quizSessions,[quiz.id]:newQuizSession(quiz)}};
});}
export function chooseQuizAnswer(quiz:JavaQuiz,questionId:string,selected:string[]){updateProgress(p=>{
 const s=p.quizSessions[quiz.id];if(!s||s.finished||s.checked.includes(questionId))return p;
 return{...p,quizSessions:{...p.quizSessions,[quiz.id]:{...s,answers:{...s.answers,[questionId]:selected}}}};
});}
export function moveQuiz(quiz:JavaQuiz,index:number){updateProgress(p=>{
 const s=p.quizSessions[quiz.id];if(!s||index<0||index>=quiz.questions.length||index>s.checked.length)return p;
 return{...p,quizSessions:{...p.quizSessions,[quiz.id]:{...s,index}}};
});}
export function checkQuizAnswer(quiz:JavaQuiz,moduleId:string){updateProgress(p=>{
 const s=p.quizSessions[quiz.id];if(!s||s.finished)return p;const question=quiz.questions[s.index];
 if(!question||s.checked.includes(question.id)||!s.answers[question.id]?.length)return p;
 const next={...s,checked:[...s.checked,question.id],finished:s.checked.length+1===quiz.questions.length};
 const attempt:QuizAttempt|undefined=next.finished?{id:next.id,quizId:quiz.id,moduleId,lessonId:quiz.lessonId,at:Date.now(),revision:quiz.revision,...scoreQuiz(quiz,next)}:undefined;
 return{...p,quizSessions:{...p.quizSessions,[quiz.id]:next},quizAttempts:attempt?[...p.quizAttempts,attempt].slice(-100):p.quizAttempts,quizResults:attempt?retainQuizResult(p.quizResults,attempt):p.quizResults};
});}

export const quizResult=(p:Progress,quiz:JavaQuiz|undefined)=>quiz?p.quizResults[quizResultKey(quiz.id,quiz.revision)]:undefined;

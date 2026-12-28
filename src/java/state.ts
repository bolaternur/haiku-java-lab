import {useSyncExternalStore} from 'react';
export const STORAGE_KEY='haiku:java:progress:v1';
export interface Attempt{id:string;taskId:string;lessonId:string;moduleId:string;title:string;at:number;passed:boolean;assisted:boolean;detail:string;code?:string}
export interface Progress{version:1;read:Record<string,number>;solved:Record<string,{at:number;independent:boolean}>;solutions:Record<string,number>;bookmarks:string[];attempts:Attempt[];location?:{moduleId:string;lessonId:string;item?:string;isTask:boolean;title:string};}
export const emptyProgress=():Progress=>({version:1,read:{},solved:{},solutions:{},bookmarks:[],attempts:[]});
export function sanitize(value:unknown):Progress{
 const p=emptyProgress();if(!value||typeof value!=='object'||(value as Progress).version!==1)return p;const v=value as Progress;
 const time=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<8640000000000000;
 const times=(x:unknown)=>Object.fromEntries(Object.entries(x&&typeof x==='object'?x:{}).filter(([id,n])=>/^[a-z][a-z0-9-]+$/.test(id)&&time(n)));
 p.read=times(v.read);p.solutions=times(v.solutions);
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

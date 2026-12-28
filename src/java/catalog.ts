import type {JavaModule} from './course/types';
import {MODULES} from './catalog-data';
export {MODULES};
const loaders:Record<string,()=>Promise<JavaModule>>={foundations:()=>import('./course/foundations').then(m=>m.default),teleop:()=>import('./course/teleop').then(m=>m.default),autonomous:()=>import('./course/autonomous').then(m=>m.default)};
export const loadModule=(id:string)=>{const loader=loaders[id];return loader?loader():Promise.reject(new Error('Модуль не найден'));};
export const lessonUrl=(moduleId:string,lessonId:string,taskId?:string)=>'/learn/'+moduleId+'/'+lessonId+(taskId?'?task='+encodeURIComponent(taskId):'');
export const FIRST_LESSON='/learn/foundations/java-values';
export function knownLesson(id:string){for(const m of MODULES){const l=m.lessons.find(l=>l[0]===id);if(l)return{module:m,title:l[1],url:lessonUrl(m.id,id)};}return undefined;}

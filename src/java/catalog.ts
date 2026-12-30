import type {JavaModule} from './course/types';
import {MODULES} from './catalog-data';
export {MODULES};
const loaders:Record<string,()=>Promise<JavaModule>>={'java-functional':()=>import('./course/java-functional').then(m=>m.default),'ftc-control':()=>import('./course/ftc-control').then(m=>m.default),'java-design':()=>import('./course/java-design').then(m=>m.default),'java-reliability':()=>import('./course/java-reliability').then(m=>m.default),collections:()=>import('./course/collections').then(m=>m.default),objects:()=>import('./course/objects').then(m=>m.default),arrays:()=>import('./course/arrays').then(m=>m.default),strings:()=>import('./course/strings').then(m=>m.default),foundations:()=>import('./course/foundations').then(m=>m.default),teleop:()=>import('./course/teleop').then(m=>m.default),autonomous:()=>import('./course/autonomous').then(m=>m.default)};
export const loadModule=(id:string)=>{const loader=loaders[id];return loader?loader():Promise.reject(new Error('Модуль не найден'));};
export const lessonUrl=(moduleId:string,lessonId:string,taskId?:string)=>'/learn/'+moduleId+'/'+lessonId+(taskId?'?task='+encodeURIComponent(taskId):'');
export const FIRST_LESSON='/learn/foundations/java-values';
export function knownLesson(id:string){for(const m of MODULES){const l=m.lessons.find(l=>l[0]===id);if(l)return{module:m,title:l[1],url:lessonUrl(m.id,id)};}return undefined;}

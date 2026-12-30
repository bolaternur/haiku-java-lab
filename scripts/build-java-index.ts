import fs from 'node:fs';
import {modules} from './java-modules';
const metadata=modules.map(m=>({id:m.id,title:m.title,subtitle:m.subtitle,description:m.goal,track:m.track||'java',level:m.level||'intro',tasks:m.lessons.reduce((n,l)=>n+l.exercises.length,0),examples:m.lessons.reduce((n,l)=>n+l.steps.reduce((a,s)=>a+s.examples.length,0),0),exerciseIndex:m.lessons.flatMap(l=>l.exercises.map(t=>({id:t.id,title:t.title,lessonId:l.id}))),quizQuestions:m.lessons.reduce((n,l)=>n+(l.quiz?.questions.length||0),0),lessons:m.lessons.map(l=>[l.id,l.title])}));
fs.writeFileSync('src/java/catalog-data.ts','// Generated from authored modules by scripts/build-java-index.ts.\nexport const MODULES='+JSON.stringify(metadata,null,2)+' as const;\n');
fs.mkdirSync('public/ftc-examples',{recursive:true});
for(const m of modules)for(const l of m.lessons)for(const s of l.steps)for(const e of s.examples)if(e.download){if(!/^\/ftc-examples\/[A-Za-z0-9]+\.java$/.test(e.download.url))throw new Error('Invalid example download path');fs.writeFileSync('public'+e.download.url,e.code+'\n');}

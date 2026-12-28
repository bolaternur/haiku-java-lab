import fs from 'node:fs';
import foundations from '../src/java/course/foundations';import teleop from '../src/java/course/teleop';import autonomous from '../src/java/course/autonomous';
const modules=[foundations,teleop,autonomous];
const metadata=modules.map(m=>({id:m.id,title:m.title,subtitle:m.subtitle,description:m.goal,quizQuestions:m.lessons.reduce((n,l)=>n+(l.quiz?.questions.length||0),0),lessons:m.lessons.map(l=>[l.id,l.title])}));
fs.writeFileSync('src/java/catalog-data.ts','// Generated from authored modules by scripts/build-java-index.ts.\nexport const MODULES='+JSON.stringify(metadata,null,2)+' as const;\n');
fs.mkdirSync('public/ftc-examples',{recursive:true});
for(const m of modules)for(const l of m.lessons)for(const s of l.steps)for(const e of s.examples)if(e.environment==='ftc-sdk')fs.writeFileSync('public/ftc-examples/HaikuFirstTeleOp.java',e.code+'\n');

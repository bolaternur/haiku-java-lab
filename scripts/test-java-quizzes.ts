import assert from 'node:assert/strict';
import foundations from '../src/java/course/foundations';import teleop from '../src/java/course/teleop';import autonomous from '../src/java/course/autonomous';
import {isCorrect,scoreQuiz} from '../src/java/quiz';
const data=new Map<string,string>();globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,String(v));},removeItem:k=>{data.delete(k);},clear:()=>data.clear(),get length(){return data.size;},key:i=>[...data.keys()][i]??null};
const {startQuiz,chooseQuizAnswer,checkQuizAnswer,moveQuiz,sanitize,STORAGE_KEY,updateProgress}=await import('../src/java/state');
const state=()=>JSON.parse(data.get(STORAGE_KEY)!);
let questionChecks=0;
for(const m of [foundations,teleop,autonomous])for(const l of m.lessons)for(const q of l.quiz!.questions){assert(isCorrect(q,q.correct));assert(isCorrect(q,[...q.correct].reverse()));assert(!isCorrect(q,[]));assert(!isCorrect(q,q.options.map(o=>o.id)));assert(!isCorrect(q,[q.correct[0],q.correct[0]]));for(const wrong of q.options.filter(o=>!q.correct.includes(o.id)))assert(!isCorrect(q,[wrong.id]));questionChecks++;}
const quiz=foundations.lessons[0].quiz!;
const legacy={version:1,read:{'old-step':1},solved:{'old-task':{at:1,independent:true}},solutions:{},bookmarks:[],attempts:[]};assert.equal(sanitize(legacy).solved['old-task'].independent,true);assert.deepEqual(sanitize(legacy).quizAttempts,[]);
updateProgress(()=>sanitize(legacy));startQuiz(quiz);checkQuizAnswer(quiz,'foundations');assert.equal(state().quizSessions[quiz.id].checked.length,0,'empty cannot submit');
for(let i=0;i<quiz.questions.length;i++){moveQuiz(quiz,i);const q=quiz.questions[i];chooseQuizAnswer(quiz,q.id,[q.options.find(o=>!q.correct.includes(o.id))!.id]);checkQuizAnswer(quiz,'foundations');checkQuizAnswer(quiz,'foundations');}
let p=state();assert.equal(p.quizAttempts.length,1);assert.equal(p.quizAttempts[0].correct,0);assert.equal(p.quizAttempts[0].passed,false);assert.equal(Object.keys(p.solved).length,1,'quizzes do not credit coding');assert.equal(p.solved['old-task'].independent,true);
const reload=sanitize(JSON.parse(data.get(STORAGE_KEY)!));assert.equal(reload.quizSessions[quiz.id].finished,true);assert.equal(reload.quizAttempts.length,1);
startQuiz(quiz,true);for(let i=0;i<quiz.questions.length;i++){moveQuiz(quiz,i);const q=quiz.questions[i];chooseQuizAnswer(quiz,q.id,i===0?[q.options.find(o=>!q.correct.includes(o.id))!.id]:q.correct);checkQuizAnswer(quiz,'foundations');}
p=state();assert.equal(p.quizAttempts.length,2);assert.equal(p.quizAttempts[1].correct,5);assert(p.quizAttempts[1].passed);assert(scoreQuiz(quiz,sanitize(JSON.parse(data.get(STORAGE_KEY)!)).quizSessions[quiz.id]).passed,'single-letter option IDs survive reload');checkQuizAnswer(quiz,'foundations');assert.equal(state().quizAttempts.length,2);
startQuiz(quiz,true);const q=quiz.questions[0];chooseQuizAnswer(quiz,q.id,q.correct);checkQuizAnswer(quiz,'foundations');chooseQuizAnswer(quiz,q.id,[]);p=state();assert.deepEqual(p.quizSessions[quiz.id].answers[q.id],q.correct,'checked answer frozen');const continued=sanitize(p).quizSessions[quiz.id];assert.equal(continued.checked.length,1);assert.equal(scoreQuiz(quiz,continued).passed,false);
console.log('PASS:',questionChecks,'authored question contracts; empty/all/duplicate answers, 0/6 failure, 5/6 pass, duplicate clicks, retry history, immutable checked answers, reload, legacy progress, separate coding credit.');

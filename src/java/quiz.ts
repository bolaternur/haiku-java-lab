import type {JavaQuiz,JavaQuizQuestion} from './course/types';
export interface QuizSession{id:string;revision:number;answers:Record<string,string[]>;checked:string[];index:number;finished:boolean;}
export interface QuizAttempt{id:string;quizId:string;moduleId:string;lessonId:string;at:number;correct:number;total:number;passed:boolean;revision:number;}
export function isCorrect(question:JavaQuizQuestion,selected:string[]):boolean {
 return selected.length===new Set(selected).size&&selected.length===question.correct.length&&question.correct.every(id=>selected.includes(id));
}
export function scoreQuiz(quiz:JavaQuiz,session:QuizSession){const correct=quiz.questions.filter(q=>session.checked.includes(q.id)&&isCorrect(q,session.answers[q.id]||[])).length;return{correct,total:quiz.questions.length,passed:session.checked.length===quiz.questions.length&&correct>=quiz.passCount};}
export const newQuizSession=(quiz:JavaQuiz):QuizSession=>({id:crypto.randomUUID(),revision:quiz.revision,answers:{},checked:[],index:0,finished:false});
export function compatibleSession(quiz:JavaQuiz,s:QuizSession|undefined){return Boolean(s&&s.revision===quiz.revision&&s.index>=0&&s.index<quiz.questions.length&&s.checked.every(id=>quiz.questions.some(q=>q.id===id)));}

// Lifetime results are separate from the bounded journal of recent attempts.
export interface QuizResult {last:QuizAttempt;best:QuizAttempt;count:number;}
export const quizResultKey=(quizId:string,revision:number)=>quizId+'@'+revision;
export function retainQuizResult(results:Record<string,QuizResult>,attempt:QuizAttempt):Record<string,QuizResult>{
 const key=quizResultKey(attempt.quizId,attempt.revision);const previous=results[key];
 if(previous?.last.id===attempt.id)return results;
 return {...results,[key]:{last:attempt,best:!previous||attempt.correct>previous.best.correct?attempt:previous.best,count:(previous?.count||0)+1}};
}

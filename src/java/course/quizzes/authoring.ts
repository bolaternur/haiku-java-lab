import type {JavaQuiz,JavaQuizQuestion} from '../types';
/** Every option, answer and explanation is authored; no answer is inferred from keywords. */
export function question(id:string,skill:string,prompt:string,options:string[],correct:number[],explanation:string,reviewStep:string,code?:string,expectedOutput?:string):JavaQuizQuestion {
 const letters=['a','b','c','d'];
 return {id,skill,prompt,options:options.map((text,i)=>({id:letters[i],text})),correct:correct.map(i=>letters[i]),kind:correct.length>1?'multiple':'single',explanation,reviewStep,code,execution:expectedOutput===undefined?undefined:{body:code!,expectedOutput}};
}
export const quiz=(lessonId:string,questions:JavaQuizQuestion[]):JavaQuiz=>({id:lessonId+'-quiz',lessonId,revision:1,passCount:Math.ceil(questions.length*0.8),questions});

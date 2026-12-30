export interface JavaCase {
  id: string;
  description: string;
  /** Authored invocation of the learner's method; the driver prints its actual result. */
  expression: string;
  expectedOutput: string;
  stdin?: string[];
}

export interface JavaExercise {
  id: string;
  kind: 'code' | 'predict' | 'choice';
  title: string;
  goal: string;
  prompt: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  prerequisites: string[];
  examples: {call: string; output: string; explanation: string}[];
  initialCode?: string;
  tests?: JavaCase[];
  reference?: string;
  alternative?: string;
  wrongSolutions?: {code: string; why: string}[];
  hints: string[];
  solutionExplanation: string[];
  choices?: {id: string; text: string}[];
  answer?: string | string[];
}

export interface JavaExample {
  id: string;
  title: string;
  code: string;
  output: string;
  explanation: string;
  environment?: 'java' | 'ftc-sdk';
  download?: {url:string;filename:string};
}

export interface JavaLesson {
  id: string;
  title: string;
  goal: string;
  prerequisites: string[];
  role: 'lesson' | 'assessment' | 'project';
  minutes: number;
  steps: {id: string; title: string; goal: string; paragraphs: string[]; examples: JavaExample[]}[];
  exercises: JavaExercise[];
  quiz?: JavaQuiz;
}

export interface JavaModule {
  id: string;
  title: string;
  subtitle: string;
  goal: string;
  prerequisites: string[];
  lessons: JavaLesson[];
  sources: string[];
}
export interface JavaQuizQuestion {
  id:string;
  skill:string;
  prompt:string;
  code?:string;
  kind:'single'|'multiple';
  options:{id:string;text:string}[];
  correct:string[];
  explanation:string;
  reviewStep:string;
  execution?:{body:string;expectedOutput:string};
}
export interface JavaQuiz {
  id:string;
  lessonId:string;
  revision:number;
  passCount:number;
  questions:JavaQuizQuestion[];
}

import type {JavaExercise, JavaExample, JavaCase} from './types';

/** Compact authoring helpers, not answer generators. Expected results are authored independently. */
export function methodTask(spec: {
  id:string; title:string; goal:string; lesson:string; signature:string; prompt:string;
  constraints:string; cases:[string,string,string][]; body:string; alternative:string;
  wrong:[string,string][]; hints:[string,string,string]; explanation:string[];
}):JavaExercise {
  const source=(body:string)=>`public class Solution {\n    public static ${spec.signature} {\n${body.split('\n').map(line=>'        '+line).join('\n')}\n    }\n}`;
  const tests:JavaCase[]=spec.cases.map(([expression,expectedOutput,description],index)=>({id:spec.id+'-case-'+(index+1),expression,expectedOutput,description}));
  return {
    id:spec.id,kind:'code',title:spec.title,goal:spec.goal,prerequisites:[spec.lesson],prompt:spec.prompt,
    inputFormat:`Реализуй метод ${spec.signature}. Аргументы передаёт проверка; main и ввод с клавиатуры не нужны.`,
    outputFormat:'Верни значение по контракту. Не печатай результат: тестовый вызов сам покажет фактически возвращённое значение.',
    constraints:spec.constraints,
    examples:tests.slice(0,2).map(t=>({call:t.expression,output:t.expectedOutput,explanation:t.description})),
    initialCode:source('// Напиши решение по условию.\nthrow new UnsupportedOperationException("Решение ещё не написано");'),
    tests,reference:source(spec.body),alternative:source(spec.alternative),
    wrongSolutions:spec.wrong.map(([body,why])=>({code:source(body),why})),
    hints:spec.hints,solutionExplanation:spec.explanation,
  };
}

export function javaExample(id:string,title:string,body:string,output:string,explanation:string):JavaExample {
  return {id,title,code:`public class Main {\n    public static void main(String[] args) {\n${body.split('\n').map(line=>'        '+line).join('\n')}\n    }\n}`,output,explanation,environment:'java'};
}

export function prediction(spec:{id:string;lesson:string;title:string;goal:string;code:string;answer:string;hint:[string,string,string];explanation:string[]}):JavaExercise {
  return {id:spec.id,kind:'predict',title:spec.title,goal:spec.goal,prerequisites:[spec.lesson],
    prompt:'Не запускай программу сразу. Проследи вычисления и запиши точный вывод: каждое println начинает новую строку после значения.',
    inputFormat:'Входных данных нет. Код целиком приведён ниже.',outputFormat:'Текст вывода без кавычек и дополнительных пояснений.',constraints:'Обычные правила Java; все значения приведены в коде.',
    examples:[{call:'System.out.println("Пример");',output:'Пример',explanation:'В поле ответа записывается результат, а не команда System.out.println.'}],
    initialCode:spec.code,answer:spec.answer,hints:spec.hint,solutionExplanation:spec.explanation};
}

export function choice(spec:{id:string;lesson:string;title:string;goal:string;prompt:string;choices:{id:string;text:string}[];answer:string[];hints:[string,string,string];explanation:string[]}):JavaExercise {
  return {id:spec.id,kind:'choice',title:spec.title,goal:spec.goal,prerequisites:[spec.lesson],prompt:spec.prompt,
    inputFormat:'Прочитай утверждения и отметь все правильные.',outputFormat:'Набор выбранных вариантов; лишний или пропущенный вариант делает ответ неверным.',constraints:'Рассуждай по материалу текущего урока.',
    examples:[{call:'int count = 2; count = count + 1;',output:'3',explanation:'Правая часть читает прежнее значение, присваивание сохраняет новое.'}],
    choices:spec.choices,answer:spec.answer,hints:spec.hints,solutionExplanation:spec.explanation};
}

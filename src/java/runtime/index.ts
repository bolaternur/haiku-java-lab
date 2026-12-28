import type { JavaRunOptions, JavaRunResult, JavaWorkerResponse } from './protocol';
export * from './protocol';

export interface JavaRun { promise: Promise<JavaRunResult>; cancel: () => void }

/** Every request owns its compiler and program Worker. Stop always terminates both. */
export function startJavaRun(options: JavaRunOptions): JavaRun {
  let cancel = () => {};
  const promise = new Promise<JavaRunResult>(resolve => {
    let worker: Worker | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let settled = false;
    const finish = (result: JavaRunResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', cancel);
      worker?.terminate();
      resolve(result);
    };
    const error = (status: JavaRunResult['status'], diagnostics: string) => finish({ status, diagnostics, passed: false, tests: [], output: '' });
    cancel = () => error('cancelled', 'Выполнение остановлено. Код остаётся в редакторе.');
    if (options.signal?.aborted) { cancel(); return; }
    options.signal?.addEventListener('abort', cancel, { once: true });
    try {
      if (options.code.length > 30000) { error('error', 'Программа слишком большая для учебной среды: максимум 30 000 символов.'); return; }
      if ((options.tests?.length ?? 0) > 30) { error('error', 'Слишком много проверок в одном запуске.'); return; }
      if (options.stdin?.length || options.tests?.some(test => test.stdin?.length)) { error('error', 'Ввод через System.in пока не поддерживается браузерной средой. Передавай данные аргументами методов.'); return; }
      options.onStatus?.('loading');
      worker = new Worker(new URL('./java.worker.ts', import.meta.url), { type: 'module' });
      timer = setTimeout(() => error('error', 'Среда Java не загрузилась за 60 секунд. Проверь подключение и повтори запуск.'), 60000);
      worker.onmessage = ({ data }: MessageEvent<JavaWorkerResponse>) => {
        if (data.type === 'result') { finish(data.result); return; }
        if (settled) return;
        options.onStatus?.(data.phase);
        clearTimeout(timer);
        if (data.phase === 'compiling') {
          timer = setTimeout(() => error('timeout', 'Компиляция остановлена по лимиту 30 секунд. Упрости программу и повтори запуск.'), 30000);
        } else if (data.phase === 'running') {
          const timeout = Math.min(10000, Math.max(200, options.timeoutMs ?? 5000));
          timer = setTimeout(() => error('timeout', 'Программа остановлена по лимиту времени (' + timeout / 1000 + ' с). Проверь условие цикла.'), timeout);
        } else {
          timer = setTimeout(() => error('error', 'Среда Java не загрузилась за 60 секунд. Повтори загрузку.'), 60000);
        }
      };
      worker.onerror = event => {
        event.preventDefault();
        error('error', 'Не удалось загрузить Java. Нужен современный браузер с поддержкой WebAssembly GC. Обнови браузер или повтори загрузку.');
      };
      const { signal: _signal, onStatus: _status, ...request } = options;
      worker.postMessage(request);
    } catch (cause) {
      error('error', cause instanceof Error ? cause.message : 'Среда Java сейчас недоступна. Повтори запуск.');
    }
  });
  return { promise, cancel: () => cancel() };
}

export function runJava(options: JavaRunOptions): Promise<JavaRunResult> {
  return startJavaRun(options).promise;
}

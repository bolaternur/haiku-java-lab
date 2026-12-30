/// <reference lib="webworker" />
import { createDriver, normalizeOutput, outputsMatch } from './source';
import type { JavaRunResult, JavaWorkerRequest, JavaWorkerResponse } from './protocol';

interface CompilerDiagnostic { severity: string; fileName?: string; lineNumber?: number; columnNumber?: number; message: string }
interface BrowserCompiler {
  setSdk(data: Int8Array): void;
  setTeaVMClasslib(data: Int8Array): void;
  addSourceFile(name: string, source: string): void;
  compile(): boolean;
  generateWebAssembly(options: { outputName: string; mainClass: string; strictMode: boolean; obfuscated: boolean; assertionsRemoved: boolean; asyncEnabled: boolean }): Promise<boolean>;
  getWebAssemblyOutputFile(name: string): Int8Array;
  onDiagnostic(callback: (diagnostic: CompilerDiagnostic) => void): { destroy(): void };
}
interface LoadedModule {
  exports: { createCompiler?: () => BrowserCompiler; main?: (args: string[]) => void | Promise<void> };
}
type ModuleLoader = (data: string | Int8Array, options?: { noAutoImports?: boolean; installImports?: (imports: Record<string, unknown>) => void; onExit?: (code: number) => void }) => Promise<LoadedModule>;

const scope = self as unknown as DedicatedWorkerGlobalScope;
const post = (message: JavaWorkerResponse) => scope.postMessage(message);
const finish = (result: JavaRunResult) => post({ type: 'result', result });

scope.onmessage = async ({ data }: MessageEvent<JavaWorkerRequest>) => {
  const tests = data.tests ?? [];
  const limit = Math.min(30000, Math.max(1000, data.outputLimit ?? 16000));
  const diagnostics: string[] = [];
  let stage: 'loading' | 'compiling' | 'running' = 'loading';
  try {
    // All runtime assets are vendored at the same origin. No submitted code or
    // personal data is sent to any compilation service or external Java server.
    const base = new URL('/java-runtime/teavm/', scope.location.origin).href;
    const runtimeUrl = base + 'compiler.wasm-runtime.js';
    const runtime = await import(/* @vite-ignore */ runtimeUrl) as { load: ModuleLoader };
    const [loaded, sdk, classlib] = await Promise.all([
      runtime.load(base + 'compiler.wasm', { noAutoImports: true }),
      fetch(base + 'compile-classlib-teavm.bin', { credentials: 'omit' }).then(readBuffer),
      fetch(base + 'runtime-classlib-teavm.bin', { credentials: 'omit' }).then(readBuffer),
    ]);
    const compiler = loaded.exports.createCompiler?.();
    if (!compiler) throw new Error('Java compiler API is unavailable.');
    compiler.setSdk(new Int8Array(sdk));
    compiler.setTeaVMClasslib(new Int8Array(classlib));
    const registration = compiler.onDiagnostic(diagnostic => {
      const file = diagnostic.fileName?.replace(/^.*[\\/]/, '') ?? '';
      const location = file + (diagnostic.lineNumber && diagnostic.lineNumber > 0 ? ':' + diagnostic.lineNumber : '');
      diagnostics.push((location ? location + ': ' : '') + diagnostic.message);
    });
    compiler.addSourceFile(tests.length ? 'Solution.java' : 'Main.java', data.code);
    compiler.addSourceFile('HaikuRunner.java', createDriver(tests, data.stdin));
    stage = 'compiling';post({ type: 'phase', phase: stage });
    let okay = false;
    try {
      if (compiler.compile()) okay = await compiler.generateWebAssembly({ outputName: 'haiku', mainClass: 'HaikuRunner', strictMode: true, obfuscated: true, assertionsRemoved: false, asyncEnabled: false });
    } finally { registration.destroy(); }
    if (!okay) {
      finish({ status: 'error', passed: false, tests: [], output: '', diagnostics: diagnostics.join('\n') || 'Java не скомпилировалась. Проверь синтаксис, имя класса и сигнатуру метода.' });
      return;
    }
    const wasm = compiler.getWebAssemblyOutputFile('haiku.wasm');
    const results: JavaRunResult['tests'] = [];
    let output = '';
    // Every case loads a fresh WebAssembly instance; static state does not leak.
    stage = 'running';post({ type: 'phase', phase: stage });
    for (let index = 0; index < Math.max(1, tests.length); index++) {
      let stdout = '', stderr = '';
      let exceeded = false;
      let exitCode: number | undefined;
      const append = (character: number, error = false) => {
        if (stdout.length + stderr.length >= limit) { exceeded = true; throw new Error('Достигнут лимит вывода (' + limit + ' символов). Проверь цикл и количество print.'); }
        if (error) stderr += String.fromCharCode(character); else stdout += String.fromCharCode(character);
      };
      const program = await runtime.load(wasm, {
        noAutoImports: true,
        onExit: code => { exitCode = code; },
        installImports(imports) {
          imports.teavmConsole = { putcharStdout: (character: number) => append(character), putcharStderr: (character: number) => append(character, true) };
        },
      });
      let executionError = '';
      try { await program.exports.main?.(tests.length ? [String(index)] : []); }
      catch (cause) { executionError = cause instanceof Error ? cause.message : String(cause); }
      if (exceeded) executionError = 'Достигнут лимит вывода (' + limit + ' символов). Проверь цикл и количество print.';
      if (exitCode !== undefined && exitCode !== 0) executionError ||= 'Программа завершилась с кодом ' + exitCode + '.';
      if (stderr) executionError ||= stderr;
      if (tests.length) {
        const test = tests[index];
        const passed = !executionError && outputsMatch(stdout,test.expectedOutput,test.tolerance);
        results.push({ id: test.id, passed, actualOutput: stdout, expectedOutput: test.expectedOutput, message: executionError || (passed ? 'Проверка пройдена.' : 'Результат отличается. Ожидалось: ' + JSON.stringify(test.expectedOutput) + '; получено: ' + JSON.stringify(normalizeOutput(stdout))) });
      } else {
        output = stdout;
        if (executionError) { finish({ status: 'error', passed: false, tests: [], output, diagnostics: executionError });return; }
      }
    }
    finish({ status: 'completed', output, passed: tests.length ? results.every(test => test.passed) : true, tests: results, diagnostics: diagnostics.length ? diagnostics.join('\n') : undefined });
  } catch (cause) {
    const detail = cause instanceof Error ? cause.message : String(cause);
    const prefix = stage === 'loading'
      ? 'Не удалось загрузить Java. Проверь сеть и поддержку WebAssembly GC в браузере. Повтори запуск.\n'
      : 'Не удалось выполнить Java в учебной среде. Не все библиотеки стандартной Java доступны в браузере.\n';
    finish({ status: 'error', passed: false, tests: [], output: '', diagnostics: prefix + detail });
  }
};

async function readBuffer(response: Response): Promise<ArrayBuffer> {
  if (!response.ok) throw new Error('Не загрузился файл среды Java: HTTP ' + response.status);
  return response.arrayBuffer();
}

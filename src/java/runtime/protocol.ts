/** Browser checks are visible learning feedback, never a trusted competition score. */
export interface JavaCase {
  id: string;
  description: string;
  /** An authored expression that invokes the learner's public static Solution method. */
  expression: string;
  setup?: string;
  expectedOutput: string;
  /** Optional relative/absolute tolerance for scalar numeric results only. */
  tolerance?: number;
  stdin?: string[];
}

export interface JavaTestResult {
  id: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  message: string;
}

export type JavaStatus = 'completed' | 'error' | 'cancelled' | 'timeout';
export type JavaPhase = 'loading' | 'compiling' | 'running';
export interface JavaRunResult {
  status: JavaStatus;
  output: string;
  diagnostics?: string;
  passed: boolean;
  tests: JavaTestResult[];
}
export interface JavaRunOptions {
  code: string;
  tests?: JavaCase[];
  stdin?: string[];
  timeoutMs?: number;
  outputLimit?: number;
  signal?: AbortSignal;
  onStatus?: (phase: JavaPhase) => void;
}
export type JavaWorkerRequest = Omit<JavaRunOptions, 'signal' | 'onStatus'>;
export type JavaWorkerResponse = { type: 'phase'; phase: JavaPhase } | { type: 'result'; result: JavaRunResult };

export const JAVA_ENVIRONMENT = {
  name: 'OpenJDK javac + TeaVM',
  execution: 'WebAssembly в отдельном Worker',
  language: 'Учебные примеры совместимы с синтаксисом Java 8; это не весь JDK.',
  limits: 'Не Android и не FTC SDK. Файлы, сеть, потоки, reflection и внешние библиотеки не входят в учебную среду.',
  source: 'https://github.com/konsoletyper/teavm-javac',
} as const;

import type { JavaCase } from './protocol';

/** This quotes data for Java source, not JavaScript or shell text. */
export function javaString(value: string): string {
  return '"' + value.replace(/["\\\u0000-\u001f\u2028\u2029]/g, character => {
    if (character === '"') return '\\"';
    if (character === '\\') return '\\\\';
    if (character === '\n') return '\\n';
    if (character === '\r') return '\\r';
    if (character === '\t') return '\\t';
    return '\\u' + character.charCodeAt(0).toString(16).padStart(4, '0');
  }) + '"';
}

export function inputSetup(stdin: string[] = []): string {
  const text = stdin.length ? stdin.join('\n') + '\n' : '';
  return 'System.setIn(new java.io.ByteArrayInputStream(' + javaString(text) + '.getBytes(java.nio.charset.StandardCharsets.UTF_8)));';
}

export function createDriver(tests: JavaCase[], stdin: string[] = []): string {
  const body = tests.length
    ? 'switch (Integer.parseInt(args[0])) {\n' + tests.map((test, index) =>
      'case ' + index + ': {\n' + (test.setup || '') + '\nSystem.out.println(' + test.expression + ');\nbreak;\n}'
    ).join('\n') + '\ndefault: throw new IllegalArgumentException("Unknown exercise case");\n}'
    : 'Main.main(new String[0]);';
  return 'public final class HaikuRunner {\npublic static void main(String[] args) throws Exception {\n' + body + '\n}\n}\n';
}

/** Ignore one terminal print newline; preserve spaces and meaningful extra blank lines. */
export function normalizeOutput(value: string): string {
  return value.replace(/\r\n?/g, '\n').replace(/\n$/, '');
}

/** A tolerance never turns an empty or multi-line output into a numeric answer. */
export function outputsMatch(actual:string,expected:string,tolerance?:number):boolean {
 const a=normalizeOutput(actual),e=normalizeOutput(expected);
 if(a===e)return true;
 if(tolerance===undefined||!Number.isFinite(tolerance)||tolerance<0)return false;
 const numeric=(s:string)=>s.trim()===s&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)&&Number.isFinite(Number(s));
 return numeric(a)&&numeric(e)&&Math.abs(Number(a)-Number(e))<=tolerance*Math.max(1,Math.abs(Number(e)));
}

async page => {
  await page.route('**/runtime-qa.html', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Haiku Java runtime QA</title><p>Repository authored Java only</p>' }));
  await page.goto('http://127.0.0.1:4326/runtime-qa.html');
  return await page.evaluate(async () => {
    const { runJava, startJavaRun } = await import('/src/java/runtime/index.ts');
    const checks = [];
    const expect = (condition, label, result) => { if (!condition) throw new Error(label + ': ' + JSON.stringify(result)); checks.push(label); };
    let r = await runJava({ code: 'public class Main { public static void main(String[] args) { System.out.println("Привет, Java!"); System.out.println(6 * 7); } }' });
    expect(r.status === 'completed' && r.output === 'Привет, Java!\n42\n', 'Real Java compiler executes Cyrillic output and arithmetic', r);
    r = await runJava({ code: 'public class Main { public static void main(String[] args) { for range(5) } }' });
    expect(r.status === 'error' && !!r.diagnostics && r.diagnostics.includes('Main.java'), 'Invalid Java receives real compiler diagnostics', r);
    const cases = [{ id: 'positive', description: '2 + 3', expression: 'Solution.add(2, 3)', expectedOutput: '5' }, { id: 'negative', description: '-4 + 4', expression: 'Solution.add(-4, 4)', expectedOutput: '0' }, { id: 'zero', description: '0 + -7', expression: 'Solution.add(0, -7)', expectedOutput: '-7' }];
    r = await runJava({ code: 'public class Solution { public static int add(int a, int b) { return a - (-b); } }', tests: cases });
    expect(r.passed && r.tests.length === 3, 'Correct alternative passes all actual method invocations', r);
    r = await runJava({ code: 'public class Solution { public static int add(int a, int b) { return 5; } }', tests: cases });
    expect(!r.passed && r.tests[0].passed && !r.tests[1].passed, 'Constant answer fails varied inputs', r);
    r = await runJava({ code: '// public class Solution add return 5', tests: cases });
    expect(!r.passed && r.status === 'error', 'Comment cannot implement the required method', r);
    r = await runJava({ code: 'public class Main { public static void main(String[] args) { java.util.Scanner in = new java.util.Scanner(System.in); System.out.println(in.nextInt() + in.nextInt()); } }', stdin: ['7', '8'] });
    expect(r.status === 'error' && r.diagnostics.includes('System.in'), 'Unsupported stdin is explicitly rejected without pretend execution', r);
    r = await runJava({ code: 'public class Solution { private static int value = 0; public static int next() { return ++value; } }', tests: [{ id: 'one', description: 'fresh first', expression: 'Solution.next()', expectedOutput: '1' }, { id: 'two', description: 'fresh second', expression: 'Solution.next()', expectedOutput: '1' }] });
    expect(r.passed, 'Each case receives fresh static state', r);
    r = await runJava({ code: 'public class Main { public static void main(String[] args) { while(true) {} } }', timeoutMs: 300 });
    expect(r.status === 'timeout' && !r.passed, 'Infinite loop terminated outside the Worker', r);
    const run = startJavaRun({ code: 'public class Main { public static void main(String[] args) { while(true) {} } }' });
    run.cancel();r = await run.promise;
    expect(r.status === 'cancelled' && !r.passed, 'Stop really cancels the owned Worker', r);
    r = await runJava({ code: 'public class Main { public static void main(String[] args) { while(true) { System.out.print("many"); } } }', outputLimit: 1000 });
    expect(r.status === 'error' && r.diagnostics.includes('лимит вывода'), 'Excessive output is bounded', r);
    r = await runJava({ code: 'public class Main { public static void main(String[] args) { System.out.println(42); } }' });
    expect(r.status === 'completed' && r.output === '42\n', 'Worker recovers after stop, timeout and output failure', r);
    return { runtime: 'Real OpenJDK javac → TeaVM → WebAssembly GC, browser Worker', checks, count: checks.length };
  });
}

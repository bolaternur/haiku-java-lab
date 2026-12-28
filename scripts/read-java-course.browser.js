async page => { const result=await page.evaluate(()=>globalThis.__javaQA);if(result.running||result.failures.length||result.done!==173)throw new Error(JSON.stringify(result));return result; }

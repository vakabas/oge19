import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import tasks from '../bank/tasks20.js';

const formatter = readFileSync(new URL('../math-format.js', import.meta.url), 'utf8');
const { withRadicals, formatMath } = runInNewContext(formatter + '\n({ withRadicals, formatMath })');

const equation = withRadicals(tasks[27].expression[0], true);
assert.equal(equation.match(/<msqrt><mn>5<\/mn><mo>−<\/mo><mi>x<\/mi><\/msqrt>/g).length, 2);
assert.ok(withRadicals('√10(x−6)', true).startsWith('<msqrt><mn>10</mn></msqrt><mo>(</mo>'));
assert.ok(formatMath('(2√6)/5').includes('<mfrac><mrow><mn>2</mn><msqrt><mn>6</mn></msqrt></mrow>'));
assert.equal(formatMath('√[2]'), formatMath('√2'));
assert.equal(formatMath('√x'), '<math><msqrt><mi>x</mi></msqrt></math>');
assert.equal(formatMath('½'), formatMath('1/2'));
assert.equal(formatMath('<script>'), '&lt;script&gt;');
for (const task of tasks) {
  for (const line of task.expression || []) {
    if (line.includes('√')) assert.ok(!withRadicals(line, true).includes('√'));
  }
  if (task.solution) assert.ok(!formatMath(task.solution).includes('√'));
}

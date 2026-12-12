import assert from 'node:assert/strict';
import groups from '../bank/tasks21.js';
import { byRounds } from '../bank/rounds.js';

// Е. А. Ширяева, ОГЭ 2027, № 21, ответы к примерам в порядке двух блоков.
const key = [
  [14, 18, 120, 90, 12, 64, 84, 13, 65, 44.8, 900, 600, 17, 25, 28, 25, 5, 8.7, 5.6, 275, 72, 10, 20, 21, 10],
  [4, 32, 0.8, 3, 60, 21, 400, 80, 4.5, 8.4, 4, 18, '4:3', '2:5', 85, 35, 45, 630]
];
const tasks = byRounds(groups);
assert.equal(tasks.length, 241);
assert.equal(new Set(tasks.map(task => task.text)).size, tasks.length);
for (const block of [1, 2]) {
  const examples = groups.filter(group => group.block === block)
    .sort((a, b) => a.prototype.localeCompare(b.prototype, 'ru', { numeric: true }));
  assert.deepEqual(examples.map(group => group.tasks[0].answer), key[block - 1]);
  const numbers = tasks.filter(task => task.group.block === block && task.source).map(task => task.source);
  // Two training items duplicate examples.
  numbers.push(block === 1 ? 97 : 29);
  assert.deepEqual(numbers.sort((a, b) => a - b), Array.from({ length: block === 1 ? 132 : 68 }, (_, i) => i + 1));
}
for (const [i, task] of tasks.entries()) {
  assert.equal(task.id, i + 1);
  assert.notEqual(task.group, tasks[i - 1]?.group);
  assert.equal(task.text, task.group.tasks[task.round - 1].text);
  assert.equal(task.round === 1, task.source === 0);
}
for (let round = 1; round <= tasks.at(-1).round; round++) {
  assert.deepEqual(tasks.filter(task => task.round === round).map(task => task.group),
    groups.filter(group => group.tasks.length >= round));
}

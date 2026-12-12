import tasks6 from './tasks6.js';
import tasks7 from './tasks7.js';
import tasks8 from './tasks8.js';
import tasks9 from './tasks9.js';
import tasks10 from './tasks10.js';
import oge17Bank from '../oge17/bank.js';
import tasks12 from './tasks12.js';
import tasks13 from './tasks13.js';
import tasks14 from './tasks14.js';
import tasks18 from './tasks18.js';
import tasks20 from './tasks20.js';
import { prototypes } from './prototypes.js?v=formulas12';
import groups21 from './tasks21.js';
import { byRounds, practiceMenu } from './rounds.js?v=all';
import { diagram } from './diagrams.js';
import { lessons, challenges } from '../geometry-course/lessons.js';

import { practical, practicalIndex, practicalExercise } from './practical.js?v=2';

const main = document.querySelector('#main');
const arrow = '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';

// Keep the order of the original editions. Only positions in the combined list
// are used for navigation; the source numbers restart in each block.
function geometryTasks(blocks) {
  return blocks.flatMap(block => block.topics.flatMap(topic => topic.tasks));
}

// An empty task list reserves the number without linking to an empty exercise.
const sections = [
  practical,
  { number: 6, title: 'Числа и вычисления', tasks: tasks6 },
  { number: 7, title: 'Координатная прямая', tasks: tasks7 },
  { number: 8, title: 'Значения выражений', tasks: tasks8 },
  { number: 9, title: 'Уравнения', tasks: tasks9 },
  { number: 10, title: 'Теория вероятностей', tasks: tasks10 },
  { number: 11, title: 'Графики функций', tasks: Object.values(graphCollections).flatMap(pack => pack.tasks) },
  { number: 12, title: 'Расчёты по формулам', tasks: tasks12 },
  { number: 13, title: 'Неравенства', tasks: tasks13 },
  { number: 14, title: 'Прогрессии', tasks: tasks14 },
  { number: 15, title: 'Треугольники', tasks: geometryTasks(oge15Bank) },
  { number: 16, title: 'Окружность', tasks: geometryTasks(oge16Bank) },
  { number: 17, title: 'Четырёхугольники', tasks: geometryTasks(oge17Bank) },
  { number: 18, title: 'Фигуры на клетчатой бумаге', tasks: tasks18 },
  { number: 19, title: 'Геометрические утверждения', tasks: oge19Bank },
  { number: 20, title: 'Выражения, уравнения, неравенства и системы', tasks: tasks20 },
  { number: 21, title: 'Текстовые задачи', groups: groups21, tasks: byRounds(groups21) },
  { number: 22, title: 'Построение графиков', tasks: [] },
  { number: 23, title: 'Вычисления в геометрии', tasks: [] },
  { number: 24, title: 'Геометрические доказательства', tasks: [] },
  { number: 25, title: 'Сложная планиметрия', tasks: [...lessons, ...Object.entries(challenges).map(([id, task]) => ({
    ...task, method: lessons.find(lesson => lesson.id === id).method
  }))] }
];
const geometry = { 15: oge15Bank, 16: oge16Bank, 17: oge17Bank };
for (const section of sections) {
  if (section === practical || !section.tasks.length || section.groups) continue;
  section.groups = prototypes(section.number, section.tasks, geometry[section.number]);
  section.tasks = byRounds(section.groups);
}
const available = sections.filter(section => section.tasks.length);

function taskCount(count) {
  const word = new Intl.PluralRules('ru').select(count);
  return count + ' ' + ({ one: 'задача', few: 'задачи', many: 'задач' })[word];
}

function sectionCard(section) {
  const { number, title, tasks } = section;
  const count = section === practical ? tasks.length + ' прототипов' : taskCount(tasks.length);
  const content = `
    <b>${section === practical ? '1–5' : number}</b>
    <span class="exam-label">
      <span class="exam-name">${title}</span>
      ${tasks.length ? `<small class="exam-count">${count}</small>` : ''}
    </span>`;
  return tasks.length
    ? `<a class="exam" href="#/oge/${number}">${content}${arrow}</a>`
    : `<div class="exam exam-empty">${content}</div>`;
}

function catalog() {
  document.title = 'Задания ОГЭ по математике — Пиксель';
  main.innerHTML = `
    <div class="hub-intro">
      <p class="eyebrow">Математика</p>
      <h1 tabindex="-1">Задания <em>ОГЭ</em></h1>
    </div>
    <div class="exam-grid">${sections.map(sectionCard).join('')}</div>`;
}

function controls({ number, tasks, groups }, position, label = 'Задача', similar = false) {
  const href = index => '#/oge/' + number + '/' + (similar || groups ? tasks[index - 1].id : index) + (similar ? '/similar' : '');
  const step = (index, direction) => `
    <a class="exercise-step ${direction}" href="${href(index)}" aria-label="${label} ${index}">${arrow}</a>`;
  return `
    <div class="exercise-controls">
      <details class="exercise-selector">
        <summary>${label} ${position} из ${tasks.length}</summary>
        <div class="exercise-index" aria-label="Выбор по номеру">
          ${tasks.map((_, i) => `<a href="${href(i + 1)}" aria-label="${label} ${i + 1}"
            ${i + 1 === position ? 'aria-current="page"' : ''}>${i + 1}</a>`).join('')}
        </div>
      </details>
      <div class="exercise-steps">
        ${position > 1 ? step(position - 1, 'previous') : ''}
        ${position < tasks.length ? step(position + 1, 'next') : ''}
      </div>
    </div>`;
}

function neighbors(section) {
  const index = available.indexOf(section);
  const previous = available[index - 1];
  const next = available[index + 1];
  return `<nav class="exam-pager" aria-label="Соседние номера ОГЭ">
    ${previous ? `<a class="previous" href="#/oge/${previous.number}">${arrow} ${previous === practical ? 'Задания № 1–5' : 'Задание № ' + previous.number}</a>` : ''}
    ${next ? `<a class="next" href="#/oge/${next.number}">Задание № ${next.number} ${arrow}</a>` : ''}
  </nav>`;
}

function graphTask(task) {
  const statements = task.kind === 'statements';
  const options = task.line ? task.formulas.map(lineFormula) : task.options;
  const label = i => task.letters === 'formulas' ? 'АБВГ'[i] : i + 1;
  return `
    <p>${formatMath(task.prompt)}</p>
    <div class="exam-graphs">
      ${task.images.map((src, i) => {
        const name = statements ? 'График параболы' : 'График ' + (task.letters === 'graphs' ? 'АБВГ'[i] : i + 1);
        return `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${name}"></a>`;
      }).join('')}
    </div>
    <div class="options">
      ${options.map((option, i) => `<p><b>${label(i)})</b> ${formatMath(option)}</p>`).join('')}
    </div>
    ${statements ? '' : '<p>Запишите номера в порядке, соответствующем буквам.</p>'}`;
}

function answerForm(number, part) {
  const choice = number === 13 || part.options;
  const label = choice ? 'Номер ответа' : part.label ? 'Ответ (' + escapeHtml(part.label) + ')' : 'Ответ';
  // A decimal keyboard on some phones has no minus sign.
  const mode = part.label === 'а:б' ? 'text' : number === 11 || choice ? 'numeric' : part.answer < 0 ? 'text' : 'decimal';
  const field = number === 19
    ? `<fieldset><legend>Верно ли утверждение?</legend>
        <label><input type="radio" name="answer" value="true" required> Верно</label>
        <label><input type="radio" name="answer" value="false" required> Неверно</label>
      </fieldset>`
    : `<label>${label}<input type="text" name="answer" inputmode="${mode}" autocomplete="off" maxlength="32" required></label>`;
  return `<form>
    <div class="entry">${field}<button class="primary" type="submit">Проверить</button></div>
    <output aria-live="polite"></output>
  </form>`;
}

// Braces delimit fraction operands that may contain parentheses or powers.
function expressionLine(line) {
  if (line.includes('√')) return '<math>' + withRadicals(line, true) + '</math>';
  return escapeHtml(line).replace(/\{([^{}]+)\}\/\{([^{}]+)\}/g,
    '<math><mfrac><mtext>$1</mtext><mtext>$2</mtext></mfrac></math>');
}

function algebraTask(number, task) {
  const lines = task.expression || [];
  const formula = lines.length ? `
    <div class="algebra-expression${lines.length > 1 ? ' system' : ''}">
      ${lines.map(line => `<div>${expressionLine(line)}</div>`).join('')}
    </div>` : '';
  const figure = task.figure
    ? `<a class="answer-diagram" href="oge${number}/figures/${task.figure}.webp" target="_blank" rel="noopener">
         <img src="oge${number}/figures/${task.figure}.webp" alt="${escapeHtml(task.alt)}">
       </a>` : '';
  const options = task.options ? `<div class="task-options">${task.options.map((option, i) =>
    `<div><b>${i + 1})</b><span>${formatMath(option)}</span></div>`).join('')}</div>` : '';
  const check = task.solution
    ? `<details class="self-check"><summary>Показать ответ</summary><p>${formatMath(task.solution)}</p></details>`
    : answerForm(number, task);
  return `<p>${formatMath(task.text)}</p>${formula}${figure}${options}${check}`;
}

function problem(number, task) {
  if (number === 13 || number === 20) return algebraTask(number, task);
  if (task.html) {
    const options = task.options ? `<div class="task-options">${task.options.map((option, i) =>
      `<div><b>${i + 1})</b><span>${option}</span></div>`).join('')}</div>` : '';
    return `<div class="task-statement">${task.html}</div>${diagram(task)}${options}` + answerForm(number, task);
  }
  if (number === 11) return graphTask(task) + answerForm(number, task);
  const text = `<p>${formatMath(task.text ?? task.task)}</p>`;
  if (!task.figure && !task.parts) return text + answerForm(number, task);
  return text + `<div class="figures">
    ${(task.parts || [task]).map(part => `
      <div>
        <img src="oge${number}/figures/${part.figure}.webp" alt="${escapeHtml(part.alt || '')}">
        ${answerForm(number, part)}
      </div>`).join('')}
  </div>`;
}

function matches(number, part, value) {
  if (number === 19) return value === String(part.ok);
  if (number === 11) return value.replace(/\s/g, '') === part.key.join('');
  if (part.label === 'а:б') {
    const pair = /^([1-9]\d*)\s*[:/]\s*([1-9]\d*)$/.exec(value.trim());
    if (!pair) return false;
    const [a, b] = part.answer.split(':').map(BigInt);
    return BigInt(pair[1]) * b === BigInt(pair[2]) * a;
  }
  const input = value.trim().replace('−', '-').replace(',', '.');
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(input)) return false;
  return input.replace(/^\+/, '').replace(/^(-?)0+(?=\d)/, '$1')
    .replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '') === String(part.answer);
}

function exercise(section, position, similar) {
  const { number, title, tasks } = section;
  const task = tasks[position - 1];
  const navigation = similar
    ? controls({ number, tasks: tasks.filter(item => item.group === task.group) }, task.round, 'Вариант', true)
    : controls(section, position);
  document.title = 'ОГЭ № ' + number + ', задача ' + position + ' — Пиксель';
  main.innerHTML = `
    <nav class="crumb" aria-label="Навигация">
      <a href="#/oge">ОГЭ</a><span>/</span> Задание № ${number}
    </nav>
    <div class="exam-task">
      <div class="exam-task-heading">
        <p class="eyebrow">Задание № ${number}</p>
        <h1 tabindex="-1">${title}</h1>
      </div>
      ${section.groups ? practiceMenu(section, task, similar) : ''}
      ${navigation}
      <article class="exercise-card sheet">
        <h2>Условие задачи</h2>
        <div class="exercise-content">${problem(number, task)}</div>
      </article>
      ${neighbors(section)}
    </div>`;
  main.querySelector('.practice select')?.addEventListener('change', event => {
    location.hash = event.target.value;
  });
  main.querySelectorAll('form').forEach((form, i) => {
    const part = task.parts ? task.parts[i] : task;
    const feedback = form.querySelector('output');
    form.addEventListener('input', () => { feedback.textContent = ''; });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const correct = matches(number, part, form.elements.answer.value);
      feedback.className = correct ? 'right-text' : 'wrong-text';
      feedback.textContent = correct ? 'Верно' : 'Неверно';
    });
  });
}

// Old geometry links such as ?task=16#2/1 still open the same problem.
function restoreBookmark() {
  const number = new URLSearchParams(location.search).get('task');
  const blocks = number === '15' ? oge15Bank : number === '16' ? oge16Bank : null;
  if (!blocks) return;
  const [, block, item] = /^#(\d+)\/(\d+)$/.exec(location.hash) || [];
  const original = blocks.find(b => b.number === Number(block));
  const task = original && geometryTasks([original]).find(t => t.number === Number(item));
  const position = task ? geometryTasks(blocks).indexOf(task) + 1 : 1;
  history.replaceState(null, '', location.pathname + '#/oge/' + number + '/' + position);
}

function render(event) {
  const route = /^#\/oge\/1-5(?:\/([a-z]+)(?:\/(\d+))?)?$/.exec(location.hash);
  const [, number, index, similar] = /^#\/oge\/(\d+)(?:\/(\d+)(\/similar)?)?$/.exec(location.hash) || [];
  const section = sections.find(item => item.number === Number(number));
  // Existing bookmarks use source numbers even when rounds change the display order.
  const position = index && section?.groups
    ? section.tasks.findIndex(task => task.id === Number(index)) + 1
    : Number(index || 1);
  if (route) {
    const topic = practical.tasks.find(item => item.id === route[1]);
    if (topic) practicalExercise(main, topic, Number(route[2] || 1), controls, matches);
    else practicalIndex(main, arrow, neighbors(practical));
  } else if (!section?.tasks.length) catalog();
  else if (section.tasks[position - 1]) exercise(section, position, Boolean(similar && section.groups));
  else main.innerHTML = `<h1 tabindex="-1">Задача не найдена</h1><a href="#/oge/${section.number}">К первой задаче</a>`;
  if (event) main.querySelector('h1').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

restoreBookmark();
addEventListener('hashchange', render);
render();

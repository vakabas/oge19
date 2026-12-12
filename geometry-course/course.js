import { referenceFigures } from './reference-figures.js';
import { examples } from './examples.js';
import { figures } from './diagrams.js';
import { appendText, searchable } from './math.js';
import { checks } from './checks.js';
import { challenges, lessons } from './lessons.js';
import { methods } from './methods.js';
import { references } from './reference.js';

const content = document.querySelector('#course-content');
const nav = document.querySelector('#course-nav');
const progressKey = 'pixel.planimetry-course.v1';
const saved = readProgress();
const sections = [
  { id: 'methods', title: 'Методы', description: 'Как выбрать построение, уравнение или теорему.' },
  { id: 'grade-8', title: '8 класс', description: 'Девять занятий для освоения основных приёмов.' },
  { id: 'grade-9', title: '9 класс', description: 'Семь занятий для подготовки к заданию № 25.' },
  { id: 'reference', title: 'Справочник', description: 'Формулы, признаки, свойства и теоремы.' }
];

function readProgress() {
  try {
    const seen = JSON.parse(localStorage.getItem(progressKey));
    return new Set(Array.isArray(seen) ? seen : []);
  } catch {
    return new Set();
  }
}

function finish(id) {
  saved.add(id);
  try {
    localStorage.setItem(progressKey, JSON.stringify([...saved]));
    return true;
  } catch {
    return false;
  }
}

function element(tag, label = '', className = '') {
  const node = document.createElement(tag);
  if (label) appendText(node, label);
  if (className) node.className = className;
  return node;
}

function route(section = '', item = '') {
  return '#/' + section + (item ? '/' + item : '');
}

function link(label, section, item = '', className = '') {
  const anchor = element('a', label, className);
  anchor.href = route(section, item);
  return anchor;
}

function intro(title, text = '', label = '') {
  const block = element('div', '', 'course-intro');
  if (label) block.append(element('p', label, 'eyebrow'));
  const heading = element('h1', title);
  heading.tabIndex = -1;
  block.append(heading);
  if (text) block.append(element('p', text, 'muted course-lead'));
  return block;
}

function panel(title, className = 'sheet stack course-panel') {
  const block = element('section', '', className);
  block.append(element('h2', title));
  return block;
}

function details(label, ...nodes) {
  const block = element('details', '', 'course-fold');
  block.append(element('summary', label), ...nodes);
  return block;
}

function ordered(items) {
  const list = element('ol');
  items.forEach(text => list.append(element('li', text)));
  return list;
}

function card(section, id, heading, body, label = '') {
  const anchor = link('', section, id, 'card course-card');
  if (label) anchor.append(element('span', label, 'meta'));
  anchor.append(element('h2', heading), element('p', body));
  return anchor;
}

function listFor(section) {
  if (section === 'methods') return methods;
  if (section === 'reference') return references;
  return lessons.filter(lesson => lesson.id.startsWith(section.at(-1) + '-'));
}

const lessonNumber = id => id.replace('-', '.');

function home() {
  const cards = element('div', '', 'cards course-hub');
  sections.forEach(section => {
    cards.append(card(section.id, '', section.title, section.description));
  });
  const credit = element('p', '', 'course-credit');
  const author = element('a', 'Андрея Яковличева');
  author.href = 'https://yakovlichev.ru/p/workbooks/';
  credit.append('Методический источник — задачник ', author, ' по геометрии для ОГЭ № 25.');
  content.append(
    intro('Сложная планиметрия', 'Научись выбирать первый ход и обосновывать решение геометрической задачи.', 'ОГЭ № 25'),
    cards, credit
  );
}

function catalog(section) {
  const grid = element('div', '', 'cards course-list');
  const items = listFor(section.id);
  const grade = section.id.startsWith('grade-');
  for (const item of items) {
    const label = grade ? 'Занятие ' + lessonNumber(item.id) +
      (saved.has(item.id) ? ' — пройдено' : '') : '';
    grid.append(card(section.id, item.id, item.title, item.cue ?? item.idea ?? item.intro, label));
  }
  content.append(intro(section.title, section.description, 'Планиметрия'));
  if (grade) {
    const count = items.filter(item => saved.has(item.id)).length;
    content.append(element('p', 'Пройдено ' + count + ' из ' + items.length, 'course-count meta'));
  }
  content.append(grid);
}

function back(section, item = '', title = section.title) {
  return link('← ' + title, section.id, item, 'course-back');
}

function quiz(model) {
  const block = panel('Проверь первый ход');
  const form = element('form', '', 'stack');
  const choices = element('fieldset', '', 'course-choices');
  choices.append(element('legend', model.question));
  model.choices.forEach((value, index) => {
    const label = element('label');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'choice';
    radio.value = String(index);
    radio.required = true;
    label.append(radio, element('span', value));
    choices.append(label);
  });
  const output = element('p', '', 'flag');
  output.hidden = true;
  output.setAttribute('role', 'status');
  form.append(choices, element('button', 'Проверить ход'), output);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const correct = Number(new FormData(form).get('choice')) === model.correct;
    output.classList.toggle('bad', !correct);
    output.textContent = correct ? 'Верно. ' + model.explanation : 'Попробуй другой ход.';
    output.hidden = false;
  });
  form.addEventListener('change', () => { output.hidden = true; });
  block.append(form);
  return block;
}

function areaModel() {
  const view = details('Открыть подвижный чертёж');
  view.addEventListener('toggle', () => {
    if (!view.open || view.querySelector('iframe')) return;
    const frame = element('iframe', '', 'course-model');
    frame.title = 'Интерактивная модель метода площадей';
    frame.src = 'geometry25.html?embed=1';
    frame.addEventListener('load', () => {
      const main = frame.contentDocument.querySelector('main');
      if (!main) return;
      const resize = () => { frame.style.height = Math.ceil(main.getBoundingClientRect().height) + 'px'; };
      new frame.contentWindow.ResizeObserver(resize).observe(main);
      resize();
    });
    const direct = element('a', 'Открыть чертёж на отдельной странице', 'course-text-link');
    direct.href = 'geometry25.html';
    view.append(frame, direct);
  });
  return view;
}

function methodPage(section, method) {
  const body = element('div', '', 'course-body stack');
  const steps = panel('Как применять');
  steps.append(ordered(method.steps));
  const example = examples[method.id];
  const worked = panel('Разбор задачи');
  worked.append(element('p', example.task, 'course-task'), element('p', example.idea));
  const drawings = figures(method.id);
  if (drawings.childElementCount) {
    if (method.id === 'trapezoid') steps.append(element('h3', 'Четыре построения при AD > BC'), drawings);
    else worked.append(drawings);
  }
  worked.append(ordered(example.proof), element('p', example.trap, 'course-tip'));
  const extra = details('Ещё один пример', element('p', method.example));
  const reference = references.find(item => item.id === method.reference);
  const apply = lessons.filter(item => item.method === method.id);
  const related = panel('Связанные темы');
  related.append(link(reference.title, 'reference', reference.id, 'course-text-link'));
  for (const lesson of apply) {
    related.append(link('Занятие ' + lessonNumber(lesson.id) + ' — ' + lesson.title,
      'grade-' + lesson.id[0], lesson.id, 'course-text-link'));
  }
  content.append(back(section), intro(method.title, method.cue, 'Методы'), body);
  body.append(steps, worked, extra);
  if (method.model) body.append(areaModel());
  if (checks.has(method.id)) body.append(quiz(checks.get(method.id)));
  body.append(related, element('p', 'По материалам задачника А. Ю. Яковличева по ОГЭ № 25 (02.12.2026), с. ' +
    example.pages + '. Задачи и решения адаптированы и дополнены.', 'course-credit'));
}

function practice(task, lessonId = '') {
  const block = panel(lessonId ? 'Реши самостоятельно' : 'Задача на несколько шагов');
  const fieldId = lessonId ? 'course-answer' : 'course-challenge-answer';
  const form = element('form', '', 'stack');
  const label = element('label', 'Числовой ответ', 'course-answer-label');
  label.htmlFor = fieldId;
  const input = element('input');
  input.id = fieldId;
  input.name = 'answer';
  input.inputMode = 'decimal';
  input.autocomplete = 'off';
  input.required = true;
  const output = element('p', '', 'flag');
  output.setAttribute('role', 'status');
  output.hidden = true;
  const controls = element('div', '', 'course-answer');
  controls.append(input, element('button', 'Проверить ответ', 'primary'));
  form.append(label, controls, output);
  form.addEventListener('input', () => { output.hidden = true; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value.trim().replace(',', '.').replace('−', '-');
    const numeric = /^[+-]?\d+(?:\.\d+)?$/u.test(value);
    const correct = numeric && Number(value) === Number(task.answer);
    output.classList.toggle('bad', !correct);
    if (correct) {
      output.textContent = lessonId && finish(lessonId) ? 'Верно. Занятие отмечено как пройденное.' : 'Верно.';
    } else {
      output.textContent = numeric ? 'Пока неверно. Попробуй воспользоваться подсказкой.' : 'Введи число без единиц измерения.';
    }
    output.hidden = false;
  });
  block.append(element('p', task.task));
  task.hints.forEach((hint, index) => block.append(details('Подсказка ' + (index + 1), element('p', hint))));
  block.append(form, details('Сверить решение', element('p', task.solution)));
  return block;
}

function lessonPage(section, lesson) {
  const body = element('div', '', 'course-body stack');
  const method = methods.find(item => item.id === lesson.method);
  const reference = references.find(item => item.id === method.reference);
  const related = panel('Что повторить');
  related.append(
    link(method.title, 'methods', method.id, 'course-text-link'),
    link(reference.title, 'reference', reference.id, 'course-text-link')
  );
  const items = listFor(section.id);
  const index = items.indexOf(lesson);
  const next = element('nav', '', 'course-neighbors');
  next.setAttribute('aria-label', 'Соседние занятия');
  if (index > 0) next.append(link('← Предыдущее занятие', section.id, items[index - 1].id, 'btn'));
  if (index + 1 < items.length) next.append(link('Следующее занятие →', section.id, items[index + 1].id, 'btn'));
  content.append(back(section), intro(lesson.title, lesson.idea, 'Занятие ' + lessonNumber(lesson.id)), body);
  body.append(quiz(checks.get(lesson.id)), practice(lesson, lesson.id));
  const challenge = challenges[lesson.id];
  if (challenge) body.append(practice(challenge));
  body.append(related, next);
}

function referencePage(section, reference) {
  const body = element('div', '', 'course-body stack');
  const label = element('label', 'Найти в разделе', 'course-search-label');
  label.htmlFor = 'course-search';
  const search = element('input', '', 'course-search');
  search.id = 'course-search';
  search.type = 'search';
  search.placeholder = 'Введи название или часть формулы';
  const empty = element('p', 'Совпадений нет.', 'muted');
  empty.hidden = true;
  empty.setAttribute('role', 'status');
  const rows = reference.entries.map(entry => {
    const diagrams = referenceFigures(entry.figures);
    const box = details(entry.title, diagrams, ...entry.lines.map(text => element('p', text)));
    return { box, text: searchable([entry.title, ...entry.lines, ...Array.from(diagrams.children, f => f.lastChild.textContent)].join(' ')) };
  });
  search.addEventListener('input', () => {
    const phrase = searchable(search.value);
    rows.forEach(row => { row.box.hidden = !row.text.includes(phrase); });
    empty.hidden = rows.some(row => !row.box.hidden);
  });
  body.append(label, search, empty, ...rows.map(row => row.box));
  content.append(back(section), intro(reference.title, reference.intro, 'Справочник'), body);
}

const oldRoutes = {
  '#page-1': route(),
  '#page-21': route('methods', 'areas'),
  '#page-45': route('grade-8', '8-1'),
  '#page-94': route('grade-9', '9-1')
};

function render(focus = false) {
  const current = oldRoutes[location.hash] ?? (location.hash || route());
  if (oldRoutes[location.hash]) history.replaceState(null, '', current);
  const [, id, itemId] = current.match(/^#\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/u) ?? [];
  const section = sections.find(entry => entry.id === id);
  const item = itemId && section ? listFor(id).find(entry => entry.id === itemId) : undefined;

  nav.querySelectorAll('a').forEach(anchor => {
    if (anchor.hash === route(section?.id)) anchor.setAttribute('aria-current', 'location');
    else anchor.removeAttribute('aria-current');
  });
  content.replaceChildren();
  if (current === route()) home();
  else if (!section || (itemId && !item)) {
    content.append(intro('Страница не найдена'), link('К разделам курса', '', '', 'btn'));
  } else if (!item) catalog(section);
  else if (id === 'methods') methodPage(section, item);
  else if (id === 'reference') referencePage(section, item);
  else lessonPage(section, item);

  const heading = content.querySelector('h1');
  document.title = heading.textContent + ' — Пиксель';
  if (focus) {
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

nav.append(link('Курс', ''), ...sections.map(section => link(section.title, section.id)));
window.addEventListener('hashchange', () => render(true));
render();

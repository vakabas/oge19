const base = '#/oge/1-5';
const topics = [
  { id: 'tires', title: 'Шины', count: 20 },
  { id: 'paper', title: 'Листы бумаги', count: 14 },
  { id: 'rates', title: 'Тарифы', count: 16 },
  { id: 'flat', title: 'Квартира', count: 12 },
  { id: 'plot', title: 'Участок', count: 14 },
  { id: 'stove', title: 'Печь для бани', count: 8 },
  { id: 'map', title: 'План местности', count: 24 }
];

export const practical = { number: '1-5', title: 'Практические задачи', tasks: topics };

const plural = new Intl.PluralRules('ru');
function blockWord(count) {
  return { one: 'блок', few: 'блока', many: 'блоков' }[plural.select(count)];
}

function examples({ id, title }) {
  return `<a class="example-link" href="bank/practical/${id}/examples.pdf" target="_blank"
    rel="noopener" aria-label="Примеры по теме «${title}» в PDF">Примеры · PDF ↗</a>`;
}

export function practicalIndex(main, arrow, pager) {
  document.title = 'ОГЭ № 1–5 · Практические задачи — Пиксель';
  main.innerHTML = `
    <nav class="crumb" aria-label="Навигация"><a href="#/oge">ОГЭ</a><span>/</span> Задания № 1–5</nav>
    <div class="hub-intro">
      <p class="eyebrow">Выбор прототипа</p>
      <h1 tabindex="-1">Практические <em>задачи</em></h1>
      <p>Выберите тему. В каждом блоке одно условие и пять заданий.</p>
    </div>
    <div class="topic-grid">
      ${topics.map(topic => `
        <section class="topic">
          <a class="topic-start" href="${base}/${topic.id}/1">
            <h2 class="exam-name">${topic.title}</h2>${arrow}
            <span class="exam-count">Тренировка · ${topic.count} ${blockWord(topic.count)}</span>
          </a>
          ${examples(topic)}
        </section>`).join('')}
    </div>
    <p class="source muted">Е. А. Ширяева · Задачник ОГЭ 2027</p>
    ${pager}`;
}

function content(items, id) {
  return items.map(item => {
    if (typeof item === 'string') return `<p>${escapeHtml(item)}</p>`;
    const src = `bank/practical/${id}/${item.image}`;
    return `<a class="zoom" href="${src}" target="_blank" rel="noopener" title="Открыть в полном размере">
      <img src="${src}" alt="${escapeHtml(item.alt)}" width="${item.width}" height="${item.height}">
    </a>`;
  }).join('');
}

// Keep drafts separate when switching prototypes or using the browser's Back button.
const drafts = new Map();

function bindAnswers(form, key, questions, matches) {
  const fields = [...form.querySelectorAll('input')];
  const feedback = form.querySelectorAll('output');
  const summary = form.querySelector('[role=status]');
  const draft = drafts.get(key) || { values: [], checked: false };
  function check() {
    const missed = [];
    fields.forEach((field, i) => {
      const correct = matches(practical.number, questions[i], field.value);
      feedback[i].className = correct ? 'right-text' : 'wrong-text';
      feedback[i].textContent = correct ? 'Верно' : field.value.trim() ? 'Неверно' : 'Нет ответа';
      if (!correct) missed.push(i + 1);
    });
    summary.textContent = missed.length
      ? `Верно ${5 - missed.length} из 5. Проверьте № ${missed.join(', ')}`
      : 'Верно 5 из 5';
    draft.checked = true;
    drafts.set(key, draft);
  }
  fields.forEach((field, i) => {
    field.value = draft.values[i] || '';
    field.addEventListener('input', () => {
      draft.values[i] = field.value;
      draft.checked = false;
      drafts.set(key, draft);
      feedback[i].textContent = '';
      summary.textContent = '';
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    check();
  });
  if (draft.checked) check();
}

export async function practicalExercise(main, topic, position, controls, matches) {
  const { id, title, count } = topic;
  document.title = `${title} · Блок ${position} · ОГЭ № 1–5 — Пиксель`;
  main.innerHTML = `
    <nav class="crumb" aria-label="Навигация">
      <a href="#/oge">ОГЭ</a><span>/</span><a href="${base}">Задания № 1–5</a><span>/</span> Блок ${position}
    </nav>
    <div class="topic-heading"><h1 tabindex="-1">${title}</h1>${examples(topic)}</div>
    <nav class="topic-links" aria-label="Прототипы">
      ${topics.map(item => `<a href="${base}/${item.id}/1"
        ${item === topic ? 'aria-current="true"' : ''}>${item.title}</a>`).join('')}
    </nav>
    <div class="block-content">Загрузка…</div>`;
  const target = main.querySelector('.block-content');
  if (position < 1 || position > count) {
    target.innerHTML = `Блок не найден. <a href="${base}/${id}/1">К первому блоку</a>`;
    return;
  }

  let blocks;
  try {
    blocks = (await import(`./practical/${id}/blocks.js`)).default;
  } catch {
    target.textContent = 'Не удалось загрузить задания. Обновите страницу, чтобы повторить попытку.';
    return;
  }
  if (!target.isConnected) return;
  const { condition, questions } = blocks[position - 1];
  target.innerHTML = `
    ${controls({ number: practical.number + '/' + id, tasks: blocks }, position, 'Блок')}
    <div class="block-layout">
      <article class="exercise-card sheet">
        <h2>Общее условие</h2>
        <p class="zoom-hint muted">Нажмите на рисунок или таблицу, чтобы увеличить.</p>
        <div class="exercise-content">${content(condition, id)}</div>
      </article>
      <form class="exercise-card sheet">
        ${questions.map((question, i) => `
          <section class="block-question">
            <h2>Задание ${i + 1}</h2>
            <div class="exercise-content">${content(question.body, id)}</div>
            <div class="block-answer">
              <label>Ответ <input id="answer${i + 1}" name="answer${i + 1}" type="text" inputmode="decimal"
                aria-label="Ответ на задание ${i + 1}" autocomplete="off" maxlength="32"></label>
              <output for="answer${i + 1}"></output>
            </div>
          </section>`).join('')}
        <div class="block-check">
          <button type="submit" class="primary">Проверить блок</button>
          <strong role="status"></strong>
        </div>
      </form>
    </div>
    <nav class="exam-pager" aria-label="Переход между блоками">
      <a href="${base}">Все прототипы</a>
      ${position < count ? `<a class="next" href="${base}/${id}/${position + 1}">Следующий блок →</a>` : ''}
    </nav>
    <p class="source muted">Е. А. Ширяева · Задачник ОГЭ 2027
      · <a href="bank/practical/${id}/training.pdf#page=${2 * position - 1}" target="_blank" rel="noopener">Тренажёр${id === 'tires' ? ' с дополнительными заданиями' : ''} · PDF ↗</a>
    </p>`;
  bindAnswers(target.querySelector('form'), id + '/' + position, questions, matches);
}

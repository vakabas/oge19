'use strict';

function openOge16Bank() {
  const root = document.querySelector('#root');
  const figures = new URL('oge16/figures/', document.baseURI);
  const title = 'Окружность — ОГЭ № 16 — Пиксель';
  const taskLink = (block, task) => '#' + block.number + '/' + task.number;
  const blockId = block => 'oge16-block-' + block.number;

  function normalizeAnswer(value) {
    const match = /^\+?(\d+)(?:[.,](\d+))?$/.exec(value.trim());
    if (!match) return '';
    const integer = match[1].replace(/^0+(?=\d)/, '');
    const fraction = (match[2] || '').replace(/0+$/, '');
    return fraction ? integer + '.' + fraction : integer;
  }

  function showCatalog() {
    document.title = title;
    root.innerHTML = `
      <section class="hub-intro">
        <p class="eyebrow">ОГЭ № 16</p>
        <h1 tabindex="-1">Окружность</h1>
        <p class="muted">Банк из 63 заданий</p>
      </section>
      <div class="cards">
        ${oge16Bank.map(block => `
          <section class="sheet stack" id="${blockId(block)}">
            <h2 tabindex="-1">Блок ${block.number}. ${escapeHtml(block.title)}</h2>
            ${block.topics.map(topic => `
              <section>
                <h3 class="oge16-topic">${escapeHtml(topic.title)}</h3>
                <nav class="pager oge16-pager" aria-label="${escapeHtml(topic.title)}">
                  ${topic.tasks.map(task => `
                    <a href="${taskLink(block, task)}" aria-label="Задание ${task.number}">${task.number}</a>
                  `).join('')}
                </nav>
              </section>
            `).join('')}
          </section>
        `).join('')}
      </div>
      <p class="muted oge16-source">Источник — Е. А. Ширяева, «Задачник ОГЭ 2027 (примеры прототипов)».</p>
    `;
  }

  function showTask(block, topic, task) {
    const tasks = block.topics.flatMap(item => item.tasks);
    const index = tasks.indexOf(task);
    const previous = tasks[index - 1];
    const next = tasks[index + 1];

    document.title = 'Задание ' + task.number + ', блок ' + block.number + ' — ' + title;
    root.innerHTML = `
      <nav class="crumb" aria-label="Навигация по банку">
        <a href="#${blockId(block)}">← К банку заданий № 16</a>
      </nav>
      <section class="sheet stack">
        <p class="eyebrow">Блок ${block.number} · ${escapeHtml(block.title)}</p>
        <h1 tabindex="-1">Задание ${task.number}</h1>
        <p class="muted">${escapeHtml(topic.title)}</p>
        <div class="oge16-problem">
          <p>${formatMath(task.text)}</p>
          <img src="${new URL(task.figure + '.webp', figures)}" alt="${escapeHtml(task.alt || '')}">
          <form class="oge16-answer">
            <label for="oge16-answer">Ответ</label>
            <div class="actions">
              <input id="oge16-answer" name="answer" inputmode="decimal" autocomplete="off" maxlength="32" required>
              <button type="submit" class="primary">Проверить</button>
            </div>
            <output class="oge16-feedback" for="oge16-answer"></output>
          </form>
        </div>
        <nav class="actions" aria-label="Соседние задания">
          ${previous ? `<a class="btn" href="${taskLink(block, previous)}">← Предыдущее задание</a>` : ''}
          <a class="btn" href="${next ? taskLink(block, next) : '#' + blockId(block)}">${next ? 'Следующее задание →' : 'К списку заданий'}</a>
        </nav>
      </section>
    `;

    const form = root.querySelector('form');
    const input = form.elements.answer;
    const feedback = form.querySelector('output');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const correct = normalizeAnswer(input.value) === String(task.answer);
      feedback.textContent = correct ? 'Верно' : 'Неверно';
      feedback.className = 'oge16-feedback ' + (correct ? 'right-text' : 'wrong-text');
    });
    input.addEventListener('input', () => { feedback.textContent = ''; });
  }

  function render(focusHeading = false) {
    const [, blockNumber, taskNumber] = /^#(\d+)\/(\d+)$/.exec(location.hash) || [];
    const block = oge16Bank.find(item => String(item.number) === blockNumber);
    const topic = block?.topics.find(item => item.tasks.some(task => String(task.number) === taskNumber));
    if (topic) {
      showTask(block, topic, topic.tasks.find(task => String(task.number) === taskNumber));
    } else {
      showCatalog();
    }

    const section = document.getElementById(location.hash.slice(1));
    if (section && root.contains(section)) {
      section.scrollIntoView();
      if (focusHeading) section.querySelector('h2').focus({preventScroll: true});
    } else {
      window.scrollTo(0, 0);
      if (focusHeading) root.querySelector('h1').focus({preventScroll: true});
    }
  }

  addEventListener('hashchange', () => render(true));
  render();
}

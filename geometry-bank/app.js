'use strict';

function openGeometryBank(number, subject, bank) {
  const root = document.querySelector('#root');
  const figures = new URL('oge' + number + '/figures/', document.baseURI);
  const title = subject + ' — ОГЭ № ' + number + ' — Пиксель';
  const taskLink = (block, task) => '#' + block.number + '/' + task.number;
  const blockId = block => 'oge' + number + '-block-' + block.number;

  function normalizeAnswer(value) {
    const match = /^([+-]?)(\d+)(?:[.,](\d+))?$/.exec(value.trim().replace('−', '-'));
    if (!match) return '';
    const sign = match[1] === '-' ? '-' : '';
    const integer = match[2].replace(/^0+(?=\d)/, '');
    const fraction = (match[3] || '').replace(/0+$/, '');
    return sign + integer + (fraction ? '.' + fraction : '');
  }

  function showCatalog() {
    const count = bank.flatMap(block => block.topics).flatMap(topic => topic.tasks).length;
    document.title = title;
    root.innerHTML = `
      <section class="hub-intro">
        <p class="eyebrow">ОГЭ № ${number}</p>
        <h1 tabindex="-1">${escapeHtml(subject)}</h1>
        <p class="muted">Банк из ${count} заданий</p>
      </section>
      <div class="cards">
        ${bank.map(block => `
          <section class="sheet stack" id="${blockId(block)}">
            <h2 tabindex="-1">Блок ${block.number} — ${escapeHtml(block.title)}</h2>
            ${block.topics.map(topic => `
              <section>
                <h3 class="geometry-bank-topic">${escapeHtml(topic.title)}</h3>
                <nav class="pager geometry-bank-pager" aria-label="${escapeHtml(topic.title)}">
                  ${topic.tasks.map(task => `
                    <a href="${taskLink(block, task)}" aria-label="Задание ${task.number}">${task.number}</a>
                  `).join('')}
                </nav>
              </section>
            `).join('')}
          </section>
        `).join('')}
      </div>
      <p class="muted geometry-bank-source">Источник — Е. А. Ширяева, «Задачник ОГЭ 2027 (примеры прототипов)».</p>
    `;
  }

  function showTask(block, topic, task) {
    const tasks = block.topics.flatMap(item => item.tasks);
    const parts = task.parts || [task];
    const index = tasks.indexOf(task);
    const previous = tasks[index - 1];
    const next = tasks[index + 1];

    document.title = 'Задание ' + task.number + ', блок ' + block.number + ' — ' + title;
    root.innerHTML = `
      <nav class="crumb" aria-label="Навигация по банку">
        <a href="#${blockId(block)}">← К банку заданий № ${number}</a>
      </nav>
      <section class="sheet stack">
        <p class="eyebrow">Блок ${block.number} — ${escapeHtml(block.title)}</p>
        <h1 tabindex="-1">Задание ${task.number}</h1>
        <p class="muted">${escapeHtml(topic.title)}</p>
        ${task.parts ? `
          <p>${formatMath(task.text)}</p>
          <div class="geometry-bank-parts">
            ${parts.map((part, i) => problemMarkup(part, i)).join('')}
          </div>
        ` : problemMarkup(task, 0)}
        <nav class="actions" aria-label="Соседние задания">
          ${previous ? `<a class="btn" href="${taskLink(block, previous)}">← Предыдущее задание</a>` : ''}
          <a class="btn" href="${next ? taskLink(block, next) : '#' + blockId(block)}">${next ? 'Следующее задание →' : 'К списку заданий'}</a>
        </nav>
      </section>
    `;

    root.querySelectorAll('form').forEach((form, i) => bindAnswer(form, parts[i].answer));
  }

  function problemMarkup(part, index) {
    const id = 'geometry-bank-answer-' + index;
    const label = part.label ? 'Ответ (' + escapeHtml(part.label) + ')' : 'Ответ';
    return `
      <div class="geometry-bank-problem">
        ${part.text ? `<p>${formatMath(part.text)}</p>` : ''}
        <img src="${new URL(part.figure + '.webp', figures)}" alt="${escapeHtml(part.alt || '')}">
        <form class="geometry-bank-answer">
          <label for="${id}">${label}</label>
          <div class="actions">
            <input id="${id}" name="answer" inputmode="${part.answer < 0 ? 'text' : 'decimal'}" autocomplete="off" maxlength="32" required>
            <button type="submit" class="primary">Проверить</button>
          </div>
          <output class="geometry-bank-feedback" for="${id}"></output>
        </form>
      </div>
    `;
  }

  function bindAnswer(form, answer) {
    const input = form.elements.answer;
    const feedback = form.querySelector('output');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const correct = normalizeAnswer(input.value) === String(answer);
      feedback.textContent = correct ? 'Верно' : 'Неверно';
      feedback.className = 'geometry-bank-feedback ' + (correct ? 'right-text' : 'wrong-text');
    });
    input.addEventListener('input', () => { feedback.textContent = ''; });
  }

  function render(focusHeading = false) {
    const [, blockNumber, taskNumber] = /^#(\d+)\/(\d+)$/.exec(location.hash) || [];
    const block = bank.find(item => String(item.number) === blockNumber);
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

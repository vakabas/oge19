'use strict';

const tau = 2 * Math.PI;
const modelColors = {
  outline: '#254877', edge: '#226c61', fill: '#e3f2ea',
  guide: '#687e98', accent: '#a64028', highlight: '#f4e3ba'
};

function polygonModel(ctx, x, y, radius, sides, showArea, construction) {
  const base = -Math.PI / 2 - Math.PI / sides;
  const vertices = Array.from({ length: sides }, (_, i) => [
    x + radius * Math.cos(base + tau * i / sides),
    y + radius * Math.sin(base + tau * i / sides)
  ]);
  ctx.beginPath();
  ctx.moveTo(...vertices[0]);
  vertices.slice(1).forEach(vertex => ctx.lineTo(...vertex));
  ctx.closePath();
  ctx.fillStyle = modelColors.fill;
  ctx.fill();
  ctx.strokeStyle = modelColors.edge;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  if (showArea) {
    ctx.beginPath();
    for (const vertex of vertices) {
      ctx.moveTo(x, y);
      ctx.lineTo(...vertex);
    }
    ctx.strokeStyle = modelColors.guide;
    ctx.lineWidth = sides > 48 ? .45 : .9;
    ctx.stroke();
  }
  if (showArea || construction) {
    const [a, b] = vertices;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(...a);
    ctx.lineTo(...b);
    ctx.closePath();
    ctx.fillStyle = modelColors.highlight;
    ctx.fill();
    ctx.strokeStyle = modelColors.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.setLineDash([5, 3]);
    ctx.moveTo(x, y);
    ctx.lineTo(x, (a[1] + b[1]) / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = modelColors.accent;
    const footY = a[1];
    const marker = Math.min(9, (b[0] - x) * .75);
    ctx.beginPath();
    ctx.moveTo(x, footY + marker);
    ctx.lineTo(x + marker, footY + marker);
    ctx.lineTo(x + marker, footY);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, footY, 2.5, 0, tau);
    ctx.fill();
    ctx.fillText('M', x - 6, footY - 5);
    ctx.fillText('h', x + 4, (y + footY) / 2);
    ctx.fillText('A', a[0] - 15, a[1] + 8);
    ctx.fillText('B', b[0] + 5, b[1] + 8);
  }
}

function angleModel(ctx, x, y, radius, angle, showArea) {
  if (angle === 0) return;
  const start = -Math.PI / 2;
  const end = start + tau * angle / 360;
  if (showArea) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = modelColors.highlight;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y, radius, start, end);
  ctx.strokeStyle = modelColors.accent;
  ctx.lineWidth = 4;
  ctx.stroke();
  if (angle < 360) {
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x, y);
    ctx.lineTo(x + radius * Math.cos(end), y + radius * Math.sin(end));
    ctx.strokeStyle = modelColors.guide;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawModel(canvas, mode, radius, value, construction = false, compareScale = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const x = 180, y = 135;
  let visualRadius = 45 + 8 * radius;
  if (compareScale) visualRadius = 18 * radius;
  else if (mode === 'sector') visualRadius = 12 * radius;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 360, 270);
  ctx.font = '15px system-ui';
  ctx.beginPath();
  ctx.arc(x, y, visualRadius, 0, tau);
  ctx.strokeStyle = modelColors.outline;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (mode === 'circumference' || mode === 'area') {
    polygonModel(ctx, x, y, visualRadius, value, mode === 'area', construction);
  } else {
    angleModel(ctx, x, y, visualRadius, value, mode === 'sector');
  }
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, tau);
  ctx.fillStyle = modelColors.outline;
  ctx.fill();
  ctx.fillText('O', x + 8, y + 17);
}

function modelReadings(mode, radius, value) {
  const circumference = tau * radius;
  const circleArea = Math.PI * radius ** 2;
  if (mode === 'circumference') {
    const perimeter = r => 2 * value * r * Math.sin(Math.PI / value);
    return [
      ['Периметр Pₙ', perimeter(radius), 'см'],
      ['Длина окружности C', circumference, 'см'],
      ['Разность C − Pₙ', circumference - perimeter(radius), 'см'],
    ];
  }
  if (mode === 'area') {
    const apothem = radius * Math.cos(Math.PI / value);
    const perimeter = 2 * value * radius * Math.sin(Math.PI / value);
    const polygonArea = perimeter * apothem / 2;
    return [
      ['Высота OM = h', apothem, 'см'],
      ['Периметр Pₙ', perimeter, 'см'],
      ['Площадь многоугольника Sₙ', polygonArea, 'см²'],
      ['Площадь круга S', circleArea, 'см²'],
      ['Разность S − Sₙ', circleArea - polygonArea, 'см²'],
    ];
  }
  const full = mode === 'arc' ? circumference : circleArea;
  const unit = mode === 'arc' ? 'см' : 'см²';
  return [
    ['Доля полного оборота', value / 360 * 100, '%'],
    [mode === 'arc' ? 'Длина всей окружности' : 'Площадь всего круга', full, unit],
    ...(mode === 'sector' ? [['Длина дуги сектора', circumference * value / 360, 'см']] : []),
    [mode === 'arc' ? 'Длина выделенной дуги' : 'Площадь выделенного сектора', full * value / 360, unit],
  ];
}

function fraction(top, bottom) {
  return '<mfrac><mrow>'+top+'</mrow><mrow>'+bottom+'</mrow></mfrac>';
}

function exactArc(radius, angle) {
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  const divisor = gcd(angle, 360);
  const top = angle / divisor, bottom = 360 / divisor;
  const number = n => '<mn>'+n+'</mn>';
  const pi = n => n === 0 ? number(0) : (n === 1 ? '' : number(n))+'<mi>π</mi>';
  const term = bottom === 1 ? number(top) : fraction(number(top), number(bottom));
  const coefficient = 2 * radius * top;
  const common = gcd(coefficient, bottom);
  const reduced = bottom === common ? pi(coefficient / common)
    : fraction(pi(coefficient / common), number(bottom / common));
  const product = bottom > 1 && common > 1 ? fraction(pi(coefficient), number(bottom))+'<mo>=</mo>' : '';
  return '<math>'+fraction(number(angle)+'<mo>°</mo>',number(360)+'<mo>°</mo>')+
    '<mo>=</mo>'+term+'</math><span>поэтому</span><math><mi>ℓ</mi><mo>=</mo>'+
    product+reduced+'<mtext> см</mtext></math>';
}

function radiusComparison(sides) {
  return [4, 6].map(radius => {
    const diameter = 2 * radius;
    const perimeter = diameter * sides * Math.sin(Math.PI / sides);
    return '<figure><canvas width="720" height="540" role="img" aria-label="Окружность диаметром '+diameter+
      ' см и вписанный '+sides+'-угольник"></canvas><figcaption><strong>d'+(radius === 6 ? '′' : '')+' = '+diameter+' см</strong><br>'+
      (radius === 6 ? 'P′ₙ' : 'Pₙ')+' ≈ '+
      lessonNumber(perimeter, 4)+' см<br>'+(radius === 6 ? '<math><mfrac><msub><msup><mi>P</mi><mo>′</mo></msup><mi>n</mi></msub><msup><mi>d</mi><mo>′</mo></msup></mfrac></math>' : '<math><mfrac><msub><mi>P</mi><mi>n</mi></msub><mi>d</mi></mfrac></math>')+' ≈ '+lessonNumber(perimeter / diameter, 4)+'</figcaption></figure>';
  }).join('');
}

function mountModel(root) {
  const mode = root.dataset.model;
  const polygon = mode === 'circumference' || mode === 'area';
  const presetValues = polygon ? [3, 4, 8, 16, 32, 96] : [0, 30, 90, 180, 270, 360];
  const initialValue = polygon ? (mode === 'area' ? 4 : 3) : 90;
  const construction = mode === 'circumference' ? `
    <button type="button" class="construction-toggle" aria-pressed="false">Показать построение</button>
    <p class="construction-note" hidden>OA и OB — радиусы. Высота OM делит сторону AB пополам. В треугольнике OMB угол при O равен <math><mfrac><mrow><mn>180</mn><mo>°</mo></mrow><mi>n</mi></mfrac></math>, поэтому MB = R · sin(<math><mfrac><mrow><mn>180</mn><mo>°</mo></mrow><mi>n</mi></mfrac></math>).</p>` : '';
  const comparison = mode === 'circumference' ? `
    <details class="model-comparison"><summary>Сравнить две окружности</summary>
      <p>Оставь одинаковое число сторон. Меняется ли отношение периметра к диаметру?</p>
      <div class="circle-pair"></div>
    </details>` : mode === 'sector' ? `
    <details class="model-comparison"><summary>Сравнить секторы при угле 90°</summary>
      <table><thead><tr><th>Радиус</th><th>Длина дуги</th><th>Площадь</th></tr></thead>
        <tbody><tr><th>4 см</th><td>2π см</td><td>4π см²</td></tr>
          <tr><th>8 см</th><td>4π см</td><td>16π см²</td></tr></tbody></table>
    </details>` : '';
  root.innerHTML = `
    <div class="model-figure">
      <canvas width="720" height="540" role="img"></canvas>
      ${construction}
      ${mode === 'arc' ? '<p class="exact-arc"></p>' : ''}
    </div>
    <div class="model-controls stack">
      <div>
        <label for="${mode}-value">${polygon ? 'Число сторон n' : 'Центральный угол α'}<output></output></label>
        <input id="${mode}-value" type="range" min="${polygon ? 3 : 0}" max="${polygon ? 120 : 360}" value="${initialValue}">
        <div class="model-presets" aria-label="Готовые значения">
          ${presetValues.map(value => '<button type="button" data-value="'+value+'">'+value+(polygon ? '' : '°')+'</button>').join('')}
        </div>
      </div>
      <div>
        <label for="${mode}-radius">Радиус R <output></output></label>
        <input id="${mode}-radius" type="range" min="1" max="10" value="4">
      </div>
      <dl class="model-readings"></dl>
    </div>${comparison}`;
  const canvas = root.querySelector('canvas');
  const [slider, radiusSlider] = root.querySelectorAll('input');
  const [valueOutput, radiusOutput] = root.querySelectorAll('output');
  const readings = root.querySelector('dl');
  const toggle = root.querySelector('.construction-toggle');
  const note = root.querySelector('.construction-note');
  const pair = root.querySelector('.circle-pair');
  const compare = pair?.closest('details');
  const exact = root.querySelector('.exact-arc');
  function updateComparison() {
    if (!compare?.open) return;
    const sides = slider.valueAsNumber;
    pair.innerHTML = radiusComparison(sides);
    pair.querySelectorAll('canvas').forEach((item, i) => drawModel(item, mode, i === 0 ? 4 : 6, sides, false, true));
  }
  function update() {
    const radius = radiusSlider.valueAsNumber, value = slider.valueAsNumber;
    valueOutput.value = value + (polygon ? '' : '°');
    radiusOutput.value = radius + ' см';
    slider.setAttribute('aria-valuetext', valueOutput.value);
    radiusSlider.setAttribute('aria-valuetext', radiusOutput.value);
    const built = toggle?.getAttribute('aria-pressed') === 'true';
    drawModel(canvas, mode, radius, value, built);
    canvas.setAttribute('aria-label', polygon
      ? 'Окружность радиуса '+radius+' см и вписанный правильный многоугольник, число сторон '+value+
        (built || mode === 'area' ? '. Выделен треугольник с высотой OM, перпендикулярной стороне.' : '')
      : 'Окружность радиуса '+radius+' см, центральный угол '+value+'°');
    if (exact) exact.innerHTML = exactArc(radius, value);
    readings.innerHTML = modelReadings(mode, radius, value).map(([label, amount, unit], i) => {
      const squarePerimeter = mode === 'area' && value === 4 && label === 'Периметр Pₙ';
      const exactValue = squarePerimeter ? (4 * radius)+'√2 ≈ ' : '';
      return '<div'+(i === 0 ? ' class="key-reading"' : '')+'><dt>'+label+'</dt><dd>'+
      exactValue+lessonNumber(amount, 4)+(unit ? ' '+unit : '')+'</dd></div>';
    }).join('');
    updateComparison();
  }
  slider.oninput = radiusSlider.oninput = update;
  root.querySelectorAll('[data-value]').forEach(button => button.onclick = () => {
    slider.value = button.dataset.value;
    update();
  });
  if (toggle) toggle.onclick = () => {
    note.hidden = !note.hidden;
    toggle.setAttribute('aria-pressed', String(!note.hidden));
    toggle.textContent = note.hidden ? 'Показать построение' : 'Скрыть построение';
    update();
  };
  if (compare) compare.ontoggle = updateComparison;
  update();
}

function parseAnswer(raw, exact) {
  const value = raw.trim().toLowerCase().replace(/\s+/g, '').replaceAll(',', '.')
    .replaceAll('⁄', '/').replace(/pi|пи/g, 'π');
  const decimal = '(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)';
  if (!exact) {
    const match = value.match(new RegExp('^('+decimal+')(?:/('+decimal+'))?$'));
    return match ? Number(match[1]) / Number(match[2] ?? 1) : NaN;
  }
  const numeratorFirst = value.match(new RegExp('^(?:('+decimal+')\\*?)?π(?:/('+decimal+'))?$'));
  if (numeratorFirst) return Number(numeratorFirst[1] ?? 1) / Number(numeratorFirst[2] ?? 1);
  const fractionFirst = value.match(new RegExp('^('+decimal+')/('+decimal+')\\*?π$'));
  return fractionFirst ? Number(fractionFirst[1]) / Number(fractionFirst[2]) : NaN;
}

function ringDiagram() {
  return `<details class="solution"><summary>Показать схему</summary>
    <svg class="exercise-diagram" viewBox="0 0 240 210" role="img" aria-label="Две окружности с центром O. Хорда AB внешней окружности касается внутренней в точке M. Длина AB равна 2.">
      <defs><pattern id="ring-lines" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="7" fill="#e3f2ea"/><path d="M0 0V7" stroke="#226c61" stroke-width="2"/></pattern></defs>
      <circle cx="120" cy="106" r="85" fill="url(#ring-lines)" stroke="#226c61" stroke-width="2"/>
      <circle cx="120" cy="106" r="51" fill="white" stroke="#226c61" stroke-width="2"/>
      <path d="M52 55 H188 M120 55 V106 L188 55" stroke="#254877" fill="none" stroke-width="2"/>
      <circle cx="120" cy="106" r="3" fill="#254877"/>
      <text x="35" y="52">A</text><text x="190" y="52">B</text><text x="117" y="50">M</text><text x="102" y="122">O</text>
    </svg></details>`;
}

function segmentPicker() {
  return `<div class="segment-picker">
    <p><strong>Сначала выбери меньший сегмент на рисунке.</strong></p>
    <svg class="exercise-diagram" viewBox="0 0 250 190" role="group" aria-label="Сектор с углом 90° разделён хордой на две области">
      <g role="button" tabindex="0" aria-label="Область 1 между двумя радиусами и хордой" data-region="1">
        <path d="M50 20 L190 160 H50 Z" fill="#f4e3ba"/><text x="83" y="131">1</text>
      </g>
      <g role="button" tabindex="0" aria-label="Область 2 между хордой и дугой" data-region="2">
        <path d="M50 20 A140 140 0 0 1 190 160 Z" fill="#e3f2ea"/><text x="132" y="83">2</text>
      </g>
      <text x="33" y="178">O</text>
    </svg>
    <p class="region-feedback" role="status"></p></div>`;
}

function mountSegment(card) {
  const regions = card.querySelectorAll('[data-region]');
  const next = card.querySelector('.exercise-work');
  const message = card.querySelector('.region-feedback');
  regions.forEach(region => {
    function choose() {
      const matched = region.dataset.region === '2';
      regions.forEach(item => item.setAttribute('aria-pressed', String(item === region)));
      next.hidden = !matched;
      message.textContent = matched ? 'Верно. Теперь вырази площадь выделенной области через сторону квадрата.'
        : 'У этой области две стороны — радиусы. Найди область, ограниченную хордой и дугой.';
    }
    region.onclick = choose;
    region.onkeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        choose();
      }
    };
  });
}

function answerFields(task, id) {
  if (task.choices) {
    const options = task.choices.map((choice, index) =>
      `<label><input type="radio" name="answer" value="${index}" required><span>${choice}</span></label>`
    ).join('');
    return `<fieldset><legend>Выбери один вариант</legend><div class="stat-options">${options}</div></fieldset>`;
  }
  const label = task.pi ? 'Точный ответ через π' : 'Числовой ответ';
  const example = task.pi ? 'Можно ввести π, pi или пи. Единицы писать не нужно.' : 'Единицы писать не нужно.';
  return `<div><label for="${id}">${label} (${task.unit})</label>
    <p class="muted" id="${id}-help">${example}</p>
    <div class="answer-entry">
      <div class="answer-number">
        <input type="text" name="answer" id="${id}" aria-describedby="${id}-help"
          inputmode="${task.pi ? 'text' : 'decimal'}" autocomplete="off" required>
        <div class="answer-denominator" id="${id}-bottom" hidden>
          <input type="text" name="denominator" aria-label="Знаменатель" pattern="([0-9]+([.,][0-9]+)?|[.,][0-9]+)" inputmode="decimal" autocomplete="off" disabled>
        </div>
      </div>
      <button type="button" class="fraction-toggle" aria-expanded="false" aria-controls="${id}-bottom">Ввести дробь</button>
    </div></div>`;
}

function mountFractionEntry(form) {
  const top = form.elements.answer;
  const bottom = form.elements.denominator;
  const row = bottom.parentElement;
  const button = form.querySelector('.fraction-toggle');
  let typedSlash = false;
  function showFraction(show) {
    row.hidden = !show;
    bottom.disabled = !show;
    bottom.required = show;
    if (show) top.setAttribute('aria-label', 'Числитель');
    else top.removeAttribute('aria-label');
    button.setAttribute('aria-expanded', String(show));
    button.textContent = show ? 'Убрать знаменатель' : 'Ввести дробь';
  }
  button.onclick = () => {
    showFraction(row.hidden);
    (row.hidden || !top.value ? top : bottom).focus();
  };
  function normalizePi() {
    // Older answers also accept a trailing pi after a fractional coefficient.
    const match = bottom.value.trim().match(/^([0-9.,]+)\s*\*?\s*(π|pi|пи)$/i);
    if (match && /^[0-9.,]+$/.test(top.value.trim())) {
      top.value = top.value.trim() + 'π';
      bottom.value = match[1];
    }
  }
  bottom.oninput = () => { if (typedSlash) normalizePi(); };
  bottom.onblur = () => { typedSlash = false; };
  // Preserve typed and pasted fraction notation while displaying it on two lines.
  top.oninput = () => {
    const parts = top.value.split(/[/⁄]/);
    if (parts.length !== 2) return;
    showFraction(true);
    typedSlash = true;
    top.value = parts[0];
    bottom.value = parts[1];
    normalizePi();
    bottom.focus();
  };
}

function practiceCard(task, id, number) {
  const source = task.source;
  const license = source.license
    ? ` Перевод и адаптация по лицензии <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">${source.license}</a>.` : '';
  const visual = task.diagram === 'ring' ? ringDiagram() : task.diagram === 'segment' ? segmentPicker() : '';
  const work = task.criteria
    ? `<details class="solution"><summary>Критерии для проверки записи</summary><p>${task.criteria}</p></details>`
    : `<form class="stack">${answerFields(task, id)}
        <button class="primary" type="submit">Проверить ответ</button>
        <p class="exercise-feedback flag" role="status"></p></form>
       <details class="solution"><summary>Подсказка</summary><p>${task.hint}</p></details>`;
  return `<li class="exercise"><details class="sheet"><summary>${number}.
    <span class="exercise-title">${task.title}</span> <span class="bloom-level">${task.level}</span>
    <span class="exercise-mark"></span></summary><div class="stack">${visual}
    <div class="exercise-work stack"${task.diagram === 'segment' ? ' hidden' : ''}>
      <p>${task.question}</p>${work}
    </div>
    <p class="task-source">Источник — <a href="${source.url}">${source.label}</a>.${license}</p>
    </div></details></li>`;
}

function mountPractice(root, key, tasks) {
  const autoCount = tasks.filter(task => !task.criteria).length;
  const solved = new Set();
  root.innerHTML = `<h3>Карточки для практики</h3>
    <p>Запиши в тетради номер карточки и ход решения. Для расчёта покажи формулу, подстановку и ответ с единицами. Для объяснения запиши вывод и подкрепи его чертежом, примером или доказательством.</p>
    <p class="practice-progress" role="status">Ответов проверено верно: 0 из ${autoCount}. Письменные работы проверяет учитель.</p>
    <ol>${tasks.map((task, i) => practiceCard(task, key+'-answer-'+i, i+1)).join('')}</ol>`;
  const progress = root.querySelector('.practice-progress');
  root.querySelectorAll('.exercise').forEach((card, i) => {
    const task = tasks[i];
    if (task.diagram === 'segment') mountSegment(card);
    const form = card.querySelector('form');
    if (!form) return;
    if (!task.choices) mountFractionEntry(form);
    form.onsubmit = event => {
      event.preventDefault();
      const fields = new FormData(form);
      const numerator = fields.get('answer');
      const raw = fields.has('denominator') ? numerator+'/'+fields.get('denominator') : numerator;
      const actual = task.choices ? Number(raw) : parseAnswer(raw, task.pi);
      const correct = task.choices ? actual === task.correct : Math.abs(actual - task.value) < 1e-8;
      const feedback = form.querySelector('.exercise-feedback');
      feedback.classList.toggle('bad', !correct);
      if (correct) {
        solved.add(i);
        const mark = card.querySelector('.exercise-mark');
        mark.textContent = 'Ответ проверен';
        mark.classList.add('is-solved');
        progress.textContent = 'Ответов проверено верно: '+solved.size+' из '+autoCount+'. Письменные работы проверяет учитель.';
        feedback.textContent = 'Ответ верный.';
      } else {
        feedback.textContent = Number.isFinite(actual)
          ? (task.errors?.[actual] ?? task.hint)
          : (task.pi ? 'Проверь запись числа и символ π. Знаменатель дроби должен быть отличен от нуля.' : 'Проверь запись числа. Знаменатель дроби должен быть отличен от нуля.');
      }
    };
  });
}

const units = [...document.querySelectorAll('.lesson-unit')];
const links = [...document.querySelectorAll('.lesson-nav a')];
function showUnit(moveFocus = false) {
  const active = units.find(unit => '#'+unit.id === location.hash) ?? units[0];
  units.forEach(unit => { unit.hidden = unit !== active; });
  links.forEach(link => {
    if (link.hash === '#'+active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  if (moveFocus) {
    const heading = active.querySelector('h2');
    heading.focus({ preventScroll: true });
    document.querySelector('.lesson-nav').scrollIntoView();
  }
}

document.querySelectorAll('[data-model]').forEach(mountModel);
document.querySelectorAll('[data-practice]').forEach(root => {
  const key = root.dataset.practice;
  mountPractice(root, key, circleTasks[key]);
});
window.addEventListener('hashchange', () => showUnit(true));
showUnit();

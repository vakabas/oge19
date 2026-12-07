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
    if (construction) {
      ctx.fillText('A', a[0] - 15, a[1] + 8);
      ctx.fillText('B', b[0] + 5, b[1] + 8);
    }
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
      ['Апофема h', apothem, 'см'],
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

const predictions = {
  circumference: {
    start: 3, end: 96, question: 'У 96-угольника стороны почти сливаются с окружностью. Станет ли его периметр равен её длине?',
    choices: ['Да, длины сравняются', 'Нет, периметр останется меньше'], correct: 1,
    result: 'При R = 4 см разность C − P₉₆ всё ещё около 0,0045 см. Каждая сторона короче своей дуги.'
  },
  arc: {
    start: 90, end: 270, question: 'Дуга в 90° имеет длину 2π см при R = 4 см. Какой будет дуга в 270°?',
    choices: ['4π см', '6π см', '8π см'], correct: 1,
    result: 'В 270° укладываются три угла по 90°. Длина дуги тоже утраивается, с 2π до 6π см.'
  },
  area: {
    start: 4, end: 8, question: 'Если вписать в ту же окружность восьмиугольник вместо квадрата, как изменится его площадь?',
    choices: ['Увеличится', 'Уменьшится', 'Останется прежней'], correct: 0,
    result: 'У квадрата площадь 32 см², у правильного восьмиугольника около 45,2548 см². Между сторонами и окружностью осталось меньше места.'
  },
  sector: {
    start: 90, end: 90, question: 'Оставим угол 90° и увеличим радиус с 4 до 8 см. Во сколько раз вырастут длина дуги и площадь сектора?',
    choices: ['Обе в 2 раза', 'Дуга в 2 раза, площадь в 4', 'Обе в 4 раза'], correct: 1,
    result: 'Угол в обоих случаях составляет четверть оборота. Длина дуги пропорциональна R, а площадь сектора — R².'
  }
};

function radiusComparison(sides) {
  return [4, 6].map(radius => {
    const diameter = 2 * radius;
    const perimeter = diameter * sides * Math.sin(Math.PI / sides);
    return '<figure><canvas width="720" height="540" role="img" aria-label="Окружность диаметром '+diameter+
      ' см и вписанный '+sides+'-угольник"></canvas><figcaption><strong>d'+(radius === 6 ? '′' : '')+' = '+diameter+' см</strong><br>'+
      (radius === 6 ? 'P′ₙ' : 'Pₙ')+' ≈ '+
      lessonNumber(perimeter, 4)+' см<br>'+(radius === 6 ? 'P′ₙ / d′' : 'Pₙ / d')+' ≈ '+lessonNumber(perimeter / diameter, 4)+'</figcaption></figure>';
  }).join('');
}

function mountModel(root) {
  const mode = root.dataset.model;
  const polygon = mode === 'circumference' || mode === 'area';
  const presetValues = polygon ? [3, 4, 8, 16, 32, 96] : [0, 30, 90, 180, 270, 360];
  const prediction = predictions[mode];
  const construction = mode === 'circumference' ? `
    <button type="button" class="construction-toggle" aria-pressed="false">Показать построение</button>
    <p class="construction-note" hidden>OA и OB — радиусы. Высота OM делит сторону AB пополам. В треугольнике OMB угол при O равен 180°/n, поэтому MB = R · sin(180°/n).</p>` : '';
  const comparison = mode === 'circumference' ? `
    <details class="model-comparison"><summary>Сравнить две окружности</summary>
      <p>Оставь одинаковое число сторон. Меняется ли отношение периметра к диаметру?</p>
      <div class="circle-pair"></div>
    </details>` : '';
  root.innerHTML = `
    <div class="model-figure">
      <canvas width="720" height="540" role="img"></canvas>
      ${construction}
      ${mode === 'arc' ? '<p class="exact-arc"></p>' : ''}
    </div>
    <div class="model-controls stack">
      <div class="prediction">
        <p><strong>Сделай прогноз.</strong> ${prediction.question}</p>
        <div class="model-presets">${prediction.choices.map((choice, i) =>
          '<button type="button" data-prediction="'+i+'">'+choice+'</button>').join('')}</div>
        <p class="prediction-result" role="status"></p>
        ${mode === 'sector' ? '<table hidden><caption>Сектор с углом 90°</caption><thead><tr><th>Радиус</th><th>Длина дуги</th><th>Площадь</th></tr></thead><tbody><tr><th>4 см</th><td>2π см</td><td>4π см²</td></tr><tr><th>8 см</th><td>4π см</td><td>16π см²</td></tr></tbody></table>' : ''}
        <button type="button" class="restart" hidden>Вернуться к началу опыта</button>
      </div>
      <div>
        <label for="${mode}-value">${polygon ? 'Число сторон n' : 'Центральный угол α'}<output></output></label>
        <input id="${mode}-value" type="range" min="${polygon ? 3 : 0}" max="${polygon ? 120 : 360}" value="${prediction.start}">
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
  const compare = root.querySelector('.model-comparison');
  const exact = root.querySelector('.exact-arc');
  const feedback = root.querySelector('.prediction-result');
  const table = root.querySelector('table');
  const restart = root.querySelector('.restart');
  const choices = root.querySelectorAll('[data-prediction]');
  function updateComparison() {
    if (!compare?.open) return;
    const pair = compare.querySelector('.circle-pair');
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
  function explore() {
    const atStart = slider.valueAsNumber === prediction.start && radiusSlider.valueAsNumber === 4;
    choices.forEach(button => button.disabled = !atStart);
    restart.hidden = atStart;
    feedback.textContent = '';
    if (table) table.hidden = true;
    update();
  }
  slider.oninput = radiusSlider.oninput = explore;
  root.querySelectorAll('[data-value]').forEach(button => button.onclick = () => {
    slider.value = button.dataset.value;
    explore();
  });
  choices.forEach(button => button.onclick = () => {
    slider.value = prediction.end;
    radiusSlider.value = mode === 'sector' ? 8 : 4;
    explore();
    feedback.textContent = (Number(button.dataset.prediction) === prediction.correct
      ? 'Верно. ' : 'Сверь прогноз с измерением. ')+prediction.result;
    if (table) table.hidden = false;
  });
  restart.onclick = () => {
    slider.value = prediction.start;
    radiusSlider.value = 4;
    explore();
    choices[0].focus();
  };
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

function displayAnswer(task) {
  if (task.choices) return task.choices[task.correct];
  if (!task.pi) return lessonNumber(task.value)+' '+task.unit;
  const [top, bottom] = exactPi(task.value).split('⁄');
  const math = bottom
    ? '<math><mfrac><mtext>'+top+'</mtext><mn>'+bottom+'</mn></mfrac></math>'
    : top;
  return math+' '+task.unit;
}

const lessonRoutes = {
  circumference: [2, 8, 1],
  arc: [2, 8, 1],
  area: [2, 9, 12],
  sector: [2, 8, 1],
  mixed: [3, 4, 14]
};
const routeLabels = ['Прямая задача', 'Обратная задача', 'Объяснение'];

function ringDiagram() {
  return `<details class="solution"><summary>Показать схему</summary>
    <svg class="exercise-diagram" viewBox="0 0 260 195" role="img" aria-label="Четверть кольца между дугами радиусов 6 и 10 см заштрихована. Радиусы образуют прямой угол.">
      <defs><pattern id="ring-lines" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="7" fill="#e3f2ea"/><path d="M0 0V7" stroke="#226c61" stroke-width="2"/></pattern></defs>
      <path d="M52 22 A140 140 0 0 1 192 162 H136 A84 84 0 0 0 52 78 Z" fill="url(#ring-lines)" stroke="#226c61" stroke-width="2"/>
      <path d="M52 22 V162 H192 M52 150 H64 V162" fill="none" stroke="#254877" stroke-width="2"/>
      <path d="M52 162 L111.4 102.6" stroke="#254877" stroke-width="2"/>
      <text x="34" y="179">O</text><text x="69" y="125">6 см</text><text x="100" y="183">10 см</text>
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
      message.textContent = matched ? 'Верно. Теперь укажи, как найти площадь выделенной области.'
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

function mountPractice(root, key, tasks) {
  const solved = new Set();
  const route = lessonRoutes[key];
  root.innerHTML = '<h3>Карточки для практики</h3><label class="route-filter"><input type="checkbox"> Только обязательные карточки</label><p class="practice-progress" role="status"></p><ol>'+
    tasks.map((task, i) => {
      const field = key+'-answer-'+i;
      const inputs = task.choices
        ? '<fieldset><legend>Выбери один вариант</legend><div class="stat-options">'+task.choices.map((choice, j) =>
            '<label><input type="radio" name="answer" value="'+j+'" required><span>'+choice+'</span></label>').join('')+'</div></fieldset>'
        : '<div><label for="'+field+'">'+(task.pi ? 'Точный ответ через π' : 'Числовой ответ')+' ('+task.unit+')</label><p class="muted" id="'+field+'-help">'+
          (task.pi ? 'Без единиц. Можно написать 3π, pi или дробь, например 3π/2.' : 'Введи число без единиц измерения.')+
          '</p><input type="text" name="answer" id="'+field+'" aria-describedby="'+field+'-help" inputmode="'+(task.pi ? 'text' : 'decimal')+'" autocomplete="off" required></div>';
      const role = route.indexOf(i + 1);
      const badge = role < 0 ? '' : '<span class="route-mark">Обязательно · '+routeLabels[role]+'</span>';
      const segment = key === 'mixed' && i === 13;
      const diagram = segment ? segmentPicker() : key === 'mixed' && i === 10 ? ringDiagram() : '';
      const reverse = task.reverse ? '<div><label for="'+field+'-reverse">'+task.reverse.question+'</label>'+
        '<input type="text" inputmode="decimal" id="'+field+'-reverse" name="reverse" required></div>' : '';
      return '<li class="exercise"><details class="sheet"><summary>'+String(i+1)+'. <span class="exercise-title">'+task.title+
        '</span> '+badge+' <span class="exercise-mark"></span></summary><div class="stack">'+diagram+
        '<div class="exercise-work stack"'+(segment ? ' hidden' : '')+'><p>'+task.question+'</p>'+
        '<form class="stack">'+inputs+reverse+'<button class="primary" type="submit">Проверить</button>'+
        '<p class="exercise-feedback flag" role="status"></p></form>'+
        '<details class="solution"><summary>Подсказка</summary><p>'+task.hint+'</p></details>'+
        '<details class="solution"><summary>Решение</summary><p>'+task.solution+'</p><p><strong>Ответ</strong> '+displayAnswer(task)+'.</p>'+(task.reverse ? '<p>'+task.reverse.solution+'</p>' : '')+'</details>'+
        '</div></div></details></li>';
    }).join('')+'</ol>';
  const progress = root.querySelector('.practice-progress');
  const filter = root.querySelector('.route-filter input');
  const cards = root.querySelectorAll('.exercise');
  filter.onchange = () => cards.forEach((card, i) => { card.hidden = filter.checked && !route.includes(i + 1); });
  function updateProgress() {
    const requiredSolved = route.filter(number => solved.has(number - 1)).length;
    progress.textContent = 'Обязательные: '+requiredSolved+' из 3 · Всего решено: '+solved.size+' из '+tasks.length;
  }
  if (key === 'mixed') mountSegment(cards[13]);
  updateProgress();
  root.querySelectorAll('form').forEach((form, i) => {
    const task = tasks[i];
    form.onsubmit = event => {
      event.preventDefault();
      const raw = new FormData(form).get('answer');
      const actual = task.choices ? Number(raw) : parseAnswer(raw, task.pi);
      const correct = task.choices ? actual === task.correct : Math.abs(actual - task.value) < 1e-8;
      const feedback = form.querySelector('.exercise-feedback');
      if (correct && task.reverse && parseAnswer(form.elements.reverse.value, false) !== task.reverse.value) {
        feedback.classList.add('bad');
        feedback.textContent = 'Длина дуги найдена верно. Для обратной задачи раздели новую длину дуги на длину параллели и возьми такую долю от 360°.';
        return;
      }
      feedback.classList.toggle('bad', !correct);
      if (correct) {
        solved.add(i);
        const mark = form.closest('.exercise').querySelector('.exercise-mark');
        mark.textContent = '· Решено';
        mark.classList.add('is-solved');
        updateProgress();
        feedback.textContent = 'Верно.';
      } else {
        feedback.textContent = Number.isFinite(actual)
          ? (task.errors?.[actual] ?? task.hint)
          : 'Проверь формат ответа по примеру над полем.';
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

'use strict';

const tau = 2 * Math.PI;
const modelColors = {
  outline: '#254877', edge: '#226c61', fill: '#e3f2ea',
  guide: '#687e98', accent: '#a64028', highlight: '#f4e3ba'
};

function polygonModel(ctx, x, y, radius, sides, showArea) {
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
    ctx.fillText('h', x + 7, (y + a[1]) / 2);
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

function drawModel(canvas, mode, radius, value) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const x = 180, y = 135, visualRadius = 45 + 8 * radius;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 360, 270);
  ctx.font = '15px system-ui';
  ctx.beginPath();
  ctx.arc(x, y, visualRadius, 0, tau);
  ctx.strokeStyle = modelColors.outline;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (mode === 'circumference' || mode === 'area') {
    polygonModel(ctx, x, y, visualRadius, value, mode === 'area');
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
      ['Периметр P′ₙ при R′ = 6 см', perimeter(6), 'см'],
      ['Pₙ ÷ d и P′ₙ ÷ d′', perimeter(radius)/(2*radius), ''],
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

function mountModel(root) {
  const mode = root.dataset.model;
  const polygon = mode === 'circumference' || mode === 'area';
  const presetValues = polygon ? [3, 4, 8, 16, 32, 96] : [0, 30, 90, 180, 270, 360];
  const instruction = {
    circumference: 'Начни с треугольника и увеличивай число сторон. Сравни периметры и посмотри, к какому числу приближается их отношение к диаметрам.',
    arc: 'Меняй центральный угол. Красная дуга показывает выбранную часть окружности.',
    area: 'Увеличивай число сторон. Следи за площадью и высотой h выделенного треугольника. В таблице показана площадь всего многоугольника, то есть сумма площадей его треугольников.',
    sector: 'Изменяй угол и сравнивай площадь закрашенной части с площадью всего круга.',
  };
  root.innerHTML = `
    <canvas width="720" height="540" role="img"></canvas>
    <div class="model-controls stack">
      <p>${instruction[mode]}</p>
      <div>
        <label for="${mode}-value">${polygon ? 'Число сторон n' : 'Центральный угол α'}<output></output></label>
        <input id="${mode}-value" type="range" min="${polygon ? 3 : 0}" max="${polygon ? 120 : 360}" value="${polygon ? 3 : 90}">
        <div class="model-presets" aria-label="Готовые значения">
          ${presetValues.map(value => '<button type="button" data-value="'+value+'">'+value+(polygon ? '' : '°')+'</button>').join('')}
        </div>
      </div>
      <div>
        <label for="${mode}-radius">Радиус R <output></output></label>
        <input id="${mode}-radius" type="range" min="1" max="10" value="4">
      </div>
      <dl class="model-readings"></dl>
    </div>`;
  const canvas = root.querySelector('canvas');
  const [slider, radiusSlider] = root.querySelectorAll('input');
  const [valueOutput, radiusOutput] = root.querySelectorAll('output');
  const readings = root.querySelector('dl');
  function update() {
    const radius = radiusSlider.valueAsNumber, value = slider.valueAsNumber;
    valueOutput.value = value + (polygon ? '' : '°');
    radiusOutput.value = radius + ' см';
    slider.setAttribute('aria-valuetext', polygon ? String(value) : value+'°');
    radiusSlider.setAttribute('aria-valuetext', radius+' см');
    drawModel(canvas, mode, radius, value);
    canvas.setAttribute('aria-label', polygon
      ? 'Окружность радиуса '+radius+' см и вписанный правильный многоугольник, число сторон '+value
      : 'Окружность радиуса '+radius+' см, центральный угол '+value+'°');
    readings.innerHTML = modelReadings(mode, radius, value).map(([label, amount, unit], i) =>
      '<div'+(i === 0 ? ' class="key-reading"' : '')+'><dt>'+label+'</dt><dd>'+
      lessonNumber(amount, 4)+(unit ? ' '+unit : '')+'</dd></div>').join('');
  }
  slider.oninput = update;
  radiusSlider.oninput = update;
  root.querySelectorAll('[data-value]').forEach(button => button.onclick = () => {
    slider.value = button.dataset.value;
    update();
  });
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

function mountPractice(root, key, tasks) {
  const solved = new Set();
  root.innerHTML = '<h3>Карточки для практики</h3><p class="practice-progress" role="status"></p><ol>'+
    tasks.map((task, i) => {
      const field = key+'-answer-'+i;
      const inputs = task.choices
        ? '<fieldset><legend>Выбери один вариант</legend><div class="stat-options">'+task.choices.map((choice, j) =>
            '<label><input type="radio" name="answer" value="'+j+'" required><span>'+choice+'</span></label>').join('')+'</div></fieldset>'
        : '<div><label for="'+field+'">'+(task.pi ? 'Точный ответ через π' : 'Числовой ответ')+' ('+task.unit+')</label><p class="muted" id="'+field+'-help">'+
          (task.pi ? 'Без единиц. Можно написать 3π, pi или дробь, например 3π/2.' : 'Введи число без единиц измерения.')+
          '</p><input type="text" name="answer" id="'+field+'" aria-describedby="'+field+'-help" inputmode="'+(task.pi ? 'text' : 'decimal')+'" autocomplete="off" required></div>';
      return '<li class="exercise"><details class="sheet"><summary>'+String(i+1)+'. <span class="exercise-title">'+task.title+
        '</span> <span class="exercise-mark"></span></summary><div class="stack"><p>'+task.question+'</p>'+
        '<form class="stack">'+inputs+'<button class="primary" type="submit">Проверить</button>'+
        '<p class="exercise-feedback flag" role="status"></p></form>'+
        '<details class="solution"><summary>Подсказка</summary><p>'+task.hint+'</p></details>'+
        '<details class="solution"><summary>Решение</summary><p>'+task.solution+'</p><p><strong>Ответ</strong> '+displayAnswer(task)+'.</p></details>'+
        '</div></details></li>';
    }).join('')+'</ol>';
  const progress = root.querySelector('.practice-progress');
  function updateProgress() { progress.textContent = 'Решено: '+solved.size+' из '+tasks.length; }
  updateProgress();
  root.querySelectorAll('form').forEach((form, i) => {
    const task = tasks[i];
    form.onsubmit = event => {
      event.preventDefault();
      const raw = new FormData(form).get('answer');
      const actual = task.choices ? Number(raw) : parseAnswer(raw, task.pi);
      const correct = task.choices ? actual === task.correct : Math.abs(actual - task.value) < 1e-8;
      const feedback = form.querySelector('.exercise-feedback');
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
          ? 'Пока неверно. Проверь вычисления или открой подсказку.'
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

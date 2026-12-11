const svg = (height, title, body) => `
  <svg class="task-diagram" role="img" aria-label="${title}" viewBox="0 0 400 ${height}">
    ${body}
  </svg>`;
const text = (x, y, label) => `<text x="${x}" y="${y}">${label}</text>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#126153"/>`;

function numberLine({ points, ticks }) {
  const x = fraction => 28 + fraction * 334;
  const labels = ticks.map((label, i) => {
    const pos = x(i / (ticks.length - 1));
    return `<path d="M${pos} 34v12" stroke="currentColor"/>` + text(pos, 65, label);
  });
  const marks = Object.entries(points).map(([name, value]) => {
    const pos = x(value);
    return /^−?\d+$/.test(name)
      ? `<path d="M${pos} 34v12" stroke="currentColor"/>` + text(pos, 65, name)
      : dot(pos, 40) + text(pos, 25, name);
  });
  return svg(78, 'Координатная прямая', `
    <path d="M6 40H392l-10-4v8l10-4" stroke="currentColor" fill="currentColor" stroke-width="2"/>
    ${labels.join('')}${marks.join('')}`);
}

function euler(id) {
  // Left only, intersection, right only, outside both sets.
  const values = {
    19: [[85,85],[115,60],[111,111],[185,77],[210,103],[278,65],[311,84],[261,101],[291,115],[356,28]]
      .map(([x,y]) => dot(x,y)).join(''),
    20: text(107, 92, 18) + text(200, 92, 6) + text(293, 92, 12) + text(52, 27, 24),
    77: text(107, 92, '0,3') + text(200, 92, '0,1') + text(293, 92, '0,2') + text(52, 27, '0,4'),
    78: [[91,69,'0,2'],[91,106,'0,1'],[179,74,'0,1'],[179,104,'0,3'],
         [267,70,'0,05'],[267,106,'0,1'],[219,20,'0,05'],[245,158,'0,1']]
      .map(([x,y,p]) => dot(x,y) + text(x+28,y+5,p)).join('')
  };
  return svg(178, 'Диаграмма Эйлера для событий A и B', `
    <rect x="2" y="2" width="396" height="174" rx="4" fill="none" stroke="currentColor"/>
    <ellipse cx="145" cy="87" rx="105" ry="56" fill="#ed967233" stroke="#98421f"/>
    <ellipse cx="255" cy="87" rx="105" ry="56" fill="#5ac4ac33" stroke="#126153"/>
    ${text(23,92,'A')}${text(377,92,'B')}${values[id]}`);
}

function tree([p,q,r]) {
  const probability = n => n.toFixed(2).replace(/0$/, '').replace('.', ',');
  const fork = (x,y,width,a,b,t) => `
    <path d="M${x-width} ${y+73}L${x} ${y}l${width} 73" fill="none" stroke="currentColor"/>
    ${text(x-width/2-24,y+34,probability(t))}${text(x+width/2+24,y+34,probability(1-t))}
    ${text(x-width,y+92,a)}${text(x+width,y+92,b)}`;
  return svg(230, 'Дерево случайного опыта', text(200,18,'S') +
    fork(200,25,100,'A','Ā',p) + fork(100,125,50,'B','B̄',q) + fork(300,125,50,'B','B̄',r));
}

export function diagram(task) {
  if (task.axis) return numberLine(task.axis);
  if (task.venn) return euler(task.venn);
  if (task.tree) return tree(task.tree);
  return '';
}

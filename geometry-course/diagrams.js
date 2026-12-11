// Vertex coordinates, original edges, construction lines, caption.
const trapezoid = { A:[24,136], B:[84,66], C:[164,66], D:[244,136] };
const diagrams = {
  trapezoid: [
    [{...trapezoid, H:[84,136], F:[164,136]}, 'ABCDA', 'BH CF',
      'Две высоты. Если углы A и D острые, H и F лежат внутри AD. Тогда HF = BC, а AH + FD = AD − BC. При тупом угле одно основание высоты выйдет за пределы AD.'],
    [{...trapezoid, E:[104,136]}, 'ABCDA', 'CE',
      'Разность оснований. Проведи CE ∥ AB. В параллелограмме ABCE имеем AE = BC и CE = AB. В треугольнике ECD известны обе боковые стороны трапеции и ED = AD − BC.'],
    [{A:[24,136], B:[84,76], C:[164,76], D:[244,136], K:[118.29,41.71]}, 'ABCDA', 'BKC',
      'Отношение оснований. Продли AB и DC до K. Из BC ∥ AD следует подобие треугольников KBC и KAD. При AD = 10 и BC = 2 длины отличаются в 5 раз, а площади в 25 раз.'],
    [{A:[20,136], B:[65,26], C:[130,26], D:[175,136], E:[240,136]}, 'ABCDA AC BD', 'CE DE',
      'Сумма оснований. Проведи CE ∥ BD. В треугольнике ACE основание AE = AD + BC. Высота у него та же, что у трапеции, поэтому площади равны.']
  ],
  construction: [
    [{A:[116,28], B:[71,136], C:[197,136], H:[116,136]}, 'ABCA', 'AH',
      'У треугольников ABH и ACH общий катет AH.']
  ],
  radii: [
    [{A:[62,136], B:[206,136], O:[62,88], P:[206,28], H:[206,88]}, 'AB OP', 'OA PB OH',
      'Радиусы OA и PB перпендикулярны касательной AB. Отрезок OH отделяет от PB часть, равную OA.']
  ],
  median: [
    [{A:[36,28], B:[36,136], C:[180,28], M:[108,82], K:[180,136]}, 'ABCA AM', 'MK BK KC',
      'Продолжение AM до K превращает медиану в половину диагонали AK.']
  ],
  cases: [
    [{A:[134,58], B:[30,136], H:[134,136], C:[238,136]}, 'ABCA', 'AH',
      'H между B и C. Вычитаем BH из BC.'],
    [{A:[32,85], H:[32,136], B:[100,136], C:[236,136]}, 'ABCA', 'AH HB',
      'H за точкой B. Складываем BH и BC.']
  ],
  similarity: [
    [{A:[170.5,28.34], B:[89,136], C:[179,136], D:[125,136], E:[121.6,92.94]}, 'ABCA', 'DE',
      'Отрезок DE параллелен AC. Вершина B остаётся общей.']
  ]
};

export function figures(id) {
  const grid = document.createElement('div');
  grid.className = 'course-figures';
  for (const [points, edges, extra, caption] of diagrams[id] ?? []) {
    const figure = document.createElement('figure');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 268 166');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', caption);
    function draw(tag, attrs) {
      const node = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      svg.append(node);
      return node;
    }
    for (const paths of [edges, extra]) {
      for (const path of paths.split(' ')) {
        const d = 'M' + [...path].map(key => points[key].join(',')).join(' L');
        draw('path', { d, fill:'none', stroke: paths === extra ? 'var(--blue)' : 'currentColor',
          'stroke-width': paths === extra ? 3 : 1.8 });
      }
    }
    for (const [key, [x, y]] of Object.entries(points)) {
      draw('circle', {cx:x, cy:y, r:2.7});
      const offset = key === 'M' ? 22 : key === 'H' && id === 'radii' ? 12 : 0;
      draw('text', {x:x + offset, y:y === 136 ? y + 19 : y - 9, 'text-anchor':'middle'}).textContent = key;
    }
    const label = document.createElement('figcaption');
    label.textContent = caption;
    figure.append(svg, label);
    grid.append(figure);
  }
  return grid;
}

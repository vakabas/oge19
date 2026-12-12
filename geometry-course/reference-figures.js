// One coordinate system for all drawings. Angles are measured clockwise in SVG.
const blue = 'var(--blue)';
const green = '#08745b';

function drawing(caption, paint) {
  const figure = document.createElement('figure');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 280 190');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', caption);
  function add(tag, attrs, color = 'currentColor') {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.setAttribute('stroke', color);
    svg.append(node);
    return node;
  }
  function line(points, color) {
    add('polyline', {points:points.join(' ')}, color);
  }
  function circle(x,y,r,color) {
    add('circle',{cx:x,cy:y,r},color);
  }
  function labels(...items) {
    for (const [text,x,y] of items) {
      add('text',{x,y:y+5},'none').textContent = text;
    }
  }
  function dot(x,y) {
    add('circle',{cx:x,cy:y,r:2.7,fill:'currentColor'},'none');
  }
  function arc(x,y,r,start,end,color=green) {
    const point = deg => [x+r*Math.cos(deg*Math.PI/180),y+r*Math.sin(deg*Math.PI/180)];
    add('path',{d:'M'+point(start)+' A'+r+' '+r+' 0 0 1 '+point(end)},color);
  }
  function tick([x,y],[u,v],count=1) {
    const scale = 1/Math.hypot(u-x,v-y);
    const a = (u-x)*scale, b = (v-y)*scale;
    for (let i=0; i<count; i++) {
      const t = 5*(i-(count-1)/2);
      const h = (x+u)/2+t*a, k = (y+v)/2+t*b;
      line([[h-5*b,k+5*a],[h+5*b,k-5*a]],green);
    }
  }
  paint({line,circle,labels,dot,arc,tick});
  const label = document.createElement('figcaption');
  label.textContent = caption;
  figure.append(svg,label);
  return figure;
}

function triangle(kind) {
  return ({line,labels,arc,tick}) => {
    const A=[108,28], B=[35,148], C=[245,148];
    line([A,B,C,A]);
    labels(['A',108,13],['B',22,154],['C',257,154],['c',57,83],['b',191,82]);
    if (kind === 'bisector') {
      const D=[35+210*Math.hypot(73,120)/(Math.hypot(73,120)+Math.hypot(137,120)),148];
      line([A,D],blue);
      arc(...A,24,41.21,81.24);
      arc(...A,24,81.24,121.31);
      labels(['D',126,164],['m',80,163],['n',184,163]);
    } else {
      labels(['a',140,kind==='median'?178:164]);
      if (kind==='median') {
        const M=[140,148];
        line([A,M],blue);
        tick(B,M); tick(M,C);
        labels(['M',140,160],['mₐ',103,96]);
      } else if (kind==='area') {
        line([A,[108,148]],blue);
        line([[108,137],[119,137],[119,148]],green);
        arc(...C,32,180,221.21);
        labels(['hₐ',124,94],['γ',199,131]);
      } else {
        arc(...A,22,41.21,121.31);
        if (kind==='sines') {
          arc(...B,22,301.31,360,blue);
          arc(...C,24,180,221.21,'#985005');
        }
      }
    }
  };
}

function rightTriangle(median) {
  return ({line,labels,circle,dot}) => {
    const A=[80,140], B=[200,50], C=[80,50], M=[140,95];
    if (median) circle(...M,75,green);
    line([A,B,C,A]);
    line([[80,61],[91,61],[91,50]],green);
    if (median) {
      line([C,M],blue); dot(...M);
      labels(['M',157,105],['A',67,153],['B',214,42],['C',66,41]);
    } else {
      line([A,B],blue);
      labels(['a',140,34],['b',65,95],['c',154,106],['C',64,36]);
    }
  };
}

function circumcircle({line,circle,dot,labels}) {
  circle(140,95,71);
  line([[140,24],[83.2,137.6],[196.8,137.6],[140,24]]);
  line([[83.2,137.6],[140,95],[196.8,137.6]],blue);
  line([[140,24],[140,95]],blue);
  dot(140,95);
  labels(['A',140,10],['B',70,146],['C',210,146],['O',154,90],['R',128,67],['a',140,151]);
}

function pair(similar) {
  return ({line,labels,tick,arc}) => {
    for (const [x,k,names] of [[21,1,'ABC'],[159,similar ? .7 : 1,'DEF']]) {
      const A=[x,142], B=[x+32*k,142-100*k], C=[x+100*k,142];
      line([A,B,C,A]);
      arc(...A,16,-72.26,0);
      if (similar) { arc(...C,16,180,235.78); arc(...C,20,180,235.78); }
      else { tick(A,B); tick(A,C,2); }
      labels([names[0],x-6,157],[names[1],B[0],B[1]-14],[names[2],C[0]+3,157]);
    }
  };
}

const figures = {
  area: ['Высота hₐ опущена на сторону a. Угол γ заключён между a и b.',triangle('area')],
  parallelogramArea: ['Параллелограмм. Высота h перпендикулярна основанию a.',({line,arc,labels})=>{
    line([[24,145],[84,45],[256,45],[196,145],[24,145]]);
    line([[84,45],[84,145]],blue);
    line([[84,134],[95,134],[95,145]],green);
    arc(24,145,24,-59,0);
    labels(['a',112,162],['b',39,90],['γ',57,126],['h',98,95]);
  }],
  trapezoidArea: ['Трапеция. Высота h равна расстоянию между основаниями a и b.',({line,labels})=>{
    line([[24,145],[84,45],[184,45],[256,145],[24,145]]);
    line([[84,45],[84,145]],blue);
    line([[84,134],[95,134],[95,145]],green);
    labels(['a',140,162],['b',134,30],['h',98,95]);
  }],
  rhombus: ['Ромб. Диагонали d₁ и d₂ перпендикулярны.',({line,labels})=>{
    line([[30,95],[140,26],[250,95],[140,164],[30,95]]);
    line([[30,95],[250,95]],blue); line([[140,26],[140,164]],blue);
    line([[140,84],[151,84],[151,95]],green);
    labels(['d₁',84,108],['d₂',125,61]);
  }],
  diagonals: ['Угол φ отмечен в точке пересечения диагоналей.',({line,labels,arc})=>{
    line([[30,150],[86,30],[250,40],[194,150],[30,150]]);
    line([[30,150],[250,40]],blue); line([[86,30],[194,150]],blue);
    arc(143.1,93.45,24,-26.565,48.01);
    labels(['φ',182,101],['d₁',74,114],['d₂',127,52]);
  }],
  bisector: ['AD делит угол A пополам. BD = m, DC = n, BC = a.',triangle('bisector')],
  median: ['AM — медиана к стороне a. Засечки показывают, что BM = MC.',triangle('median')],
  supplementary: ['Смежные углы в сумме дают 180°. Их синусы равны.',({line,labels,arc})=>{
    line([[20,130],[260,130]]); line([[140,130],[208,28]],blue);
    arc(140,130,30,-56.31,0); arc(140,130,37,180,303.69,blue);
    labels(['α',187,105],['180° − α',91,65]);
  }],
  congruent: ['AB = DE, AC = DF, ∠A = ∠D. Треугольники равны по двум сторонам и углу между ними.',pair(false)],
  similar: ['△ABC ∼ △DEF. Вершинам A, B и C соответствуют D, E и F.',pair(true)],
  isosceles: ['AB = AC. Медиана AM перпендикулярна BC и делит угол A пополам.',({line,labels,tick,arc})=>{
    const A=[140,26], B=[38,149], C=[242,149];
    line([A,B,C,A]); tick(A,B); tick(A,C);
    line([A,[140,149]],blue); line([[140,138],[151,138],[151,149]],green);
    arc(...B,22,-50.33,0); arc(...C,22,180,230.33);
    labels(['A',140,12],['B',28,160],['C',252,160],['M',140,160]);
  }],
  parallels: ['При a ∥ b накрест лежащие углы 1 и 2 равны.',({line,labels,arc})=>{
    line([[26,55],[248,55]]); line([[26,135],[248,135]]);
    line([[72,180],[200,10]],blue);
    arc(166.12,55,22,126.98,180); arc(105.88,135,22,-53.02,0);
    labels(['a',260,55],['b',260,135],['1',134,71],['2',138,119]);
  }],
  parallelogram: ['Диагонали пересекаются в O. AO = OC и BO = OD.',({line,labels,tick})=>{
    const A=[24,145], B=[84,45], C=[256,45], D=[196,145], O=[140,95];
    line([A,B,C,D,A]); line([A,C],blue); line([B,D],blue);
    tick(A,O); tick(O,C); tick(B,O,2); tick(O,D,2);
    labels(['A',20,160],['B',80,30],['C',260,30],['D',200,160],['O',146,76]);
  }],
  right: ['Сторона c лежит напротив прямого угла C. Стороны a и b — катеты.',rightTriangle(false)],
  hypotenuse: ['M — центр описанной окружности. AM = BM = CM.',rightTriangle(true)],
  tangent: ['Радиус OT образует прямой угол с касательной в точке T.',({line,circle,labels,dot})=>{
    circle(140,90,65); dot(140,90);
    line([[26,155],[254,155]]); line([[140,90],[140,155]],blue);
    line([[140,144],[151,144],[151,155]],green);
    labels(['O',140,75],['T',140,170]);
  }],
  tangents: ['OA ⟂ PA и OB ⟂ PB. У прямоугольных треугольников общая гипотенуза OP.',({line,circle,labels,tick})=>{
    const P=[25,95], O=[175,95], A=[151,40.01], B=[151,149.99];
    circle(...O,60); line([A,P,B]); line([A,O,B],blue); line([P,O],green);
    tick(P,A); tick(P,B);
    labels(['A',146,23],['B',146,167],['P',13,95],['O',189,95]);
  }],
  tangentSecant: ['PA — внешняя часть секущей. В произведение входит и весь отрезок PB.',({line,circle,labels,dot})=>{
    const P=[25,95], A=[115,95], B=[235,95], T=[151,40.01];
    circle(175,95,60); line([P,B]); line([P,T],blue); line([P,A],green);
    dot(...A); dot(...B);
    labels(['P',15,107],['T',145,24],['A',104,109],['B',247,105]);
  }],
  secants: ['Зелёным выделены внешние части PA и PC. Полные отрезки идут от P до B и D.',({line,circle,labels,dot})=>{
    const P=[25,95];
    circle(175,95,65);
    for (const sign of [-1,1]) {
      // Intersections with y − 95 = ±0.3(x − 25).
      const dx = Math.sqrt(150**2 - 1.09*(150**2-65**2));
      const [A,B] = [-dx,dx].map(d=>{
        const t=(150+d)/1.09;
        return [25+t,95+sign*.3*t];
      });
      line([P,B],blue); line([P,A],green); dot(...A); dot(...B);
      labels([sign<0?'A':'C',A[0]-12,A[1]+sign*13],[sign<0?'B':'D',B[0]+10,B[1]+sign*12]);
    }
    labels(['P',13,95]);
  }],
  external: ['Внешнее касание. T лежит между центрами, поэтому O₁O₂ = R + r.',({line,circle,dot,labels})=>{
    circle(93,95,65); circle(198,95,40);
    line([[93,95],[158,95]],blue); line([[158,95],[198,95]],green);
    dot(93,95); dot(198,95); dot(158,95);
    labels(['O₁',77,95],['O₂',214,95],['T',138,116],['R',124,81],['r',179,81]);
  }],
  internal: ['Внутреннее касание. При R > r центр O₂ лежит между O₁ и T, поэтому O₁O₂ = R − r.',({line,circle,dot,labels})=>{
    circle(130,95,75); circle(175,95,30);
    line([[130,95],[175,95]],blue); line([[175,95],[205,95]],green);
    dot(130,95); dot(175,95); dot(205,95);
    labels(['O₁',115,95],['O₂',175,111],['T',218,95],['r',188,82]);
  }],
  inscribed: ['Зелёная дуга AB не содержит вершину C. Её угловая мера вдвое больше угла ACB.',({line,circle,arc,labels})=>{
    circle(140,95,70);
    line([[84,137],[140,25],[196,137]],blue);
    arc(140,95,70,36.87,143.13); arc(140,25,24,63.435,116.565);
    labels(['A',71,147],['B',209,147],['C',140,11]);
  }],
  sameArc: ['C и D по одну сторону хорды AB. Углы ACB и ADB опираются на одну дугу AB.',({line,circle,arc,labels})=>{
    const A=[84,137], B=[196,137];
    circle(140,95,70); line([A,B]); line([A,[98,39],B],blue); line([A,[182,39],B],blue);
    arc(140,95,70,36.87,143.13);
    labels(['A',71,147],['B',209,147],['C',89,25],['D',191,25]);
  }],
  chord: ['OM ⟂ AB. Засечки показывают, что AM = MB.',({line,circle,tick,dot,labels})=>{
    const A=[80,140], M=[140,140], B=[200,140];
    circle(140,95,75); line([A,B]); line([[140,95],M],blue); dot(140,95);
    tick(A,M); tick(M,B); line([[140,130],[150,130],[150,140]],green);
    labels(['A',65,147],['B',215,147],['M',140,154],['O',140,80]);
  }],
  exterior: ['Сторона BC продолжена за C. Внешний угол ACD равен сумме углов A и B.',({line,arc,labels})=>{
    line([[30,148],[112,32],[188,148],[30,148]]); line([[188,148],[254,148]],blue);
    arc(188,148,25,236.77,360,blue); arc(30,148,23,-54.74,0); arc(112,32,21,56.77,125.26); arc(112,32,25,56.77,125.26);
    labels(['A',112,16],['B',24,163],['C',188,163],['D',254,163]);
  }],
  cosine: ['Угол A заключён между сторонами b и c. Напротив него лежит сторона a.',triangle('cosine')],
  sine: ['Сторона a лежит напротив A, сторона b — напротив B, сторона c — напротив C.',triangle('sines')],
  extended: ['Хорда BC имеет длину a. Радиус R проведён из центра O описанной окружности.',circumcircle],
  circumscribed: ['Вершины A, B и C лежат на окружности. OA = OB = OC = R.',circumcircle],
  incircle: ['Радиусы из центра I к точкам касания перпендикулярны сторонам треугольника.',({line,circle,labels,dot})=>{
    line([[44,150],[140,22],[236,150],[44,150]]);
    circle(140,102,48,green);
    line([[101.6,73.2],[140,102],[178.4,73.2]],blue); line([[140,102],[140,150]],blue);
    line([[140,141],[149,141],[149,150]],green); dot(140,102);
    labels(['I',128,112],['r',151,123],['A',140,10],['B',33,158],['C',247,158]);
  }]
};

export function referenceFigures(keys) {
  const block = document.createElement('div');
  block.className = 'reference-figures';
  for (const key of keys) block.append(drawing(...figures[key]));
  return block;
}

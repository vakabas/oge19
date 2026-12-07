'use strict';

const creditTopics = [
  'Область определения', 'Область значений', 'Нули функции',
  'Возрастание и убывание', 'Наименьшее и наибольшее значения',
  'Знакопостоянство', 'График'
];

const creditFamilies = {
  line: {
    title: 'Линейная функция', formula: 'y = kx + b',
    keys: [
      'D(f) = ℝ при любых k и b.',
      'При k ≠ 0 область значений ℝ. При k = 0 область значений {b}.',
      'При k ≠ 0 единственный нуль x₀ = −b/k. При k = 0 и b ≠ 0 нулей нет. При k = b = 0 любое x — нуль.',
      'При k > 0 функция возрастает на ℝ. При k < 0 убывает на ℝ. При k = 0 функция постоянна.',
      'При k ≠ 0 наименьшего и наибольшего значений нет. При k = 0 оба значения равны b и достигаются при любом x.',
      'При k > 0 функция отрицательна левее x₀ и положительна правее. При k < 0 знаки меняются местами. При k = 0 знак всюду совпадает со знаком b.',
      'Прямая пересекает Oy в (0; b). При k ≠ 0 она пересекает Ox в (x₀; 0). При k = 0 прямая горизонтальная, при b = 0 она совпадает с Ox. На эскизах проверь все сочетания знаков k и b, включая ноль.'
    ]
  },
  quad: {
    title: 'Квадратичная функция', formula: 'y = ax² + bx + c, a ≠ 0',
    keys: [
      'D(f) = ℝ.',
      'Пусть m = −b/(2a), n = f(m). При a > 0 область значений [n; +∞), при a < 0 — (−∞; n].',
      'D = b² − 4ac. При D > 0 два нуля x₁ < x₂, их находим по формуле (−b ± √D)/(2a). При D = 0 один нуль m = −b/(2a). При D < 0 нулей нет.',
      'При a > 0 функция убывает на (−∞; m] и возрастает на [m; +∞). При a < 0 — возрастает на (−∞; m] и убывает на [m; +∞). Здесь m = −b/(2a).',
      'При a > 0 есть минимум n = f(m) при x = m. Максимума нет. При a < 0 есть максимум n при x = m. Минимума нет.',
      'При D > 0 вне корней знак совпадает со знаком a, между корнями — противоположный. При D = 0 знак совпадает со знаком a на (−∞; m) и (m; +∞), в вершине значение нулевое. При D < 0 знак совпадает со знаком a на ℝ.',
      'Парабола с вершиной (m; n), осью x = m и пересечением Oy в (0; c). Ветви вверх при a > 0, вниз при a < 0. Нарисуй по три эскиза для каждого направления ветвей: два пересечения с Ox, касание и отсутствие общих точек.'
    ]
  },
  cube: {
    title: 'Кубическая функция', formula: 'y = x³',
    keys: [
      'D(f) = ℝ.', 'E(f) = ℝ.', 'Единственный нуль x = 0.',
      'Возрастает на ℝ. Промежутков убывания нет.',
      'Наименьшего и наибольшего значений нет.',
      'Положительна на (0; +∞), отрицательна на (−∞; 0).',
      'Кубическая парабола проходит через (−1; −1), (0; 0), (1; 1) и симметрична относительно начала координат. Подпиши Ox и Oy.'
    ]
  },
  hyp: {
    title: 'Обратная пропорциональность', formula: 'y = k/x, k ≠ 0',
    keys: [
      'D(f) = (−∞; 0) ∪ (0; +∞). Знаменатель не равен нулю.',
      'E(f) = (−∞; 0) ∪ (0; +∞). При k ≠ 0 дробь не может равняться нулю.',
      'Нулей нет.',
      'При k > 0 убывает на каждом из промежутков (−∞; 0) и (0; +∞). При k < 0 возрастает на каждом из них. Указывай два промежутка по отдельности.',
      'Наименьшего и наибольшего значений нет.',
      'При k > 0 положительна на (0; +∞), отрицательна на (−∞; 0). При k < 0 — наоборот.',
      'При k > 0 ветви гиперболы в I и III четвертях, при k < 0 — во II и IV. Нарисуй оба случая. Ветви приближаются к осям и не пересекают их.'
    ]
  },
  root: {
    title: 'Функция квадратного корня', formula: 'y = √x',
    keys: [
      'D(f) = [0; +∞). Подкоренное выражение неотрицательно.',
      'E(f) = [0; +∞). Квадратный корень неотрицателен.',
      'Единственный нуль x = 0.',
      'Возрастает на [0; +∞). Промежутков убывания нет.',
      'Наименьшее значение 0 при x = 0. Наибольшего значения нет.',
      'Положительна на (0; +∞). Отрицательных значений нет.',
      'График начинается в (0; 0), идёт вправо и вверх через (1; 1), (4; 2), (9; 3). Это верхняя ветвь параболы x = y². Подпиши оси.'
    ]
  }
};

// Конкретные примеры составлены по случаям из зачёта. Последний пункт проверяется выбором графика.
const real = 'ℝ';
const noZero = '(−∞; 0) ∪ (0; +∞)';
const nonnegative = '[0; +∞)';
const positive = '(0; +∞)';
const negative = '(−∞; 0)';
const none = 'Нет';
const neither = 'Нет ни минимума, ни максимума';
const upAll = 'Возрастает на ℝ';
const downAll = 'Убывает на ℝ';
const signPair = (p,n)=>'(+): '+p+' | (−): '+n;
const half = (m,up)=>{
  const left='(−∞; '+m+']',right='['+m+'; +∞)';
  return 'Возрастает на '+(up?right:left)+', убывает на '+(up?left:right);
};
const creditCases = [
  {id:'line-up',family:'line',formula:'y = x − 2',shape:[1,-2],graph:['line-down','line-low'],
   values:[real,real,'x = 2',upAll,neither,signPair('(2; +∞)','(−∞; 2)')]},
  {id:'line-down',family:'line',formula:'y = −x + 2',shape:[-1,2],graph:['line-up','line-high'],
   values:[real,real,'x = 2',downAll,neither,signPair('(−∞; 2)','(2; +∞)')]},
  {id:'line-zero',family:'line',formula:'y = 0',shape:[0,0],graph:['line-low','line-high'],
   values:[real,'{0}','Любое x ∈ ℝ','Постоянна', 'Минимум и максимум 0 при любом x',signPair(none,none)]},
  {id:'line-high',family:'line',formula:'y = 2',shape:[0,2],graph:['line-zero','line-low'],
   values:[real,'{2}','Нет нулей','Постоянна','Минимум и максимум 2 при любом x',signPair(real,none)]},
  {id:'line-low',family:'line',formula:'y = −2',shape:[0,-2],graph:['line-zero','line-high'],
   values:[real,'{−2}','Нет нулей','Постоянна','Минимум и максимум −2 при любом x',signPair(none,real)]},
  {id:'quad-up-two',family:'quad',formula:'y = x² − 2x',shape:[1,1,-1],graph:['quad-up-touch','quad-down-two'],
   values:[real,'[−1; +∞)','x = 0 и x = 2',half(1,true),'Минимум −1 при x = 1. Максимума нет.',signPair('(−∞; 0) ∪ (2; +∞)','(0; 2)')]},
  {id:'quad-up-touch',family:'quad',formula:'y = x² − 2x + 1',shape:[1,1,0],graph:['quad-up-none','quad-down-touch'],
   values:[real,nonnegative,'x = 1',half(1,true),'Минимум 0 при x = 1. Максимума нет.',signPair('(−∞; 1) ∪ (1; +∞)',none)]},
  {id:'quad-up-none',family:'quad',formula:'y = x² − 2x + 2',shape:[1,1,1],graph:['quad-up-touch','quad-down-none'],
   values:[real,'[1; +∞)','Нет нулей',half(1,true),'Минимум 1 при x = 1. Максимума нет.',signPair(real,none)]},
  {id:'quad-down-two',family:'quad',formula:'y = −x² + 2x',shape:[-1,1,1],graph:['quad-up-two','quad-down-touch'],
   values:[real,'(−∞; 1]','x = 0 и x = 2',half(1,false),'Максимум 1 при x = 1. Минимума нет.',signPair('(0; 2)','(−∞; 0) ∪ (2; +∞)')]},
  {id:'quad-down-touch',family:'quad',formula:'y = −x² + 2x − 1',shape:[-1,1,0],graph:['quad-up-touch','quad-down-none'],
   values:[real,'(−∞; 0]','x = 1',half(1,false),'Максимум 0 при x = 1. Минимума нет.',signPair(none,'(−∞; 1) ∪ (1; +∞)')]},
  {id:'quad-down-none',family:'quad',formula:'y = −x² + 2x − 2',shape:[-1,1,-1],graph:['quad-down-touch','quad-up-none'],
   values:[real,'(−∞; −1]','Нет нулей',half(1,false),'Максимум −1 при x = 1. Минимума нет.',signPair(none,real)]},
  {id:'cube',family:'cube',formula:'y = x³',shape:[],graph:['root','line-up'],
   values:[real,real,'x = 0',upAll,neither,signPair(positive,negative)]},
  {id:'hyp-pos',family:'hyp',formula:'y = 2/x',shape:[2],graph:['hyp-neg','quad-up-two'],
   values:[noZero,noZero,'Нет нулей','Убывает на каждом из (−∞; 0) и (0; +∞)',neither,signPair(positive,negative)]},
  {id:'hyp-neg',family:'hyp',formula:'y = −2/x',shape:[-2],graph:['hyp-pos','quad-down-two'],
   values:[noZero,noZero,'Нет нулей','Возрастает на каждом из (−∞; 0) и (0; +∞)',neither,signPair(negative,positive)]},
  {id:'root',family:'root',formula:'y = √x',shape:[],graph:['cube','quad-up-touch'],
   values:[nonnegative,nonnegative,'x = 0','Возрастает на [0; +∞)','Минимум 0 при x = 0. Максимума нет.',signPair(positive,none)]}
];

const creditDistractors = [
  [real,noZero,nonnegative,positive],
  [real,noZero,nonnegative,'(−∞; 0]','{0}','{2}','{−2}'],
  ['Нет нулей','x = 0','x = 1','x = 2','Любое x ∈ ℝ','x = 0 и x = 2'],
  [upAll,downAll,'Постоянна',half(1,true),half(1,false),'Возрастает на [0; +∞)','Убывает на каждом из (−∞; 0) и (0; +∞)','Возрастает на каждом из (−∞; 0) и (0; +∞)'],
  [neither,'Минимум 0 при x = 0. Максимума нет.','Максимум 0 при x = 0. Минимума нет.','Минимум и максимум 0 при любом x'],
  [signPair(positive,negative),signPair(negative,positive),signPair(positive,none),signPair(real,none),signPair(none,real),signPair(none,none)]
];
const creditPrompts = [
  'При каких x выражение определено?', 'Какие значения может принимать y?',
  'При каких x выполнено f(x) = 0?', 'Где функция возрастает, а где убывает?',
  'Какие крайние значения существуют и при каких x они достигаются?',
  'На каких промежутках функция положительна и на каких отрицательна?',
  'Сначала набросай график на бумаге, затем выбери подходящий.'
];

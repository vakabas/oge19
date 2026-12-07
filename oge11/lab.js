'use strict';
// Each mission asks for a prediction or calculation before opening the controls.
const families={
  line:{title:'Линейная функция',model:'y = kx + b',theory:'При x = 0 получаем y = b. Прямая пересекает ось Oy в точке (0; b). При шаге на 1 вправо значение y меняется на k. Чем больше |k|, тем круче прямая. По двум точкам k находят как отношение изменения y к изменению x.'},
  parabola:{title:'Квадратичная функция',model:'y = a(x − h)² + d',theory:'При a ≠ 0 вершина параболы имеет координаты (h; d), ось симметрии — прямая x = h. При a > 0 ветви направлены вверх, при a < 0 — вниз. На расстоянии одной единицы от оси значение функции равно d + a. Чем больше |a|, тем уже парабола.'},
  reciprocal:{title:'Обратная пропорциональность',model:'y = k/x',theory:'Для каждой точки гиперболы xy = k, где k ≠ 0 и x ≠ 0. При k > 0 ветви расположены в I и III четвертях, при k < 0 — во II и IV. После сдвига графика y = k/(x − h) + d его асимптоты имеют уравнения x = h и y = d.'},
  cube:{title:'Кубическая функция',model:'y = a(x − h)³ + d',theory:'График кубической функции симметричен относительно точки (h; d). При a > 0 функция возрастает, при a < 0 убывает. Если от центра сдвинуться на 2 вправо, y изменится на 8a, потому что 2³ = 8.'},
  root:{title:'Квадратный корень',model:'y = a√(x − h) + d',theory:'Подкоренное выражение должно быть неотрицательным. Поэтому график начинается в точке (h; d) и существует при x ≥ h. При x = h + 4 значение функции равно d + 2a. Отрицательный a отражает ветвь относительно горизонтали y = d.'}
};
const missions=[
 {family:'line',title:'Попади в точку',prompt:'При k = 1,5 проведи прямую через A(2; 1,75). Вычисли b и настрой сдвиг.',
  question:'Какое равенство получается при подстановке A?',answers:['2 = 1,5 × 1,75 + b','1,75 = 1,5 × 2 + b','1,75 = 2 + b'],correct:1,hint:'Первая координата точки заменяет x, вторая — y.',
  initial:{k:1.5,b:0},move:['b'],target:{b:-1.25},points:[[2,1.75]],result:'b = 1,75 − 3 = −1,25. Пересечение с Oy — (0; −1,25).'},
 {family:'line',title:'Поверни прямую',prompt:'Закрепи пересечение с Oy в точке (0; 1,5). Подбери любой наклон, при котором значения функции уменьшаются при движении вправо.',
  question:'При переходе от x = 1 к x = 3 значение y уменьшилось на 0,5. Каков k этой прямой?',answers:['−0,25','−0,5','0,25'],correct:0,hint:'Раздели изменение y на длину шага по x.',
  initial:{k:1,b:1.5},move:['k'],points:[[0,1.5]],test:p=>p.k<0,result:'При положительном приращении x знак изменения y совпадает со знаком k.'},
 {family:'line',title:'Совмести графики',prompt:'Пунктир проходит через A(−2; 3) и B(2; 0). Восстанови оба коэффициента и совмести прямые.',
  question:'Чему равен наклон AB?',answers:['−3','−4/3','−0,75'],correct:2,hint:'Из A в B нужно пройти на 4 вправо и на 3 вниз.',
  initial:{k:1,b:0},move:['k','b'],target:{k:-.75,b:1.5},points:[[-2,3],[2,0]],overlay:true,result:'k = −3/4. Подстановка B даёт 0 = −1,5 + b, откуда b = 1,5.'},
 {family:'line',title:'Предскажи результат',prompt:'Для y = 0,75x − 1,5 отметь пересечение с Oy и выбери направление прямой. График откроется после проверки.',
  question:'Какой координате нужно присвоить ноль на оси Oy?',answers:['x','y','Обеим'],correct:0,hint:'На вертикальной оси все точки имеют одну и ту же абсциссу.',
  initial:{k:.75,b:-1.5},move:[],prediction:true,result:'При x = 0 получаем y = −1,5. Коэффициент 0,75 положителен, поэтому прямая возрастает.'},
 {family:'parabola',title:'Найди вершину',prompt:'Перемести вершину параболы в V(1,5; −1). Коэффициент a = 0,5 закреплён.',
  question:'Какое выражение должно стоять в скобках?',answers:['x + 1,5','x − 1,5','x − 1'],correct:1,hint:'В вершине выражение в скобках равно нулю.',
  initial:{a:.5,h:0,d:0},move:['h','d'],target:{h:1.5,d:-1},points:[[1.5,-1]],result:'В точке x = 1,5 квадрат равен нулю, поэтому y = −1.'},
 {family:'parabola',title:'Определи раскрытие',prompt:'Вершина задана: V(−1; 1). Подбери a так, чтобы через P(1; −2) прошла парабола.',
  question:'На сколько изменится y между вершиной и P?',answers:['На −3','На −2','На 2'],correct:0,hint:'Вычти ординату вершины из ординаты P.',
  initial:{a:1,h:-1,d:1},move:['a'],target:{a:-.75},points:[[-1,1],[1,-2]],result:'−2 = 4a + 1. Получаем a = −0,75, ветви направлены вниз.'},
 {family:'parabola',title:'Восстанови по нулям',prompt:'У параболы с a = 0,5 нули равны −1 и 3. Найди положение вершины и проведи график через оба нуля.',
  question:'Через какую абсциссу проходит ось симметрии?',answers:['−1','2','1'],correct:2,hint:'Ось симметрии проходит посередине между корнями.',
  initial:{a:.5,h:0,d:0},move:['h','d'],target:{h:1,d:-2},points:[[-1,0],[3,0]],result:'Середина между −1 и 3 равна 1. От корня до оси 2 единицы, поэтому d = −0,5 × 2² = −2.'},
 {family:'reciprocal',title:'Найди произведение',prompt:'Настрой y = k/x так, чтобы ветвь прошла через A(2; −1,75).',
  question:'Как выразить k через координаты точки?',answers:['y/x','xy','x/y'],correct:1,hint:'Умножь обе части равенства y = k/x на x.',
  initial:{k:1,h:0,d:0},move:['k'],target:{k:-3.5},points:[[2,-1.75]],result:'k = 2 × (−1,75) = −3,5. Ветви находятся во II и IV четвертях.'},
 {family:'reciprocal',title:'Сдвинь асимптоты',prompt:'Совмести асимптоты гиперболы с пунктирными прямыми x = −1,5 и y = 0,75. Числитель равен 1,5.',
  question:'Какое значение x должно быть исключено из области определения?',answers:['0,75','1,5','−1,5'],correct:2,hint:'При x = h знаменатель x − h обращается в ноль.',
  initial:{k:1.5,h:0,d:0},move:['h','d'],target:{h:-1.5,d:.75},guides:true,result:'Знаменатель x + 1,5 обращается в ноль при x = −1,5. При больших по модулю x график приближается к y = 0,75.'},
 {family:'cube',title:'Куб по двум точкам',prompt:'График y = ax³ + d проходит через (0; −0,5) и (2; 3,5). Определи a и d.',
  question:'На сколько изменяется ax³ при переходе от x = 0 к x = 2?',answers:['На 2a','На 4a','На 8a'],correct:2,hint:'Сначала возведи 2 в третью степень.',
  initial:{a:1,h:0,d:0},move:['a','d'],target:{a:.5,d:-.5},points:[[0,-.5],[2,3.5]],result:'d = −0,5. Между точками y увеличился на 4, следовательно, 8a = 4 и a = 0,5.'},
 {family:'cube',title:'Центр симметрии',prompt:'Перенеси центр симметрии убывающего кубического графика в (1,25; −0,75).',
  question:'Какой знак имеет a у убывающей кубической функции?',answers:['Отрицательный','Положительный','a = 0'],correct:0,hint:'При x > h значение (x − h)³ положительно. Сравни значение функции с d.',
  initial:{a:-.5,h:0,d:0},move:['h','d'],target:{h:1.25,d:-.75},points:[[1.25,-.75]],result:'Центр (h; d) лежит на графике. По разные стороны от него приращения y противоположны.'},
 {family:'root',title:'Начало ветви',prompt:'Подбери сдвиг так, чтобы область определения начиналась с −1,25, а наименьшее значение было 0,75.',
  question:'Как записать область определения?',answers:['x ≤ −1,25','x ≥ −1,25','x ≥ 0,75'],correct:1,hint:'Подкоренное выражение x − h должно быть больше или равно нулю.',
  initial:{a:1,h:0,d:0},move:['h','d'],target:{h:-1.25,d:.75},points:[[-1.25,.75]],result:'Ветвь начинается в (−1,25; 0,75) и идёт вправо и вверх.'},
 {family:'root',title:'Отрази ветвь',prompt:'Начало ветви закреплено в (−1; 0,5). Подбери коэффициент, чтобы график прошёл через (3; −2,5).',
  question:'Чему равен √(x + 1) в отмеченной точке с x = 3?',answers:['4','2','√3'],correct:1,hint:'Сначала вычисли подкоренное выражение.',
  initial:{a:1,h:-1,d:.5},move:['a'],target:{a:-1.5},points:[[-1,.5],[3,-2.5]],result:'−2,5 = 2a + 0,5. Отсюда a = −1,5, и ветвь направлена вниз.'}
];
const dec=n=>String(n).replace('-','−').replace('.',',');
const shift=(x,n)=>n===0?x:x+(n>0?' − ':' + ')+dec(Math.abs(n));
const plus=n=>n===0?'':(n>0?' + ':' − ')+dec(Math.abs(n));
function model(m,p){
  if(m.family==='line')return lineFormula([p.k,p.b]);
  const x=shift('x',p.h),term=p.h?'('+x+')':x;
  if(m.family==='reciprocal')return 'y = '+dec(p.k)+'/'+term+plus(p.d);
  const a=p.a===1?'':p.a===-1?'−':dec(p.a);
  if(p.a===0)return 'y = '+dec(p.d)+(m.family==='root'?', x ≥ '+dec(p.h):'');
  const base=m.family==='root'?'√'+term:term+(m.family==='cube'?'³':'²');
  return 'y = '+a+base+plus(p.d);
}
function valueAt(f,p,x){
  const u=x-p.h;
  if(f==='line')return p.k*x+p.b;
  if(f==='parabola')return p.a*u*u+p.d;
  if(f==='cube')return p.a*u**3+p.d;
  if(f==='root')return u<0?NaN:p.a*Math.sqrt(u)+p.d;
  return u===0?NaN:p.k/u+p.d;
}
function curve(m,p,kind){
  let path='',prev=null;
  for(let i=0;i<=600;i++){
    const x=(i-300)/50,y=valueAt(m.family,p,x);
    if(m.family==='root' && prev===null && Number.isFinite(y) && x>p.h && p.h>=-6){
      path+='M'+xy(p.h)+' '+yy(p.d);prev=p.h;
    }
    if(!Number.isFinite(y)){prev=null;continue;}
    const cut=prev===null || (m.family==='reciprocal' && prev<p.h && x>p.h);
    path+=(cut?'M':'L')+xy(x).toFixed(2)+' '+yy(Math.max(-120,Math.min(120,y))).toFixed(2);
    prev=x;
  }
  return '<path d="'+path+'" stroke="'+(kind==='goal'?'#ad492f':kind==='won'?'#216451':'#224a9b')+'" stroke-width="'+(kind==='goal'?4:2.4)+'" '+(kind==='goal'?'stroke-dasharray="6 4"':'')+' fill="none"/>';
}
function drawMission(m,r){
  const p=r.params,goal={...p,...m.target};let extra='';
  function guides(p,color,dash){
    return '<path d="M'+xy(p.h)+' 0V240 M0 '+yy(p.d)+'H240" stroke="'+color+'" stroke-width="1.3" stroke-dasharray="'+dash+'"/>';
  }
  if(m.guides)extra+=guides(goal,'#a64028','6 4')+guides(p,'#224a9b','2 3');
  if(m.overlay)extra+=curve(m,goal,'goal');
  if((!m.prediction || r.reveal || r.won) && !(m.family==='reciprocal'&&p.k===0))extra+=curve(m,p,r.won?'won':'user');
  const points=m.prediction?(r.point===null?[]:[[0,r.point]]):m.points||[];
  for(const [x,y] of points) extra+='<circle cx="'+xy(x)+'" cy="'+yy(y)+'" r="3.5" fill="#fffefa" stroke="'+(r.won?'#216451':'#a64028')+'" stroke-width="2"/>';
  return graphSvg({label:'Координатная сетка. '+m.title}).replace('</svg>',extra+'</svg>');
}
function labIndex(id,s){
  const groups=Object.entries(families).map(([key,fam])=>{
    const items=missions.map((m,i)=>m.family===key?'<a class="set-card" href="'+page(id,'lab/'+(i+1))+'"><b>'+m.title+'</b><span>'+(s.done.includes(i)?'Пройдено, можно повторить':'Открыть миссию')+'</span></a>':'').join('');
    return '<section class="stack"><h2>'+fam.title+'</h2><p class="math">'+formatMath(fam.model)+'</p><div class="set-list">'+items+'</div></section>';
  }).join('');
  root.innerHTML=nav(id,'Лаборатория графиков')+'<article class="stack"><h1>Лаборатория графиков</h1><p class="meta">Пройдено '+s.done.length+' из '+missions.length+'</p><details class="basic"><summary>Как читать координатную сетку</summary><p>Ox — горизонтальная ось, Oy — вертикальная. В записи (x; y) первое число задаёт сдвиг вправо или влево, второе — вверх или вниз. В начале координат обе координаты равны нулю. На Oy всегда x = 0, на Ox всегда y = 0.</p></details>'+groups+'</article>';
}
function runMission(id,s,i,source){
  const m=missions[i],fam=families[m.family],key=source?source.id+'/'+i:String(i);
  const runs=source?(s.practice2 ||= {}):(s.lab2 ||= {});
  const make=()=>({params:{...m.initial},unlocked:false,answer:'',won:false,point:null,direction:'',reveal:false,hint:''});
  const r=runs[key] ||= make();
  if(!source)s.mission=i;
  const back=source?page(id,'bank/'+source.id):page(id,'lab');
  const next=source?back:(missions[i+1]?.family===m.family?page(id,'lab/'+(i+2)):back);
  const get=sel=>root.querySelector(sel);
  function knobs(){
    if(m.prediction)return '<div class="prediction"><label>Точка на Oy<select id="point"><option value="">Выбери точку</option>'+ticks(33).map(n=>'<option value="'+(4-n/4)+'">(0; '+dec(4-n/4)+')</option>').join('')+'</select></label><label>Направление<select id="direction"><option value="">Выбери направление</option><option value="up">Возрастает</option><option value="down">Убывает</option></select></label></div>';
    return m.move.map(k=>'<div class="knob"><label for="slider-'+k+'">Коэффициент '+k+' <output id="out-'+k+'"></output></label><div class="range-row"><button data-k="'+k+'" data-d="-1" aria-label="Уменьшить '+k+'">−</button><input id="slider-'+k+'" data-slider="'+k+'" type="range" min="-4" max="4" step="0.25"><button data-k="'+k+'" data-d="1" aria-label="Увеличить '+k+'">+</button></div></div>').join('');
  }
  function paint(){
    get('#lab-plot').innerHTML=drawMission(m,r);
    get('#lab-formula').innerHTML=formatMath(m.family==='reciprocal'&&r.params.k===0?'При k = 0 гиперболы нет':model(m,r.params));
    for(const k of m.move){
      get('#slider-'+k).value=r.params[k];get('#out-'+k).value=dec(r.params[k]);
      get('#slider-'+k).disabled=r.won;
      root.querySelectorAll('[data-k="'+k+'"]').forEach(b=>b.disabled=r.won || Math.abs(r.params[k]+Number(b.dataset.d)*.25)>4);
    }
    get('#work').hidden=!r.unlocked;get('#quiz').hidden=r.unlocked;
    get('#verify').disabled=r.won || (m.prediction && (r.point===null||!r.direction));
    get('#verify').hidden=r.won;get('#success').hidden=!r.won;
    get('#hint').innerHTML=formatMath(r.hint);get('#hint').hidden=!r.hint;
    if(m.prediction){
      get('#point').value=r.point??'';get('#direction').value=r.direction;
      get('#point').disabled=get('#direction').disabled=r.won;
    }
    get('#count').textContent='Пройдено '+s.done.length+' из '+missions.length;
    persist();
  }
  const answers = m.answers.map(formatMath);
  // Native select options cannot display MathML consistently across browsers.
  const stackedChoices = answers.some(answer => answer.includes('<mfrac>'));
  const question = stackedChoices
    ? '<div class="stat-options" role="group" aria-labelledby="reason-label"><p id="reason-label">'+formatMath(m.question)+'</p>'+
      answers.map((answer,n)=>'<label><input type="radio" name="reason" value="'+n+'"><span>'+answer+'</span></label>').join('')+'</div>'
    : '<label for="reason">'+formatMath(m.question)+'</label><select id="reason"><option value="">Выбери ответ</option>'+
      answers.map((answer,n)=>'<option value="'+n+'">'+answer+'</option>').join('')+'</select>';
  root.innerHTML='<nav class="crumb"><a href="'+page(id,'lab')+'">← Все миссии</a>'+(source?'<a href="'+back+'">К заданию банка</a>':'')+'</nav><div class="stack mission-top"><div class="meta">'+fam.title+' / <span id="count"></span></div><h1>'+m.title+'</h1><div class="theory"><b>Теория</b><div class="math">'+formatMath(fam.model)+'</div><p>'+formatMath(fam.theory)+'</p></div><p class="mission-task">'+formatMath(m.prompt)+'</p></div><div class="mission-layout"><figure class="plot-panel"><div id="lab-plot"></div><figcaption class="plot-caption">'+(m.overlay?'Пунктир — целевая прямая':m.guides?'Красный пунктир — заданные асимптоты':m.prediction?'Точку можно выбрать на оси Oy':'Отмечены точки из условия')+'</figcaption></figure><section class="sheet stack"><div class="formula" id="lab-formula"></div><div id="quiz" class="stack">' + question + '<button id="unlock" class="primary">Проверить рассуждение</button></div><div id="work" class="stack"><p class="muted">Верно. '+(m.prediction?'Сделай прогноз.':'Настрой график и проверь результат.')+'</p>'+knobs()+'<button class="primary" id="verify">Проверить</button></div><p class="flag bad" role="status" id="hint"></p><div id="success" class="stack"><div class="flag" role="status"><strong>Миссия пройдена!</strong>'+formatMath(m.result)+'</div><div class="actions">'+link(next,source?'Вернуться в подборку':next===back?'К выбору миссии':'Дальше',true)+'<button id="repeat">Повторить</button></div></div></section></div>';
  const setAnswer=e=>{r.answer=e.target.value;r.hint='';paint();};
  if(stackedChoices){
    root.querySelectorAll('input[name="reason"]').forEach(input=>{
      input.checked=input.value===r.answer;
      input.onchange=setAnswer;
    });
  }else{
    get('#reason').value=r.answer;
    get('#reason').onchange=setAnswer;
  }
  get('#unlock').onclick=()=>{r.unlocked=r.answer!=='' && Number(r.answer)===m.correct;r.hint=r.unlocked?'':m.hint;paint();};
  function change(k,v){
    if(!r.unlocked||r.won)return;
    r.params[k]=v;r.hint='';paint();
  }
  root.querySelectorAll('[data-slider]').forEach(el=>el.oninput=()=>change(el.dataset.slider,Number(el.value)));
  root.querySelectorAll('[data-d]').forEach(el=>el.onclick=()=>{
    const k=el.dataset.k;change(k,r.params[k]+Number(el.dataset.d)*.25);
  });
  if(m.prediction){
    const select=(point,direction)=>{r.point=point;r.direction=direction;r.hint='';r.reveal=false;paint();};
    get('#point').onchange=e=>select(e.target.value===''?null:Number(e.target.value),r.direction);
    get('#direction').onchange=e=>select(r.point,e.target.value);
    get('#lab-plot').onclick=e=>{
      if(!r.unlocked||r.won)return;
      const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(get('#lab-plot svg').getScreenCTM().inverse());
      if(Math.abs(pos.x-120)<=18&&Math.abs(pos.y-120)<=82)select(Math.max(-4,Math.min(4,Math.round((120-pos.y)/5)/4)),r.direction);
    };
  }
  get('#verify').onclick=()=>{
    if(!r.unlocked||r.won)return;
    r.won=m.prediction?r.point===r.params.b && r.direction==='up':m.test?m.test(r.params):Object.entries(m.target).every(([k,v])=>v===r.params[k]);
    r.reveal=!!m.prediction;
    if(r.won && !s.done.includes(i))s.done.push(i);
    r.hint=r.won?'':m.prediction?'Подставь x = 0 и сравни коэффициент при x с нулём.':m.guides?'Проверь, при каком x знаменатель равен нулю, и высоту горизонтальной асимптоты.':m.test?'Посмотри, как меняется y при движении вправо.':'Сравни график с отмеченными точками. Подставь их координаты в текущую формулу.';
    if(!r.won && !m.prediction && !m.guides && !m.test){
      for(const [x,y] of m.points||[]){
        const actual=valueAt(m.family,r.params,x);
        if(Number.isFinite(actual) && Math.abs(actual-y)>.0001){
          r.hint='При x = '+dec(x)+' текущая формула даёт y ≈ '+dec(Math.round(actual*1000)/1000)+'. Для отмеченной точки нужно y = '+dec(y)+'.';break;
        }
      }
    }
    paint();if(r.won)get('#success a').focus({preventScroll:true});
  };
  get('#repeat').onclick=()=>{runs[key]=make();runMission(id,s,i,source);};
  paint();
}

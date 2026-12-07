// Адаптер семейства функций. Навигация и экран подборки работают с реестром graphFamilies.
const letters = ['А','Б','В'];
const missionInfo = [
  {title:'Попади в точку', prompt:'Измени b так, чтобы прямая прошла через точку (0; 3). Наклон прямой закреплён.', initial:[1,0]},
  {title:'Поверни прямую', prompt:'Измени k так, чтобы прямая убывала слева направо. Точка пересечения с осью Oy закреплена.', initial:[2,1]},
  {title:'Совмести графики', prompt:'Настрой k и b так, чтобы твоя прямая совпала с пунктирной.', initial:[1,0]},
  {title:'Предскажи результат', prompt:'По формуле отметь точку пересечения с осью Oy и выбери направление прямой.', initial:[2,-1]}
];
const signed = n => String(n).replace('-','−');
function magnitude(n, html=false) {
  const values = [[1/2,1,2],[1/3,1,3],[2/5,2,5],[2/3,2,3]];
  const fraction = values.find(([v])=>v===Math.abs(n));
  if (!fraction) return String(Math.abs(n)).replace('.',',');
  const [,top,bottom] = fraction;
  return html ? '<span class="frac"><span>'+top+'</span><span>'+bottom+'</span></span>' : top+'/'+bottom;
}
function coefficient(n) { return (n<0?'−':'')+magnitude(n); }
function lineFormula([k,b], html=false) {
  const slope = k===0 ? '' : (k<0?'−':'')+(Math.abs(k)===1?'':magnitude(k,html))+'x';
  const intercept = b===0 && slope ? '' : !slope ? coefficient(b) : (b<0?' − ':' + ')+magnitude(b,html);
  return 'y = '+slope+intercept;
}
const xy = n => 120 + 20*n;
const yy = n => 120 - 20*n;
function graphSvg({lines=[], point=null, goal=false, mini=false, pick=false, label='Координатная плоскость'}) {
  let grid='', numbers='';
  for(let n=-5;n<=5;n++){
    grid+='<path d="M'+xy(n)+' 12V228 M12 '+yy(n)+'H228"/>';
    const show = mini ? n===1 : n!==0 && Math.abs(n)!==5;
    if(show) numbers+='<text x="'+xy(n)+'" y="134" text-anchor="middle">'+signed(n)+'</text><text x="114" y="'+(yy(n)+4)+'" text-anchor="end">'+signed(n)+'</text>';
  }
  const axes='<path d="M9 120H231l-6 -3m6 3l-6 3 M120 231V9l-3 6m3 -6l3 6" fill="none" stroke="#334d68" stroke-width="1.5"/>';
  const strokes=lines.map(({coeff:[k,b],kind})=>{
    const color=kind==='target'?'#a64028':kind==='win'?'#216451':'#224a9b';
    return '<path d="M0 '+yy(-6*k+b)+'L240 '+yy(6*k+b)+'" stroke="'+color+'" stroke-width="'+(kind==='target'?5:2.8)+'" '+(kind==='target'?'stroke-dasharray="7 5"':'')+' fill="none"/>';
  }).join('');
  let dot='';
  if(point!==null){
    const y=yy(point);
    dot='<circle cx="120" cy="'+y+'" r="'+(goal?7:5)+'" stroke="'+(goal?'#a64028':'#216451')+'" stroke-width="2.6" fill="'+(goal?'#fffefa':'#d5f2df')+'"/>';
    if(!mini) dot+='<text class="graph-label" x="131" y="'+(y-5)+'">(0; '+signed(point)+')</text>';
  }
  return '<svg viewBox="0 0 240 240" role="img" aria-label="'+label+'" '+(pick?'data-pick="true" style="cursor:crosshair"':'')+'><g stroke="#c1d0df" stroke-width=".8" fill="none">'+grid+'</g>'+axes+strokes+'<g class="graph-label">'+numbers+(mini?'<text x="115" y="135" text-anchor="end">0</text>':'<text x="123" y="132">0</text>')+'<text x="226" y="137">x</text><text x="128" y="15">y</text></g>'+dot+'</svg>';
}
function lineDifference(actual, chosen) {
  const [k,b]=actual,[otherK,otherB]=chosen;
  if (k===otherK && b!==otherB) return 'intercept';
  if (b===otherB && Math.sign(k)!==Math.sign(otherK)) return 'sign';
  if (b===otherB && k!==otherK) return 'slope';
  return 'mixed';
}
const practiceFor={
  intercept:{mission:0,label:'Потренировать сдвиг b'},
  sign:{mission:1,label:'Потренировать знак k'},
  slope:{mission:2,label:'Потренировать наклон'}
};
function lineClue([k,b],kind) {
  if(kind==='intercept') return 'Прямые параллельны. Нужная пересекает Oy в точке (0; '+signed(b)+').';
  if(kind==='sign') return 'При движении вправо нужная прямая '+(k<0?'опускается, поэтому k < 0.':k>0?'поднимается, поэтому k > 0.':'остаётся горизонтальной, поэтому k = 0.');
  if(kind==='slope') return 'Сравни изменение y при шаге на 1 вправо. Для нужной прямой оно равно '+coefficient(k)+'.';
  return 'У нужной прямой k = '+coefficient(k)+', пересечение с Oy — (0; '+signed(b)+').';
}
function newRun(i) {
  const [k,b]=missionInfo[i].initial;
  return {k,b,point:null,direction:'',won:false,reveal:false,hint:''};
}
function liveSolved(i,r){
  return [r.b===3,r.k<0,r.k===-2 && r.b===3,r.point===-1 && r.direction==='up'][i];
}
function missionPlot(i,r) {
  const lines=[];
  if(i===2) lines.push({coeff:[-2,3], kind:'target'});
  if(i!==3 || r.reveal || r.won) lines.push({coeff:[r.k,r.b],kind:r.won?'win':'user'});
  const selected=i===0?3:i===3?r.point:i===1&&r.won?r.b:null;
  return graphSvg({lines,point:selected,goal:i===0&&!r.won,pick:i===3&&!r.won,
    label:i===3&&!r.won&&!r.reveal?'Оси координат. Выбери точку на вертикальной оси.':'График на неподвижной координатной сетке'});
}
const graphFamilies = {
  linear:{
    missions:missionInfo, createRun:newRun, solved:liveSolved, missionPlot,
    renderMission:(...args)=>renderLinearMission(...args),
    formula:coeff=>lineFormula(coeff,true),
    graph:(coeff,label)=>graphSvg({lines:[{coeff}],mini:true,label}),
    difference:lineDifference, clue:lineClue, practice:practiceFor,
    cover:()=>graphSvg({lines:[{coeff:[1,2]},{coeff:[-1/2,2],kind:'target'}],point:2})
  }
};

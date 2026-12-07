'use strict';
const root = document.querySelector('#root');
const storageKey = Pixel.scoped;
let progress = {};
try {progress=JSON.parse(Pixel.store.getItem(storageKey)) || {};} catch {progress={};}
function persist() {
  try {Pixel.store.setItem(storageKey,JSON.stringify(progress));}
  catch {document.querySelector('#storage-note').hidden=false;}
}
const link=(url,title,primary=false)=>'<a class="btn '+(primary?'primary':'')+'" href="'+url+'">'+title+'</a>';
const page=(id,path='')=>'#'+id+(path?'/'+path:'');
const ticks=n=>Array.from({length:n},(_,i)=>i);
function familyState(id) {
  return progress[id] ||= {done:[],runs:{},drills:{},records:{},cursor:0,mission:0,streak:0,best:0};
}
function record(s,t) {
  return s.records[t.id] ||= {draft:t.kind==="statements"?[]:Array(t.key.length).fill(0),first:null,last:null,editing:true,attempts:0};
}
function nav(id,label) {
  return '<nav class="crumb" aria-label="Навигация"><a href="'+page(id)+'">← Графики функций</a><span>/</span><span>'+label+'</span></nav>';
}
function bankStats(s) {
  const tried=Object.values(s.records).filter(r=>r.first!==null);
  return '<div class="stats"><span>С первой попытки <b>'+tried.filter(r=>r.first).length+' из '+tried.length+'</b></span><span>Лучшая серия <b>'+s.best+'</b></span></div>';
}
function home(id,pack,f,s) {
  const choices=Object.entries(graphCollections);
  const familyPick=choices.length===1 ? '' :
    '<label class="pack">Тема <select id="family">'+choices.map(([key,item])=>'<option value="'+key+'" '+(key===id?'selected':'')+'>'+item.title+'</option>').join('')+'</select></label>';
  const labPath='lab';
  root.innerHTML='<section class="hero"><div><div class="eyebrow">Математика / ОГЭ № 11</div><h1>Графики<br><em>функций</em></h1><p>Исследуй, как коэффициенты меняют график, и проверь себя на заданиях ОГЭ.</p></div><figure class="plate">'+f.cover()+'<figcaption>'+pack.title+'</figcaption></figure></section>'+familyPick+
    '<div class="cards"><a class="card" href="'+page(id,labPath)+'"><span class="meta">Миссии '+s.done.length+' / '+missions.length+'</span><h2>Лаборатория графиков</h2><p class="muted">Прямые, параболы, гиперболы, кубические функции и квадратный корень.</p><span class="choice-link">Выбрать миссию →</span></a>'+
    '<a class="card" href="'+page(id,'catalog')+'"><span class="meta">Заданий в банке: '+pack.tasks.length+'</span><h2>Банк заданий ОГЭ</h2><p class="muted">Выбери тему и реши до пяти заданий за подход.</p><span class="choice-link">Выбрать подборку →</span></a></div>';
  if(choices.length>1) document.querySelector('#family').onchange=e=>location.hash=page(e.target.value);
}
function pairData(task,j,n){
  const graphLetter=task.letters==='graphs';
  const actual=graphLetter?task.graphs[j]:task.formulas[j];
  const chosen=graphLetter?task.formulas[n-1]:task.graphs[n-1];
  return {actual,chosen};
}
function batches(pack) {
  const groups = new Map();
  for (const t of pack.tasks) {
    if (!groups.has(t.group)) groups.set(t.group, []);
    groups.get(t.group).push(t);
  }
  const sets = [];
  for (const [group, tasks] of groups) {
    for (let start=0; start<tasks.length; start+=5) {
      sets.push({group, number:1+start/5, tasks:tasks.slice(start,start+5)});
    }
  }
  return sets;
}
function catalog(id,pack,s) {
  const sets=batches(pack);
  const groups=[...new Set(sets.map(set=>set.group))];
  const old=pack.tasks[s.cursor];
  const content=groups.map(group=>{
    const cards=sets.filter(set=>set.group===group).map(set=>{
      const done=set.tasks.filter(t=>s.records[t.id]?.attempts).length;
      const next=set.tasks.find(t=>!s.records[t.id]?.attempts) || set.tasks[0];
      return '<a class="set-card" href="'+page(id,'bank/'+next.id)+'"><b>Подборка '+set.number+'</b><span>Пройдено '+done+' из '+set.tasks.length+'</span></a>';
    }).join('');
    return '<section class="stack"><h2>'+group+'</h2><div class="set-list">'+cards+'</div></section>';
  }).join('');
  root.innerHTML=nav(id,'Банк заданий ОГЭ')+'<section class="stack"><h1>Банк заданий ОГЭ</h1><p>'+pack.tasks.length+' заданий. Выбери тему и подборку.</p>'+bankStats(s)+
    (old && s.records[old.id]?link(page(id,'bank/'+old.id),'Продолжить с места остановки',true):'')+content+'</section>';
}
const answerLetters=['А','Б','В','Г'];
const correctAnswer=(t,values)=>values.length===t.key.length && t.key.every((v,i)=>v===values[i]);
const isStatement=t=>t.kind==='statements';
function optionText(t,index,f){
  return t.line?f.formula(t.formulas[index]):t.options[index];
}
function diagnose(t,j,n,f) {
  if(t.line){
    const {actual,chosen}=pairData(t,j,n);
    const kind=f.difference(actual,chosen);
    return {kind,clue:f.clue(actual,kind)};
  }
  const opt=t.letters==='graphs'?t.key[j]-1:j;
  if(t.kind==='ls'||t.kind==='qs'){
    const [a,b]=t.signs[opt];
    const other=t.letters==='graphs'?t.signs[n-1]:t.graphSigns[n-1];
    const linear=t.kind==='ls';
    const direction=linear?(a==='+'?'Прямая возрастает':'Прямая убывает'):(a==='+'?'Ветви направлены вверх':'Ветви направлены вниз');
    const clue=direction+', пересечение с Oy '+(b==='+'?'выше':'ниже')+' начала координат.';
    const kind=linear && a===other[0]?'intercept':linear && b===other[1]?'sign':null;
    return {kind:kind || (!linear && b===other[1]?'opening':null),clue};
  }
  if(t.kind==='quad'){
    const [a,b]=t.coeffs[opt];
    const compared=t.letters==='graphs'?n-1:t.key.indexOf(n);
    const kind=Math.sign(t.coeffs[compared][0])===Math.sign(a)?'parabola':'opening';
    return {kind,clue:'Ветви направлены '+(a>0?'вверх':'вниз')+', абсцисса вершины −b/(2a) = '+signed(-b/(2*a)).replace('.',',')+'.'};
  }
  if(t.kind==='hyp'){
    const k=t.k[opt];
    return {kind:'reciprocal',clue:'Ветви лежат в '+(k>0?'I и III':'II и IV')+' четвертях. Для каждой точки графика произведение xy равно '+(Math.abs(k)<1?(k<0?'−':'')+'1/'+Math.round(1/Math.abs(k)):signed(k))+'.'};
  }
  const clues={H:'У гиперболы две ветви, которые приближаются к осям.',S:'График квадратного корня начинается в начале координат и идёт вправо.',Q:'Квадратичной формуле соответствует парабола.',L:'Линейной формуле соответствует прямая.'};
  return {kind:({H:'reciprocal',Q:'parabola',S:'root'})[t.types[opt]],clue:clues[t.types[opt]]};
}
function similarTask(set,t,s,kind,f) {
  if(!kind)return null;
  const candidates=set.tasks.filter(v=>{
    if(v===t)return false;
    if(v.kind && v.kind===t.kind && v.kind!=='ls')return true;
    if(v.kind==='ls')return v.signs.some((a,i)=>v.signs.some((b,j)=>i!==j && (kind==='sign'?a[1]===b[1]:kind==='intercept'&&a[0]===b[0])));
    return v.line && v.formulas.some(a=>!t.formulas?.some(b=>a[0]===b[0]&&a[1]===b[1])) &&
      v.formulas.some((a,i)=>v.formulas.some((b,j)=>i!==j && f.difference(a,b)===kind));
  });
  return candidates.find(v=>!s.records[v.id]?.attempts) || candidates[0];
}
function review(id,set,f,s,t,r){
  const right=correctAnswer(t,r.last), drills=new Map(),notes=[];
  let head;
  if(isStatement(t)){
    head=right?'Верно!':'Правильный ответ: '+t.key.join('')+'.';
    notes.push('<p>'+formatMath(t.explanation)+'</p>');
  } else {
    let count=0;
    for(let i=0;i<t.key.length;i++){
      if(r.last[i]===t.key[i]){count++;continue;}
      const {kind,clue}=diagnose(t,i,r.last[i],f);
      if(kind && f.practice[kind])drills.set(kind,f.practice[kind]);
      notes.push('<p><b>'+answerLetters[i]+' → '+t.key[i]+'.</b> '+formatMath(clue)+'</p>');
    }
    head=right?(count===3?'Все три пары верны!':'Все четыре пары верны!'):'Верно пар: '+count+' из '+t.key.length+'.';
  }
  const kind=r.practiceKind || drills.keys().next().value;
  const similar=similarTask(set,t,s,kind,f);
  const remaining=set.tasks.filter(v=>!s.records[v.id]?.attempts);
  const next=remaining.find(v=>set.tasks.indexOf(v)>set.tasks.indexOf(t)) || remaining[0];
  const actions=Array.from(drills,([k,m])=>'<button data-drill="'+k+'">'+m.label+'</button>');
  if(!right)actions.push('<button id="retry">Попробовать ещё раз</button>');
  if(similar)actions.push(link(page(id,'bank/'+similar.id),'Похожее задание',true));
  if(next && similar!==next)actions.push(link(page(id,'bank/'+next.id),'Следующее задание',!similar));
  if(!next)actions.push(link(page(id,'bank/end/'+set.tasks[0].id),'Итоги подборки',!similar));
  return '<div class="flag '+(right?'':'bad')+'"><strong>'+head+' Твой ответ: '+r.last.join('')+'</strong>'+notes.join('')+'</div><div class="actions">'+actions.join('')+'</div>';
}
function inputMarkup(t,r,locked){
  if(isStatement(t))return '<div class="stat-options">'+t.options.map((o,i)=>{
    const n=i+1,checked=r.draft.includes(n);
    return '<label><input type="checkbox" data-statement="'+n+'" '+(checked?'checked ':'')+(locked?'disabled':'')+'><span>'+n+') '+formatMath(o)+'</span></label>';
  }).join('')+'</div>';
  return '<div class="answer-row">'+t.key.map((_,i)=>{
    const correct=locked && r.last[i]===t.key[i];
    return '<label>'+answerLetters[i]+'<select data-pair="'+i+'" aria-label="Ответ для '+answerLetters[i]+'" '+(locked?'disabled class="'+(correct?'right':'wrong')+'"':'')+'>'+ticks(t.key.length+1).map(n=>'<option value="'+n+'" '+(r.draft[i]===n?'selected':'')+'>'+(n||'—')+'</option>').join('')+'</select>'+(locked?'<small class="'+(correct?'right-text':'wrong-text')+'">'+(correct?'✓ Верно':'× Ошибка')+'</small>':'')+'</label>';
  }).join('')+'</div>';
}
function bank(id,pack,f,s,t) {
  const set=batches(pack).find(v=>v.tasks.includes(t));
  s.cursor=pack.tasks.indexOf(t);
  const r=record(s,t);
  persist();
  const locked=!r.editing && !!r.last;
  const graphs=t.images.map((src,i)=>{
    const name=isStatement(t)?'График параболы':'График '+(t.letters==='graphs'?answerLetters[i]:i+1);
    return '<a class="source-graph" href="'+src+'" target="_blank" rel="noopener" aria-label="Увеличить: '+name+'"><img src="'+src+'" alt="'+name+'"></a>';
  }).join('');
  const options=isStatement(t)?'':'<h3>'+(t.kind==='ls'||t.kind==='qs'?'Знаки коэффициентов':'Формулы')+'</h3><div class="formulas">'+t.key.map((_,i)=>'<div><span class="marker">'+(t.letters==='formulas'?answerLetters[i]:i+1)+'</span><span class="math">'+formatMath(optionText(t,i,f))+'</span></div>').join('')+'</div>';
  root.innerHTML=nav(id,'Банк заданий ОГЭ')+'<div class="stack"><h1>'+set.group+'</h1><div class="actions">'+link(page(id,'catalog'),'Все подборки')+'<span>Подборка '+set.number+'</span></div></div>'+
    '<nav class="pager" aria-label="Задания подборки">'+set.tasks.map((v,i)=>'<a href="'+page(id,'bank/'+v.id)+'" aria-label="Задание '+(i+1)+'" '+(t===v?'aria-current="page"':'')+' class="'+(s.records[v.id]?.attempts?'tried':'')+'">'+(i+1)+'</a>').join('')+'</nav>'+
    '<section class="sheet stack"><div class="meta">Задание '+(set.tasks.indexOf(t)+1)+' из '+set.tasks.length+'</div><h2>'+formatMath(t.prompt)+'</h2><div class="source-graphs count-'+t.images.length+'">'+graphs+'</div>'+options+
    (t.instruction?'<p>'+formatMath(t.instruction)+'</p>':'')+'<h3>Ответ</h3>'+inputMarkup(t,r,locked)+'<div id="bank-result" aria-live="polite">'+(locked?review(id,set,f,s,t,r):'<button class="primary" id="check">Проверить</button>')+'</div></section>';
  if(!locked){
    const check=root.querySelector('#check');
    function ready(){check.disabled=!r.draft.length||r.draft.some(v=>!v);}
    root.querySelectorAll('[data-pair]').forEach(el=>el.onchange=()=>{
      r.draft[Number(el.dataset.pair)]=Number(el.value);persist();ready();
    });
    root.querySelectorAll('[data-statement]').forEach(el=>el.onchange=()=>{
      r.draft=Array.from(root.querySelectorAll('[data-statement]:checked'),x=>Number(x.dataset.statement));persist();ready();
    });
    ready();
    check.onclick=()=>{
      if(!r.editing || check.disabled)return;
      const right=correctAnswer(t,r.draft);
      if(r.first===null){
        r.first=right;s.streak=right?s.streak+1:0;s.best=Math.max(s.best,s.streak);
      }
      r.attempts++;r.last=[...r.draft];r.editing=false;
      bank(id,pack,f,s,t);root.querySelector('#bank-result').scrollIntoView({block:'nearest'});
    };
  }else{
    const retry=root.querySelector('#retry');
    if(retry)retry.onclick=()=>{r.editing=true;delete r.practiceKind;bank(id,pack,f,s,t);root.querySelector('[data-pair],[data-statement]').focus();};
    root.querySelectorAll('[data-drill]').forEach(btn=>btn.onclick=()=>{
      const k=btn.dataset.drill,i=f.practice[k].mission;r.practiceKind=k;
      if(s.practice2)delete s.practice2[t.id+'/'+i];persist();location.hash=page(id,'practice/'+t.id+'/'+(i+1));
    });
  }
}
function bankEnd(id,pack,s,first){
  const sets=batches(pack),set=sets.find(x=>x.tasks.some(t=>t.id===first)) || sets[0];
  const nextSet=sets.find(x=>x!==set && x.tasks.some(t=>!s.records[t.id]?.attempts));
  const next=nextSet?.tasks.find(t=>!s.records[t.id]?.attempts);
  const hits=set.tasks.filter(t=>s.records[t.id]?.first===true).length;
  root.innerHTML=nav(id,set.group)+'<section class="sheet stack"><div class="meta">'+set.group+' / Подборка '+set.number+'</div><h1>Итоги подборки</h1><p class="stats">С первой попытки: '+hits+' из '+set.tasks.length+'.</p>'+
    '<div class="stack">'+set.tasks.map((t,i)=>{
      const r=s.records[t.id],msg=!r?.last?'Без ответа':r.first?'Верно с первой попытки':correctAnswer(t,r.last)?'Верно после повторения':'Есть ошибки';
      return '<p><a href="'+page(id,'bank/'+t.id)+'">Задание '+(i+1)+'</a> — '+msg+'</p>';
    }).join('')+'</div><div class="actions">'+(next?link(page(id,'bank/'+next.id),'Следующая подборка',true):'')+link(page(id,'catalog'),'Все подборки')+'</div></section>';
}
function render(event){
  const [family,mode,item,detail]=location.hash.slice(1).split('/');
  const id=Object.prototype.hasOwnProperty.call(graphCollections,family)?family:Object.keys(graphCollections)[0];
  const pack=graphCollections[id],f=graphFamilies[id],s=familyState(id);
  const task=pack.tasks.find(t=>t.id===item);
  if(mode==='bank' && task)bank(id,pack,f,s,task);
  else if(mode==='catalog')catalog(id,pack,s);
  else if(mode==='bank' && item==='end')bankEnd(id,pack,s,detail);
  else if(mode==='lab' && (!item || item==='end'))labIndex(id,s);
  else if(mode==='lab' && missions[Number(item)-1])runMission(id,s,Number(item)-1,null);
  else if(mode==='practice' && task && missions[Number(detail)-1])runMission(id,s,Number(detail)-1,task);
  else home(id,pack,f,s);
  document.title=(root.querySelector('h1')?.innerText.replace(/\s+/g,' ') || pack.title)+' — Пиксель';
  const previous = event?.oldURL ? new URL(event.oldURL).hash : '';
  if (task && mode==='bank' && previous.startsWith(page(id,'practice/'+task.id+'/'))) {
    root.querySelector('#bank-result').scrollIntoView({block:'center'});
  } else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
render();

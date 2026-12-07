'use strict';

function openCredit(){
  document.title='Зачёт по функциям — Пиксель';
  const hub=document.querySelector('#root');
  const storageKey='pixel.credit.functions.v1.'+Pixel.who.id;
  const cases=Object.fromEntries(creditCases.map(item=>[item.id,item]));
  const labels=['А','Б','В','Г'];
  const nav='<nav class="crumb"><a href="#credit">← К тренировке зачёта</a></nav>';
  let state={round:null,notes:{}};
  try {state=JSON.parse(Pixel.store.getItem(storageKey)) || state;} catch {}
  function save(){
    try {Pixel.store.setItem(storageKey,JSON.stringify(state));}
    catch {document.querySelector('#storage-note').hidden=false;}
  }
  function show(html){
    hub.innerHTML=html;
    window.scrollTo(0,0);
    const heading=hub.querySelector('h1');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
  const pick=sel=>hub.querySelector(sel);
  function shuffle(items){
    const copy=[...items];
    for(let i=copy.length-1;i>0;i--){
      const other=Math.floor(Math.random()*(i+1));
      [copy[i],copy[other]]=[copy[other],copy[i]];
    }
    return copy;
  }
  function button(id,text,primary=false){
    return '<button id="'+id+'"'+(primary?' class="primary"':'')+'>'+text+'</button>';
  }
  function value(c,x){
    const [a,h,d]=c.shape;
    if(c.family==='line')return a*x+h;
    if(c.family==='quad')return a*(x-h)**2+d;
    if(c.family==='cube')return x**3;
    if(c.family==='root')return x>=0?Math.sqrt(x):NaN;
    return x===0?NaN:a/x;
  }
  function graph(c,label){
    let path='',started=false;
    for(let t=-240;t<=240;t++){
      const x=t/40,y=value(c,x);
      if(!Number.isFinite(y)){started=false;continue;}
      path+=(started?'L':'M')+xy(x).toFixed(2)+' '+yy(Math.max(-15,Math.min(15,y))).toFixed(2);
      started=true;
    }
    return graphSvg({label}).replace('</svg>','<path d="'+path+'" stroke="#224a9b" stroke-width="2.6" fill="none"/></svg>');
  }
  function options(c,topic){
    if(topic===6)return shuffle([c.id,...c.graph]);
    const correct=c.values[topic];
    const sameFamily=creditCases.filter(item=>item.family===c.family).map(item=>item.values[topic]);
    const alternatives=shuffle([...new Set(sameFamily)].filter(answer=>answer!==correct));
    const other=shuffle(creditDistractors[topic].filter(answer=>answer!==correct && !alternatives.includes(answer)));
    return shuffle([correct,...[...alternatives,...other].slice(0,3)]);
  }
  function makeRound(selection,repeat){
    const chosen=cases[selection];
    const all=shuffle(Object.keys(creditFamilies));
    const qs=repeat || creditTopics.map((_,topic)=>{
      const family=all[topic%all.length];
      const c=chosen || shuffle(creditCases.filter(item=>item.family===family))[0];
      return {id:c.id,topic};
    });
    state.round={selection,review:!!repeat,index:0,answers:[],items:qs.map(({id,topic})=>({id,topic,choices:options(cases[id],topic)}))};
    save();
    if(location.hash==='#credit/test')render();
    else location.hash='credit/test';
  }
  function menu(){
    const families=Object.entries(creditFamilies).map(([id,fam],i)=>
      '<li><a class="set-card" href="#credit/write/'+id+'"><b>Вариант '+(i+1)+'</b><span>'+formatMath(fam.formula)+'</span></a></li>').join('');
    const groups=Object.entries(creditFamilies).map(([id,fam])=>'<optgroup label="'+fam.title+'">'+creditCases.filter(c=>c.family===id).map(c=>'<option value="'+c.id+'">'+escapeHtml(c.family==='hyp'?'Гипербола, k = '+signed(c.shape[0]):c.formula)+'</option>').join('')+'</optgroup>').join('');
    const round=state.round;
    show('<section class="hub-intro"><div class="eyebrow">Алгебра, 9 класс</div><h1>Зачёт по свойствам функций</h1><p>Проверь, какие из семи свойств ты можешь назвать по памяти.</p></section>'+
      '<div class="cards credit-modes"><section class="sheet stack"><h2>Пробный зачёт</h2><p>Семь вопросов. Отвечай без подсказок, а в конце получишь разбор по каждому свойству.</p>'+
      (round?'<a class="btn" href="#credit/test">'+(round.index<round.items.length?'Продолжить попытку':'Посмотреть последний результат')+'</a>':'')+
      '<form class="stack" id="credit-start"><label for="credit-case">Функция для тренировки</label><select id="credit-case"><option value="mixed">Все функции вперемешку</option>'+groups+'</select><output id="credit-formula" for="credit-case" hidden></output>'+button('begin-credit','Начать попытку',true)+'</form></section>'+
      '<section class="sheet stack"><h2>Как на зачёте</h2><p>Выбери вариант из файла. Распиши все свойства в тетради, разбери случаи и построй графики. Затем сверяй себя по ключу.</p><ul class="credit-variants">'+families+'</ul></section></div>');
    const select=pick('#credit-case');
    const formula=pick('#credit-formula');
    select.onchange=()=>{
      const chosen=cases[select.value];
      formula.hidden=chosen?.family!=='hyp';
      formula.innerHTML=formula.hidden?'':formatMath(chosen.formula);
    };
    pick('#credit-start').onsubmit=e=>{e.preventDefault();makeRound(select.value);};
  }
  function isRight(item,answer){
    return answer===(item.topic===6?item.id:cases[item.id].values[item.topic]);
  }
  function test(){
    const run=state.round;
    if(!run){menu();return;}
    const item=run.items[run.index];
    if(!item){results(run);return;}
    const c=cases[item.id];
    const choices=item.choices.map((choice,i)=>'<label class="credit-option"><input type="radio" name="credit-choice" value="'+i+'" required><b>'+labels[i]+'</b>'+
      (item.topic===6?graph(cases[choice],'Вариант графика '+labels[i]):'<span>'+formatMath(choice)+'</span>')+'</label>').join('');
    show(nav+'<div class="sheet stack"><p class="meta">Вопрос '+(run.index+1)+' из '+run.items.length+'</p><h1>'+creditTopics[item.topic]+'</h1><p class="formula">'+formatMath(c.formula)+'</p><p>'+creditPrompts[item.topic]+'</p>'+
      '<form id="credit-answer" class="stack"><div role="group" aria-label="Варианты ответа" class="credit-choices '+(item.topic===6?'credit-graphs':'')+'">'+choices+'</div>'+button('submit-credit',run.index===run.items.length-1?'Завершить и проверить':'Дальше',true)+'</form></div>');
    pick('#credit-answer').onsubmit=e=>{
      e.preventDefault();
      const selected=pick('input[name=credit-choice]:checked');
      if(!selected)return;
      run.answers.push(item.choices[Number(selected.value)]);
      run.index++;
      save();
      test();
    };
  }
  function results(run){
    const errors=run.items.filter((item,i)=>!isRight(item,run.answers[i]));
    const lines=run.items.map((item,i)=>{
      const c=cases[item.id],answer=run.answers[i];
      const right=isRight(item,answer);
      const review=item.topic===6?
        '<div class="credit-compare">'+(!right?'<figure>'+graph(cases[answer],'Твой выбор')+'<figcaption>Твой выбор</figcaption></figure>':'')+
        '<figure>'+graph(c,'Правильный график')+'<figcaption>Правильный график</figcaption></figure></div>':
        '<p><b>Ключ</b> '+formatMath(c.values[item.topic])+(!right?'<br><b>Твой ответ</b> '+formatMath(answer):'')+'</p>';
      return '<details class="credit-review" '+(!right?'open':'')+'><summary><span class="'+(right?'right-text':'wrong-text')+'">'+(right?'Верно':'Повторить')+'</span> '+creditTopics[item.topic]+' <span class="muted">'+formatMath(c.formula)+'</span></summary>'+
        review+'<p class="muted">'+formatMath(creditFamilies[c.family].keys[item.topic])+'</p></details>';
    }).join('');
    show(nav+'<section class="sheet stack"><h1>'+(run.review?'Результат работы над ошибками':'Результат пробного зачёта')+'</h1>'+
      '<p class="meta">Верно '+(run.items.length-errors.length)+' из '+run.items.length+'</p><div>'+lines+'</div>'+
      '<div class="actions">'+(errors.length?button('retry-credit','Повторить ошибки',true):'')+button('new-credit','Новая попытка')+'</div></section>');
    pick('#new-credit').onclick=()=>makeRound(run.selection);
    if(errors.length)pick('#retry-credit').onclick=()=>makeRound(run.selection,errors);
  }
  function sketchCases(id){
    if(id!=='line')return creditCases.filter(c=>c.family===id);
    const specs=[[1,2],[1,0],[1,-2],[0,2],[0,0],[0,-2],[-1,2],[-1,0],[-1,-2]];
    const sign=n=>n>0?'> 0':n<0?'< 0':'= 0';
    return specs.map(([k,b])=>({family:'line',shape:[k,b],formula:'k '+sign(k)+', b '+sign(b)}));
  }
  function written(id){
    const fam=creditFamilies[id],marked=state.notes[id] || {};
    const props=fam.keys.map((key,i)=>{
      const figures=i===6?'<div class="credit-sketches">'+sketchCases(id).map(c=>'<figure>'+graph(c,'Эскиз для '+c.formula)+'<figcaption>'+formatMath(c.formula)+'</figcaption></figure>').join('')+'</div>':'';
      return '<details class="credit-review"><summary>'+creditTopics[i]+
        (marked[i]?' <span class="'+(marked[i]==='ok'?'right-text':'wrong-text')+'">'+(marked[i]==='ok'?'Вспомнил':'На повторение')+'</span>':'')+
        '</summary><p>'+formatMath(key)+'</p>'+figures+
        '<div class="actions"><button type="button" data-mark="ok" data-topic="'+i+'" aria-pressed="'+(marked[i]==='ok')+'">Вспомнил сам</button><button type="button" data-mark="review" data-topic="'+i+'" aria-pressed="'+(marked[i]==='review')+'">Нужно повторить</button></div></details>';
    }).join('');
    show(nav+'<section class="sheet stack"><h1>'+fam.title+'</h1><p class="formula">'+formatMath(fam.formula)+'</p>'+
      '<p>Запиши по памяти семь свойств и построй график в тетради. Если ответ зависит от коэффициентов, распиши все случаи. После этого открой пункты и отметь, где ответ совпал с ключом.</p>'+
      '<p class="meta" id="written-count" aria-live="polite"></p><div>'+props+'</div></section>');
    function count(){
      const knows=Object.values(marked).filter(value=>value==='ok').length;
      pick('#written-count').textContent='Вспомнил сам: '+knows+' из 7. Нужно повторить: '+(Object.keys(marked).length-knows)+'.';
    }
    hub.querySelectorAll('[data-mark]').forEach(control=>control.onclick=()=>{
      marked[control.dataset.topic]=control.dataset.mark;
      state.notes[id]=marked;
      const details=control.closest('details'),summary=details.querySelector('summary');
      summary.innerHTML=creditTopics[Number(control.dataset.topic)]+' <span class="'+(control.dataset.mark==='ok'?'right-text':'wrong-text')+'">'+(control.dataset.mark==='ok'?'Вспомнил':'На повторение')+'</span>';
      details.querySelectorAll('[data-mark]').forEach(button=>button.setAttribute('aria-pressed',String(button===control)));
      save();count();
    });
    count();
  }
  function render(){
    const [,mode,id]=location.hash.slice(1).split('/');
    if(mode==='test')test();
    else if(mode==='write' && Object.hasOwn(creditFamilies,id))written(id);
    else menu();
  }
  window.addEventListener('hashchange',render);
  render();
}

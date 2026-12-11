'use strict';
const Pixel = (()=>{
  const activeKey='pixel19.active.v1', profilesKey='pixel19.profiles.v1';
  const hub=document.querySelector('#root');
  const task=new URLSearchParams(location.search).get('task');
  // Keep the lazy scripts on the same release as the entry point.
  const entryUrl=new URL(document.currentScript.src);
  let store;
  try {
    localStorage.setItem('pixel.check','1');localStorage.removeItem('pixel.check');store=localStorage;
  } catch {
    try {sessionStorage.setItem('pixel.check','1');sessionStorage.removeItem('pixel.check');store=sessionStorage;}
    catch {hub.textContent='Для входа разреши браузеру сохранять данные сайта.';return {};}
    document.querySelector('#storage-note').hidden=false;
  }
  function profiles(){return JSON.parse(store.getItem(profilesKey)||'{}');}
  function current(){return profiles()[store.getItem(activeKey)] || null;}
  function switchUser(){store.removeItem(activeKey);location.replace('trainers.html');}
  function uuid(){
    if(crypto.randomUUID)return crypto.randomUUID();
    const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
    const h=Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');
    return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
  }
  const who=current();
  function guard(){
    if((current()?.id||null)!==(who?.id||null)){location.reload();return false;}
    return true;
  }
  addEventListener('pageshow',guard);
  addEventListener('storage',e=>{if(e.key===activeKey || e.key===null)guard();});
  document.addEventListener('click',e=>{if(!guard()){e.preventDefault();e.stopImmediatePropagation();}},true);
  function login(){
    hub.innerHTML='<section class="hub-intro"><div class="eyebrow">Математика, 9 класс</div><h1>Тренажёры <em>ОГЭ</em></h1><p>Введи фамилию, чтобы сохранить свой результат.</p></section><form id="login" class="sheet stack login"><label for="surname">Твоя фамилия</label><input id="surname" autocomplete="family-name" required maxlength="60" placeholder="Например, Соколова"><button class="primary">Продолжить</button><p class="muted" role="status"></p></form>';
    const input=hub.querySelector('input');
    const form=hub.querySelector('form');
    form.onsubmit=e=>{
      e.preventDefault();
      const name=input.value.trim().replace(/\s+/g,' ');
      if(!/\p{L}/u.test(name)){input.setCustomValidity('Введи фамилию буквами');input.reportValidity();return;}
      try{
        const all=profiles();
        const person=Object.values(all).find(p=>p.name.toLocaleLowerCase('ru')===name.toLocaleLowerCase('ru')) ||
          {name,id:uuid(),secret:uuid(),rev:0,stats:{},session:null,ack:0};
        all[person.id]=person;store.setItem(profilesKey,JSON.stringify(all));store.setItem(activeKey,person.id);
        location.reload();
      }catch{form.querySelector('[role=status]').textContent='Не удалось сохранить профиль. Проверь настройки хранилища браузера.';}
    };
    input.oninput=()=>input.setCustomValidity('');
  }
  const scoped=who?'pixel11.graphs.v1.'+who.id:null;
  function importOld(){
    const old=store.getItem('pixel11.graphs.v1');
    if(!old||store.getItem('pixel11.import.owner'))return;
    const box=document.createElement('aside');box.className='flag import-box';
    box.innerHTML='<p>На устройстве есть результаты № 11, сохранённые без фамилии. Если они твои, перенеси их в свой профиль.</p><button>Перенести мои результаты</button>';
    hub.before(box);
    box.querySelector('button').onclick=()=>{
      if(!guard()||store.getItem('pixel11.import.owner'))return location.reload();
      const previous=JSON.parse(old),mine=JSON.parse(store.getItem(scoped)||'{}');
      for(const [family,earlier] of Object.entries(previous)){
        const newer=mine[family];
        if(!newer){mine[family]=earlier;continue;}
        const records={...earlier.records};
        for(const [id,r] of Object.entries(newer.records||{})){
          if(r.attempts || !records[id]?.attempts)records[id]=r;
        }
        mine[family]={...earlier,...newer,records,
          done:[...new Set([...(earlier.done||[]),...(newer.done||[])])],
          best:Math.max(earlier.best||0,newer.best||0)};
      }
      store.setItem(scoped,JSON.stringify(mine));store.setItem('pixel11.import.owner',who.id);location.reload();
    };
  }
  function loadScripts(names){
    return names.reduce((loaded,name)=>loaded.then(()=>new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const url=new URL(name+'.js',entryUrl);
      url.search=entryUrl.search;
      script.src=url.href;
      script.onload=resolve;
      script.onerror=reject;
      document.head.append(script);
    })),Promise.resolve());
  }
  async function boot(){
    if(!who){login();return;}
    if(task==='19'){
      const geo=document.querySelector('#geometry').content.cloneNode(true);
      document.body.replaceChildren(geo);document.querySelector('#graphStyle').disabled=true;
      document.title='Геометрические утверждения — Пиксель';openGeometry();return;
    }
    const profile=document.querySelector('.profile');
    const user=document.createElement('span');
    user.className='who';
    user.textContent=who.name;
    profile.append(user);
    if (['11','15','16','credit'].includes(task)) {
      document.querySelector('#trainer-home').hidden=false;
    }
    if(task==='11'){
      importOld();
      await loadScripts(['bank','linear','lab','app']);
      return;
    }
    if(task==='15' || task==='16'){
      await loadScripts(['../oge'+task+'/bank','../geometry-bank/app']);
      if(task==='15') openGeometryBank(15, 'Треугольники', oge15Bank);
      else openGeometryBank(16, 'Окружность', oge16Bank);
      return;
    }
    if(task==='credit'){
      await loadScripts(['linear','credit-data','credit']);
      openCredit();
      return;
    }
    const change=document.createElement('button');change.className='change-user';change.textContent='Сменить ученика';change.onclick=switchUser;profile.append(change);
    hub.innerHTML='<section class="hub-intro"><div class="eyebrow">Математика, 9 класс</div><h1>Выбери <em>тренировку</em></h1></section><div class="cards hub-cards"><a class="card" href="trainers.html?task=11"><span class="meta">ОГЭ № 11</span><h2>Графики функций</h2><p>Лаборатория с ползунками и банк из 89 заданий.</p><span class="choice-link">Открыть →</span></a><a class="card" href="trainers.html?task=15"><span class="meta">ОГЭ № 15</span><h2>Треугольники</h2><p>Банк из 76 заданий с чертежами и проверкой ответа.</p><span class="choice-link">Открыть →</span></a><a class="card" href="trainers.html?task=16"><span class="meta">ОГЭ № 16</span><h2>Окружность</h2><p>Банк заданий с чертежами и проверкой ответа.</p><span class="choice-link">Открыть →</span></a><a class="card" href="trainers.html?task=19"><span class="meta">ОГЭ № 19</span><h2>Геометрические утверждения</h2><p>188 карточек на проверку утверждений и разбор ошибок.</p><span class="choice-link">Открыть →</span></a><a class="card" href="book25.html"><span class="meta">ОГЭ № 25</span><h2>Сложная планиметрия</h2><p>Методы решения, занятия для 8–9 классов и справочник.</p><span class="choice-link">Открыть →</span></a><a class="card" href="trainers.html?task=credit"><span class="meta">Алгебра</span><h2>Зачёт по свойствам функций</h2><p>Пробный зачёт и сверка ответов по пяти вариантам.</p><span class="choice-link">Открыть →</span></a><a class="card" href="circle.html"><span class="meta">Урок геометрии</span><h2>Длина окружности и площадь круга</h2><p>Интерактивные выводы формул и задания на два урока.</p><span class="choice-link">Открыть →</span></a><a class="card" href="bank-game.html"><span class="meta">Командная игра</span><h2>Математик-бизнесмен</h2><p>Два банка решают задачи по геометрии и соревнуются за самый большой капитал.</p><span class="choice-link">К игровому полю →</span></a></div>';
    importOld();
  }
  return {store,who,scoped,switchUser,boot,guard};
})();
Pixel.boot?.().catch(()=>{document.querySelector('#root').textContent='Не удалось открыть тренажёр. Проверь, что все файлы проекта загружены, и обнови страницу.';});

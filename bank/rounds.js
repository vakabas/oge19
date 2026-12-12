// Take one variant per group on each pass. The mixed list also defines
// task numbers for №21. Older sections retain their original link IDs.
export function byRounds(groups) {
  const count = Math.max(...groups.map(group => group.tasks.length));
  const tasks = [];
  for (let i = 0; i < count; i++) {
    for (const group of groups) {
      if (group.tasks[i]) {
        tasks.push({ ...group.tasks[i], group, label: group.unit ?? group.tasks[i].label, round: i + 1, id: group.tasks[i].original ?? tasks.length + 1 });
      }
    }
  }
  return tasks;
}

export function practiceMenu(section, task, similar) {
  const { groups, tasks, number } = section;
  const { group, round, source, id } = task;
  const href = '#/oge/' + number + '/';
  const options = groups.map((item, index) => {
    const target = item === group ? id : tasks[index].id;
    return `<option value="${href}${target}/similar" ${similar && item === group ? 'selected' : ''}>${item.title}</option>`;
  });
  const starts = tasks.filter((item, index) => item.round !== tasks[index - 1]?.round);
  const rounds = starts.map(item => `<option value="${href}${item.id}">Круг ${item.round} · с задачи ${tasks.indexOf(item) + 1}</option>`);
  return `<div class="practice">
    <select aria-label="Выбор прототипа или круга">
      <option value="${href}${id}">Все прототипы по кругу</option>
      <optgroup label="Отработать один прототип">${options.join('')}</optgroup>
      <optgroup label="Начать круг">${rounds.join('')}</optgroup>
    </select>
    <a href="${href}${id}${similar ? '' : '/similar'}">${similar ? 'Вернуться к кругам' : 'Решать похожие'}</a>
    <p class="meta">${similar ? '' : 'Круг ' + round + ' из ' + starts.length + ' · '}${group.title}</p>
    <p class="muted">${task.original ? `Прототип ${group.prototype} · Вариант ${round} из ${group.tasks.length}` : `Блок ${group.block} · Прототип ${group.prototype}${source ? ' · Тренажёр № ' + source : ' · Пример'}`}</p>
  </div>`;
}

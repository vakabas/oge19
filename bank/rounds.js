// Take one variant per group on each pass. The mixed list also defines
// permanent task numbers for links in single-prototype mode.
export function byRounds(groups) {
  const count = Math.max(...groups.map(group => group.tasks.length));
  const tasks = [];
  for (let i = 0; i < count; i++) {
    for (const group of groups) {
      if (group.tasks[i]) {
        tasks.push({ ...group.tasks[i], group, label: group.unit, round: i + 1, id: tasks.length + 1 });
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
    const target = item === group ? id : index + 1;
    return `<option value="${href}${target}/similar" ${similar && item === group ? 'selected' : ''}>${item.title}</option>`;
  });
  const starts = tasks.filter((item, index) => item.round !== tasks[index - 1]?.round);
  const rounds = starts.map(item => `<option value="${href}${item.id}">Круг ${item.round} · с задачи ${item.id}</option>`);
  return `<div class="practice">
    <select aria-label="Выбор прототипа или круга">
      <option value="${href}${id}">Все прототипы по кругу</option>
      <optgroup label="Отработать один прототип">${options.join('')}</optgroup>
      <optgroup label="Начать круг">${rounds.join('')}</optgroup>
    </select>
    <a href="${href}${id}${similar ? '' : '/similar'}">${similar ? 'Вернуться к кругам' : 'Решать похожие'}</a>
    <p class="meta">${similar ? '' : 'Круг ' + round + ' из ' + starts.length + ' · '}${group.title}</p>
    <p class="muted">Блок ${group.block} · Прототип ${group.prototype}${source ? ' · Тренажёр № ' + source : ' · Пример'}</p>
  </div>`;
}

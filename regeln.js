// Die Regeln sind als native Klappfelder auch ohne Skript lesbar.
(() => {
  const page = document.querySelector('.rulepage');
  if (!page) return;

  const input = page.querySelector('.find input');
  const select = page.querySelector('.m-filter select');
  const topicButtons = [...page.querySelectorAll('button[data-topic]')];
  const title = page.querySelector('#list-title');
  const status = page.querySelector('[role="status"]');
  const toggle = page.querySelector('.toggle');
  const empty = page.querySelector('.empty');
  const list = page.querySelector('.entries');
  const overview = page.querySelector('#regeluebersicht');
  const defaultTitle = title.textContent;

  function normalize(value) {
    return value.toLocaleLowerCase('de').replaceAll('ß', 'ss')
      .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  const rules = [...list.querySelectorAll('details')].map(entry => ({
    entry,
    text: normalize(['strong', '.explanation', '.measure'].map(s => entry.querySelector(s).textContent).join(' '))
  }));
  let visible = rules;

  function syncToggle() {
    const expanded = visible.length > 0 && visible.every(({entry}) => entry.open);
    toggle.hidden = !visible.length;
    toggle.querySelector('span').textContent = expanded ? 'Alle zuklappen' : 'Alle aufklappen';
    toggle.classList.toggle('expanded', expanded);
  }

  function filter() {
    const topic = select.value;
    const words = normalize(input.value);
    // „1“, „01“ und „Regel 1“ sollen nur Regel 1 finden, nicht 10 bis 18.
    const number = words.match(/^(?:regel *)?0*(\d+)$/);
    const terms = words.split(' ');
    visible = rules.filter(({entry, text}) => {
      const {group, rule} = entry.dataset;
      const matches = number ? Number(rule) === Number(number[1]) : terms.every(term => text.includes(term));
      entry.hidden = (topic !== '0' && topic !== group) || !matches;
      return !entry.hidden;
    });

    visible.forEach(({entry}, i) => { entry.open = Boolean(words) || i === 0; });
    const selected = topicButtons.find(button => button.dataset.topic === topic);
    for (const button of topicButtons) button.setAttribute('aria-pressed', String(button === selected));
    select.nextElementSibling.textContent = select.selectedOptions[0].textContent;
    const count = visible.length;
    title.textContent = words ? `Suchergebnisse (${count})` :
      topic === '0' ? defaultTitle : selected.querySelector('span').textContent;
    status.textContent = count === 1 ? 'Eine Regel gefunden.' : `${count} Regeln gefunden.`;
    empty.hidden = count > 0;
    syncToggle();
  }

  function changeTopic(value) {
    const above = overview.getBoundingClientRect().top < 0;
    select.value = value;
    filter();
    if (above) overview.scrollIntoView({block: 'start'});
  }

  for (const button of topicButtons) {
    button.addEventListener('click', () => changeTopic(button.dataset.topic));
  }
  select.addEventListener('change', () => changeTopic(select.value));
  input.addEventListener('input', filter);
  empty.querySelector('button').addEventListener('click', () => {
    input.value = '';
    select.value = '0';
    filter();
    input.focus();
  });
  toggle.addEventListener('click', () => {
    const open = visible.some(({entry}) => !entry.open);
    for (const {entry} of visible) entry.open = open;
    syncToggle();
  });
  list.addEventListener('toggle', syncToggle, true);
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
        event.target.isContentEditable || event.target.matches('input,textarea,select')) return;
    event.preventDefault();
    input.focus();
    input.select();
  });

  page.querySelectorAll('.find, .topic-filters, .m-filter label').forEach(el => { el.hidden = false; });
  filter();
})();

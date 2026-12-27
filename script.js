const root = document.documentElement;
const theme = document.querySelector('.theme');
function themeLabel() {
  const name = root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  theme.setAttribute('aria-label', name);
  theme.title = name;
}
themeLabel();
theme.hidden = false;
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('appearance', root.dataset.theme); } catch {}
  themeLabel();
});

const toggle = document.querySelector('.toggle');
const nav = document.getElementById('nav');
const small = matchMedia('(max-width: 41rem)');
function menu(open) {
  toggle.hidden = !small.matches;
  toggle.setAttribute('aria-expanded', String(open));
  nav.hidden = small.matches && !open;
}
menu(false);
small.addEventListener('change', () => menu(false));
toggle.addEventListener('click', () => menu(nav.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && small.matches && !nav.hidden) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (small.matches && !nav.hidden && !event.target.closest('.site-head')) menu(false);
});

// Move the wave crests to the right while keeping the envelope fixed.
const waves = document.querySelector('.topic-list .waves');
if (waves) {
  const traces = Array.from(waves.children, (line, i) => ({line, y: 8 - i, d: line.getAttribute('d')}));
  let active = false;
  const animate = () => {
    if (active || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    active = true;
    const start = performance.now();
    const frame = now => {
      const t = Math.max(0, (now - start) / 2300);
      if (t >= 1) {
        traces.forEach(({line, d}) => line.setAttribute('d', d));
        active = false;
        return;
      }
      const phase = 2 * Math.PI * t * t * (3 - 2 * t);
      for (const {line, y} of traces) {
        let path = '';
        for (let j = 0; j <= 96; j++) {
          const u = j / 96;
          const envelope = 11 + 12 * Math.sin(Math.PI * u);
          const z = envelope * Math.sin(4.85 * Math.PI * u - 0.65 + y * 0.16 - phase);
          path += (j ? 'L' : 'M') + (5 + j + y * 2.15).toFixed(2) + ' ' + (53.2 - y * 2.7 + z).toFixed(2);
        }
        line.setAttribute('d', path);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  waves.parentElement.addEventListener('mouseenter', animate);
  waves.parentElement.addEventListener('focus', animate);
}

const search = document.querySelector('#search');
if (search) {
  const controls = document.querySelector('.filters');
  const reset = document.querySelector('#clear');
  const count = document.querySelector('#count');
  const clean = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g,' ').trim();
  const groups = Array.from(document.querySelectorAll('.year'), group => {
    const year = group.querySelector('h2').textContent;
    const items = Array.from(group.querySelectorAll('li'), el => ({
      el, kind: el.dataset.kind, text: clean(year + ' ' + el.textContent)
    }));
    return {group, items};
  });
  const types = controls.querySelectorAll('[name="type"]');
  function filter() {
    const kind = controls.querySelector(':checked').value;
    const words = clean(search.value).split(' ');
    let n = 0;
    for (const {group, items} of groups) {
      let shown = 0;
      for (const item of items) {
        item.el.hidden = (kind !== 'all' && item.kind !== kind) || !words.every(w => item.text.includes(w));
        if (!item.el.hidden) shown++;
      }
      group.hidden = !shown;
      n += shown;
    }
    reset.hidden = !search.value && kind === 'all';
    count.textContent = n ? n + (n === 1 ? ' publication' : ' publications') : 'No publications match your search.';
    document.querySelector('.return').hidden = n < 4;
  }
  search.addEventListener('input', filter);
  types.forEach(input => input.addEventListener('change', filter));
  reset.addEventListener('click', () => {
    search.value = '';
    types[0].checked = true;
    filter();
    search.focus();
  });
  controls.hidden = false;
  document.querySelector('.results').hidden = false;
  window.addEventListener('pageshow', filter);
  filter();
}

document.documentElement.classList.add('js');

// ── Tabs ──────────────────────────────────────────────
// Each tab is a real link (#overview, #career, ...), so tabs can be linked to
// directly and the back button moves between them.
const tabs = [...document.querySelectorAll('.tab')];
const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
const ids = panels.map(p => p.id);

function select(id, { focus = false, scroll = false } = {}) {
  if (!ids.includes(id)) id = ids[0];
  tabs.forEach((tab, i) => {
    const on = ids[i] === id;
    tab.setAttribute('aria-selected', on);
    tab.tabIndex = on ? 0 : -1;
    panels[i].hidden = !on;
    if (on && focus) tab.focus();
  });
  if (scroll) {
    // bring the tab bar to the top if the visitor is below it, without jumping when above
    const bar = document.querySelector('.tabbar');
    const top = bar.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
  }
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', e => {
    e.preventDefault();
    if (location.hash !== '#' + ids[i]) history.pushState(null, '', '#' + ids[i]);
    select(ids[i], { scroll: true });
  });

  tab.addEventListener('keydown', e => {
    let next = null;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    history.replaceState(null, '', '#' + ids[next]);
    select(ids[next], { focus: true });
  });
});

// in-page links such as "Full career →"
document.querySelectorAll('[data-tab]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    history.pushState(null, '', '#' + link.dataset.tab);
    select(link.dataset.tab, { scroll: true });
  });
});

window.addEventListener('popstate', () => select(location.hash.slice(1)));
select(location.hash.slice(1));

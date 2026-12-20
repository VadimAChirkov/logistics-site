/* Homepage presentation. Uses the existing MARKET/CURRENCY contracts. */
(function () {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (ru, eng) => en ? eng : ru;
  const byId = id => document.getElementById(id);
  function el(tag, cls, value) {
    const x = document.createElement(tag);
    if (cls) x.className = cls;
    if (value !== undefined) x.textContent = String(value);
    return x;
  }
  const market = window.MARKET;
  const strip = byId('indices-strip');
  if (market && Array.isArray(market.indices) && market.indices.length) {
    strip.replaceChildren();
    market.indices.forEach(item => {
      const card = el('div', 'metric');
      const name = el('div', 'metric-name', item.name);
      name.append(el('span', '', en && item.unit === 'пункты' ? 'points' : item.unit));
      card.append(name, el('div'), el('div', 'value', item.value),
        el('span', 'delta ' + (item.down ? 'down' : 'up'), (item.down ? '▼ ' : '▲ ') + item.shortChange),
        el('time', '', item.date));
      strip.append(card);
    });
    byId('market-caption').textContent = t('Обновлено: ', 'Updated: ') + (market.updated || '—');
  }
  const currency = window.CURRENCY;
  if (currency && Array.isArray(currency.rates) && currency.rates.length) {
    const box = byId('cl-currency'), link = box.querySelector('a');
    box.querySelector('.caption').textContent = t('Курсы ЦБ РФ, ₽ · ', 'Bank of Russia rates, RUB · ') + (currency.updated || '—');
    currency.rates.forEach(item => {
      const rate = el('span', 'fx', item.code + ' ');
      rate.append(el('strong', '', item.value), el('b', item.up ? 'up' : 'down', item.change));
      box.insertBefore(rate, link);
    });
  } else {
    byId('cl-currency').querySelector('.caption').textContent = t('Курсы валют недоступны', 'Exchange rates unavailable');
  }
  const theme = byId('theme-btn');
  function applyTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    theme.setAttribute('aria-pressed', String(dark));
  }
  try { applyTheme(localStorage.getItem('cl-theme') === 'dark'); } catch (_) {}
  theme.addEventListener('click', () => {
    const dark = !document.documentElement.classList.contains('dark');
    applyTheme(dark);
    try { localStorage.setItem('cl-theme', dark ? 'dark' : 'light'); } catch (_) {}
  });
  const menu = byId('menu-btn'), nav = byId('navigation');
  function closeMenu() { nav.classList.remove('open');menu.setAttribute('aria-expanded','false'); }
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    document.querySelectorAll('[data-topic]').forEach(card => card.hidden = btn.dataset.filter !== 'all' && card.dataset.topic !== btn.dataset.filter);
  }));
  const dialog = byId('search-dialog'), open = byId('open-search');
  open.addEventListener('click', () => { dialog.showModal(); byId('site-search-input')?.focus(); });
  byId('close-search').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => open.focus());
  dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
})();

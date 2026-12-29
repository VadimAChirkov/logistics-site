/* CHIRKOV LOGISTICS — плашка согласия на необязательную веб-аналитику (RU/EN).
 * Показывается при первом посещении; выбор хранится в localStorage и не зависит от языка.
 * Ссылка «Настройки конфиденциальности» в футере вызывает __clConsent.open() повторно.
 */
(function () {
  'use strict';
  var CONSENT_KEY = 'cl-analytics-consent';
  var lang = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0 ? 'en' : 'ru';
  var T = {
    ru: { brand: 'CHIRKOV LOGISTICS', title: 'Использование cookies',
          text: 'Мы используем необязательную веб-аналитику, чтобы улучшать сайт. Вы можете разрешить её использование или продолжить без аналитики.',
          link: 'Политика конфиденциальности', accept: 'Разрешить', decline: 'Отклонить', revoke: 'Отозвать согласие' },
    en: { brand: 'CHIRKOV LOGISTICS', title: 'Use of cookies',
          text: 'We use optional web analytics to improve the site. You can allow it or continue without analytics.',
          link: 'Privacy policy', accept: 'Allow', decline: 'Decline', revoke: 'Revoke consent' }
  }[lang];
  var PRIVACY_URL = 'privacy.html';  // relative to the current page (RU page -> privacy.html, EN page -> en/privacy.html)

  function storage() { try { return window.localStorage; } catch (e) { return null; } }
  function current() { var s = storage(); return s ? s.getItem(CONSENT_KEY) : null; }

  var CSS = '' +
    '.cl-consent{position:fixed;left:0;right:0;bottom:0;z-index:9999;padding:14px;display:flex;justify-content:center;pointer-events:none}' +
    '.cl-consent-card{pointer-events:auto;max-width:640px;width:100%;background:var(--paper,#fff);border:1px solid var(--line,#dce5e8);border-radius:var(--radius,12px);box-shadow:0 10px 30px rgba(16,56,75,.16);padding:18px 20px}' +
    '.cl-consent-brand{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--teal,#087e82);font-weight:700;margin-bottom:6px}' +
    '.cl-consent-title{margin:0 0 8px;font-size:18px;color:var(--navy,#10384b)}' +
    '.cl-consent-text{margin:0 0 14px;font-size:14px;line-height:1.55;color:#3a4a52}' +
    '.cl-consent-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px}' +
    '.cl-consent-link{font-size:13px;color:var(--brand,#0a5c80);text-decoration:underline;margin-right:auto}' +
    '.cl-consent button{font-size:14px;padding:9px 16px;border-radius:var(--radius,12px);cursor:pointer;border:1px solid var(--line,#dce5e8);background:#fff;color:var(--navy,#10384b)}' +
    '.cl-consent .cl-consent-accept{background:var(--brand,#0a5c80);border-color:var(--brand,#0a5c80);color:#fff}' +
    '.cl-consent .cl-consent-revoke{border-color:var(--accent-2,#0e7490);color:var(--accent-2,#0e7490)}' +
    '@media (prefers-color-scheme: dark){.cl-consent-card{background:#12303f;border-color:#1f4857}.cl-consent-title{color:#eaf3f6}.cl-consent-text{color:#c4d5dc}.cl-consent button{background:#0e2a37;color:#eaf3f6;border-color:#1f4857}}';

  function open() {
    var existing = document.querySelector('.cl-consent');
    if (existing) existing.remove();

    var c = current();
    var grantedNow = c === 'granted';
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var wrap = document.createElement('div');
    wrap.className = 'cl-consent';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'false');
    wrap.setAttribute('aria-label', T.title);

    var card = document.createElement('div');
    card.className = 'cl-consent-card';

    var brand = document.createElement('div');
    brand.className = 'cl-consent-brand';
    brand.textContent = T.brand;

    var h = document.createElement('div');
    h.className = 'cl-consent-title';
    h.textContent = T.title;

    var p = document.createElement('p');
    p.className = 'cl-consent-text';
    p.textContent = T.text;

    var actions = document.createElement('div');
    actions.className = 'cl-consent-actions';

    var link = document.createElement('a');
    link.className = 'cl-consent-link';
    link.href = PRIVACY_URL;
    link.textContent = T.link;

    var decline = document.createElement('button');
    decline.type = 'button';
    decline.textContent = T.decline;
    decline.addEventListener('click', function () {
      if (window.__clAnalytics) window.__clAnalytics.deny();
      wrap.remove();
    });

    var accept = document.createElement('button');
    accept.type = 'button';
    accept.className = grantedNow ? 'cl-consent-revoke' : 'cl-consent-accept';
    accept.textContent = grantedNow ? T.revoke : T.accept;
    accept.addEventListener('click', function () {
      if (grantedNow) {
        if (window.__clAnalytics) window.__clAnalytics.revoke();
      } else {
        if (window.__clAnalytics) window.__clAnalytics.grant();
        wrap.remove();
      }
    });

    actions.appendChild(link);
    actions.appendChild(decline);
    actions.appendChild(accept);
    card.appendChild(brand); card.appendChild(h); card.appendChild(p); card.appendChild(actions);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
  }

  // Показываем плашку только если выбор ещё не сделан.
  if (current() === null) open();

  // Ссылка «Настройки конфиденциальности» в футере.
  window.__clConsent = { open: open };

  // Футер: «Настройки конфиденциальности» повторно открывает плашку.
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest(".cl-consent-settings") : null;
    if (t) { e.preventDefault(); open(); }
  });
})();

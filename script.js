// Локализация интерфейса (RU/EN)
window.L10N = (function () {
  var en = (document.documentElement.lang === 'en');
  return en ? {
    searchPlaceholder: 'Search…', searchAria: 'Search',
    voiceTitle: 'Voice search', empty: 'Nothing found', searchError: 'Search index could not be loaded. Try again.',
    idxHeaders: ['Index', 'Value', 'Change', 'As of'],
    voiceLang: 'en-US',
    voiceUnsupported: 'Voice search is unavailable in this browser. Use text search.',
    voiceListening: 'Listening…', voiceStarting: 'Starting microphone…', voiceStop: 'Stop voice search',
    voiceFailed: 'Voice search failed. Try again or type your query.',
    voiceDenied: 'Microphone access denied. Use text search or allow access.',
    voiceNoSpeech: 'No speech detected. Try again.', searchLoading: 'Loading search index…', searchCount: 'Found: ',
    voicePrivacy: 'Voice search uses your browser’s speech recognition capabilities. Depending on your browser, audio data may be transmitted to its speech recognition service. This website does not record or store audio files.',
    formThanks: 'Thank you! Your message has been sent.',
    formEmpty: 'Please write a message.',
    formBadEmail: 'Please enter a valid email.',
    formSending: 'Sending…',
    formNotSent: 'Not sent: ',
    formError: 'Sending failed. Please try again.'
  } : {
    searchPlaceholder: 'Поиск по сайту…', searchAria: 'Поиск по сайту',
    voiceTitle: 'Голосовой поиск', empty: 'Ничего не найдено', searchError: 'Не удалось загрузить поисковый индекс. Повторите запрос.',
    idxHeaders: ['Индекс', 'Значение', 'Изменение', 'На дату'],
    voiceLang: 'ru-RU',
    voiceUnsupported: 'Голосовой поиск недоступен в этом браузере. Используйте текстовый поиск.',
    voiceListening: 'Слушаю…', voiceStarting: 'Запуск микрофона…', voiceStop: 'Остановить голосовой поиск',
    voiceFailed: 'Ошибка голосового поиска. Повторите попытку или введите запрос.',
    voiceDenied: 'Доступ к микрофону запрещён. Введите запрос или разрешите доступ.',
    voiceNoSpeech: 'Речь не распознана. Попробуйте ещё раз.', searchLoading: 'Загрузка поискового индекса…', searchCount: 'Найдено: ',
    voicePrivacy: 'Голосовой поиск использует возможности вашего браузера. В зависимости от браузера аудиоданные могут передаваться его сервису распознавания речи. Сам сайт не записывает и не хранит аудиофайлы.',
    formThanks: 'Спасибо! Сообщение отправлено.',
    formEmpty: 'Напишите сообщение.',
    formBadEmail: 'Укажите корректный email.',
    formSending: 'Отправка…',
    formNotSent: 'Не отправлено: ',
    formError: 'Ошибка отправки. Попробуйте ещё раз.'
  };
})();

// Мобильное бургер-меню (гамбургер + выпадающий список)
(function () {
  document.documentElement.classList.add('has-js');
  var headerInner = document.querySelector('.header-inner');
  var nav = headerInner ? headerInner.querySelector('nav') : null;
  if (!headerInner || !nav || document.getElementById('menu-btn')) return;

  var label = (document.documentElement.lang === 'en') ? 'Menu' : 'Меню';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-toggle';
  btn.setAttribute('aria-label', label);
  btn.setAttribute('aria-expanded', 'false');
  for (var i = 0; i < 3; i++) { btn.appendChild(document.createElement('span')); }
  headerInner.insertBefore(btn, nav);

  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Закрывать меню после перехода по ссылке
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('open');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();

// Автообновление года в футере
(function () {
  var els = document.querySelectorAll('#current-year');
  if (!els.length) return;
  var year = new Date().getFullYear();
  for (var i = 0; i < els.length; i++) els[i].textContent = year;
})();

// Поиск по сайту (полнотекстовый, по индексу search-index.js; ленивая загрузка)
(function () {
  var INDEX = null;
  var loading = false;
  var pendingCb = null;

  function mapIndex() {
    if (!Array.isArray(window.SEARCH_INDEX) || !window.SEARCH_INDEX.length) return null;
    return window.SEARCH_INDEX.map(function (e) {
      return { t: e.t, u: e.u, k: e.text, title: norm(e.t), hay: norm(e.t + ' ' + e.text) };
    });
  }

  function ensureIndex(cb) {
    if (INDEX) { cb(); return; }
    if (window.SEARCH_INDEX && (INDEX = mapIndex())) { cb(); return; }
    pendingCb = cb;
    if (loading) return;
    loading = true;
    var s = document.createElement('script');
    // относительный путь: в корне → search-index.js (RU), в en/ → en/search-index.js (EN)
    s.src = 'search-index.js';
    s.async = true;
    s.onload = function () {
      INDEX = mapIndex();
      loading = false;
      var p = pendingCb; pendingCb = null;
      if (p) p();
    };
    s.onerror = function () {
      loading = false;
      var p = pendingCb; pendingCb = null;
      if (p) p();
    };
    document.body.appendChild(s);
  }

  var header = document.querySelector('.header-inner');
  if (!header) return;
  var S = window.L10N || {};

  var wrap = document.createElement('div');
  wrap.className = 'site-search';

  var box = document.createElement('div');
  box.className = 'site-search-box';

  var input = document.createElement('input');
  input.type = 'search';
  input.id = 'site-search-input';
  input.className = 'ym-disable-keys';
  input.placeholder = S.searchPlaceholder;
  input.autocomplete = 'off';
  input.maxLength = 200;
  input.setAttribute('aria-label', S.searchAria);

  var mic = document.createElement('button');
  mic.type = 'button';
  mic.id = 'site-search-mic';
  mic.className = 'site-search-mic';
  mic.title = S.voiceTitle;
  mic.setAttribute('aria-label', S.voiceTitle);
  mic.textContent = '🎤';

  box.appendChild(input);
  box.appendChild(mic);

  var status = document.createElement('div');
  status.id = 'site-search-status';
  status.className = 'site-search-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  var voiceStatus = document.createElement('div');
  voiceStatus.id = 'site-voice-status';
  voiceStatus.className = 'site-search-status';
  voiceStatus.setAttribute('role', 'status');
  voiceStatus.setAttribute('aria-live', 'polite');

  var results = document.createElement('div');
  results.id = 'site-search-results';
  results.className = 'site-search-results ym-hide-content';
  results.hidden = true;

  wrap.appendChild(box);
  wrap.appendChild(status);
  wrap.appendChild(voiceStatus);
  wrap.appendChild(results);
  (document.getElementById('cl-search-mount') || header).appendChild(wrap);

  if (!input || !results) return;
  var dialog = wrap.closest('dialog');
  function norm(s) {
    return (s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }
  function active() { return !dialog || dialog.open; }

  function render(q) {
    if (!active()) return;
    q = norm(q);
    if (!q) { results.hidden = true; results.replaceChildren(); status.textContent = ''; return; }
    if (!INDEX) {
      status.textContent = S.searchError;
      results.hidden = true;
      return;
    }
    var terms = q.split(/\s+/);
    var hits = [];
    for (var i = 0; i < INDEX.length; i++) {
      var item = INDEX[i], title = item.title, hay = item.hay;
      if (!terms.every(function (term) {
      if (hay.includes(term)) return true;
      if (term.length < 5) return false;
      var ws = hay.split(' ');
      for (var wi = 0; wi < ws.length; wi++) {
        var w = ws[wi];
        if (w.length < 5) continue;
        var n = Math.min(w.length, term.length);
        if (Math.abs(w.length - term.length) <= 2 && w.slice(0, n - 1) === term.slice(0, n - 1)) return true;
      }
      return false;
    })) continue;
      var score = title.includes(q) ? 3 : terms.every(function (term) { return title.includes(term); }) ? 2 : hay.includes(q) ? 1 : 0;
      try {
        var url = new URL(item.u, location.href);
        if (url.origin === location.origin && /^https?:$/.test(url.protocol)) hits.push({item:item, score:score});
      } catch (err) {}
    }
    hits.sort(function (a,b) { return b.score - a.score; });
    results.replaceChildren();
    status.textContent = S.searchCount + hits.length;
    if (!hits.length) {
      var empty = document.createElement('div');
      empty.className = 'site-search-empty';
      empty.textContent = S.empty;
      results.appendChild(empty);
    } else {
      hits.forEach(function (hit) {
        var link = document.createElement('a');
        link.href = hit.item.u;
        link.textContent = hit.item.t;
        results.appendChild(link);
      });
    }
    results.hidden = false;
  }

  function search() {
    if (!input.value.trim()) { render(''); return; }
    if (!INDEX) status.textContent = S.searchLoading;
    ensureIndex(function () { render(input.value); });
  }
  input.addEventListener('input', search);
  input.addEventListener('focus', function () { if (input.value) search(); });
  document.addEventListener('click', function (e) {
    if (!dialog && !wrap.contains(e.target)) results.hidden = true;
  });

  // Native speech API: never start without a user click; report unsupported/error states.
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, listening = false, cancelled = false, ending = false;
  function setListening(on) {
    listening = on;
    mic.classList.toggle('listening', on);
    mic.setAttribute('aria-pressed', String(on));
    mic.setAttribute('aria-label', on ? S.voiceStop : S.voiceTitle);
    mic.title = on ? S.voiceStop : S.voiceTitle;
  }
  function cancelVoice() {
    if (rec && listening) {
      cancelled = true;
      ending = true;
      try { rec.abort(); } catch (err) { ending = false; }
      setListening(false);
    }
    voiceStatus.textContent = rec ? S.voicePrivacy : S.voiceUnsupported;
  }
  if (mic && SR) {
    try { rec = new SR(); } catch (err) {}
  }
  if (rec) {
    rec.lang = S.voiceLang || 'ru-RU';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    mic.setAttribute('aria-pressed', 'false');
    voiceStatus.textContent = S.voicePrivacy;
    rec.onstart = function () { if (!cancelled && active()) voiceStatus.textContent = S.voiceListening; };
    rec.onresult = function (e) {
      if (cancelled || !active()) return;
      var transcript = e.results[e.resultIndex || 0][0].transcript;
      if (transcript) { input.value = transcript; search(); }
      voiceStatus.textContent = S.voicePrivacy;
    };
    rec.onerror = function (e) {
      ending = true;
      setListening(false);
      if (cancelled || !active()) return;
      voiceStatus.textContent = ['not-allowed','service-not-allowed'].includes(e.error) ? S.voiceDenied : e.error === 'no-speech' ? S.voiceNoSpeech : S.voiceFailed;
    };
    rec.onend = function () {
      ending = false;
      setListening(false);
      if (voiceStatus.textContent === S.voiceListening || voiceStatus.textContent === S.voiceStarting) voiceStatus.textContent = S.voiceNoSpeech;
    };
    mic.addEventListener('click', function () {
      if (listening) { cancelVoice(); return; }
      if (ending) return;
      cancelled = false;
      try {
        rec.start();
        setListening(true);
        voiceStatus.textContent = S.voiceStarting;
      } catch (err) {
        setListening(false);
        voiceStatus.textContent = S.voiceFailed;
      }
    });
  } else if (mic) {
    mic.disabled = true;
    mic.title = S.voiceUnsupported;
    voiceStatus.textContent = S.voiceUnsupported;
  }
  if (dialog) dialog.addEventListener('close', function () {
    cancelVoice();
    input.value = '';
    results.hidden = true;
    results.replaceChildren();
    status.textContent = '';
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { cancelVoice(); results.hidden = true; input.value = ''; status.textContent = ''; }
  });
})();

// Виджеты главной страницы: рыночные индексы и новости (данные из market-data.js)
(function () {
  if (!window.MARKET) return;
  var M = window.MARKET;

  // Компактная строка индексов под шапкой (вверху справа)
  var strip = document.getElementById('indices-strip');
  if (strip && !document.body.classList.contains('cl-home') && M.indices && M.indices.length) {
    var frag = document.createDocumentFragment();
    for (var s = 0; s < M.indices.length; s++) {
      var x = M.indices[s];
      if (s > 0) {
        var sep = document.createElement('span');
        sep.className = 'idx-sep';
        sep.textContent = '·';
        frag.appendChild(sep);
      }
      var item = document.createElement('span');
      item.className = 'idx-item';
      var strong = document.createElement('strong');
      strong.textContent = x.name;
      item.appendChild(strong);
      item.appendChild(document.createTextNode(' ' + x.value + ' '));
      var delta = document.createElement('span');
      delta.className = x.down ? 'scfi-delta-down' : 'scfi-delta-up';
      delta.textContent = x.shortChange;
      item.appendChild(delta);
      frag.appendChild(item);
    }
    strip.replaceChildren(frag);
  }

  // Рыночные индексы (таблица)
  var idxBox = document.getElementById('indices-widget');
  if (idxBox && M.indices && M.indices.length) {
    var S = window.L10N || {};
    var hd = S.idxHeaders || ['Индекс', 'Значение', 'Изменение', 'На дату'];
    var table = document.createElement('table');
    var thead = document.createElement('thead');
    var htr = document.createElement('tr');
    for (var hi = 0; hi < hd.length; hi++) {
      var th = document.createElement('th');
      th.textContent = hd[hi];
      htr.appendChild(th);
    }
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = document.createElement('tbody');
    for (var i = 0; i < M.indices.length; i++) {
      var d = M.indices[i];
      var tr = document.createElement('tr');
      var td1 = document.createElement('td');
      var strongName = document.createElement('strong');
      strongName.textContent = d.name;
      td1.appendChild(strongName);
      td1.appendChild(document.createElement('br'));
      var metaFull = document.createElement('span');
      metaFull.className = 'scfi-meta';
      metaFull.textContent = d.full;
      td1.appendChild(metaFull);
      var td2 = document.createElement('td');
      var strongValue = document.createElement('strong');
      strongValue.textContent = d.value;
      td2.appendChild(strongValue);
      td2.appendChild(document.createTextNode(' '));
      var metaUnit = document.createElement('span');
      metaUnit.className = 'scfi-meta';
      metaUnit.textContent = d.unit;
      td2.appendChild(metaUnit);
      var td3 = document.createElement('td');
      td3.className = d.down ? 'scfi-delta-down' : 'scfi-delta-up';
      td3.textContent = d.change;
      var td4 = document.createElement('td');
      td4.className = 'scfi-meta';
      td4.textContent = d.date;
      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    idxBox.replaceChildren(table);
  }
  var updEl = document.getElementById('market-updated');
  if (updEl) updEl.textContent = M.updated;
})();

// Курсы валют ЦБ РФ (USD, EUR, CNY, AED) — добавляются в строку индексов
(function () {
  var strip = document.getElementById('indices-strip');
  var C = window.CURRENCY;
  if (!strip || document.body.classList.contains('cl-home') || !C || !C.rates || !C.rates.length) return;
  var en = document.documentElement.lang === 'en';
  var fx = document.createElement('span');
  fx.className = 'fx-strip';
  for (var i = 0; i < C.rates.length; i++) {
    var r = C.rates[i];
    if (i > 0) {
      var sep = document.createElement('span');
      sep.className = 'idx-sep';
      sep.textContent = '·';
      fx.appendChild(sep);
    }
    var item = document.createElement('span');
    item.className = 'idx-item';
    item.title = en ? r.nameEn : r.nameRu;
    var strong = document.createElement('strong');
    strong.textContent = r.code;
    item.appendChild(strong);
    item.appendChild(document.createTextNode(' ' + r.value + ' ₽ '));
    var delta = document.createElement('span');
    delta.className = r.up ? 'scfi-delta-up' : 'scfi-delta-down';
    delta.textContent = r.change;
    item.appendChild(delta);
    fx.appendChild(item);
  }
  strip.appendChild(fx);
})();

// Новости (данные из news-data.js)
(function () {
  var newsBox = document.getElementById('news-widget');
  var newsData = window.NEWS;
  if (newsBox && newsData && newsData.items && newsData.items.length) {
    var list = document.createElement('ul');
    list.className = 'news-list';
    for (var j = 0; j < newsData.items.length; j++) {
      var n = newsData.items[j];
      try {
        var url = new URL(n.url);
        if (!/^https?:$/.test(url.protocol) || !url.hostname) continue;
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = url.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = n.title;
        var info = document.createElement('span'); info.className = 'news-src';
        info.textContent = n.src + ' · ' + n.date;
        li.append(a, info); list.append(li);
      } catch (err) {}
    }
    newsBox.replaceChildren(list);
    var newsUpd = document.getElementById('news-updated');
    if (newsUpd && newsData.updated) newsUpd.textContent = newsData.updated;
  }
})();

// Форма связи (Formspree)
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('contact-status');
  var T = window.L10N;
  var ENDPOINT = 'https://formspree.io/f/xkjjlpzw';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('cf-name').value.trim();
    var email = document.getElementById('cf-email').value.trim();
    var msg = document.getElementById('cf-message').value.trim();
    var gotcha = document.getElementById('cf-company').value;
    if (gotcha) {
      // бот заполнил скрытое поле — молча игнорируем
      status.textContent = T.formThanks;
      status.style.color = '#1a7a3a';
      form.reset();
      return;
    }
    if (!msg) {
      status.textContent = T.formEmpty;
      status.style.color = '#b00020';
      return;
    }
    if (!email || email.indexOf('@') < 0) {
      status.textContent = T.formBadEmail;
      status.style.color = '#b00020';
      return;
    }
    status.textContent = T.formSending;
    status.style.color = '#5c6672';
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name: name, email: email, message: msg, _gotcha: gotcha })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.ok) {
          status.textContent = T.formThanks;
          status.style.color = '#1a7a3a';
          form.reset();
        } else {
          status.textContent = T.formNotSent + (d.error || 'error');
          status.style.color = '#b00020';
        }
      })
      .catch(function () {
        status.textContent = T.formError;
        status.style.color = '#b00020';
      });
  });
})();

// Кнопка «наверх»
(function () {
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'scroll-top';
  var topLabel = document.documentElement.lang === 'en' ? 'Back to top' : 'Наверх';
  btn.setAttribute('aria-label', topLabel);
  btn.setAttribute('title', topLabel);
  btn.textContent = '↑';
  document.body.appendChild(btn);

  function onScroll() {
    if (window.scrollY > 400) { btn.classList.add('visible'); }
    else { btn.classList.remove('visible'); }
  }
  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

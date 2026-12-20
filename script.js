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
    voicePrivacy: 'Recognition may use your browser’s online speech service.',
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
    voicePrivacy: 'Для распознавания браузер может использовать свой онлайн-сервис.',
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
  btn.innerHTML = '<span></span><span></span><span></span>';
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
  wrap.innerHTML = '<div class="site-search-box">' +
                   '<input type="search" id="site-search-input" placeholder="' + S.searchPlaceholder + '" autocomplete="off" aria-label="' + S.searchAria + '">' +
                   '<button type="button" id="site-search-mic" class="site-search-mic" title="' + S.voiceTitle + '" aria-label="' + S.voiceTitle + '">🎤</button>' +
                   '</div>' +
                   '<div id="site-search-status" class="site-search-status" role="status" aria-live="polite"></div>' +
                   '<div id="site-voice-status" class="site-search-status" role="status" aria-live="polite"></div>' +
                   '<div id="site-search-results" class="site-search-results" hidden></div>';
  (document.getElementById('cl-search-mount') || header).appendChild(wrap);

  var input = document.getElementById('site-search-input');
  var results = document.getElementById('site-search-results');
  var mic = document.getElementById('site-search-mic');
  if (!input || !results) return;

  var status = document.getElementById('site-search-status');
  var voiceStatus = document.getElementById('site-voice-status');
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
      if (!terms.every(function (term) { return hay.includes(term); })) continue;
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
    var parts = [];
    for (var s = 0; s < M.indices.length; s++) {
      var x = M.indices[s];
      var xc = x.down ? 'scfi-delta-down' : 'scfi-delta-up';
      parts.push('<span class="idx-item"><strong>' + x.name + '</strong> ' + x.value +
        ' <span class="' + xc + '">' + x.shortChange + '</span></span>');
    }
    strip.innerHTML = parts.join('<span class="idx-sep">·</span>');
  }

  // Рыночные индексы (таблица)
  var idxBox = document.getElementById('indices-widget');
  if (idxBox && M.indices && M.indices.length) {
    var S = window.L10N || {};
    var hd = S.idxHeaders || ['Индекс', 'Значение', 'Изменение', 'На дату'];
    var rows = '';
    for (var i = 0; i < M.indices.length; i++) {
      var d = M.indices[i];
      var cls = d.down ? 'scfi-delta-down' : 'scfi-delta-up';
      rows += '<tr>' +
        '<td><strong>' + d.name + '</strong><br><span class="scfi-meta">' + d.full + '</span></td>' +
        '<td><strong>' + d.value + '</strong> <span class="scfi-meta">' + d.unit + '</span></td>' +
        '<td class="' + cls + '">' + d.change + '</td>' +
        '<td class="scfi-meta">' + d.date + '</td>' +
        '</tr>';
    }
    idxBox.innerHTML = '<table><thead><tr><th>' + hd[0] + '</th><th>' + hd[1] + '</th><th>' + hd[2] + '</th><th>' + hd[3] + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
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
  var parts = [];
  for (var i = 0; i < C.rates.length; i++) {
    var r = C.rates[i];
    var cls = r.up ? 'scfi-delta-up' : 'scfi-delta-down';
    var nm = en ? r.nameEn : r.nameRu;
    parts.push('<span class="idx-item" title="' + nm + '"><strong>' + r.code + '</strong> ' + r.value + ' &#8381; <span class="' + cls + '">' + r.change + '</span></span>');
  }
  var fx = document.createElement('span');
  fx.className = 'fx-strip';
  fx.innerHTML = parts.join('<span class="idx-sep">·</span>');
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
        if (!/^https?:$/.test(url.protocol)) continue;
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
  btn.innerHTML = '&#8593;';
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

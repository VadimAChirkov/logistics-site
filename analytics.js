/* CHIRKOV LOGISTICS — централизованная загрузка Яндекс.Метрики.
 * Счётчик грузится ТОЛЬКО после явного согласия посетителя (см. consent.js).
 * Вебвизор отключён (webvisor:false). При выключенном JavaScript аналитика не грузится.
 * noscript-пиксель удалён — обхода механизма согласия нет.
 */
(function () {
  'use strict';
  var COUNTER_ID = 114146146;
  var CONSENT_KEY = 'cl-analytics-consent'; // 'granted' | 'denied' | отсутствует
  var loaded = false;

  function storage() {
    try { return window.localStorage; } catch (e) { return null; }
  }
  function granted() {
    var s = storage();
    return !!(s && s.getItem(CONSENT_KEY) === 'granted');
  }

  function load() {
    if (loaded || !granted()) return;
    loaded = true;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=' + COUNTER_ID, 'ym');
    if (window.ym) {
      ym(COUNTER_ID, 'init', { webvisor: false, clickmap: true, accurateTrackBounce: true, trackLinks: true });
    }
  }

  window.__clAnalytics = {
    load: load,
    granted: granted,
    grant: function () {
      var s = storage();
      if (s) { try { s.setItem(CONSENT_KEY, 'granted'); } catch (e) {} }
      load();
    },
    deny: function () {
      var s = storage();
      if (s) { try { s.setItem(CONSENT_KEY, 'denied'); } catch (e) {} }
    },
    revoke: function () {
      // Отзыв согласия: снимаем флаг и перезагружаем страницу — счётчик больше не грузится.
      var s = storage();
      if (s) { try { s.setItem(CONSENT_KEY, 'denied'); } catch (e) {} }
      try { window.location.reload(); } catch (e) {}
    }
  };

  load();
})();

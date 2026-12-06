/*
 * Site engagement bar: visitor count, per-page Like, and email contact.
 * Counts are stored with the free Abacus counter API (https://abacus.jasoncameron.dev).
 * Included on every page with: <script src="/assets/engage.js" defer></script>
 * (c) 2026 Samir Kumar Sahoo. All rights reserved.
 */
(function () {
  if (window.__ssEngage) return;
  window.__ssEngage = true;

  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'samirsahoo-github-io';
  // Email assembled at runtime to keep it out of plain-text scrapers.
  var EMAIL = ['sahoo.samir', 'gmail.com'].join('@');

  function store(get, key, val) {
    try {
      if (get) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  function pageKey() {
    var p = location.pathname.replace(/index\.html$/, '').replace(/\/+$/, '') || '/';
    var h = 5381;
    for (var i = 0; i < p.length; i++) h = ((h << 5) + h + p.charCodeAt(i)) >>> 0;
    return 'like-' + h.toString(36);
  }

  function counter(action, key) {
    return fetch(API + '/' + action + '/' + NS + '/' + key, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : { value: 0 }; })
      .then(function (d) { return typeof d.value === 'number' && d.value > 0 ? d.value : 0; });
  }

  function fmt(n) {
    try { return n.toLocaleString(); } catch (e) { return String(n); }
  }

  var css =
    '.ss-engage{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:24px 0 8px;padding:12px 0;' +
    'font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--muted,var(--text-muted,#5f5e59))}' +
    '.site-footer__inner>.ss-engage{grid-column:1/-1;margin:0 0 4px;padding:0 0 14px;border-bottom:1px solid var(--border,#dcdad3)}' +
    '.ss-engage__stat{display:inline-flex;align-items:center;gap:6px;margin-right:auto}' +
    '.ss-engage__btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;cursor:pointer;' +
    'border:1px solid var(--border,#dcdad3);background:var(--surface,transparent);' +
    'color:var(--text,inherit);font:inherit;text-decoration:none;transition:border-color .15s,color .15s}' +
    '.ss-engage__btn:hover,.ss-engage__btn:focus-visible{border-color:var(--accent,#1f5fae);outline:none}' +
    '.ss-engage__btn[aria-pressed="true"]{color:#c8364b;border-color:#c8364b;cursor:default}' +
    '.ss-engage__btn[aria-pressed="true"] svg{fill:currentColor}' +
    '.ss-engage svg{width:16px;height:16px;flex:none}' +
    '.ss-engage__count{font-variant-numeric:tabular-nums}';

  var ICON_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var ICON_HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
  var ICON_MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>';

  function build() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var bar = document.createElement('div');
    bar.className = 'ss-engage';
    bar.innerHTML =
      '<span class="ss-engage__stat" title="Unique visitors to samirsahoo.github.io">' + ICON_EYE +
      '<span><span class="ss-engage__count" data-ss="visits">…</span> visitors</span></span>' +
      '<button type="button" class="ss-engage__btn" data-ss="like" aria-pressed="false">' + ICON_HEART +
      '<span data-ss="like-label">Like</span> <span class="ss-engage__count" data-ss="likes"></span></button>' +
      '<a class="ss-engage__btn" data-ss="mail" href="#">' + ICON_MAIL + '<span>Contact me</span></a>';

    // Place inside the existing footer when present, else at the end of the page content.
    var host = document.querySelector('.site-footer__inner') || document.querySelector('footer');
    if (host) host.insertBefore(bar, host.firstChild);
    else (document.querySelector('main') || document.body).appendChild(bar);

    var q = function (n) { return bar.querySelector('[data-ss="' + n + '"]'); };

    // Contact link
    var mail = q('mail');
    mail.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Hello from samirsahoo.github.io: ' + document.title) +
      '&body=' + encodeURIComponent('\n\n---\nPage: ' + location.href);
    mail.title = 'Email ' + EMAIL;

    // Visitors: count each browser once; afterwards just read the total.
    var visited = store(true, 'ss_visited');
    counter(visited ? 'get' : 'hit', 'visits').then(function (n) {
      if (!visited) store(false, 'ss_visited', '1');
      q('visits').textContent = n ? fmt(n) : '—';
    }).catch(function () { q('visits').textContent = '—'; });

    // Likes: per page, one like per browser.
    var key = pageKey();
    var btn = q('like');
    var setLiked = function () {
      btn.setAttribute('aria-pressed', 'true');
      btn.disabled = true;
      q('like-label').textContent = 'Liked';
    };
    var setCount = function (n) { q('likes').textContent = n ? fmt(n) : ''; };
    if (store(true, 'ss_' + key)) setLiked();
    counter('get', key).then(setCount).catch(function () {});
    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      setLiked();
      store(false, 'ss_' + key, '1');
      counter('hit', key).then(setCount).catch(function () {});
    });
  }

  // Page-view analytics with GoatCounter (https://www.goatcounter.com): cookieless,
  // no personal data stored. Dashboard: https://samirsahoo.goatcounter.com
  // count.js ignores localhost and pre-rendered pages on its own.
  function analytics() {
    if (document.querySelector('script[data-goatcounter]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://samirsahoo.goatcounter.com/count');
    document.head.appendChild(s);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  analytics();
})();

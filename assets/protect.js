/*
 * Content protection for the Knowledge Hubs: discourages copying, saving,
 * printing and casual scraping of article text, code and diagrams.
 * Included on every hub page with: <script src="/assets/protect.js" defer></script>
 * The landing page (/) is left untouched.
 *
 * This is a deterrent, not access control: anything a browser can render can
 * still be read by someone determined. The content is protected by copyright.
 * (c) 2026 Samir Kumar Sahoo. All rights reserved.
 */
(function () {
  if (window.__ssProtect) return;
  window.__ssProtect = true;

  var path = location.pathname.replace(/index\.html$/, '');
  if (path === '/' || path === '') return;

  var NOTICE = '© 2026 Samir Kumar Sahoo. All rights reserved. ' +
    'Content from this site may not be copied, reproduced or redistributed without written permission.';

  // Form fields stay usable, so hub search and diagram finders keep working.
  function editable(t) {
    if (!t || t.nodeType !== 1) t = t && t.parentElement;
    if (!t || !t.closest) return false;
    return !!t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
  }

  var css =
    'html body{-webkit-user-select:none;-moz-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    'html body input,html body textarea,html body select,html body [contenteditable]' +
    '{-webkit-user-select:text;-moz-user-select:text;user-select:text}' +
    'img,svg,canvas{-webkit-user-drag:none;user-drag:none}' +
    // Copy-to-clipboard buttons on code blocks, and the Archify export/copy menu.
    '.copy-btn,.export-wrap,[data-action="copy"],[data-action="copy-share-card"],' +
    '[data-action="route-share-card"],[data-action="reach-share-card"]{display:none!important}' +
    '@media print{html body *{display:none!important}' +
    'html body::after{content:"Printing is disabled. ' + NOTICE.replace(/"/g, '\\"') + '";' +
    'display:block!important;padding:2em;font:14px/1.5 sans-serif}}';

  var style = document.createElement('style');
  style.setAttribute('data-ss-protect', '');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  function block(e) {
    if (editable(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
  }

  ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'].forEach(function (type) {
    document.addEventListener(type, block, true);
  });

  // If something still reaches the clipboard, replace it with the notice.
  document.addEventListener('copy', function (e) {
    if (editable(e.target) || !e.clipboardData) return;
    e.clipboardData.setData('text/plain', NOTICE);
    e.preventDefault();
  }, true);

  // Ctrl/Cmd + C, X, A, S, P, U and Ctrl+Shift+S (save, print, view source, select all).
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    var k = (e.key || '').toLowerCase();
    if (editable(e.target) && (k === 'c' || k === 'x' || k === 'a')) return;
    if (k === 'c' || k === 'x' || k === 'a' || k === 's' || k === 'p' || k === 'u') {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener('beforeprint', function () {
    try { window.getSelection().removeAllRanges(); } catch (err) { /* ignore */ }
  });

  // Prevent the pages from being framed by other sites to lift their content.
  try {
    if (window.top !== window.self && document.referrer &&
        new URL(document.referrer).origin !== location.origin) {
      window.top.location = location.href;
    }
  } catch (err) { /* cross-origin top: ignore */ }
})();

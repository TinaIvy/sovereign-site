/* Keeps the booking calendar (an iframe from tyonilo.com) fully visible on narrow phones.
   The calendar needs about 340px of width. When the space on the page is narrower than that,
   the calendar is drawn at 340px and scaled down to fit, so nothing is cut off and nothing
   scrolls sideways. On wider screens this does nothing. */
(function () {
  var MIN = 340;

  /* Less white space around the calendar in the booking popup on small screens. */
  var st = document.createElement('style');
  st.textContent = '@media(max-width:600px){.pop{padding:14px 6px!important}.pop-in{padding:30px 12px 18px!important}}';
  document.head.appendChild(st);

  function isCal(el) {
    return el && el.tagName === 'IFRAME' && /tyonilo\.com\/book/.test(el.getAttribute('src') || '');
  }

  function fit(f) {
    var box = f.parentElement;
    if (!box) return;
    var w = box.clientWidth;
    if (!w) return; /* hidden (popup closed); runs again when it opens */
    if (f._h === undefined) {
      f._h = parseFloat(getComputedStyle(f).height) || 760;
      f._w = f.style.width;
    }
    if (w < MIN) {
      var s = w / MIN;
      f.style.width = MIN + 'px';
      f.style.height = f._h + 'px';
      f.style.transformOrigin = '0 0';
      f.style.transform = 'scale(' + s + ')';
      f.style.marginBottom = '-' + Math.round(f._h * (1 - s)) + 'px';
    } else {
      f.style.width = f._w;
      f.style.transform = '';
      f.style.transformOrigin = '';
      f.style.marginBottom = '';
    }
  }

  var ro = window.ResizeObserver ? new ResizeObserver(function (entries) {
    entries.forEach(function (en) {
      Array.prototype.forEach.call(en.target.children, function (c) { if (isCal(c)) fit(c); });
    });
  }) : null;
  var seen = [];

  function watch(f) {
    if (!isCal(f)) return;
    if (ro && f.parentElement && seen.indexOf(f.parentElement) === -1) { seen.push(f.parentElement); ro.observe(f.parentElement); }
    fit(f);
  }

  function scan() { Array.prototype.forEach.call(document.querySelectorAll('iframe'), watch); }

  scan();
  document.addEventListener('DOMContentLoaded', scan);
  window.addEventListener('load', scan);
  window.addEventListener('resize', scan);
  window.addEventListener('orientationchange', scan);

  /* The popup adds its calendar when first opened. */
  if (window.MutationObserver) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          if (isCal(n)) watch(n);
          else if (n.querySelectorAll) Array.prototype.forEach.call(n.querySelectorAll('iframe'), watch);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
})();

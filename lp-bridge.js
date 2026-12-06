/* Hands the visitor ID and ad click IDs to the booking calendar (an iframe from tyonilo.com).
   The calendar cannot read this site's cookies, so it asks and this answers.
   Only the calendar's own address gets an answer. Nothing here changes how the page looks. */
(function () {
  var ALLOWED = ['https://tyonilo.com', 'https://www.tyonilo.com'];
  window.addEventListener('message', function (e) {
    if (ALLOWED.indexOf(e.origin) === -1 || !e.data || e.data.type !== 'lp-attr-request') return;
    var lp = window.LP || {};
    var payload = {
      type: 'lp-attr',
      lp_id: lp.id || '',
      attr: lp.attr || {},
      page_url: location.href.split('#')[0].slice(0, 490),
      referrer: (document.referrer || '').slice(0, 490)
    };
    try { e.source.postMessage(payload, e.origin); } catch (x) {}
  });
})();

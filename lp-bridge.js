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

/* Remembers the booked date and time for the thank-you page. The calendar sends it right before the page moves on to /thank-you. */
(function () {
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://tyonilo.com' && e.origin !== 'https://www.tyonilo.com') return;
    var d = e.data;
    if (!d || d.type !== 'consultation-booked' || typeof d.start !== 'string') return;
    if (isNaN(new Date(d.start).getTime())) return;
    try { localStorage.setItem('lp_booked', JSON.stringify({ start: d.start, tz: String(d.tz || '').slice(0, 60), t: Date.now() })); } catch (x) {}
  });
})();

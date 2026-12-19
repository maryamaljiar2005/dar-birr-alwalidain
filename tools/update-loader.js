/* Self-update: a newer copy the app downloaded earlier is kept in this device's storage and opened in place of the built-in one.
   If that newer copy ever fails to start, the next launch goes back to the built-in copy and never opens that version again. */
(function () {
  if (window.DAR_SWAPPED) return;
  var K = 'dar-alwalidain-upd-', ls;
  try { ls = window.localStorage; } catch (e) { return; }
  try {
    var v = Number(ls.getItem(K + 'v')) || 0, bad = ls.getItem(K + 'bad'), boot = ls.getItem(K + 'boot');
    if (boot) { if (Number(boot) === v) { ls.setItem(K + 'bad', String(v)); bad = String(v); } ls.removeItem(K + 'boot'); }
    if (v && v <= window.DAR_BUILD) { ls.removeItem(K + 'html'); ls.removeItem(K + 'v'); return; }
    if (!v || String(v) === bad || /[?&]safe\b/.test(location.search)) return;
    var h = ls.getItem(K + 'html');
    if (!h || h.indexOf('window.DAR_BUILD = ' + v + ';') < 0) return;
    window.DAR_SWAP = h;
    ls.setItem(K + 'boot', String(v));
    document.documentElement.style.visibility = 'hidden';
    document.addEventListener('DOMContentLoaded', function () {
      window.DAR_SWAPPED = true;
      // a newer copy that does not start within 10 seconds is set aside, and the built-in copy opens
      setTimeout(function () { try { if (ls.getItem(K + 'boot') === String(v)) { ls.setItem(K + 'bad', String(v)); ls.removeItem(K + 'boot'); location.reload(); } } catch (e) {} }, 10000);
      document.open(); document.write(h); document.close();
    }, {once: true});
  } catch (e) {}
})();

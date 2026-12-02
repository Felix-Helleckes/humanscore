// "Daily #N · Next test in 3:12:09": same numbering as the app (#1 = 1 Dec 2026, local calendar days).
(function () {
  var el = document.getElementById('daily');
  if (!el) return;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var now = new Date();
    var a = Date.UTC(2026, 11, 1), b = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var n = Math.round((b - a) / 864e5) + 1;
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
    var s = Math.floor(next / 1000), t = Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
    el.textContent = el.dataset.daily.replace('{n}', n) + ' · ' + el.dataset.next.replace('{time}', t);
  }
  tick(); setInterval(tick, 1000);
})();

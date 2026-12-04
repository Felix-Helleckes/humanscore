// Sequence memory test: tiles on a 3x3 grid light up in order, the player repeats the order.
// Each level adds one step. One mistake ends the run. Texts come from data-* on #mt.
(function () {
  var box = document.getElementById('mt');
  if (!box) return;
  var t = box.dataset;
  var grid = document.getElementById('mt-grid');
  var info = document.getElementById('mt-info');
  var start = document.getElementById('mt-start');
  var result = document.getElementById('mt-result');
  var seq = [], pos = 0, accepting = false, tiles = [];

  for (var i = 0; i < 9; i++) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mt-tile';
    b.dataset.i = i;
    b.setAttribute('aria-label', t.tile + ' ' + (i + 1));
    grid.appendChild(b);
    tiles.push(b);
  }

  function flash(i, cls, ms) {
    tiles[i].classList.add(cls);
    setTimeout(function () { tiles[i].classList.remove(cls); }, ms);
  }
  function rating(l) {
    if (l >= 12) return t.r1;
    if (l >= 9) return t.r2;
    if (l >= 6) return t.r3;
    return t.r4;
  }

  function play() {
    accepting = false;
    pos = 0;
    info.textContent = t.watch.replace('{n}', seq.length);
    var step = Math.max(320, 620 - seq.length * 20);
    seq.forEach(function (idx, k) {
      setTimeout(function () { flash(idx, 'on', step * 0.65); }, 600 + k * step);
    });
    setTimeout(function () { accepting = true; info.textContent = t.yourTurn; }, 600 + seq.length * step);
  }

  function next() {
    var n;
    do { n = Math.floor(Math.random() * 9); } while (seq.length && n === seq[seq.length - 1]);
    seq.push(n);
    play();
  }

  function finish() {
    accepting = false;
    var level = seq.length - 1;
    result.hidden = false;
    result.querySelector('.mt-level').textContent = String(level);
    result.querySelector('.mt-rating').textContent = rating(level);
    start.hidden = false;
    start.textContent = t.again;
    info.textContent = '';
    if (window.BJChallenge) window.BJChallenge.done(level);
    try { localStorage.setItem('bj-mt-best', String(Math.max(level, +(localStorage.getItem('bj-mt-best') || 0)))); } catch (e) {}
  }

  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.mt-tile');
    if (!b || !accepting) return;
    var i = +b.dataset.i;
    if (i === seq[pos]) {
      flash(i, 'ok', 180);
      pos++;
      if (pos === seq.length) { accepting = false; setTimeout(next, 500); }
    } else {
      flash(i, 'bad', 600);
      flash(seq[pos], 'on', 600);
      finish();
    }
  });

  start.addEventListener('click', function () {
    seq = [];
    result.hidden = true;
    start.hidden = true;
    next();
  });

  document.querySelectorAll('[data-store]').forEach(function (a) {
    if (window.HS_LINKS) a.href = window.HS_LINKS[a.getAttribute('data-store')];
  });
})();

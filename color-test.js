// Color vision test: find the tile with a slightly different colour. The grid grows and the
// difference shrinks each level; three mistakes end the run. Texts come from data-* on #ct.
(function () {
  var box = document.getElementById('ct');
  if (!box) return;
  var t = box.dataset;
  var grid = document.getElementById('ct-grid');
  var info = document.getElementById('ct-info');
  var start = document.getElementById('ct-start');
  var result = document.getElementById('ct-result');
  var level = 0, lives = 3, odd = -1, running = false;

  function fmt(s, a, b) { return s.replace('{a}', a).replace('{b}', b); }
  function sizeFor(l) { return Math.min(2 + Math.floor((l + 1) / 2), 8); }       // 2x2 … 8x8
  function deltaFor(l) { return Math.max(1.5, 24 * Math.pow(0.86, l)); }         // lightness gap in %

  function rating(l) {
    if (l >= 24) return t.r1;
    if (l >= 17) return t.r2;
    if (l >= 10) return t.r3;
    return t.r4;
  }

  function render() {
    var n = sizeFor(level), d = deltaFor(level);
    var h = Math.floor(Math.random() * 360), s = 45 + Math.random() * 30, l = 42 + Math.random() * 16;
    var up = l + d <= 92;
    odd = Math.floor(Math.random() * n * n);
    grid.style.gridTemplateColumns = 'repeat(' + n + ',1fr)';
    grid.textContent = '';
    for (var i = 0; i < n * n; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ct-tile';
      b.setAttribute('aria-label', t.tile);
      var li = i === odd ? (up ? l + d : l - d) : l;
      b.style.background = 'hsl(' + h + ',' + s.toFixed(1) + '%,' + li.toFixed(1) + '%)';
      b.dataset.i = i;
      grid.appendChild(b);
    }
    info.textContent = fmt(t.status, level + 1, lives);
  }

  function finish() {
    running = false;
    grid.textContent = '';
    result.hidden = false;
    result.querySelector('.ct-level').textContent = String(level);
    result.querySelector('.ct-rating').textContent = rating(level);
    start.hidden = false;
    start.textContent = t.again;
    info.textContent = '';
    if (window.BJChallenge) window.BJChallenge.done(level);
    try { localStorage.setItem('bj-ct-best', String(Math.max(level, +(localStorage.getItem('bj-ct-best') || 0)))); } catch (e) {}
  }

  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.ct-tile');
    if (!b || !running) return;
    if (+b.dataset.i === odd) {
      level++;
      render();
    } else {
      lives--;
      grid.children[odd].classList.add('ct-show');
      if (lives <= 0) { setTimeout(finish, 700); running = false; return; }
      running = false;
      setTimeout(function () { running = true; render(); }, 700);
    }
  });

  start.addEventListener('click', function () {
    level = 0; lives = 3; running = true;
    result.hidden = true; start.hidden = true;
    render();
  });

  document.querySelectorAll('[data-store]').forEach(function (a) {
    if (window.HS_LINKS) a.href = window.HS_LINKS[a.getAttribute('data-store')];
  });
})();

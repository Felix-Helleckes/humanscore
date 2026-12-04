// Reaction time test: 5 rounds, average in milliseconds. Texts come from data-* on #rt.
(function () {
  var box = document.getElementById('rt');
  if (!box) return;
  var t = box.dataset;
  var label = box.querySelector('.rt-big');
  var small = box.querySelector('.rt-small');
  var list = document.getElementById('rt-list');
  var result = document.getElementById('rt-result');
  var ROUNDS = 5;
  var state = 'idle', timer = null, shownAt = 0, times = [];

  function fmt(s, v) { return s.replace('{n}', v); }
  function set(cls, big, sm) {
    box.className = 'rt ' + cls;
    label.textContent = big;
    small.textContent = sm || '';
  }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  function waitPhase() {
    state = 'wait';
    set('wait', t.wait, fmt(t.round, times.length + 1) + ' / ' + ROUNDS);
    timer = setTimeout(function () {
      state = 'go';
      shownAt = now();
      set('go', t.go, '');
    }, 1200 + Math.random() * 2600);
  }

  function rating(ms) {
    if (ms < 200) return t.r1;
    if (ms < 250) return t.r2;
    if (ms < 300) return t.r3;
    return t.r4;
  }

  function finish() {
    var avg = Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length);
    var best = Math.min.apply(null, times);
    state = 'done';
    set('done', avg + ' ms', t.again);
    result.hidden = false;
    result.querySelector('.rt-avg').textContent = avg + ' ms';
    result.querySelector('.rt-best').textContent = best + ' ms';
    result.querySelector('.rt-rating').textContent = rating(avg);
    if (window.BJChallenge) window.BJChallenge.done(avg);
    try { localStorage.setItem('bj-rt-best', String(Math.min(best, +(localStorage.getItem('bj-rt-best') || 9999)))); } catch (e) {}
  }

  function press(e) {
    if (e) e.preventDefault();
    if (state === 'idle' || state === 'done') {
      times = [];
      list.textContent = '';
      result.hidden = true;
      waitPhase();
    } else if (state === 'wait') {
      clearTimeout(timer);
      state = 'early';
      set('early', t.early, t.tapRetry);
    } else if (state === 'early') {
      waitPhase();
    } else if (state === 'go') {
      var ms = Math.round(now() - shownAt);
      times.push(ms);
      var li = document.createElement('li');
      li.textContent = ms + ' ms';
      list.appendChild(li);
      if (times.length >= ROUNDS) { finish(); return; }
      state = 'between';
      set('between', ms + ' ms', t.next);
    } else if (state === 'between') {
      waitPhase();
    }
  }

  box.addEventListener('pointerdown', press);
  box.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') press(e);
  });
  document.querySelectorAll('[data-store]').forEach(function (a) {
    if (window.HS_LINKS) a.href = window.HS_LINKS[a.getAttribute('data-store')];
  });
})();

// Challenge links for the three web tests: "Challenge a friend" shares the page URL with
// ?vs=<result>. Whoever opens it sees the friend's result above the test and, after their
// own run, whether they won. Reaction: lower is better (ms); colour and memory: levels.
(function () {
  var de = (document.documentElement.lang || '').slice(0, 2) === 'de';
  var T = {
    rt: { unit: function (v) { return v + ' ms'; }, lower: true,
      banner: de ? 'Herausforderung: Dein Freund hat im Schnitt {f}. Bist du schneller?' : 'Challenge: your friend averaged {f}. Can you beat it?',
      share: de ? 'Ich habe im Brain-Jog-Reaktionstest {v} im Schnitt. Bist du schneller?' : 'I averaged {v} on the Brain Jog reaction test. Can you beat me?' },
    ct: { unit: function (v) { return de ? v + ' Level' : v + (v === 1 ? ' level' : ' levels'); }, lower: false,
      banner: de ? 'Herausforderung: Dein Freund hat {f} geschafft. Schaffst du mehr?' : 'Challenge: your friend cleared {f}. Can you beat it?',
      share: de ? 'Ich habe im Brain-Jog-Farbtest {v} geschafft. Schaffst du mehr?' : 'I cleared {v} on the Brain Jog colour test. Can you beat me?' },
    mt: { unit: function (v) { return de ? v + ' Schritte' : v + ' steps'; }, lower: false,
      banner: de ? 'Herausforderung: Dein Freund hat sich {f} gemerkt. Schaffst du mehr?' : 'Challenge: your friend remembered {f}. Can you beat it?',
      share: de ? 'Ich habe mir im Brain-Jog-Gedächtnistest {v} gemerkt. Schaffst du mehr?' : 'I remembered {v} on the Brain Jog memory test. Can you beat me?' }
  };
  var L = de
    ? { btn: 'Freund herausfordern', copied: 'Link kopiert – schick ihn deinem Freund', win: 'Gewonnen! {v} gegen {f}.', lose: 'Diesmal nicht: {v} gegen {f}. Nochmal?', tie: 'Unentschieden: beide {v}.' }
    : { btn: 'Challenge a friend', copied: 'Link copied – send it to a friend', win: 'You won! {v} vs {f}.', lose: 'Not this time: {v} vs {f}. Try again?', tie: "It's a tie: both {v}." };

  var kind = document.getElementById('rt') ? 'rt' : document.getElementById('ct') ? 'ct' : document.getElementById('mt') ? 'mt' : null;
  if (!kind) return;
  var t = T[kind];
  var q = new URLSearchParams(location.search);
  var vs = parseInt(q.get('vs') || '', 10);
  if (!(vs > 0 && vs < 100000)) vs = null;
  function fill(s, v, f) { return s.replace('{v}', v != null ? t.unit(v) : '').replace('{f}', f != null ? t.unit(f) : ''); }

  if (vs != null) {
    var b = document.createElement('p');
    b.className = 'bj-ch-banner';
    b.textContent = fill(t.banner, null, vs);
    var anchor = document.getElementById(kind);
    anchor.parentNode.insertBefore(b, anchor);
  }

  function shareUrl(v) {
    return location.origin + location.pathname + '?vs=' + v + '&ref=challenge';
  }

  window.BJChallenge = {
    done: function (v) {
      var result = document.getElementById(kind + '-result');
      if (!result) return;
      var box = result.querySelector('.bj-ch');
      if (!box) { box = document.createElement('div'); box.className = 'bj-ch'; result.appendChild(box); }
      box.textContent = '';
      if (vs != null) {
        var verdict = document.createElement('p');
        var better = t.lower ? v < vs : v > vs;
        verdict.className = 'bj-ch-verdict' + (better ? ' win' : '');
        verdict.textContent = fill(v === vs ? L.tie : better ? L.win : L.lose, v, vs);
        box.appendChild(verdict);
      }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bj-ch-btn';
      btn.textContent = L.btn;
      var note = document.createElement('p');
      note.className = 'bj-ch-note';
      btn.addEventListener('click', function () {
        var url = shareUrl(v), text = fill(t.share, v, null);
        if (navigator.share) {
          navigator.share({ text: text, url: url }).catch(function () {});
          return;
        }
        var all = text + ' ' + url;
        (navigator.clipboard ? navigator.clipboard.writeText(all) : Promise.reject()).then(function () {
          note.textContent = L.copied;
        }, function () {
          note.textContent = all;
        });
      });
      box.appendChild(btn);
      box.appendChild(note);
    }
  };
})();

/* ROTTA.RODEO — shared behaviour loaded by every game page.
   Keeps the iframe shell in sync without touching each game's own logic. */
(function () {
  'use strict';

  // 1) Arrow keys / space are game controls inside an iframe: stop the page from scrolling.
  window.addEventListener('keydown', function (e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].indexOf(e.key) !== -1) {
      e.preventDefault();
    }
  }, { passive: false });

  // 2) Tapping the play field should start the game, not only the ALOITA button.
  function startButton() {
    var btns = Array.prototype.slice.call(document.querySelectorAll('button'));
    return btns.filter(function (b) {
      return /^(aloita|pelaa|start)$/i.test(b.textContent.trim()) && b.offsetParent !== null;
    })[0];
  }

  document.addEventListener('pointerdown', function (e) {
    var canvas = document.getElementById('gameCanvas') || document.getElementById('game');
    if (!canvas || !canvas.contains(e.target)) return;
    var b = startButton();
    if (b) {
      // Let the game's own handler decide; a synthetic click is enough for all seven games.
      setTimeout(function () { if (startButton()) b.click(); }, 0);
    }
  }, true);

  // 3) Tell the shell when the stored best score changes so the nav stars stay fresh.
  var last = '';
  function snapshot() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k.indexOf('rottarodeo_highscore_') === 0 || k === 'yorotta-best')) {
          out.push(k + '=' + localStorage.getItem(k));
        }
      }
    } catch (err) { return; }
    var s = out.sort().join('|');
    if (s !== last) {
      last = s;
      try { parent.postMessage({ type: 'rr-scores' }, location.origin); } catch (err) {}
    }
  }
  snapshot();
  setInterval(snapshot, 2000);
})();

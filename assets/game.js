/* ROTTA.RODEO — shared behaviour loaded by every game page.
   Keeps the iframe shell in sync without touching each game's own logic. */
(function () {
  'use strict';

  // 1) Arrow keys / space are game controls inside an iframe: stop the page from scrolling.
  //    Space on a focused button must keep activating it, so it is left alone there.
  window.addEventListener('keydown', function (e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].indexOf(e.key) === -1) return;
    if ((e.key === ' ' || e.key === 'Spacebar') && e.target && e.target.tagName === 'BUTTON') return;
    e.preventDefault();
  }, { passive: false });

  // 2) Tapping the play field should start the game, not only the ALOITA button.
  function startButton() {
    var btns = Array.prototype.slice.call(document.querySelectorAll('button'));
    return btns.filter(function (b) {
      return /^(aloita|pelaa|start|sulje ovi)$/i.test(b.textContent.trim()) && (b.getClientRects().length > 0) && getComputedStyle(b).visibility !== 'hidden';
    })[0];
  }

  document.addEventListener('pointerdown', function (e) {
    var canvas = document.getElementById('gameCanvas') || document.getElementById('game');
    var inField = canvas && canvas.contains(e.target);
    // Some games put a full-size start overlay above the canvas: treat taps there as "start" too.
    var onOverlay = !!(e.target.closest && e.target.closest('#startScreen, .screen, .overlay'));
    if (!inField && !onOverlay) return;
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return; // real click is enough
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
  setInterval(snapshot, 8000);
  // 4) Canvas games have no accessible name of their own: label them once here.
  var playfield = document.getElementById('gameCanvas') || document.getElementById('game');
  if (playfield && !playfield.getAttribute('role')) {
    playfield.setAttribute('role', 'application');
    playfield.setAttribute('aria-label', document.title.replace(/\s*—\s*ROTTA\.RODEO$/, '') + ' — pelialue');
  }

  // 5) Direct visitors (not inside the shell iframe) get a way back to the arcade.
  if (window.top === window && !document.querySelector('.rr-back')) {
    var a = document.createElement('a');
    a.className = 'rr-back';
    a.href = '/';
    a.textContent = '← ROTTA.RODEO';
    a.setAttribute('style', 'position:fixed;bottom:8px;left:8px;z-index:9999;font:16px/1 "VT323",monospace;' +
      'letter-spacing:1px;color:#ffcc00;text-decoration:none;background:#111214;border:2px solid #2c2f36;' +
      'border-radius:8px;padding:6px 10px;opacity:.85');
    a.addEventListener('mouseenter', function () { a.style.opacity = '1'; a.style.borderColor = '#ffcc00'; });
    a.addEventListener('mouseleave', function () { a.style.opacity = '.85'; a.style.borderColor = '#2c2f36'; });
    document.body.appendChild(a);
  }
})();

/* ============================================================
   WCSPL — card spotlight + magnetic buttons
   Spotlight: a soft glow that follows the cursor inside a card.
   Magnetic: primary buttons drift slightly toward the cursor.
   Usage:
     WCSCardFX.spotlight('.pillar-card', '155,28,28');
     WCSCardFX.magnetic('.btn-primary');
============================================================ */
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;

  function spotlight(selector, color) {
    if (reduceMotion || isTouch) return;
    document.querySelectorAll(selector).forEach(function (card) {
      if (card.dataset.wcsSpot) return;
      card.dataset.wcsSpot = '1';
      card.classList.add('wcs-spotlight');
      var glow = document.createElement('span');
      glow.className = 'wcs-spot-glow';
      glow.style.background = 'radial-gradient(320px circle at var(--mx,50%) var(--my,50%), rgba(' + (color || '155,28,28') + ',.12), transparent 65%)';
      card.appendChild(glow);
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        glow.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        glow.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  function magnetic(selector, strength) {
    if (reduceMotion || isTouch) return;
    strength = strength || 0.35;
    document.querySelectorAll(selector).forEach(function (btn) {
      if (btn.dataset.wcsMag) return;
      btn.dataset.wcsMag = '1';
      btn.style.transition = 'transform .25s cubic-bezier(0.4,0,0.2,1)';
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var mx = e.clientX - (r.left + r.width / 2);
        var my = e.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate(' + (mx * strength).toFixed(1) + 'px,' + (my * strength).toFixed(1) + 'px)';
      }, { passive: true });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      }, { passive: true });
    });
  }

  window.WCSCardFX = { spotlight: spotlight, magnetic: magnetic };
})();

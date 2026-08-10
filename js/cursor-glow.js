/* ============================================================
   WCSPL — ambient cursor glow
   A soft light that trails the mouse across the whole page.
   Self-injecting: just include the script, no HTML needed.
============================================================ */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) return; // skip touch devices
  if (!window.requestAnimationFrame) return;

  var glow = document.createElement('div');
  glow.id = 'wcs-cursor-glow';
  glow.style.cssText = [
    'position:fixed', 'top:0', 'left:0', 'width:560px', 'height:560px',
    'margin-left:-280px', 'margin-top:-280px',
    'border-radius:50%', 'pointer-events:none', 'z-index:1',
    'background:radial-gradient(circle, rgba(201,146,42,.10) 0%, rgba(155,28,28,.06) 40%, transparent 72%)',
    'opacity:0', 'transition:opacity .4s ease',
    'will-change:transform,opacity'
  ].join(';');
  document.body.appendChild(glow);

  var tx = -9999, ty = -9999, cx = -9999, cy = -9999, active = false, primed = false;

  document.addEventListener('mousemove', function (e) {
    tx = e.clientX; ty = e.clientY;
    if (!primed) { primed = true; cx = tx; cy = ty; } // snap in on the first move, no fly-in from off-screen
    if (!active) { active = true; glow.style.opacity = '1'; }
  }, { passive: true });

  document.addEventListener('mouseleave', function () {
    active = false; glow.style.opacity = '0';
  }, { passive: true });

  function loop() {
    cx += (tx - cx) * 0.09;
    cy += (ty - cy) * 0.09;
    glow.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)';
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

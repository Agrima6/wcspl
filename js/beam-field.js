/* ============================================================
   WCSPL — ambient beam + spark field
   Looping animated glow beams sweeping across a dark band, with
   small twinkling sparks. Inspired by cinematic light-sweep reels;
   built as a lightweight canvas loop (no video file).
   Usage: WCSBeamField.init(containerEl, { beamColor:'201,146,42', ... })
============================================================ */
(function () {
  function initBeamField(container, opts) {
    if (!container || !window.requestAnimationFrame) return;
    opts = opts || {};
    var beamColor  = opts.beamColor  || '201,146,42';
    var sparkColor = opts.sparkColor || '255,255,255';
    var beamCount  = opts.beamCount  || 3;
    var sparkCount = opts.sparkCount || 46;
    var speed      = opts.speed      || 1;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var canvas = document.createElement('canvas');
    canvas.className = 'beam-field-canvas';
    container.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0;
    var beams = [], sparks = [];
    var raf = null, resizeTimer = null;
    var t = 0;

    function rand(a, b) { return a + Math.random() * (b - a); }

    function buildBeams() {
      beams = [];
      for (var i = 0; i < beamCount; i++) {
        beams.push({
          y: rand(0.1, 0.9) * h,
          thickness: rand(46, 110),
          delay: rand(0, 1),
          dur: rand(7, 11) / speed,
          tilt: rand(-0.12, 0.12)
        });
      }
    }

    function buildSparks() {
      sparks = [];
      for (var i = 0; i < sparkCount; i++) {
        sparks.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: rand(0.6, 1.8),
          phase: Math.random() * Math.PI * 2,
          speed: rand(0.6, 1.6)
        });
      }
    }

    function resize() {
      var rect = container.getBoundingClientRect();
      w = Math.max(rect.width, 1);
      h = Math.max(rect.height, 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildBeams();
      buildSparks();
    }

    function drawBeam(b, now) {
      var prog = ((now / 1000 / b.dur) + b.delay) % 1; // 0..1 loop
      var travel = w * 1.5;
      var x = -w * 0.3 + prog * travel;
      var fade = Math.sin(prog * Math.PI); // fades in/out across the sweep
      if (fade <= 0) return;

      ctx.save();
      ctx.translate(x, b.y + Math.sin(t * 0.4 + b.delay * 6) * 10);
      ctx.rotate(b.tilt);
      var grad = ctx.createLinearGradient(-220, 0, 220, 0);
      grad.addColorStop(0, 'rgba(' + beamColor + ',0)');
      grad.addColorStop(0.5, 'rgba(' + beamColor + ',' + (0.55 * fade) + ')');
      grad.addColorStop(1, 'rgba(' + beamColor + ',0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-220, -b.thickness / 2, 440, b.thickness);
      ctx.restore();
    }

    function drawSpark(s, now) {
      var tw = 0.5 + 0.5 * Math.sin(now / 1000 * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + sparkColor + ',' + (0.15 + 0.55 * tw) + ')';
      ctx.fill();
    }

    function draw(now) {
      t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < beams.length; i++) drawBeam(beams[i], now);
      for (var j = 0; j < sparks.length; j++) drawSpark(sparks[j], now);
      raf = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });

    resize();
    if (!reduceMotion) {
      raf = requestAnimationFrame(draw);
    } else {
      draw(0);
    }
  }

  window.WCSBeamField = { init: initBeamField };
})();

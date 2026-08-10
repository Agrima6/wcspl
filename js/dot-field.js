/* ============================================================
   WCSPL — interactive dot-field background
   Grid of dots invisible at rest; on hover they bloom, glow and
   connect to their neighbors like a constellation.
   Usage: WCSDotField.init(containerEl, { color: '155,28,28' })
============================================================ */
(function () {
  function initDotField(container, opts) {
    if (!container || !window.requestAnimationFrame) return;
    opts = opts || {};
    var spacing    = opts.spacing    || 36;
    var color      = opts.color      || '155,28,28';
    var glowColor  = opts.glowColor  || opts.color || '201,146,42';
    var baseOpacity= opts.baseOpacity!= null ? opts.baseOpacity : 0;
    var maxOpacity = opts.maxOpacity != null ? opts.maxOpacity : 1;
    var radius     = opts.radius     || 190;
    var dotSize    = opts.dotSize    || 1;
    var maxDotSize = opts.maxDotSize || 4.6;
    var push       = opts.push       || 11;
    var connect    = opts.connect    !== false;

    var listenTarget = opts.listenTarget || container;

    var canvas = document.createElement('canvas');
    canvas.className = 'dot-field-canvas';
    container.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, dots = [], cols = 0, rows = 0;
    var mouse = { x: -9999, y: -9999, active: false };
    var raf = null;
    var resizeTimer = null;

    function buildDots() {
      dots = [];
      cols = Math.ceil(w / spacing) + 1;
      rows = Math.ceil(h / spacing) + 1;
      for (var i = 0; i < cols; i++) {
        for (var j = 0; j < rows; j++) {
          dots.push({
            ox: i * spacing, oy: j * spacing,
            x: i * spacing, y: j * spacing,
            o: baseOpacity, s: dotSize, col: i, row: j
          });
        }
      }
    }

    function dotAt(i, j) {
      if (i < 0 || j < 0 || i >= cols || j >= rows) return null;
      return dots[i * rows + j];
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
      buildDots();
      if (reduceMotion) drawStatic();
    }

    function drawStatic() {
      ctx.clearRect(0, 0, w, h);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (var k = 0; k < dots.length; k++) {
        var d = dots[k];
        var targetX = d.ox, targetY = d.oy, targetO = baseOpacity, targetS = dotSize;

        if (mouse.active) {
          var dx = d.ox - mouse.x, dy = d.oy - mouse.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < radius) {
            var f = 1 - dist / radius;
            f = f * f; // ease for a punchier falloff
            var angle = Math.atan2(dy, dx);
            targetX = d.ox + Math.cos(angle) * push * f;
            targetY = d.oy + Math.sin(angle) * push * f;
            targetO = baseOpacity + (maxOpacity - baseOpacity) * f;
            targetS = dotSize + (maxDotSize - dotSize) * f;
          }
        }

        d.x += (targetX - d.x) * 0.16;
        d.y += (targetY - d.y) * 0.16;
        d.o += (targetO - d.o) * 0.16;
        d.s += (targetS - d.s) * 0.16;
        if (d.o < 0.004) d.o = 0;
      }

      // constellation lines between grid-adjacent dots that are both lit up
      if (connect) {
        ctx.lineWidth = 1;
        for (var i = 0; i < cols; i++) {
          for (var j = 0; j < rows; j++) {
            var a = dotAt(i, j);
            if (!a || a.o < 0.03) continue;
            var right = dotAt(i + 1, j);
            var down = dotAt(i, j + 1);
            [right, down].forEach(function (b) {
              if (!b || b.o < 0.03) return;
              var lineO = Math.min(a.o, b.o) * 0.5;
              if (lineO < 0.02) return;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = 'rgba(' + glowColor + ',' + lineO + ')';
              ctx.stroke();
            });
          }
        }
      }

      // dots on top, with glow for the bright ones
      for (var m = 0; m < dots.length; m++) {
        var dd = dots[m];
        if (dd.o <= 0) continue;
        var lit = dd.o > 0.4;
        if (lit) {
          ctx.shadowBlur = 12 * dd.o;
          ctx.shadowColor = 'rgba(' + glowColor + ',' + Math.min(dd.o, 1) + ')';
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.arc(dd.x, dd.y, dd.s, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + (lit ? glowColor : color) + ',' + dd.o + ')';
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      raf = requestAnimationFrame(draw);
    }

    function onMove(e) {
      var rect = container.getBoundingClientRect();
      var cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      var cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
      mouse.x = cx; mouse.y = cy; mouse.active = true;
    }
    function onLeave() { mouse.active = false; }

    listenTarget.addEventListener('mousemove', onMove, { passive: true });
    listenTarget.addEventListener('mouseleave', onLeave, { passive: true });
    listenTarget.addEventListener('touchmove', onMove, { passive: true });
    listenTarget.addEventListener('touchend', onLeave, { passive: true });

    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });

    resize();
    if (!reduceMotion) {
      raf = requestAnimationFrame(draw);
    }
  }

  window.WCSDotField = { init: initDotField };
})();

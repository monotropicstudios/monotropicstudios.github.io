(function () {
  var canvas = document.getElementById("web");
  if (!canvas) return;
  var context = canvas.getContext("2d", { alpha: false });
  if (!context) return;

  // Lines live in the open field and drop out over type, so the reading stays clear.
  function textRegions() {
    var nodes = document.querySelectorAll("h1, h2, p, form, button, a.back");
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      var rect = nodes[i].getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      if (rect.bottom < -40 || rect.top > window.innerHeight + 40) continue;
      list.push({
        left: rect.left - 14,
        right: rect.right + 14,
        top: rect.top - 10,
        bottom: rect.bottom + 10,
      });
    }
    return list;
  }

  function presence(x, y, regions) {
    var factor = 1;
    var feather = 28;
    for (var i = 0; i < regions.length; i++) {
      var rect = regions[i];
      var dx = Math.max(rect.left - x, 0, x - rect.right);
      var dy = Math.max(rect.top - y, 0, y - rect.bottom);
      var outside = Math.hypot(dx, dy);
      if (outside === 0) return 0;
      if (outside < feather) factor = Math.min(factor, outside / feather);
    }
    return factor;
  }

  function draw() {
    var width = window.innerWidth;
    var height = window.innerHeight;
    if (width < 2 || height < 2) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var bitmapW = Math.round(width * dpr);
    var bitmapH = Math.round(height * dpr);
    if (canvas.width !== bitmapW || canvas.height !== bitmapH) {
      canvas.width = bitmapW;
      canvas.height = bitmapH;
    }
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.fillStyle = "#000000";
    context.fillRect(0, 0, width, height);
    context.lineWidth = 1 / dpr;
    context.lineCap = "butt";
    context.lineJoin = "miter";

    var regions = textRegions();
    var rows = width < 520 ? 8 : 12;
    var step = 10;
    var aim = height * 0.4;

    for (var i = 0; i < rows; i++) {
      var base = ((i + 0.5) / rows) * height;
      var phase = i * 0.79;
      var amp = 12 + (i % 4) * 6;
      var lean = (aim - base) * 0.06;
      var prevX = null;
      var prevY = 0;
      for (var x = -step; x <= width + step; x += step) {
        var along = (x + step) / (width + step * 2);
        var bow =
          Math.sin(along * Math.PI * 2 + phase) * amp +
          Math.sin(along * Math.PI * 3.4 + phase * 1.3) * amp * 0.35;
        var y = base + lean * Math.sin(along * Math.PI) + bow;
        if (prevX !== null) {
          var mid = (prevX + x) * 0.5;
          var alpha = (0.11 + (i % 3) * 0.025) * presence(mid, (prevY + y) * 0.5, regions);
          if (alpha > 0.012) {
            context.strokeStyle = "rgba(255, 255, 255, " + alpha.toFixed(3) + ")";
            context.beginPath();
            context.moveTo(prevX, prevY);
            context.lineTo(x, y);
            context.stroke();
          }
        }
        prevX = x;
        prevY = y;
      }
    }

    var joints = width < 520 ? [18, width - 18] : [34, 78, width - 78, width - 34];
    for (var j = 0; j < joints.length; j++) {
      var jx = joints[j];
      for (var n = 0; n < rows - 1; n += 2) {
        var y1 = ((n + 0.5) / rows) * height;
        var y2 = ((n + 1.5) / rows) * height;
        var show = presence(jx, (y1 + y2) * 0.5, regions);
        if (show < 0.35) continue;
        var bend = jx < width / 2 ? 18 : -18;
        var alpha = 0.16 * show;
        context.strokeStyle = "rgba(255, 255, 255, " + alpha.toFixed(3) + ")";
        context.beginPath();
        context.moveTo(jx, y1);
        context.quadraticCurveTo(jx + bend, (y1 + y2) / 2, jx, y2);
        context.stroke();
        if (n % 4 === 0) {
          context.fillStyle = "rgba(255, 255, 255, " + (0.42 * show).toFixed(3) + ")";
          context.beginPath();
          context.arc(jx, y1, 1.15, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(function () {
      pending = false;
      draw();
    });
  }

  window.addEventListener("resize", schedule);
  window.addEventListener("scroll", schedule, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  schedule();
})();

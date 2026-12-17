(function () {
  var link = document.querySelector("a.back");
  if (!link) return;

  var y = 0;
  var v = 0;
  var kick = 0;
  var last = window.scrollY || 0;
  var running = false;
  var interactive = "a, button, input, textarea, select, label, summary";

  function paint(drift) {
    link.style.transform = "translate3d(-50%, " + drift.toFixed(2) + "px, 0)";
  }

  function step() {
    var now = window.scrollY || document.documentElement.scrollTop || 0;
    var dy = now - last;
    last = now;
    kick += dy * 0.48;
    if (kick > 22) kick = 22;
    if (kick < -10) kick = -10;
    kick *= 0.8;
    v += (kick - y) * 0.18;
    v *= 0.7;
    y += v;
    if (y > 22) y = 22;
    if (y < -8) y = -8;
    paint(y);
    if (Math.abs(kick - y) < 0.2 && Math.abs(v) < 0.15 && Math.abs(kick) < 0.2 && Math.abs(dy) < 0.3) {
      y = 0;
      v = 0;
      kick = 0;
      link.style.transform = "";
      running = false;
      return;
    }
    requestAnimationFrame(step);
  }

  function wake() {
    if (running) return;
    running = true;
    requestAnimationFrame(step);
  }

  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("scroll", wake, { passive: true });
    window.visualViewport.addEventListener("resize", wake, { passive: true });
  }

  function controlUnder(x, yPos) {
    var prev = link.style.pointerEvents;
    link.style.pointerEvents = "none";
    var node = document.elementFromPoint(x, yPos);
    link.style.pointerEvents = prev === "none" ? "none" : "";
    if (!node) return false;
    var control = node.closest(interactive);
    return !!(control && control !== link && !link.contains(control));
  }

  link.addEventListener("pointermove", function (e) {
    if (controlUnder(e.clientX, e.clientY)) link.style.pointerEvents = "none";
  });

  window.addEventListener("pointermove", function (e) {
    if (link.style.pointerEvents !== "none") return;
    if (!controlUnder(e.clientX, e.clientY)) link.style.pointerEvents = "";
  }, { passive: true });

  window.addEventListener("pointerup", function () {
    if (link.style.pointerEvents === "none") link.style.pointerEvents = "";
  }, { passive: true });

  wake();
})();

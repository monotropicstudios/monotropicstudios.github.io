(function () {
  var link = document.querySelector("a.back");
  if (!link) return;

  var y = 0;
  var v = 0;
  var kick = 0;
  var last = window.scrollY || 0;
  var running = false;
  var interactive = "a, button, input, textarea, select, label, summary";

  function centerOffset() {
    var vv = window.visualViewport;
    if (!vv) return 0;
    return vv.offsetTop + (vv.height - window.innerHeight) / 2;
  }

  function paint(drift) {
    link.style.transform = "translate3d(-50%, calc(-50% + " + drift.toFixed(2) + "px), 0)";
  }

  function headingClearance() {
    var heading = document.querySelector("h1");
    if (!heading) return 0;
    var hr = heading.getBoundingClientRect();
    var vv = window.visualViewport;
    var mid = vv ? vv.offsetTop + vv.height / 2 : window.innerHeight / 2;
    var height = link.offsetHeight || 44;
    var top = mid - height / 2;
    var bottom = mid + height / 2;
    var overlap = Math.min(bottom, hr.bottom) - Math.max(top, hr.top);
    if (overlap < 18) return 0;
    var shift = hr.bottom + 8 - top;
    if (shift > 72) shift = 72;
    if (shift < -72) shift = -72;
    return shift;
  }

  function step() {
    var now = window.scrollY || document.documentElement.scrollTop || 0;
    var dy = now - last;
    last = now;
    kick += dy * 0.48;
    if (kick > 36) kick = 36;
    if (kick < -36) kick = -36;
    kick *= 0.8;
    var goal = kick + headingClearance();
    if (goal > 96) goal = 96;
    if (goal < -96) goal = -96;
    v += (goal - y) * 0.18;
    v *= 0.7;
    y += v;
    var base = centerOffset();
    paint(base + y);
    if (Math.abs(goal - y) < 0.2 && Math.abs(v) < 0.15 && Math.abs(kick) < 0.2 && Math.abs(dy) < 0.3) {
      y = goal;
      v = 0;
      kick = 0;
      if (Math.abs(base + y) < 0.4) link.style.transform = "";
      else paint(base + y);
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

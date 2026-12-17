(function () {
  var form = document.getElementById("form");
  var details = document.getElementById("details");
  var submit = document.getElementById("submit");
  var status = document.getElementById("status");
  if (!form || !details || !submit || !status) return;

  var sending = false;

  function show(text) {
    status.hidden = false;
    status.textContent = text;
    status.classList.remove("is-received");
  }

  function clearStatus() {
    status.hidden = true;
    status.textContent = "";
    status.classList.remove("is-received");
  }

  function validate() {
    details.value = details.value.trim();
    if (!details.value) {
      details.focus();
      return false;
    }
    return true;
  }

  function showReceived() {
    form.hidden = true;
    status.hidden = false;
    status.textContent = "Received.";
    status.classList.add("is-received");
    status.focus({ preventScroll: true });
  }

  function depart(text) {
    return new Promise(function (resolve) {
      var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var rect = details.getBoundingClientRect();
      var cs = window.getComputedStyle(details);
      var ghost = document.createElement("div");
      ghost.className = "depart";
      ghost.setAttribute("aria-hidden", "true");
      ghost.textContent = text;
      ghost.style.left = rect.left + "px";
      ghost.style.top = rect.top + "px";
      ghost.style.width = rect.width + "px";
      ghost.style.height = rect.height + "px";
      ghost.style.font = cs.font;
      ghost.style.padding = cs.padding;
      ghost.style.letterSpacing = cs.letterSpacing;
      ghost.style.lineHeight = cs.lineHeight;
      ghost.style.textAlign = cs.textAlign;
      ghost.style.color = cs.color;
      ghost.style.border = cs.border;
      ghost.style.background = "#000";
      document.body.appendChild(ghost);
      form.classList.add("is-departing");
      var settled = false;
      var done = function () {
        if (settled) return;
        settled = true;
        ghost.remove();
        form.classList.remove("is-departing");
        resolve();
      };
      if (reduced) {
        var fade = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" });
        var fadeTimer = window.setTimeout(done, 260);
        fade.onfinish = function () {
          window.clearTimeout(fadeTimer);
          done();
        };
        return;
      }
      var dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
      var dy = window.innerHeight / 2 - (rect.top + rect.height / 2);
      var anim = ghost.animate(
        [
          { transform: "translate(0px, 0px) scale(1)", borderRadius: "0px", opacity: 1, offset: 0 },
          { transform: "translate(" + dx * 0.45 + "px, " + dy * 0.45 + "px) scale(0.55)", borderRadius: "18px", opacity: 1, offset: 0.42 },
          { transform: "translate(" + dx + "px, " + dy + "px) scale(0.1)", borderRadius: "50%", opacity: 1, offset: 0.74 },
          { transform: "translate(" + dx + "px, " + dy + "px) scale(0.028)", borderRadius: "50%", opacity: 1, offset: 0.88 },
          { transform: "translate(" + dx + "px, " + dy + "px) scale(0.012)", borderRadius: "50%", opacity: 0, offset: 1 }
        ],
        { duration: 1500, easing: "cubic-bezier(0.45, 0.02, 0.15, 1)", fill: "forwards" }
      );
      var animTimer = window.setTimeout(done, 1700);
      anim.onfinish = function () {
        window.clearTimeout(animTimer);
        done();
      };
    });
  }

  form.addEventListener("input", function () {
    if (!status.classList.contains("is-received") && status.textContent === "Not sent.") clearStatus();
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (sending || form.hidden) return;
    clearStatus();
    if (!validate()) return;
    var honey = form.querySelector("[name='_honey']");
    if (honey && honey.value) {
      await depart(details.value);
      showReceived();
      return;
    }

    var subjectField = form.querySelector("[name='_subject']");
    var sourceField = form.querySelector("[name='source']");
    var payload = {
      details: details.value,
      _subject: subjectField && subjectField.value ? subjectField.value : "We're Taking This Offline inquiry",
      source: sourceField && sourceField.value ? sourceField.value : "We're Taking This Offline",
      _captcha: "false",
      _template: "box",
    };

    sending = true;
    submit.disabled = true;
    form.setAttribute("aria-busy", "true");
    var sent = false;

    try {
      var response = await fetch("https://formsubmit.co/ajax/7588f879162bfd41a033043c56061629", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(90000),
      });
      var data = await response.json().catch(function () {
        return null;
      });
      if (data && (data.success === true || data.success === "true")) {
        sent = true;
        var message = details.value;
        await depart(message);
        showReceived();
      } else show("Not sent.");
    } catch (error) {
      show("Not sent.");
    } finally {
      if (!sent) {
        sending = false;
        submit.disabled = false;
        form.removeAttribute("aria-busy");
      }
    }
  });
})();

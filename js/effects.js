(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  function $(selector) { return document.querySelector(selector); }

  /* ---------- Progresso de rolagem ---------- */
  var bar = $("#progress-bar");
  var ticking = false;

  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.setProperty("--p", ratio.toFixed(4));
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  if (reduceMotion.matches || !finePointer.matches) { return; }

  /* ---------- Cursor-anel que acompanha o mouse ---------- */
  var ring = $("#cursor-ring");
  var target = { x: 0, y: 0 };
  var current = { x: 0, y: 0 };
  var running = false;

  function loop() {
    current.x += (target.x - current.x) * 0.22;
    current.y += (target.y - current.y) * 0.22;
    ring.style.transform = "translate(" + current.x.toFixed(1) + "px," + current.y.toFixed(1) + "px)";
    if (Math.abs(target.x - current.x) > 0.1 || Math.abs(target.y - current.y) > 0.1) {
      requestAnimationFrame(loop);
    } else { running = false; }
  }

  document.addEventListener("pointermove", function (event) {
    if (event.pointerType !== "mouse") { return; }
    target.x = event.clientX;
    target.y = event.clientY;
    if (!ring.classList.contains("is-on")) {
      current.x = target.x; current.y = target.y;
      ring.classList.add("is-on");
    }
    ring.classList.toggle("is-hover", !!event.target.closest("a, button, input, select, textarea, [role='switch']"));
    if (!running) { running = true; requestAnimationFrame(loop); }
  });
  document.addEventListener("pointerleave", function () { ring.classList.remove("is-on"); });

  /* ---------- Onda de clique em qualquer ponto da página ---------- */
  document.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "mouse" || event.button !== 0) { return; }
    var wave = document.createElement("span");
    wave.className = "click-wave";
    wave.setAttribute("aria-hidden", "true");
    wave.style.left = event.clientX + "px";
    wave.style.top = event.clientY + "px";
    document.body.appendChild(wave);
    setTimeout(function () { if (wave.parentNode) { wave.parentNode.removeChild(wave); } }, 750);
  });

  /* ---------- O cursor do símbolo olha para o mouse no início ---------- */
  var hero = $("#inicio");
  var motif = hero.querySelector(".motif");
  hero.addEventListener("pointermove", function (event) {
    var rect = motif.getBoundingClientRect();
    var dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
    var dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
    motif.style.setProperty("--mx", Math.max(-1, Math.min(1, dx)) * 24);
    motif.style.setProperty("--my", Math.max(-1, Math.min(1, dy)) * 24);
  });
  hero.addEventListener("pointerleave", function () {
    motif.style.setProperty("--mx", 0);
    motif.style.setProperty("--my", 0);
  });
  hero.addEventListener("pointerdown", function () {
    motif.classList.add("is-pressed");
    setTimeout(function () { motif.classList.remove("is-pressed"); }, 400);
  });
})();

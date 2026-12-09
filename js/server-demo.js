(function () {
  "use strict";

  var BASE_MEM = 20;
  var BASE_DISK = 10;
  var HIGH_LIMIT = 85;

  var switches = Array.prototype.slice.call(document.querySelectorAll(".switch[data-app]"));
  var memFill = document.getElementById("mem-fill");
  var diskFill = document.getElementById("disk-fill");
  var memBar = document.getElementById("mem-bar");
  var diskBar = document.getElementById("disk-bar");
  var memValue = document.getElementById("mem-value");
  var diskValue = document.getElementById("disk-value");
  var badge = document.getElementById("demo-state");
  var log = document.getElementById("demo-log");

  function nameOf(button) {
    return document.getElementById(button.getAttribute("aria-labelledby")).textContent;
  }

  function paint(bar, fill, label, value) {
    var rounded = Math.min(100, Math.round(value));
    fill.style.setProperty("--v", rounded);
    bar.setAttribute("aria-valuenow", rounded);
    bar.classList.toggle("is-high", rounded >= HIGH_LIMIT);
    label.textContent = rounded + "%";
  }

  function update() {
    var mem = BASE_MEM;
    var disk = BASE_DISK;
    switches.forEach(function (button) {
      if (button.getAttribute("aria-checked") === "true") {
        mem += Number(button.dataset.mem);
        disk += Number(button.dataset.disk);
      }
    });
    paint(memBar, memFill, memValue, mem);
    paint(diskBar, diskFill, diskValue, disk);

    var high = mem >= HIGH_LIMIT || disk >= HIGH_LIMIT;
    badge.textContent = high ? "Pouca folga" : "Tudo certo";
    badge.classList.toggle("is-warn", high);
    return high;
  }

  switches.forEach(function (button) {
    button.addEventListener("click", function () {
      var on = button.getAttribute("aria-checked") !== "true";
      button.setAttribute("aria-checked", on ? "true" : "false");
      var high = update();
      log.textContent = (on ? "→ " + nameOf(button) + ": ligada." : "→ " + nameOf(button) + ": desligada.") +
        (high ? " O servidor está quase no limite: o ideal é aumentar antes de faltar espaço." : "");
    });
  });

  update();
})();

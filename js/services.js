(function () {
  "use strict";

  var triggers = Array.prototype.slice.call(document.querySelectorAll(".service-trigger"));

  function setOpen(trigger, open) {
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
    document.getElementById(trigger.getAttribute("aria-controls")).hidden = !open;
  }

  triggers.forEach(function (trigger, index) {
    trigger.addEventListener("click", function () {
      var willOpen = trigger.getAttribute("aria-expanded") !== "true";
      triggers.forEach(function (other) { setOpen(other, false); });
      setOpen(trigger, willOpen);
    });
    trigger.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowDown") { next = triggers[(index + 1) % triggers.length]; }
      else if (event.key === "ArrowUp") { next = triggers[(index - 1 + triggers.length) % triggers.length]; }
      else if (event.key === "Home") { next = triggers[0]; }
      else if (event.key === "End") { next = triggers[triggers.length - 1]; }
      if (next) { event.preventDefault(); next.focus(); }
    });
  });
})();

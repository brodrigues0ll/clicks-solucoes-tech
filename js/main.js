(function () {
  "use strict";

  var config = window.CLICKS_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  /* ---------- Menu móvel ---------- */
  var toggle = $(".menu-toggle");
  var menu = $("#mobile-menu");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    menu.hidden = !open;
  }

  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  $$("a", menu).forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 900) { setMenu(false); }
  });

  /* ---------- Seção ativa no menu ---------- */
  var navLinks = $$(".nav-list .nav-link");
  var linkById = {};
  navLinks.forEach(function (link) { linkById[link.getAttribute("href").slice(1)] = link; });

  function setActive(id) {
    navLinks.forEach(function (link) { link.removeAttribute("aria-current"); });
    if (linkById[id]) { linkById[id].setAttribute("aria-current", "true"); }
  }

  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { setActive(entry.target.id); } });
    }, { rootMargin: "-30% 0px -60% 0px" });
    $$("main section[id]").forEach(function (section) { sectionObserver.observe(section); });

    /* ---------- Entrada ao rolar ---------- */
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    $$(".reveal").forEach(function (el) { revealObserver.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Ondas de clique nos botões ---------- */
  $$("[data-ripple]").forEach(function (button) {
    button.addEventListener("pointerdown", function (event) {
      if (reduceMotion.matches) { return; }
      var rect = button.getBoundingClientRect();
      var wave = document.createElement("span");
      wave.className = "ripple";
      wave.setAttribute("aria-hidden", "true");
      wave.style.left = (event.clientX - rect.left) + "px";
      wave.style.top = (event.clientY - rect.top) + "px";
      button.appendChild(wave);
      setTimeout(function () { if (wave.parentNode) { wave.parentNode.removeChild(wave); } }, 650);
    });
  });

  /* ---------- Formulário de contato ---------- */
  var form = $("#contact-form");
  var status = $("#form-status");
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var ALERT_ICON = '<svg aria-hidden="true"><use href="#i-alert"/></svg>';

  var rules = {
    nome: function (value) { return value ? "" : "Informe seu nome."; },
    email: function (value) {
      if (!value) { return "Informe seu e-mail."; }
      return EMAIL_PATTERN.test(value) ? "" : "Esse e-mail parece incompleto. Exemplo: voce@exemplo.com";
    },
    mensagem: function (value) { return value.length >= 10 ? "" : "Escreva pelo menos 10 caracteres."; }
  };

  function showFieldError(field, message) {
    var box = $("#" + field.id + "-erro");
    if (message) {
      field.setAttribute("aria-invalid", "true");
      box.hidden = false;
      box.innerHTML = ALERT_ICON + "<span></span>";
      $("span", box).textContent = message;
    } else {
      field.removeAttribute("aria-invalid");
      box.hidden = true;
      box.textContent = "";
    }
  }

  function validateField(name) {
    var field = form.elements[name];
    var message = rules[name](field.value.trim());
    showFieldError(field, message);
    return !message;
  }

  Object.keys(rules).forEach(function (name) {
    form.elements[name].addEventListener("blur", function () { validateField(name); });
    form.elements[name].addEventListener("input", function () {
      if (form.elements[name].getAttribute("aria-invalid") === "true") { validateField(name); }
    });
  });

  function setStatus(kind, html) {
    status.hidden = false;
    status.className = "form-status is-" + kind;
    status.innerHTML = html;
  }

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function buildBody() {
    return [
      "Nome: " + form.elements.nome.value.trim(),
      "E-mail: " + form.elements.email.value.trim(),
      "Assunto: " + form.elements.assunto.value,
      "",
      form.elements.mensagem.value.trim()
    ].join("\n");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var allValid = Object.keys(rules).map(validateField).every(Boolean);
    if (!allValid) {
      var firstInvalid = $('[aria-invalid="true"]', form);
      if (firstInvalid) { firstInvalid.focus(); }
      setStatus("error", "Confira os campos indicados e tente de novo.");
      return;
    }

    var body = buildBody();
    var subject = "Contato pelo site: " + form.elements.assunto.value;
    var links = [];

    if (config.contactEmail) {
      links.push('<a href="mailto:' + config.contactEmail + "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body) + '">Abrir no meu aplicativo de e-mail</a>');
    }
    if (config.whatsappNumber) {
      links.push('<a href="https://wa.me/' + encodeURIComponent(config.whatsappNumber) + "?text=" +
        encodeURIComponent(subject + "\n\n" + body) + '" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>');
    }

    if (links.length === 0) {
      setStatus("error", "Os campos estão corretos, mas o canal de contato da Clicks ainda não foi configurado nesta página. Sua mensagem <strong>não foi enviada</strong>.");
      return;
    }
    setStatus("success", "Mensagem pronta. Escolha como enviar (nada foi enviado ainda): " + links.join(" · ") +
      '<br><span class="muted t-small">' + escapeHtml("Você poderá revisar o texto antes de enviar.") + "</span>");
  });
})();

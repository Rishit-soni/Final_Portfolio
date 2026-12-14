/* Rishit Rajpara portfolio — shared behaviour for the home page and case studies */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* ---------- Theme (dark by default, the visitor's choice is remembered) ---------- */
  var themeBtn = document.querySelector(".theme-btn");
  function syncTheme() {
    var dark = root.getAttribute("data-theme") !== "light";
    if (themeBtn) themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0E1120" : "#F4F5FA");
  }
  syncTheme();
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    syncTheme();
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { closeMenu(); menuBtn.focus(); }
    });
  }

  /* ---------- Scroll progress and back-to-top ---------- */
  var bar = document.querySelector(".progress");
  var toTop = document.querySelector(".to-top");
  var ticking = false;
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    if (toTop) toTop.classList.toggle("show", window.scrollY > 700);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    var brand = document.querySelector(".brand");
    if (brand) brand.focus();
  });

  /* ---------- Current section in the nav (home page only) ---------- */
  if (nav && "IntersectionObserver" in window) {
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        var link = byId[entry.target.id];
        if (link) link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* ---------- Project filter ---------- */
  var filter = document.querySelector(".filter");
  if (filter) {
    var projects = Array.prototype.slice.call(document.querySelectorAll(".project[data-tags]"));
    var live = document.getElementById("filter-live");
    filter.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var key = btn.getAttribute("data-filter");
      filter.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      var shown = 0;
      projects.forEach(function (p) {
        var show = key === "all" || p.getAttribute("data-tags").split(" ").indexOf(key) !== -1;
        p.hidden = !show;
        if (show) shown++;
      });
      if (live) live.textContent = "Showing " + shown + (shown === 1 ? " project" : " projects") + ".";
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  if (!form) return;

  // Buttons such as "Hire me for a remote role" pick the matching enquiry type
  function pickEnquiry(value) {
    if (!value || !form.kind) return;
    for (var i = 0; i < form.kind.options.length; i++) {
      if (form.kind.options[i].value === value) { form.kind.selectedIndex = i; fieldState(form.kind, "err-kind", false); break; }
    }
  }
  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-enquiry]");
    if (trigger) pickEnquiry(trigger.getAttribute("data-enquiry"));
  });
  var fromUrl = /[?&]enquiry=([^&#]+)/.exec(location.search);
  if (fromUrl) pickEnquiry(decodeURIComponent(fromUrl[1].replace(/\+/g, " ")));

  /* Messages are delivered by FormSubmit (formsubmit.co) to rishitrajpara@gmail.com.
     The code in the address is FormSubmit's private alias for that email, so the address
     itself never appears in the page source. */
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/4cc9d4b92a4d3c3a1a47a78d98603400";
  var WHATSAPP_URL = "https://wa.me/918320314737?text=Hi%20Rishit%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20talk%20about%20a%20role.";
  var statusEl = form.querySelector(".status");
  var button = form.querySelector('button[type="submit"]');
  var countN = document.getElementById("count-n");
  form.message.addEventListener("input", function () { countN.textContent = form.message.value.length; });

  // Shows the result banner above the Send button. withLinks adds email and WhatsApp links.
  function setStatus(text, kind, focus, withLinks) {
    statusEl.textContent = "";
    statusEl.className = "status" + (kind ? " " + kind : "");
    if (!text) return;
    var span = document.createElement("span");
    span.appendChild(document.createTextNode(text));
    if (withLinks) {
      var mail = document.createElement("a");
      mail.href = "mailto:rishitrajpara@gmail.com"; mail.textContent = "rishitrajpara@gmail.com";
      var wa = document.createElement("a");
      wa.href = WHATSAPP_URL; wa.target = "_blank"; wa.rel = "noopener"; wa.textContent = "message me on WhatsApp";
      span.appendChild(document.createTextNode(typeof withLinks === "string" ? withLinks : " Please email "));
      span.appendChild(mail);
      span.appendChild(document.createTextNode(" or "));
      span.appendChild(wa);
      span.appendChild(document.createTextNode("."));
    }
    statusEl.appendChild(span);
    if (focus) {
      statusEl.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      statusEl.focus({ preventScroll: true });
    }
  }
  function fieldState(input, errId, bad) {
    input.setAttribute("aria-invalid", bad ? "true" : "false");
    document.getElementById(errId).hidden = !bad;
    return bad;
  }
  // Clear a field's error as soon as the visitor fixes it
  [["name", "err-name"], ["email", "err-email"], ["kind", "err-kind"], ["message", "err-message"]].forEach(function (pair) {
    var el = form[pair[0]];
    el.addEventListener(el.tagName === "SELECT" ? "change" : "input", function () {
      if (el.getAttribute("aria-invalid") === "true" && el.value.trim()) fieldState(el, pair[1], false);
    });
  });

  // Coming back from the plain (no-script) way of sending
  if (/[?&]sent=1\b/.test(location.search)) {
    setStatus("Message sent. Thanks, I'll reply by email soon.", "ok", false);
    history.replaceState(null, "", location.pathname + "#contact");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (form._honey.value) return;
    var name = form.name.value.trim(), email = form.email.value.trim(), message = form.message.value.trim();
    var company = form.company.value.trim(), kind = form.kind.value;
    var badName = fieldState(form.name, "err-name", !name);
    var badEmail = fieldState(form.email, "err-email", !email || !form.email.checkValidity());
    var badKind = fieldState(form.kind, "err-kind", !kind);
    var badMessage = fieldState(form.message, "err-message", !message);
    if (badName || badEmail || badKind || badMessage) {
      setStatus("Please fix the highlighted fields, then send again.", "err", false);
      (badName ? form.name : badEmail ? form.email : badKind ? form.kind : form.message).focus();
      return;
    }

    button.disabled = true; button.textContent = "Sending…";
    setStatus("Sending your message…", "info", false);

    // FormSubmit usually delivers the email within seconds but can take a minute or more to
    // confirm. So after 10 seconds without an answer the visitor is told the message is on its
    // way; a late error still brings their text back and says so.
    var saved = { name: form.name.value, email: form.email.value, company: form.company.value, kind: form.kind.selectedIndex, message: form.message.value };
    var settled = false, slow = false, timedOut = false;
    var controller = "AbortController" in window ? new AbortController() : null;
    function finishButton() { button.disabled = false; button.textContent = "Send message"; }
    function restore() {
      form.name.value = saved.name; form.email.value = saved.email; form.company.value = saved.company;
      form.kind.selectedIndex = saved.kind; form.message.value = saved.message;
      countN.textContent = saved.message.length;
    }
    var slowTimer = setTimeout(function () {
      if (settled) return;
      slow = true;
      form.reset(); countN.textContent = "0"; finishButton();
      setStatus("Your message is on its way. The mail service is slow to confirm, so there's no need to send it again.", "ok", true,
        " If you don't hear back within a day, email ");
    }, 10000);
    var stopTimer = setTimeout(function () { timedOut = true; if (controller) controller.abort(); }, 90000);

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: name, email: email, company: company || "-", enquiry: kind, message: message,
        _replyto: email, _subject: kind + ": portfolio message from " + name + (company ? " (" + company + ")" : ""),
        _template: "table", _captcha: "false"
      }),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.ok && String(data.success) === "true") {
          form.reset(); countN.textContent = "0";
          setStatus("Message sent. I'll reply to " + email + " soon.", "ok", !slow);
        } else {
          if (window.console) console.warn("FormSubmit: " + (data.message || res.status));
          if (slow) restore();
          setStatus(/activat/i.test(data.message || "") ? "This form isn't switched on yet, so your message wasn't sent." : "Your message didn't send.", "err", true, true);
        }
      });
    }).catch(function () {
      // Gave up waiting after 90 seconds: leave the "on its way" message in place
      if (timedOut && slow) return;
      // Network error or blocked request
      if (slow) restore();
      setStatus("Your message didn't send because the mail service couldn't be reached.", "err", true, true);
    }).then(function () {
      settled = true;
      clearTimeout(slowTimer); clearTimeout(stopTimer);
      finishButton();
    });
  });
})();

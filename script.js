/* =========================================================
   Portfolio interactions — vanilla JavaScript
   ========================================================= */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const OWNER_EMAIL = "chvamsikri@gmail.com";

  /* ---------- Theme toggle ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "light" ? "#f6f7fd" : "#070b1a");
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    }
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) { /* storage unavailable */ }
    applyTheme(saved === "light" || saved === "dark" ? saved : "dark");

    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(next);
        try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
      });
    }
  }

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    const toggle = document.getElementById("nav-toggle");
    const menu = document.getElementById("nav-menu");
    const header = document.getElementById("site-header");
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (toggle.getAttribute("aria-expanded") === "true" && !menu.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });

    window.matchMedia("(min-width: 901px)").addEventListener("change", function (e) {
      if (e.matches) setOpen(false);
    });

    // Header shadow once the page is scrolled
    function onScroll() {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Active link highlighting ---------- */
  function initActiveLinks() {
    const links = Array.from(document.querySelectorAll(".nav-link"));
    const sections = links
      .map(function (l) { return document.querySelector(l.getAttribute("href")); })
      .filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) {
          const active = l.getAttribute("href") === "#" + entry.target.id;
          l.classList.toggle("is-active", active);
          if (active) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    const observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Image fallbacks ----------
     If a photo/screenshot is missing, hide the broken <img>
     so the gradient/initials placeholder behind it shows. */
  function initImageFallbacks() {
    document.querySelectorAll("img[data-fallback]").forEach(function (img) {
      function hide() { img.style.display = "none"; }
      img.addEventListener("error", hide);
      if (img.complete && img.naturalWidth === 0) hide();
    });
  }

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;
    const status = document.getElementById("form-status");

    const fields = [
      { id: "cf-name", err: "cf-name-err", msg: "Please enter your name." },
      { id: "cf-email", err: "cf-email-err", msg: "Please enter a valid email address." },
      { id: "cf-message", err: "cf-message-err", msg: "Please write a short message." }
    ];
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function validate(f) {
      const input = document.getElementById(f.id);
      const errEl = document.getElementById(f.err);
      const value = input.value.trim();
      let ok = value.length > 0;
      if (ok && f.id === "cf-email") ok = emailRe.test(value);
      input.setAttribute("aria-invalid", String(!ok));
      input.setAttribute("aria-describedby", f.err);
      errEl.textContent = ok ? "" : f.msg;
      return ok;
    }

    fields.forEach(function (f) {
      document.getElementById(f.id).addEventListener("blur", function () { validate(f); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const results = fields.map(validate);
      const firstBad = results.indexOf(false);
      if (firstBad !== -1) {
        document.getElementById(fields[firstBad].id).focus();
        return;
      }

      const name = document.getElementById("cf-name").value.trim();
      const email = document.getElementById("cf-email").value.trim();
      const message = document.getElementById("cf-message").value.trim();

      const subject = "Portfolio enquiry from " + name;
      const body = message + "\n\n— " + name + "\n" + email;
      window.location.href =
        "mailto:" + OWNER_EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      if (status) {
        status.textContent = "Your email app should now open with the message ready. If nothing happens, email me directly at " + OWNER_EMAIL + ".";
      }
    });
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    const el = document.getElementById("year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  initTheme();
  initNav();
  initActiveLinks();
  initReveal();
  initImageFallbacks();
  initContactForm();
  initYear();
})();

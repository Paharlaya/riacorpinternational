/* Riacorp International — site behaviour
   Vanilla JS, no dependencies. Every feature is guarded so any page can omit it. */
(function () {
  "use strict";

  /* ---- Site constants: edit these once, the whole site follows ----------- */
  var WHATSAPP_NUMBER = "918826985830"; // digits only, with country code, e.g. 9779800000000
  var SITE_EMAIL = "info@riacorpinternational.com";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Current page highlight -------------------------------------------
     Marking the active link here rather than in the markup keeps the <header>
     block byte-identical across every page, so changing the nav is one
     find-and-replace instead of eight careful edits. */
  (function () {
    var path = window.location.pathname.split("/").pop() || "index.html";
    var links = document.querySelectorAll(".nav__link");
    var matched = null;
    Array.prototype.forEach.call(links, function (link) {
      var href = (link.getAttribute("href") || "").split("/").pop();
      if (href === path) matched = matched || link;
    });
    if (!matched) return;
    matched.setAttribute("aria-current", "page");
    // A submenu match should also light up its parent Products link.
    var sub = matched.closest(".nav__sub");
    if (sub && sub.parentElement) {
      var parent = sub.parentElement.querySelector(":scope > .nav__link");
      if (parent) parent.setAttribute("aria-current", "true");
    }
  })();

  /* ---- Mobile navigation ----------------------------------------------- */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");
  if (toggle && nav) {
    var closeNav = function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      closeNav();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768) closeNav();
    });
  }

  /* ---- Glass header over the photo hero ---------------------------------- */
  /* The CSS pulls the hero up under the utility bar and header by --chrome-h;
     measure the real height so the copy never tucks under the bar. While the
     hero is behind the header it stays glass; past it (or with the mobile
     drawer open) it turns solid white. */
  var siteHeader = document.querySelector(".site-header");
  var photoHero = document.querySelector(".hero");
  if (siteHeader && photoHero) {
    var utilityBar = document.querySelector(".utility-bar");
    var siteNav = document.querySelector("[data-nav]");
    var measureChrome = function () {
      var h = siteHeader.offsetHeight + (utilityBar ? utilityBar.offsetHeight : 0);
      document.documentElement.style.setProperty("--chrome-h", h + "px");
    };
    var updateGlass = function () {
      var past = photoHero.getBoundingClientRect().bottom <= siteHeader.offsetHeight + 24;
      var open = siteNav && siteNav.classList.contains("is-open");
      siteHeader.classList.toggle("is-solid", past || !!open);
    };
    measureChrome();
    updateGlass();
    window.addEventListener("scroll", updateGlass, { passive: true });
    window.addEventListener("resize", function () { measureChrome(); updateGlass(); });
    if (siteNav && "MutationObserver" in window) {
      new MutationObserver(updateGlass).observe(siteNav, { attributes: true, attributeFilter: ["class"] });
    }
  }

  /* ---- Route progress: a ship sails the header line as you read ---------- */
  var routeDone = document.querySelector("[data-route-done]");
  var routeShip = document.querySelector("[data-route-ship]");
  if (routeDone && routeShip) {
    var paint = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      var w = routeDone.parentElement.clientWidth;
      routeDone.style.width = (p * 100).toFixed(2) + "%";
      routeShip.style.transform = "translateX(" + (p * (w - 30)).toFixed(1) + "px)";
      routeShip.classList.toggle("is-sailing", p > 0.01);
    };
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    paint();
  }

  /* ---- Corporate intake form ---------------------------------------------
     Eleven fields, a dependent material list, and a soft check on free email
     domains. Everything degrades: with JS off the form still submits natively
     and the material list simply shows every product. */
  (function () {
    var form = document.querySelector("[data-enquiry]");
    if (!form) return;

    /* The markup ships without novalidate and with a mailto action, so with
       JavaScript off the browser validates and the form still reaches us.
       Both are taken over here once this script runs. */
    form.setAttribute("novalidate", "");

    var status = form.querySelector("[data-form-status]");
    var category = form.querySelector("[data-category]");
    var material = form.querySelector("[data-material]");
    var emailField = form.querySelector("[data-corporate-email]");
    var emailHint = form.querySelector("[data-email-hint]");

    /* Field 7 depends on Field 6. */
    var MATERIALS = {
      "Himalayan Pet Churpi": [
        "Churpi Bars — Small",
        "Churpi Bars — Medium",
        "Churpi Bars — Large",
        "Churpi Bars — Extra-Large",
        "Churpi Bars — Jumbo",
        "Churpi Nuggets / Puffs",
        "Churpi Bulk Pieces",
        "Private-Label Retail Pouches"
      ],
      "Himalayan Spices (Cardamom, Ginger, Turmeric)": [
        "Himalayan Large Cardamom — Bold",
        "Himalayan Large Cardamom — Jumbo",
        "Himalayan Large Cardamom — Medium",
        "Himalayan Ginger — Dried Whole Rhizome",
        "Himalayan Ginger — Flakes / Slices",
        "Himalayan Ginger — Powder",
        "High-Curcumin Turmeric — Whole Fingers",
        "High-Curcumin Turmeric — Slices",
        "High-Curcumin Turmeric — Powder"
      ],
      "Bio-Nutrients & Extracts (Psyllium, Berberine, Collagen)": [
        "Psyllium Husk 85%",
        "Psyllium Husk 95%",
        "Psyllium Husk 98%",
        "Psyllium Husk 99%",
        "Psyllium Husk Powder (40–100 mesh)",
        "Organic Psyllium Husk",
        "High-Purity Berberine Extract 95%",
        "High-Purity Berberine Extract 97%",
        "High-Purity Berberine Extract 98%",
        "Collagen Peptides — Marine",
        "Collagen Peptides — Bovine"
      ]
    };

    if (category && material) {
      material.disabled = false;

      /* A product-page CTA can arrive with ?category=... (and optionally
         &material=...) so the buyer lands on a form already scoped to what
         they were reading. */
      var params = new URLSearchParams(window.location.search);
      var wantCategory = params.get("category");
      var wantMaterial = params.get("material");
      if (wantCategory) {
        for (var ci = 0; ci < category.options.length; ci++) {
          if (category.options[ci].value === wantCategory) { category.value = wantCategory; break; }
        }
      }
      var fillMaterials = function (preserve) {
        var list = MATERIALS[category.value] || [];
        var previous = preserve ? material.value : "";
        material.innerHTML = "";
        var first = document.createElement("option");
        first.value = "";
        first.textContent = list.length ? "Select a material" : "Select a product category first";
        material.appendChild(first);
        list.forEach(function (name) {
          var o = document.createElement("option");
          o.textContent = name;
          material.appendChild(o);
        });
        if (previous && list.indexOf(previous) > -1) material.value = previous;
        material.disabled = list.length === 0;
      };
      fillMaterials(false);
      if (wantMaterial) {
        for (var mi = 0; mi < material.options.length; mi++) {
          if (material.options[mi].value === wantMaterial) { material.value = wantMaterial; break; }
        }
      }
      category.addEventListener("change", function () { fillMaterials(false); });
    }

    /* Free-domain check. A warning, never a block: plenty of legitimate buyers
       trade from a personal address, and locking them out costs more than it
       saves. */
    var FREE = ["gmail.com","googlemail.com","yahoo.com","yahoo.co.uk","hotmail.com","outlook.com",
                "live.com","aol.com","icloud.com","me.com","proton.me","protonmail.com",
                "mail.com","gmx.com","yandex.com","zoho.com","rediffmail.com"];
    var isFreeDomain = function (value) {
      var at = value.lastIndexOf("@");
      if (at < 0) return false;
      return FREE.indexOf(value.slice(at + 1).trim().toLowerCase()) > -1;
    };
    if (emailField && emailHint) {
      var checkEmail = function () {
        emailHint.hidden = !isFreeDomain(emailField.value);
      };
      emailField.addEventListener("blur", checkEmail);
      emailField.addEventListener("input", function () { if (!emailHint.hidden) checkEmail(); });
    }

    var setInvalid = function (field, bad) {
      var wrap = field.closest(".field");
      if (wrap) wrap.classList.toggle("is-invalid", bad);
    };

    /* Email is the primary route: once the fields check out, the form posts
       natively to FormSubmit, which emails the enquiry and the attached
       specification sheet to the company inbox. WhatsApp is a secondary,
       text-only route. */
    var MAX_FILE = 10 * 1024 * 1024;
    var spec = form.querySelector("[data-spec]");
    var subjectField = form.querySelector("[data-subject]");
    var val = function (n) { var f = form.querySelector('[name="' + n + '"]'); return f ? f.value.trim() : ""; };

    /* Country code: tidy "44" or "0044" into "+44" so the pattern check passes. */
    var dial = form.querySelector("[data-dial-code]");
    if (dial) {
      dial.addEventListener("blur", function () {
        var d = dial.value.replace(/[^0-9]/g, "").replace(/^00/, "");
        if (d) dial.value = "+" + d.slice(0, 4);
      });
    }

    var validate = function () {
      var required = form.querySelectorAll("[required]");
      var firstBad = null;
      Array.prototype.forEach.call(required, function (field) {
        var bad = field.type === "checkbox" ? !field.checked : !field.value.trim();
        if (!bad && field.type === "email") bad = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(field.value.trim());
        if (!bad && field.pattern) bad = !new RegExp("^(?:" + field.pattern + ")$").test(field.value.trim());
        setInvalid(field, bad);
        if (bad && !firstBad) firstBad = field;
      });
      if (firstBad) {
        status.textContent = "Please complete the highlighted fields.";
        status.className = "form__status is-error";
        firstBad.focus();
        return false;
      }
      if (spec && spec.files && spec.files[0] && spec.files[0].size > MAX_FILE) {
        status.textContent = "The specification sheet is over 10 MB. Please attach a smaller file or send it by email.";
        status.className = "form__status is-error";
        spec.focus();
        return false;
      }
      return true;
    };

    form.addEventListener("submit", function (e) {
      if (form.querySelector(".honey input").value) { e.preventDefault(); return; } // bot
      if (!validate()) { e.preventDefault(); return; }
      if (subjectField) subjectField.value = "Bulk quotation request — " + (val("material") || val("category")) + " — " + val("company");
      status.textContent = "Sending your enquiry to info@riacorpinternational.com…";
      status.className = "form__status is-ok";
    });

    var waButton = form.querySelector("[data-whatsapp]");
    if (waButton) {
      waButton.addEventListener("click", function () {
        if (!validate()) return;
        var lines = [
          "CORPORATE INQUIRY — Riacorp International",
          "",
          "Full name:            " + val("name"),
          "Corporate email:      " + val("email"),
          "Phone:                " + val("phone_country_code") + " " + val("phone_number"),
          "Company legal name:   " + val("company"),
          "Company website:      " + (val("website_url") || "—"),
          "Country of destination: " + val("country"),
          "",
          "Product category:     " + val("category"),
          "Specific material:    " + val("material"),
          "Format / purity:      " + val("grade"),
          "Estimated volume:     " + val("volume"),
          "Application industry: " + val("industry"),
          "",
          "Technical specifications / packaging:",
          val("message") || "—"
        ];
        if (spec && spec.files && spec.files[0]) lines.push("", "(Specification sheet to follow in this chat: " + spec.files[0].name + ")");
        var wa = WHATSAPP_NUMBER.replace(/\D/g, "");
        status.textContent = "Opening WhatsApp with your enquiry ready to send. Attach your specification sheet in the chat.";
        status.className = "form__status is-ok";
        window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
      });
    }

    /* Back from FormSubmit with ?sent=1: confirm the enquiry went through. */
    var sentNote = form.querySelector("[data-form-sent]");
    if (sentNote && new URLSearchParams(window.location.search).get("sent") === "1") {
      sentNote.hidden = false;
    }
  })();

  /* ---- Product/certificate image slots -----------------------------------
     Each slot shows a globe watermark until its photo is supplied. A photo
     that is not there yet still paints a small broken-image marker, so hide
     any slot image that fails to load and let the placeholder stand alone.
     Listeners go on each image directly, and a sweep on window load catches
     anything that had already failed or is lazy-loaded further down. */
  (function () {
    // Each selector needs its own "> img"; appending it to a comma-separated
    // list would bind the child combinator to the last selector only.
    var imgs = document.querySelectorAll(
      ".prodgrid__img > img, .ledger__media > img"
    );
    if (!imgs.length) return;

    var check = function (img) {
      if (img.complete && img.naturalWidth === 0) img.hidden = true;
      else if (img.naturalWidth > 0) img.hidden = false;
    };

    Array.prototype.forEach.call(imgs, function (img) {
      img.addEventListener("error", function () { img.hidden = true; });
      img.addEventListener("load", function () { check(img); });
      check(img);
    });

    // Lazy images below the fold settle later; sweep again once and on scroll.
    var sweep = function () { Array.prototype.forEach.call(imgs, check); };
    window.addEventListener("load", sweep);
    window.addEventListener("scroll", sweep, { passive: true });
  })();

  /* ---- Scroll reveal: sections fade up as they enter ---------------------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var targets = document.querySelectorAll(
      ".section-head, .step, .pillar, .ledger__row, .statement, .fact, .contact__details, " +
      ".form, .cta__inner, .lanes, .manifest__table, .prodgrid__item, .spectable-wrap, " +
      ".quote, .faq__item, .cert, .reason, .timeline__item, .doclist li"
    );
    var observerFired = false;
    var io = new IntersectionObserver(function (entries) {
      observerFired = true;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    /* Safety net. .reveal hides its element until the observer says otherwise,
       so anything that stops those callbacks arriving would leave the page
       blank rather than merely un-animated. If nothing has been reported after
       three seconds, show everything. Costs nothing when the observer works. */
    window.setTimeout(function () {
      if (observerFired) return;
      Array.prototype.forEach.call(targets, function (el) {
        el.classList.add("is-visible");
      });
    }, 3000);

    targets.forEach(function (el, i) {
      var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min(siblings, 5) * 70 + "ms";
      io.observe(el);
    });
  }

  /* ---- Shapes: parallax and route drawing with GSAP (optional) ----------- */
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    document.documentElement.classList.add("has-gsap");

    document.querySelectorAll(".shape[data-speed]").forEach(function (el) {
      var speed = parseFloat(el.getAttribute("data-speed")) || 0.25;
      var scope = el.closest(".section, .page-hero, .hero") || document.body;
      window.gsap.fromTo(el, { y: speed * 140 }, {
        y: -speed * 140,
        ease: "none",
        scrollTrigger: { trigger: scope, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });

    document.querySelectorAll(".route-draw, .lanes .lane").forEach(function (path) {
      path.setAttribute("pathLength", "1");
      window.gsap.fromTo(path, { strokeDashoffset: 1 }, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: { trigger: path.closest(".section, .page-hero") || path, start: "top 85%", end: "bottom 55%", scrub: 0.8 }
      });
    });
  }

  /* ---- Registrations banner: clone the list until the loop is seamless ----
     The track drifts left to right by exactly one copy's width, so it needs
     enough copies to cover the band plus one. Speed stays constant (px per
     second) whatever the screen width. Copies are hidden from screen readers;
     the original list is the real content. */
  var marquee = document.querySelector("[data-marquee]");
  if (marquee && !reduceMotion) {
    var mTrack = marquee.querySelector(".hero__marquee-track");
    var mGroup = mTrack.firstElementChild;
    var fillMarquee = function () {
      while (mTrack.children.length > 1) mTrack.removeChild(mTrack.lastElementChild);
      var w = mGroup.getBoundingClientRect().width || 1;
      var copies = Math.max(2, Math.ceil(marquee.clientWidth / w) + 1);
      for (var mi = 1; mi < copies; mi++) {
        var copy = mGroup.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        copy.removeAttribute("aria-label");
        mTrack.appendChild(copy);
      }
      mTrack.style.setProperty("--groups", copies);
      mTrack.style.setProperty("--marquee-dur", (w / 38).toFixed(1) + "s");
      marquee.classList.add("is-running");
    };
    fillMarquee();
    var mResize;
    window.addEventListener("resize", function () { clearTimeout(mResize); mResize = setTimeout(fillMarquee, 200); });
  }

  /* ---- Footer year ------------------------------------------------------ */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();

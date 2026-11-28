/* =========================================================
   Prisma Client — interactions
   Vanilla JS, no dependencies.
   ========================================================= */

(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const body = document.body;
  const stage = $("#stage");
  const track = $("#track");
  const scrollSpace = $("#scrollSpace");
  const scene = $("#scene");
  const spotlight = $("#spotlight");
  const scrollBar = $("#scrollBar");
  const loader = $("#loader");
  const toastEl = $("#toast");
  const panels = $$(".panel");
  const navLinks = $$(".nav__link");
  const dots = $$(".dot");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktopQuery = window.matchMedia("(min-width: 901px)");

  const TOTAL = panels.length;
  let active = -1;
  let currentX = 0;
  let targetX = 0;
  let viewportW = window.innerWidth;
  let viewportH = window.innerHeight;
  let maxScroll = 0;
  let isDesktop = desktopQuery.matches;
  let toastTimer = 0;

  /* ------------------------------ Utilities ------------------------------ */

  function scrollBehavior() {
    return reduceMotion ? "auto" : "smooth";
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-show"), 2200);
  }

  function setActive(index) {
    if (index === active || index < 0 || index >= TOTAL) return;
    active = index;
    panels.forEach((panel, i) => panel.classList.toggle("is-active", i === index));
    navLinks.forEach((link, i) => link.classList.toggle("is-active", i === index));
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    body.dataset.panel = String(index);
  }

  function goto(index, opts = {}) {
    const i = Math.max(0, Math.min(TOTAL - 1, index));
    setActive(i);

    if (isDesktop) {
      const top = maxScroll > 0 ? (i / (TOTAL - 1)) * maxScroll : 0;
      window.scrollTo({ top, behavior: opts.instant ? "auto" : scrollBehavior() });
    } else {
      panels[i].scrollIntoView({ behavior: opts.instant ? "auto" : scrollBehavior(), block: "start" });
    }
  }

  /* ------------------------------ Layout ------------------------------ */

  function measure() {
    viewportW = stage.clientWidth || window.innerWidth;
    viewportH = window.innerHeight;
    isDesktop = desktopQuery.matches;

    if (isDesktop) {
      scrollSpace.style.height = `${TOTAL * viewportH}px`;
      maxScroll = Math.max(0, TOTAL * viewportH - viewportH);
      track.style.transform = "";
      targetX = maxScroll > 0 ? (window.scrollY / maxScroll) * (TOTAL - 1) * viewportW : 0;
      currentX = targetX;
      applyTrack();
    } else {
      scrollSpace.style.height = "0px";
      maxScroll = 0;
      currentX = 0;
      targetX = 0;
      track.style.transform = "none";
      body.style.removeProperty("--p");
      scene.style.setProperty("--p", "0.25");
    }
  }

  function applyTrack() {
    track.style.transform = `translate3d(${-currentX}px, 0, 0)`;
  }

  /* ------------------------------ Scroll loop ------------------------------ */

  function updateFromScroll() {
    if (!isDesktop || maxScroll <= 0) return;
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    targetX = progress * (TOTAL - 1) * viewportW;
    scrollBar.style.width = `${progress * 100}%`;
    scene.style.setProperty("--p", progress.toFixed(4));
    setActive(Math.round(progress * (TOTAL - 1)));
  }

  function loop() {
    if (isDesktop) {
      const diff = targetX - currentX;
      if (Math.abs(diff) > 0.08) {
        currentX += reduceMotion ? diff : diff * 0.14;
        applyTrack();
      } else if (currentX !== targetX) {
        currentX = targetX;
        applyTrack();
      }
    }
    window.requestAnimationFrame(loop);
  }

  window.addEventListener("scroll", updateFromScroll, { passive: true });

  /* ------------------------------ Mobile scroll spy ------------------------------ */

  const spy = new IntersectionObserver(
    (entries) => {
      if (isDesktop) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
          const index = Number(entry.target.dataset.panel);
          setActive(index);
        }
      });
    },
    { threshold: [0.45, 0.7] }
  );

  panels.forEach((panel) => spy.observe(panel));

  /* ------------------------------ Nav / dots / data-goto ------------------------------ */

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-goto]");
    if (!trigger) return;
    event.preventDefault();
    const index = Number(trigger.dataset.goto);
    closeMobileMenu();
    closeSocials();
    goto(index);
  });

  /* ------------------------------ Socials dropdown ------------------------------ */

  const socials = $("#socials");
  const socialsBtn = $("#socialsBtn");

  function closeSocials() {
    if (!socials || !socialsBtn) return;
    socials.classList.remove("is-open");
    socialsBtn.setAttribute("aria-expanded", "false");
  }

  if (socialsBtn) {
    socialsBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const open = socials.classList.toggle("is-open");
      socialsBtn.setAttribute("aria-expanded", String(open));
    });
  }

  document.addEventListener("click", (event) => {
    if (socials && !socials.contains(event.target)) closeSocials();
  });

  /* ------------------------------ Mobile menu ------------------------------ */

  const menuBtn = $("#menuBtn");
  const menuClose = $("#menuClose");
  const mobileMenu = $("#mobileMenu");

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.add("is-open");
    menuBtn.setAttribute("aria-expanded", "true");
    body.style.overflow = "hidden";
    menuClose.focus({ preventScroll: true });
  }

  function closeMobileMenu() {
    if (!mobileMenu || !mobileMenu.classList.contains("is-open")) return;
    mobileMenu.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    body.style.removeProperty("overflow");
  }

  if (menuBtn) menuBtn.addEventListener("click", openMobileMenu);
  if (menuClose) menuClose.addEventListener("click", closeMobileMenu);
  if (mobileMenu) {
    mobileMenu.addEventListener("click", (event) => {
      if (event.target === mobileMenu) closeMobileMenu();
    });
  }

  /* ------------------------------ Pointer spotlight / parallax ------------------------------ */

  let pointerQueued = false;

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || pointerQueued) return;
      pointerQueued = true;
      window.requestAnimationFrame(() => {
        const mx = (event.clientX / window.innerWidth - 0.5) * 2;
        const my = (event.clientY / window.innerHeight - 0.5) * 2;
        scene.style.setProperty("--mx", mx.toFixed(3));
        scene.style.setProperty("--my", my.toFixed(3));
        if (spotlight) {
          spotlight.style.setProperty("--sx", `${event.clientX}px`);
          spotlight.style.setProperty("--sy", `${event.clientY}px`);
        }
        pointerQueued = false;
      });
    },
    { passive: true }
  );

  /* ------------------------------ Keyboard ------------------------------ */

  document.addEventListener("keydown", (event) => {
    if (event.key === "F6") {
      event.preventDefault();
      body.classList.toggle("entities-off");
      showToast(body.classList.contains("entities-off") ? "Entities off — clean view" : "Entities on");
      return;
    }

    if (event.key === "Escape") {
      closeSocials();
      closeMobileMenu();
      return;
    }

    const tag = (event.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === "ArrowRight" || event.key === "PageDown") {
      if (!isDesktop) return;
      event.preventDefault();
      goto(active + 1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      if (!isDesktop) return;
      event.preventDefault();
      goto(active - 1);
    } else if (event.key === "Home" && isDesktop) {
      event.preventDefault();
      goto(0);
    } else if (event.key === "End" && isDesktop) {
      event.preventDefault();
      goto(TOTAL - 1);
    }
  });

  /* ------------------------------ Loader ------------------------------ */

  function finishLoading() {
    if (!loader || loader.classList.contains("is-done")) return;
    loader.classList.add("is-done");
    body.classList.remove("is-loading");
  }

  const params = new URLSearchParams(window.location.search);
  const skipLoader = params.has("no-loader");

  if (skipLoader) {
    loader.remove();
    body.classList.remove("is-loading");
  } else if (document.readyState === "complete") {
    window.setTimeout(finishLoading, 450);
  } else {
    window.addEventListener("load", () => window.setTimeout(finishLoading, 450));
  }
  if (!skipLoader) window.setTimeout(finishLoading, 3200);

  /* ------------------------------ Init / resize ------------------------------ */

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  measure();
  updateFromScroll();
  setActive(0);
  window.requestAnimationFrame(loop);

  const startPanel = Number(params.get("panel"));
  if (Number.isInteger(startPanel) && startPanel > 0 && startPanel < TOTAL) {
    window.setTimeout(() => goto(startPanel, { instant: true }), 80);
  }

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const wasDesktop = isDesktop;
      measure();
      if (wasDesktop !== isDesktop) {
        setActive(-1);
        setActive(0);
        window.scrollTo(0, 0);
      }
      updateFromScroll();
    }, 120);
  });

  desktopQuery.addEventListener("change", () => {
    measure();
    updateFromScroll();
  });
})();

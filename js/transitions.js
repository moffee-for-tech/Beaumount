/* ==========================================================================
   Page intro, page transitions, scroll progress and scroll reveals.
   Load this BEFORE js/main.js. Styles live in css/transitions.css.
   ========================================================================== */
(function () {
  var html = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var curtain = document.querySelector(".page-curtain");

  // First visit in this tab gets the full brand intro; later pages get a quick lift.
  var firstVisit = true;
  try {
    firstVisit = !sessionStorage.getItem("verneto-intro-seen");
    sessionStorage.setItem("verneto-intro-seen", "1");
  } catch (e) {}

  var hold = reduce ? 0 : firstVisit ? 1000 : 0; // ms the curtain stays fully covering
  var lift = reduce ? 0 : firstVisit ? 800 : 600; // ms the curtain takes to lift away

  // main.js reads this (in seconds) to delay the hero entrance until the curtain has lifted.
  window.VernetoIntro = { delay: (hold + lift * 0.6) / 1000 };

  if (reduce) {
    html.classList.remove("is-curtain-up");
  } else {
    html.classList.add("has-reveal");
  }

  // ---------- 1. Opening animation ----------
  function liftCurtain() {
    html.classList.remove("is-curtain-up");
  }
  if (html.classList.contains("is-curtain-up")) {
    // Wait one paint so the covered state is on screen before it lifts.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        setTimeout(liftCurtain, hold);
      });
    });
  }

  // ---------- 2. Page transitions between internal pages ----------
  var leaving = false;

  function goTo(href) {
    if (leaving) return;
    leaving = true;
    if (!curtain || reduce) {
      window.location.href = href;
      return;
    }
    var navigated = false;
    var navigate = function () {
      if (navigated) return;
      navigated = true;
      window.location.href = href;
    };
    curtain.addEventListener("transitionend", function (e) {
      if (e.propertyName === "transform") navigate();
    }, { once: true });
    curtain.classList.add("is-covering");
    setTimeout(navigate, 900); // safety net if transitionend never fires
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;

    var url;
    try {
      url = new URL(a.href, window.location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== window.location.origin) return; // external links behave normally
    if (url.pathname === window.location.pathname) return; // same page or #anchor: leave to Lenis / browser

    e.preventDefault();
    goTo(url.href);
  });

  // Back/forward cache: if the page is restored, make sure the curtain is open again.
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      leaving = false;
      if (curtain) curtain.classList.remove("is-covering");
      html.classList.remove("is-curtain-up");
    }
  });

  // ---------- 3. Scroll progress bar ----------
  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  var ticking = false;
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = "scaleX(" + Math.min(Math.max(p, 0), 1) + ")";
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateProgress);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // ---------- 4. Scroll reveals for [data-reveal] elements ----------
  if (!reduce && "IntersectionObserver" in window) {
    var targets = document.querySelectorAll("[data-reveal]");
    if (targets.length) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
      );
      targets.forEach(function (el) {
        io.observe(el);
      });
    }
  }
})();

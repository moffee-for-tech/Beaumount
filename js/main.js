document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollEffects = !reducedMotion && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  // 1. Initialize Lenis Smooth Scroll
  const lenis = reducedMotion || typeof Lenis === "undefined" ? {
    stop() { document.documentElement.style.overflow = "hidden"; },
    start() { document.documentElement.style.overflow = ""; }
  } : new Lenis({
    autoRaf: true,
    autoToggle: true,
    anchors: true,
    allowNestedScroll: true,
    naiveDimensions: true,
    stopInertiaOnNavigate: true,
  });

  // Ensure background videos autoplay reliably
  document.querySelectorAll("video[autoplay]").forEach((video) => {
    if (reducedMotion) {
      video.autoplay = false;
      video.pause();
      return;
    }
    video.muted = true;
    video.playsInline = true;
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  });

  if (scrollEffects) {
    gsap.registerPlugin(ScrollTrigger);
    if (typeof SplitText !== "undefined") {
      gsap.registerPlugin(SplitText);
    }

    lenis.on?.("scroll", ScrollTrigger.update);

    // 2. Radial Text Marquee
    document.querySelectorAll("[data-radial-text-marquee-init]").forEach((wrap) => {
      const text = wrap.querySelector("[data-radial-text-marquee-text]");
      gsap.to(wrap, {
        rotation: 360,
        duration: 38,
        ease: "none",
        repeat: -1,
        transformOrigin: "center center",
      });
      if (text) {
        gsap.to(text, {
          rotation: -360,
          duration: 38,
          ease: "none",
          repeat: -1,
          transformOrigin: "center center",
        });
      }
    });

    // 3. SplitText Line Reveal Animations ([animation-trigger-lines="true"])
    document.querySelectorAll('[animation-trigger-lines="true"]').forEach((el) => {
      if (typeof SplitText !== "undefined") {
        const split = new SplitText(el, {
          type: "lines",
          linesClass: "split-line",
        });
        split.lines.forEach((line) => {
          const wrapper = document.createElement("div");
          wrapper.style.overflow = "hidden";
          wrapper.style.display = "block";
          line.parentNode.insertBefore(wrapper, line);
          wrapper.appendChild(line);
        });
        gsap.from(split.lines, {
          yPercent: 110,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      } else {
        gsap.from(el, {
          y: 14,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      }
    });

    // 4. Block Scroll-In ([data-block-scroll-in="true"] - t-42decf00)
    document.querySelectorAll('[data-block-scroll-in="true"]').forEach((block) => {
      const children = Array.from(block.children);
      if (children.length > 0) {
        gsap.from(children, {
          y: 16,
          opacity: 0,
          duration: 0.9,
          stagger: 0.075,
          ease: "power3.out",
          scrollTrigger: {
            trigger: block,
            start: "top 82%",
            once: true,
          },
        });
      }
    });

    // 5. Scroll-in Elements ([animation-trigger-on-scroll], [animation-trigger-on-scroll-large], [animation-reveal])
    document
      .querySelectorAll('[animation-trigger-on-scroll="true"], [animation-trigger-on-scroll-large="true"], [animation-reveal="true"]')
      .forEach((el) => {
        const isLarge = el.getAttribute("animation-trigger-on-scroll-large") === "true";
        gsap.from(el, {
          y: isLarge ? 18 : 12,
          opacity: 0,
          duration: isLarge ? 1.0 : 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

    // 6. Parallax Images (t-c92d0555, t-f6fcdbe8, t-494c6180)
    document.querySelectorAll(".parallax-wrap").forEach((wrap) => {
      const img = wrap.querySelector(".parallax-image");
      if (!img) return;
      gsap.fromTo(
        img,
        { yPercent: -5, scale: 1.15 },
        {
          yPercent: 5,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.9,
          },
        }
      );
    });

    document.querySelectorAll(".full-parallax-wrap").forEach((wrap) => {
      const img = wrap.querySelector(".full-parallax-image");
      if (!img) return;
      gsap.fromTo(
        img,
        { yPercent: -15 },
        {
          yPercent: 15,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        }
      );
    });

    document.querySelectorAll(".images-split-layout").forEach((wrap) => {
      const leftImg = wrap.querySelector(".image-split-left");
      if (!leftImg) return;
      gsap.fromTo(
        leftImg,
        { yPercent: -12 },
        {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        }
      );
    });

    // 6b. Footer CTA scroll effect (.footer-cta-size / .footer-cta-image)
    // The original Webflow IX2 interaction is not included in this export, so the scroll
    // behaviour is rebuilt here with ScrollTrigger. Skipped for reduced motion.
    const reduceMotionCta = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotionCta) {
      document.querySelectorAll(".footer-cta-size").forEach((size) => {
        const image = size.querySelector(".footer-cta-image");
        const ctaTl = gsap.timeline({
          scrollTrigger: {
            trigger: size,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.8,
          },
        });
        ctaTl.fromTo(size, { opacity: 0.6 }, { opacity: 1, ease: "none" }, 0);
        if (image) {
          ctaTl.fromTo(image, { yPercent: 12, scale: 1.08 }, { yPercent: 0, scale: 1, ease: "none" }, 0);
        }
      });
    }

    // 7. Section Reveal (t-32aaab2c)
    document.querySelectorAll(".section-reveal").forEach((section) => {
      const overlay = section.querySelector(".hero-reveal-overlay");
      const revealImg = section.querySelector(".section-reveal-image");
      const largeText = section.querySelector(".section-reveal-large-text");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          end: "bottom 75%",
          scrub: 0.8,
        },
      });
      if (overlay) tl.to(overlay, { opacity: 0, duration: 0.4 }, 0);
      if (revealImg) tl.fromTo(revealImg, { scale: 0.96 }, { scale: 1, duration: 0.7 }, 0.1);
      if (largeText) tl.fromTo(largeText, { opacity: 0, x: 14 }, { opacity: 0.85, x: 0, duration: 0.6 }, 0.3);
    });

    // 8. Section Achievements (t-d072aaa5)
    document.querySelectorAll(".section-achievements").forEach((section) => {
      const items = section.querySelectorAll(".achievement-text, .achievement-thumb-reveal-bg");
      if (items.length) {
        gsap.from(items, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            once: true,
          },
        });
      }
    });

    // 9. Section Typo Titles & Borders (t-776e827d)
    document.querySelectorAll(".section-typo-titles").forEach((section) => {
      const borders = section.querySelectorAll(".typo-image-border");
      if (borders.length) {
        gsap.fromTo(
          borders,
          { scaleX: 0, opacity: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.8,
            stagger: 0.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              once: true,
            },
          }
        );
      }
    });

    // 10. Detail Block Lines (t-64dd308c)
    document.querySelectorAll(".detail-block").forEach((block) => {
      const lines = block.querySelectorAll(".detail-block-line, .detail-block-line-2");
      if (lines.length) {
        gsap.fromTo(
          lines,
          { xPercent: -100 },
          {
            xPercent: 0,
            duration: 1.0,
            stagger: 0.075,
            ease: "power3.out",
            scrollTrigger: {
              trigger: block,
              start: "top 85%",
              once: true,
            },
          }
        );
      }
    });

    // 11. Specialty Links Heading (t-d6f52b6e)
    document.querySelectorAll(".specialty-link").forEach((card) => {
      const heading = card.querySelector(".heading-specialty");
      if (heading) {
        gsap.from(heading, {
          y: 48,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true,
          },
        });
      }
    });

    // 12. Large Listing Items (t-3a1a4da5)
    document.querySelectorAll(".large-listing-item").forEach((item) => {
      const bg = item.querySelector(".large-listing-bg");
      const media = item.querySelector(".large-listing-media");
      if (bg) {
        gsap.from(bg, {
          y: 80,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: item,
            start: "top 88%",
            once: true,
          },
        });
      }
      if (media) {
        gsap.fromTo(
          media,
          { scale: 1.2 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: item,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      }
    });

    // 13. CTA Compact Section (t-9ed3f4ae)
    document.querySelectorAll(".section-cta-compact").forEach((cta) => {
      const bg = cta.querySelector(".cta-compact-bg");
      const img = cta.querySelector(".cta-compact-image");
      if (bg) {
        gsap.from(bg, {
          scale: 0.8,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: cta, start: "top 85%", once: true },
        });
      }
      if (img) {
        gsap.from(img, {
          scale: 0.96,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: cta, start: "top 85%", once: true },
        });
      }
    });

    // 14. Stats CMS List (t-0aeebad8)
    document.querySelectorAll(".stats-cms-list").forEach((list) => {
      const items = Array.from(list.children);
      if (items.length) {
        gsap.from(items, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          stagger: 0.075,
          ease: "power3.out",
          scrollTrigger: { trigger: list, start: "top 85%", once: true },
        });
      }
    });

    // 15. Hero Entrance Variations (Video, Display, Split, Editorial, About)
    // Hero entrances start after the opening curtain lifts (see js/transitions.js)
    const introDelay = (window.VernetoIntro && window.VernetoIntro.delay) || 0;

    const heroHeading = document.querySelector(".heading.is-hero-video, .is-hero-basic-title, .heading-split");
    if (heroHeading) {
      gsap.from(heroHeading, {
        y: 18,
        opacity: 0,
        duration: 1.0,
        delay: introDelay + 0.15,
        ease: "power3.out",
      });
    }

    // Hero Display Curtain & Image (t-936204d2)
    const heroDisplayReveal = document.querySelector(".hero-display-image-reveal");
    const heroDisplayImg = document.querySelector(".hero-display-image");
    if (heroDisplayReveal) {
      gsap.to(heroDisplayReveal, { yPercent: 100, duration: 1.0, delay: introDelay + 0.25, ease: "power3.inOut" });
    }
    if (heroDisplayImg) {
      gsap.fromTo(heroDisplayImg, { scale: 1.07 }, { scale: 1, duration: 1.8, delay: introDelay + 0.2, ease: "power3.out" });
    }

    // Hero Split Curtain (t-427884b4)
    const heroSplitReveal = document.querySelector(".hero-split-image-reveal");
    if (heroSplitReveal) {
      gsap.to(heroSplitReveal, { yPercent: -100, duration: 0.9, delay: introDelay + 0.25, ease: "power3.inOut" });
    }

    // Hero Display Flipping Text (t-1fd6eb2f)
    const flip1 = document.querySelector(".hero-display-text.is-1st");
    const flip2 = document.querySelector(".hero-display-text.is-2nd");
    const flip3 = document.querySelector(".hero-display-text.is-3rd");
    if (flip1 && flip2 && flip3) {
      gsap.set([flip2, flip3], { yPercent: 130 });
      const flipTl = gsap.timeline({ repeat: -1 });
      flipTl
        .to(flip1, { yPercent: -130, duration: 0.7, ease: "power3.inOut" }, 1.4)
        .to(flip2, { yPercent: 0, duration: 0.7, ease: "power3.inOut" }, 1.4)
        .to(flip2, { yPercent: -130, duration: 0.7, ease: "power3.inOut" }, 3.0)
        .set(flip2, { yPercent: 130 }, 3.75)
        .to(flip3, { yPercent: 0, duration: 0.7, ease: "power3.inOut" }, 3.0)
        .to(flip3, { yPercent: -130, duration: 0.7, ease: "power3.inOut" }, 4.6)
        .set(flip3, { yPercent: 130 }, 5.35)
        .fromTo(flip1, { yPercent: 130 }, { yPercent: 0, duration: 0.7, ease: "power3.inOut" }, 4.6);
    }

    // 16. Hero Image Slider + Thumbnails + Progress Bar (t-8e7dc7a4 / t-e5f4ea50)
    const slides = [
      document.querySelector(".slider-image.is-1st"),
      document.querySelector(".slider-image.is-2nd"),
      document.querySelector(".slider-image.is-3rd"),
      document.querySelector(".slider-image.is-4th"),
    ].filter(Boolean);
    const thumbs = [
      document.querySelector(".hero-thumbnail-image.is-1st"),
      document.querySelector(".hero-thumbnail-image.is-2nd"),
      document.querySelector(".hero-thumbnail-image.is-3rd"),
      document.querySelector(".hero-thumbnail-image.is-4th"),
    ].filter(Boolean);
    const timelineBar = document.querySelector(".slider-timeline-color");

    if (slides.length > 1) {
      gsap.set(slides, { opacity: 0, scale: 1.15 });
      gsap.set(slides[0], { opacity: 1, scale: 1 });
      if (thumbs.length) {
        gsap.set(thumbs, { opacity: 0.3 });
        gsap.set(thumbs[0], { opacity: 1 });
      }
      let activeSlide = 0;
      const cycleSlide = (nextSlide = (activeSlide + 1) % slides.length) => {
        if (nextSlide === activeSlide) return;
        gsap.to(slides[activeSlide], { opacity: 0, scale: 1.045, duration: 1.4, ease: "power2.inOut" });
        gsap.fromTo(slides[nextSlide], { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 1.4, ease: "power2.inOut" });
        if (thumbs[activeSlide]) gsap.to(thumbs[activeSlide], { opacity: 0.3, duration: 0.6 });
        if (thumbs[nextSlide]) gsap.to(thumbs[nextSlide], { opacity: 1, duration: 0.6 });
        if (timelineBar) {
          gsap.fromTo(timelineBar, { xPercent: -100 }, { xPercent: 100, duration: 6.0, ease: "none" });
        }
        activeSlide = nextSlide;
      };
      if (timelineBar) {
        gsap.fromTo(timelineBar, { xPercent: -100 }, { xPercent: 100, duration: 6.0, ease: "none" });
      }
      let timer = setInterval(cycleSlide, 6000);
      thumbs.forEach((thumb, index) => {
        if (!slides[index]) return;
        keyboardButton(thumb);
        thumb.setAttribute("aria-label", "Show slide " + (index + 1));
        thumb.style.cursor = "pointer";
        thumb.addEventListener("click", () => {
          clearInterval(timer);
          cycleSlide(index);
          timer = setInterval(cycleSlide, 6000);
        });
      });
    }
  }

  // One focal point per section. Leave the content visible until it enters
  // the viewport, so interrupted animation and anchor jumps remain readable.
  if (!reducedMotion && "IntersectionObserver" in window && Element.prototype.animate) {
    const sections = "section, footer, .footer, [class^='section-'], [class^='hero-']";
    const managed = [
      '[animation-trigger-lines="true"]', '[data-block-scroll-in="true"]',
      '[animation-trigger-on-scroll="true"]', '[animation-trigger-on-scroll-large="true"]',
      '[animation-reveal="true"]', '.specialty-link', '.large-listing-item',
      '.stats-cms-list', '.section-reveal', '.section-achievements', '.section-cta-compact',
      '.section-typo-titles', '.footer-cta-size', '.hero-video', '.hero-split', '.hero-display',
      '.is-hero-basic-title', '.heading-split', '.parallax-wrap', '.full-parallax-wrap'
    ].join(",");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target;
        observer.unobserve(target);
        if (entry.boundingClientRect.top < 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) continue;
        const photo = target.matches("img");
        const mobile = innerWidth < 768;
        const start = photo
          ? { opacity: 0.68, clipPath: "inset(0 0 5% 0)" }
          : { opacity: 0.35, translate: mobile ? "0 7px" : "0 13px" };
        target.animate([start, {}], {
          duration: mobile ? 470 : photo ? 820 : 680,
          easing: "cubic-bezier(.22, .75, .25, 1)"
        });
      }
    }, {rootMargin: "0px 0px -4% 0px"});
    document.querySelectorAll(sections).forEach(section => {
      if (section.parentElement.closest(sections) || section.matches(".section-bg-color, .section-color")) return;
      const target = section.querySelector("h1,h2,h3,blockquote,.heading,.footer-logo") ||
        section.querySelector("p, .paragraph, img");
      if (!target || target.closest("[data-reveal]")) return;
      if (scrollEffects && (target.closest(managed) || target.querySelector(managed))) return;
      observer.observe(target);
    });
  }

  // 17. Floating Form Labels
  document.querySelectorAll("input.field, textarea.field").forEach((field) => {
    const wrap = field.closest(".form-field-wrap");
    if (!wrap) return;
    const label = wrap.querySelector(".field-label:not(.is-radio)");
    if (!label) return;

    if (!reducedMotion && typeof gsap !== "undefined") {
      gsap.set(label, { transformOrigin: "left top" });
    }

    if (reducedMotion || typeof gsap === "undefined") {
      label.style.transformOrigin = "left top";
      const syncLabel = () => {
        label.style.transform = field.value || field === document.activeElement
          ? "translateY(-18px) scale(.75)" : "";
      };
      syncLabel();
      ["focus","blur","input"].forEach(event => field.addEventListener(event, syncLabel));
      return;
    }
    const moveUp = () => {
      if (!reducedMotion && typeof gsap !== "undefined") {
        gsap.to(label, { y: -18, scale: 0.75, duration: 0.3, ease: "power2.out", overwrite: "auto" });
      }
    };
    const moveDown = () => {
      if (!reducedMotion && typeof gsap !== "undefined") {
        gsap.to(label, { y: 0, scale: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" });
      }
    };

    if (field.value && field.value.trim().length > 0 && !reducedMotion && typeof gsap !== "undefined") {
      gsap.set(label, { y: -18, scale: 0.75 });
    }

    field.addEventListener("focus", moveUp);
    field.addEventListener("blur", () => {
      if (field.value.trim().length === 0) moveDown();
    });
    field.addEventListener("change", () => {
      if (field.value.trim().length > 0 && document.activeElement !== field && !reducedMotion && typeof gsap !== "undefined") {
        gsap.set(label, { y: -18, scale: 0.75 });
      }
    });
  });

  function keyboardButton(el) {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        el.click();
      }
    });
  }

  // 18. Fullscreen Mega-Menu Toggle
  const burgerBtn = document.querySelector(".burger-menu");
  const fullscreenMenu = document.getElementById("fullscreen-menu");
  let isMenuOpen = false;

  if (burgerBtn && fullscreenMenu) {
    keyboardButton(burgerBtn);
    burgerBtn.setAttribute("aria-expanded", "false");
    burgerBtn.setAttribute("aria-controls", fullscreenMenu.id);
    fullscreenMenu.inert = true;
    const toggleMenu = (open) => {
      isMenuOpen = typeof open === "boolean" ? open : !isMenuOpen;
      fullscreenMenu.inert = !isMenuOpen;
      burgerBtn.setAttribute("aria-expanded", String(isMenuOpen));
      burgerBtn.setAttribute("aria-label", isMenuOpen ? "Close navigation menu" : "Open navigation menu");
      if (!isMenuOpen) burgerBtn.focus({preventScroll:true});
      burgerBtn.classList.toggle("is-open", isMenuOpen);

      if (isMenuOpen) {
        fullscreenMenu.classList.add("is-open");
        lenis.stop();
        if (!reducedMotion && typeof gsap !== "undefined") {
          gsap.killTweensOf(fullscreenMenu);
          gsap.fromTo(fullscreenMenu, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power3.out" });
          const links = fullscreenMenu.querySelectorAll(".menu-main-link, .menu-small-link, .menu-contacts");
          gsap.fromTo(
            links,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, delay: 0.1, ease: "power3.out" }
          );
        } else {
          fullscreenMenu.style.opacity = "1";
        }
      } else {
        lenis.start();
        if (!reducedMotion && typeof gsap !== "undefined") {
          gsap.to(fullscreenMenu, {
            opacity: 0,
            duration: 0.35,
            ease: "power2.in",
            onComplete: () => {
              fullscreenMenu.classList.remove("is-open");
            },
          });
        } else {
          fullscreenMenu.style.opacity = "0";
          fullscreenMenu.classList.remove("is-open");
        }
      }
    };

    burgerBtn.addEventListener("click", (e) => {
      e.preventDefault();
      toggleMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isMenuOpen) toggleMenu(false);
    });

    fullscreenMenu.querySelectorAll("a[href^='#']").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        if (isMenuOpen) toggleMenu(false);
      });
    });
  }

  // 19. Accordions (.accordion -> .accordion-toggle + .accordion-dropdown)
  document.querySelectorAll(".accordion").forEach((accordion) => {
    const toggle = accordion.querySelector(".accordion-toggle");
    const dropdown = accordion.querySelector(".accordion-dropdown");
    if (!toggle || !dropdown) return;

    keyboardButton(toggle);
    toggle.setAttribute("aria-expanded", "false");
    dropdown.inert = true;
    window.addEventListener("resize", () => {
      if (!dropdown.inert) dropdown.style.maxHeight = dropdown.scrollHeight + "px";
    });
    toggle.addEventListener("click", () => {
      const willOpen = !accordion.classList.contains("is-open");
      toggle.setAttribute("aria-expanded", String(willOpen));
      dropdown.inert = !willOpen;
      accordion.classList.toggle("is-open", willOpen);
      dropdown.style.maxHeight = willOpen ? dropdown.scrollHeight + "px" : "0px";
    });
  });

  // 20. Tabs (.w-tabs -> .w-tab-link + .w-tab-pane)
  document.querySelectorAll(".w-tabs").forEach((tabsContainer) => {
    const links = tabsContainer.querySelectorAll(".w-tab-link");
    const panes = tabsContainer.querySelectorAll(".w-tab-pane");

    links.forEach((link) => {
      keyboardButton(link);
      link.setAttribute("aria-pressed", String(link.classList.contains("w--current")));
      link.addEventListener("click", (e) => {
        e.preventDefault();
        links.forEach(item => item.setAttribute("aria-pressed", String(item === link)));
        const targetTab = link.getAttribute("data-w-tab");
        links.forEach((l) => l.classList.remove("w--current"));
        panes.forEach((p) => p.classList.remove("w--tab-active"));

        link.classList.add("w--current");
        const activePane = tabsContainer.querySelector(`.w-tab-pane[data-w-tab="${targetTab}"]`);
        if (activePane) {
          activePane.classList.add("w--tab-active");
          if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
        }
      });
    });
  });

  // 21. Lightbox (.w-lightbox)
  const lightboxLinks = Array.from(document.querySelectorAll("a.w-lightbox"));
  if (lightboxLinks.length > 0) {
    const modal = document.createElement("dialog");
    modal.setAttribute("aria-label", "Photo gallery");
    modal.className = "verneto-lightbox";
    modal.innerHTML = `
      <button class="verneto-lightbox-close" aria-label="Close">&times;</button>
      <button class="verneto-lightbox-prev" aria-label="Previous">&#8249;</button>
      <img class="verneto-lightbox-img" src="" alt=""/>
      <button class="verneto-lightbox-next" aria-label="Next">&#8250;</button>
    `;
    document.body.appendChild(modal);

    const modalImg = modal.querySelector(".verneto-lightbox-img");
    const btnClose = modal.querySelector(".verneto-lightbox-close");
    const btnPrev = modal.querySelector(".verneto-lightbox-prev");
    const btnNext = modal.querySelector(".verneto-lightbox-next");

    let currentGroup = [];
    let currentIndex = 0;

    const showItem = (idx) => {
      if (!currentGroup.length) return;
      currentIndex = (idx + currentGroup.length) % currentGroup.length;
      modalImg.src = currentGroup[currentIndex];
      btnPrev.style.display = currentGroup.length > 1 ? "flex" : "none";
      btnNext.style.display = currentGroup.length > 1 ? "flex" : "none";
    };

    const closeModal = () => {
      modal.close();
      modal.classList.remove("is-active");
      lenis.start();
    };

    modal.addEventListener("cancel", closeModal);
    btnClose.addEventListener("click", closeModal);
    btnPrev.addEventListener("click", () => showItem(currentIndex - 1));
    btnNext.addEventListener("click", () => showItem(currentIndex + 1));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("is-active")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") showItem(currentIndex - 1);
      if (e.key === "ArrowRight") showItem(currentIndex + 1);
    });

    const groups = {};
    lightboxLinks.forEach((link) => {
      const jsonEl = link.querySelector("script.w-json");
      let url = "";
      let group = "__default";
      if (jsonEl) {
        try {
          const data = JSON.parse(jsonEl.textContent);
          if (data.items && data.items[0] && data.items[0].url) url = data.items[0].url;
          if (data.group) group = data.group;
        } catch (_) {}
      }
      if (!url) {
        const img = link.querySelector("img");
        if (img) url = img.src;
      }
      if (!groups[group]) groups[group] = [];
      const itemIdx = groups[group].length;
      if (url) groups[group].push(url);

      link.addEventListener("click", (e) => {
        e.preventDefault();
        currentGroup = groups[group];
        showItem(itemIdx);
        modal.showModal();
        modal.classList.add("is-active");
        lenis.stop();
      });
    });
  }

  // Confirm only after the server has written the request.
  document.querySelectorAll("form").forEach(form => {
    const submit = form.querySelector('[type="submit"]');
    const emailOnly = false;
    if (emailOnly) submit.value = "Prepare email request";
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.className = "request-status";
    form.after(status);
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (submit.disabled) return;
      const data = Object.fromEntries(new FormData(form));
      const booking = "Phone" in data;
      data.kind = booking ? "appointment" : "newsletter";
      if (booking) data.Message += "\nRequested from " + location.pathname;
      if (emailOnly) {
        const subject = booking ? "Appointment request" : "Newsletter signup request";
        const body = Object.entries(data)
          .filter(([key]) => !["GDPR", "kind"].includes(key))
          .map(([key, value]) => key + ": " + value).join("\r\n");
        const draft = document.createElement("a");
        draft.href = "mailto:founders@albiswis.com?subject=" + encodeURIComponent(subject)
          + "&body=" + encodeURIComponent(body);
        draft.textContent = "Open email draft";
        draft.style.textDecoration = "underline";
        status.replaceChildren(draft, " and send it to founders@albiswis.com. Nothing has been sent yet.");
        draft.focus();
        return;
      }
      submit.disabled = true;
      status.textContent = "Sending�";
      try {
        const response = await fetch("/api/requests", {
          method: "POST", headers: {"Content-Type":"application/json"},
          body: JSON.stringify(data), signal: AbortSignal.timeout(15000)
        });
        if (response.status === 422) {
          status.textContent = "Check your email and required fields. Phone numbers need at least seven digits.";
          return;
        }
        if (!response.ok || !(await response.json()).saved) throw Error();
        form.style.display = "none";
        status.textContent = booking
          ? "Request received. Your appointment still needs confirmation from the salon."
          : "Thank you. Your newsletter signup request has been received.";
      } catch {
        status.textContent = "We could not confirm receipt. Please try again or email founders@albiswis.com.";
      } finally {
        submit.disabled = false;
      }
    });
  });

  // 23. Refresh ScrollTrigger after fonts and media finish loading
  window.addEventListener("load", () => {
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  });
});

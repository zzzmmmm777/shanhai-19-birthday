/* =========================================================
   山海有信 · 19th Birthday
   All interactions are hand-built; no libraries.
   ========================================================= */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasIO = "IntersectionObserver" in window;

  /* -------------------------------------------------------
     Header, progress bar & small parallax
     ------------------------------------------------------- */
  const header = $("#siteHeader");
  const progressBar = $("#scrollProgress");
  const parallaxEl = $("[data-parallax]");
  let scrollTicking = false;

  function renderScrollState() {
    const y = window.scrollY || window.pageYOffset;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);

    header.classList.toggle("is-scrolled", y > 42);
    if (progressBar) progressBar.style.width = `${Math.min(100, (y / max) * 100)}%`;

    if (parallaxEl && !reduceMotion && window.innerWidth > 780) {
      const offset = Math.min(32, y * Number(parallaxEl.dataset.parallax || 0));
      parallaxEl.style.transform = `translate3d(0, ${offset}px, 0)`;
    }

    scrollTicking = false;
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(renderScrollState);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  renderScrollState();

  /* -------------------------------------------------------
     Mobile menu
     ------------------------------------------------------- */
  const menuToggle = $("#menuToggle");
  const mobileMenu = $("#mobileMenu");
  let menuOpen = false;
  let lastFocused = null;

  function getMenuFocusables() {
    return [menuToggle, ...$$("a", mobileMenu)].filter(Boolean);
  }

  function openMenu() {
    if (!mobileMenu || !menuToggle) return;
    menuOpen = true;
    lastFocused = document.activeElement;
    document.body.classList.add("menu-open");
    header.classList.add("menu-open");
    mobileMenu.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "关闭菜单");
    window.setTimeout(() => {
      const firstLink = $("a", mobileMenu);
      if (firstLink) firstLink.focus({ preventScroll: true });
    }, 80);
  }

  function closeMenu(restoreFocus = true) {
    if (!mobileMenu || !menuToggle) return;
    menuOpen = false;
    document.body.classList.remove("menu-open");
    header.classList.remove("menu-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开菜单");

    if (restoreFocus) {
      const target = lastFocused instanceof HTMLElement ? lastFocused : menuToggle;
      target.focus({ preventScroll: true });
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      if (menuOpen) closeMenu();
      else openMenu();
    });

    mobileMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (!menuOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;

      const focusables = getMenuFocusables();
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (menuOpen && window.innerWidth > 980) closeMenu(false);
    });
  }

  /* -------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------- */
  const revealItems = $$(".reveal");

  if (!revealItems.length) {
    // Nothing to reveal.
  } else if (reduceMotion || !hasIO) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* -------------------------------------------------------
     Number counters
     ------------------------------------------------------- */
  function finishCounter(el) {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    el.textContent = `${target}${suffix}`;
    el.dataset.counted = "true";
  }

  function animateCounter(el) {
    if (el.dataset.counted === "true") return;

    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    const duration = target >= 100 ? 1900 : 1200;
    const started = performance.now();

    el.dataset.counted = "true";

    if (reduceMotion) {
      finishCounter(el);
      return;
    }

    function tick(now) {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = `${Math.round(target * eased)}${suffix}`;

      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        finishCounter(el);
      }
    }

    window.requestAnimationFrame(tick);
  }

  const counters = $$("[data-count]");

  if (!counters.length) {
    // No counters on this page.
  } else if (!hasIO || reduceMotion) {
    counters.forEach(finishCounter);
  } else {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach((c) => counterObserver.observe(c));
  }

  /* -------------------------------------------------------
     600+ spark field
     ------------------------------------------------------- */
  const sparkField = $("#sparkField");

  if (sparkField) {
    const fragment = document.createDocumentFragment();

    for (let i = 1; i <= 600; i += 1) {
      const dot = document.createElement("span");
      dot.className = "spark-dot";
      dot.style.setProperty("--i", i);
      if (i === 19) dot.classList.add("is-19");
      fragment.appendChild(dot);
    }

    sparkField.appendChild(fragment);

    if (reduceMotion || !hasIO) {
      sparkField.classList.add("is-lit");
    } else {
      const sparkObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            sparkField.classList.add("is-lit");
            observer.disconnect();
          });
        },
        { threshold: 0.16 }
      );

      sparkObserver.observe(sparkField);
    }
  }

  /* -------------------------------------------------------
     Photo lightbox
     ------------------------------------------------------- */
  const photos = [
    {
      src: "assets/images/01-singing.jpg",
      alt: "一起唱歌的夜晚，朋友拿着麦克风唱歌",
      title: "你唱歌的样子，会发光",
      meta: "青岛 · 某夜 / KARAOKE NIGHT",
    },
    {
      src: "assets/images/02-sunrise.jpg",
      alt: "泰山日出，金色阳光穿过云海",
      title: "在山顶，等一场日出",
      meta: "泰山 · 2024 / TAISHAN SUNRISE",
    },
    {
      src: "assets/images/03-flags.jpg",
      alt: "泰山山顶，人群举着国旗看日出",
      title: "把旗子举高，把风留在照片里",
      meta: "泰山 · 2024 / TOGETHER AT THE TOP",
    },
    {
      src: "assets/images/04-zibo.jpg",
      alt: "淄博景区台阶前的旅行合照",
      title: "在人潮里，标准的游客照",
      meta: "淄博 · 2025 / ZIBO",
    },
    {
      src: "assets/images/05-shanghai.jpg",
      alt: "上海夜景前，两只手举杯相碰",
      title: "把东方明珠碰进杯子里",
      meta: "上海 · 2026 / SHANGHAI NIGHT",
    },
    {
      src: "assets/images/06-taishan.jpg",
      alt: "泰山山顶，两个人在日出云海前合影",
      title: "云海之上，青春正好",
      meta: "泰山 · 2024 / TAISHAN",
    },
    {
      src: "assets/images/07-cycling.jpg",
      alt: "清晨的山坡上，两辆山地车和并肩看日出的两个人",
      title: "车轮滚过的路，都会变成故事",
      meta: "青岛 · 清晨 / STILL RIDING",
    },
  ];

  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxCaption = $("#lightboxCaption");
  const lightboxMeta = $("#lightboxMeta");
  const lightboxCount = $("#lightboxCount");
  const lightboxClose = $("#lightboxClose");
  const lightboxPrev = $("#lightboxPrev");
  const lightboxNext = $("#lightboxNext");
  let activePhoto = 1;
  let lastPhotoTrigger = null;

  function updateLightbox(index) {
    const photo = photos[index];
    if (!photo) return;

    activePhoto = index;
    lightboxImage.src = photo.src;
    lightboxImage.alt = photo.alt;
    lightboxCaption.textContent = photo.title;
    lightboxMeta.textContent = photo.meta;
    lightboxCount.textContent = `${String(index + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
  }

  function openLightbox(index, trigger) {
    if (!lightbox) return;
    lastPhotoTrigger = trigger || null;
    updateLightbox(index);

    if (typeof lightbox.showModal === "function" && !lightbox.open) {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }

    document.body.classList.add("lightbox-open");
    window.requestAnimationFrame(() => {
      if (lightboxClose) lightboxClose.focus({ preventScroll: true });
    });
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.open) return;
    if (typeof lightbox.close === "function") lightbox.close();
    else lightbox.removeAttribute("open");
  }

  function stepLightbox(direction) {
    const nextIndex = (activePhoto + direction + photos.length) % photos.length;
    updateLightbox(nextIndex);
  }

  if (lightbox && lightboxImage) {
    $$("[data-index]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.index);
        if (Number.isNaN(index) || !photos[index]) return;
        openLightbox(index, button);
      });
    });

    lightboxClose.addEventListener("click", closeLightbox);
    lightboxPrev.addEventListener("click", () => stepLightbox(-1));
    lightboxNext.addEventListener("click", () => stepLightbox(1));

    lightbox.addEventListener("close", () => {
      document.body.classList.remove("lightbox-open");
      if (lastPhotoTrigger) lastPhotoTrigger.focus({ preventScroll: true });
    });

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      }
    });

    let touchStartX = 0;
    let touchStartY = 0;

    lightbox.addEventListener(
      "touchstart",
      (event) => {
        if (!event.touches.length) return;
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      },
      { passive: true }
    );

    lightbox.addEventListener(
      "touchend",
      (event) => {
        if (!event.changedTouches.length) return;
        const dx = event.changedTouches[0].clientX - touchStartX;
        const dy = event.changedTouches[0].clientY - touchStartY;

        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepLightbox(dx > 0 ? -1 : 1);
        }
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------
     Interactive journey map
     ------------------------------------------------------- */
  const places = {
    qingdao: {
      image: "assets/images/07-cycling.jpg",
      alt: "青岛清晨的山坡骑行",
      label: "QINGDAO · 2023 —",
      caption: "风知道我们要去哪儿",
      note: "海风、坡道和放学后的车铃。我们的主场。",
    },
    taishan: {
      image: "assets/images/02-sunrise.jpg",
      alt: "泰山日出与云海",
      label: "TAISHAN · 2024",
      caption: "在离天空最近的地方，等到了日出",
      note: "凌晨出发，在日出前抵达山顶。云海替我们记住了那一刻。",
    },
    zibo: {
      image: "assets/images/04-zibo.jpg",
      alt: "淄博旅行合照",
      label: "ZIBO · 2025",
      caption: "在人潮里，留下同一张笑脸",
      note: "逛吃、拍照、吹晚风。普通的一天，因为一起就值得收藏。",
    },
    shanghai: {
      image: "assets/images/05-shanghai.jpg",
      alt: "上海夜景前碰杯",
      label: "SHANGHAI · 2026",
      caption: "把东方明珠碰进杯子里",
      note: "黄浦江的夜色落进杯子，我们说，下次还要一起出发。",
    },
  };

  const mapStage = $("#mapStage");
  const mapImage = $("#mapImage");
  const mapPlace = $("#mapPlace");
  const mapCaption = $("#mapCaption");
  const mapNote = $("#mapNote");
  const mapPostcard = $("#mapPostcard");
  const destinations = $$(".destination");
  const mapPins = $$(".map-pin");
  let activePlace = "qingdao";
  let mapTimer = 0;

  function setPlace(place, focusDestination = false) {
    const data = places[place];
    if (!data || place === activePlace) return;

    activePlace = place;

    destinations.forEach((button) => {
      const selected = button.dataset.place === place;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      if (selected && focusDestination) button.focus();
    });

    mapPins.forEach((pin) => {
      pin.classList.toggle("is-active", pin.dataset.place === place);
    });

    if (mapStage) mapStage.setAttribute("aria-labelledby", `tab-${place}`);

    if (mapPostcard) mapPostcard.classList.add("is-switching");
    window.clearTimeout(mapTimer);

    mapTimer = window.setTimeout(() => {
      mapImage.src = data.image;
      mapImage.alt = data.alt;
      mapPlace.textContent = data.label;
      mapCaption.textContent = data.caption;
      mapNote.textContent = data.note;

      const revealPostcard = () => {
        if (mapPostcard) mapPostcard.classList.remove("is-switching");
      };

      if (mapImage.complete) {
        window.requestAnimationFrame(revealPostcard);
      } else {
        mapImage.addEventListener("load", revealPostcard, { once: true });
        window.setTimeout(revealPostcard, 700);
      }
    }, 150);
  }

  destinations.forEach((button, index) => {
    button.addEventListener("click", () => setPlace(button.dataset.place));
    button.addEventListener("keydown", (event) => {
      const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"];
      if (!keys.includes(event.key)) return;

      event.preventDefault();
      let nextIndex = index;

      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        nextIndex = (index + 1) % destinations.length;
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        nextIndex = (index - 1 + destinations.length) % destinations.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = destinations.length - 1;
      }

      setPlace(destinations[nextIndex].dataset.place, true);
    });
  });

  mapPins.forEach((pin) => {
    pin.addEventListener("click", () => {
      setPlace(pin.dataset.place);
      const matchingTab = destinations.find((button) => button.dataset.place === pin.dataset.place);
      if (matchingTab) matchingTab.focus({ preventScroll: true });
    });
  });

  /* -------------------------------------------------------
     Birthday wish & confetti
     ------------------------------------------------------- */
  const wishStage = $("#wishStage");
  const blowBtn = $("#blowBtn");
  const wishStatus = $("#wishStatus");
  const wishMessage = $("#wishMessage");
  const wishSection = $("#wish");
  const confettiCanvas = $("#confettiCanvas");
  let isBlown = false;
  let confettiFrame = 0;

  function launchConfetti() {
    if (!confettiCanvas || reduceMotion) return;

    const context = confettiCanvas.getContext("2d");
    if (!context) return;

    const rect = confettiCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = Math.round(rect.width * dpr);
    confettiCanvas.height = Math.round(rect.height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const width = rect.width;
    const height = rect.height;
    const colors = ["#ecc88a", "#d8a45a", "#e48a68", "#f4eee3", "#b56d4c", "#9baa96", "#c89b8a"];
    const amount = width < 640 ? 85 : 150;
    const originX = width * 0.5;
    const originY = height * 0.58;
    const pieces = [];

    for (let i = 0; i < amount; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.55;
      const speed = 5.2 + Math.random() * 9.6;
      pieces.push({
        x: originX + (Math.random() - 0.5) * 115,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        width: 3 + Math.random() * 6,
        height: 4 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.24,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() > 0.75 ? "circle" : "rect",
      });
    }

    const started = performance.now();
    window.cancelAnimationFrame(confettiFrame);

    function frame(now) {
      const elapsed = now - started;
      context.clearRect(0, 0, width, height);

      pieces.forEach((piece) => {
        piece.vy += 0.17;
        piece.vx *= 0.994;
        piece.vy *= 0.994;
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.rotation += piece.spin;

        const fadeStart = 2500;
        const alpha = elapsed < fadeStart ? 1 : Math.max(0, 1 - (elapsed - fadeStart) / 1700);
        if (alpha <= 0) return;

        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.globalAlpha = alpha;
        context.fillStyle = piece.color;

        if (piece.shape === "circle") {
          context.beginPath();
          context.arc(0, 0, piece.width * 0.55, 0, Math.PI * 2);
          context.fill();
        } else {
          context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
        }

        context.restore();
      });

      if (elapsed < 4700) {
        confettiFrame = window.requestAnimationFrame(frame);
      } else {
        context.clearRect(0, 0, width, height);
      }
    }

    confettiFrame = window.requestAnimationFrame(frame);
  }

  function resetWish() {
    isBlown = false;
    wishStage.classList.remove("is-blown");
    wishMessage.setAttribute("aria-hidden", "true");
    $(".button-label", blowBtn).textContent = "闭上眼睛，吹蜡烛";
    wishStatus.textContent = "蜡烛重新点亮了，愿望还可以再许一次。";
    window.cancelAnimationFrame(confettiFrame);
    if (confettiCanvas) {
      const context = confettiCanvas.getContext("2d");
      context.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  if (wishStage && blowBtn) {
    blowBtn.addEventListener("click", () => {
      if (isBlown) {
        resetWish();
        return;
      }

      isBlown = true;
      wishStage.classList.add("is-blown");
      wishMessage.setAttribute("aria-hidden", "false");
      $(".button-label", blowBtn).textContent = "再许一次";
      wishStatus.textContent = "呼——蜡烛灭了，愿望已经出发。";
      launchConfetti();

      // Make sure the wish itself is visible after the candles go out.
      window.setTimeout(() => {
        const messageBottom = wishMessage.getBoundingClientRect().bottom;
        const overflow = messageBottom - window.innerHeight + 32;

        if (overflow > 0) {
          window.scrollBy({
            top: overflow,
            behavior: reduceMotion ? "auto" : "smooth",
          });
        }
      }, 650);
    });
  }

  /* -------------------------------------------------------
     Preload heavier images when the browser is idle
     ------------------------------------------------------- */
  const preloadImages = () => {
    const allImages = [
      ...photos.map((photo) => photo.src),
      ...Object.values(places).map((place) => place.image),
    ];

    Array.from(new Set(allImages)).forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(preloadImages, { timeout: 3500 });
  } else {
    window.addEventListener("load", () => window.setTimeout(preloadImages, 1200), { once: true });
  }
})();

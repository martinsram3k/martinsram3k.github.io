/**
 * 1. SCROLL SPY - Detection of visible sections for main navigation
 */
const observerOptions = {
  root: null,
  // Aktivní je sekce, která protíná střed obrazovky (funguje i pro velmi vysoké sekce)
  rootMargin: "-50% 0px -50% 0px",
  threshold: 0,
};

const observerCallback = (entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const sectionClass = entry.target.className;
      const sectionId = entry.target.id;
      
      const portfolioParent = document.querySelector(".portfolio-section");

      // Set active link in nav
      let activeId = "";
      if (sectionId === "domu") activeId = "home-button";
      if (sectionId === "sluzby") activeId = "services-button";
      if (sectionId === "o-mne") activeId = "about-button";
      if (sectionId === "portfolio" || sectionId === "relax-zen") activeId = "portfolio-button";
      if (sectionId === "kontakt") activeId = "contact-button";

      if (activeId) {
        setActiveLink(activeId);
      }
    }
  });
};

const observer = new IntersectionObserver(observerCallback, observerOptions);

/**
 * 2. HELPERS
 */
const setActiveLink = (activeButtonId) => {
  const navLinks = document.querySelectorAll(".nav-links a");
  navLinks.forEach((link) => {
    link.classList.toggle("active-link", link.id === activeButtonId);
  });
};

const scrollToElement = (selector) => {
  const element = document.querySelector(selector);
  if (element) {
    const headerOffset = 72;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({ top: offsetPosition, behavior: "smooth" });
  }
};

/**
 * 3. STICKY NAV & SCROLL EFFECTS
 */
const scrollNav = document.querySelector("nav");
const scrollTopBtn = document.querySelector(".top-button");

window.addEventListener("scroll", () => {
  if (scrollNav) {
    if (window.scrollY > 20) scrollNav.classList.add("scrolled");
    else scrollNav.classList.remove("scrolled");
  }

  if (scrollTopBtn) {
    if (window.scrollY > 300) {
      scrollTopBtn.style.opacity = "1";
      scrollTopBtn.style.pointerEvents = "auto";
    } else {
      scrollTopBtn.style.opacity = "0";
      scrollTopBtn.style.pointerEvents = "none";
    }
  }
});

/**
 * 4. INITIALIZATION & HANDLERS
 */
window.addEventListener("load", () => {
  // Observe sections
  const sectionsToObserve = document.querySelectorAll(
    "section[id]"
  );
  sectionsToObserve.forEach((section) => observer.observe(section));

  // --- PORTFOLIO FILTER LOGIC ---
  const filterButtons = document.querySelectorAll(".portfolio-filter-btn");
  const categoryCards = document.querySelectorAll(".category-card");
  const portfolioItems = document.querySelectorAll(".portfolio-grid .portfolio-item");
  const showMoreBtn = document.getElementById("show-more-portfolio");

  let currentCategory = "vse";
  let portfolioExpanded = false;

  const runFilter = (category, resetExpand = true) => {
    currentCategory = category;
    if (resetExpand) {
      portfolioExpanded = false;
    }

    // Update active class on filter buttons
    filterButtons.forEach((btn) => {
      const btnFilter = btn.getAttribute("data-filter");
      btn.classList.toggle("active", btnFilter === category);
    });

    // Hide/show portfolio items with mobile limit of 3
    const isMobile = window.innerWidth < 768;
    let matchingCount = 0;

    portfolioItems.forEach((item) => {
      const itemCategory = item.getAttribute("data-category");
      const isCta = (itemCategory === "cta");
      const matchesFilter = (category === "vse" || itemCategory.split(" ").includes(category));
      const shouldShow = matchesFilter || isCta;

      if (shouldShow) {
        if (!isCta) {
          matchingCount++;
        }
        
        // Hide if we exceed 3 items on mobile and not expanded
        const hideOnMobile = isMobile && !portfolioExpanded && matchingCount > 3 && !isCta;

        if (hideOnMobile) {
          item.classList.add("faded-out");
          item.classList.add("hidden-item");
        } else {
          item.classList.remove("hidden-item");

          // Lazy-load iframe source when shown to prevent player crash
          const iframe = item.querySelector("iframe[data-src]");
          if (iframe && !iframe.getAttribute("src")) {
            iframe.setAttribute("src", iframe.getAttribute("data-src"));
          }

          setTimeout(() => {
            item.classList.remove("faded-out");
          }, 20);
        }
      } else {
        item.classList.add("faded-out");
        setTimeout(() => {
          if (item.classList.contains("faded-out")) {
            item.classList.add("hidden-item");
          }
        }, 300);
      }
    });

    // Handle "Show more" button visibility and label
    if (showMoreBtn) {
      const needsButton = isMobile && matchingCount > 3;
      if (needsButton) {
        showMoreBtn.style.display = "block";
        const isCs = document.documentElement.lang === "cs";
        if (portfolioExpanded) {
          showMoreBtn.textContent = isCs ? "Zobrazit méně" : "Show less";
        } else {
          showMoreBtn.textContent = isCs ? "Zobrazit více" : "Show more";
        }
      } else {
        showMoreBtn.style.display = "none";
      }
    }
  };

  // Filter Button click handlers
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-filter");
      runFilter(category);
    });
  });

  // Category Card click handlers
  categoryCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      const targetCategory = card.getAttribute("data-target-filter");
      runFilter(targetCategory);
      
      // Scroll to filter bar smoothly
      scrollToElement(".portfolio-filter-bar");
    });
  });

  // Show More Button handler
  if (showMoreBtn) {
    showMoreBtn.addEventListener("click", () => {
      portfolioExpanded = !portfolioExpanded;
      runFilter(currentCategory, false); // Keep current category, do not reset expand state
    });
  }

  // Handle window resizing dynamically
  window.addEventListener("resize", () => {
    runFilter(currentCategory, false);
  });

  // --- TECH SWITCHER LOGIC ---
  const techTabs = document.querySelectorAll(".tech-tab");
  const techPanes = document.querySelectorAll(".tech-pane");

  techTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetTab = tab.getAttribute("data-tab");

      // Update active tab button
      techTabs.forEach((t) => t.classList.toggle("active", t === tab));

      // Update active pane
      techPanes.forEach((pane) => {
        const paneName = pane.getAttribute("data-pane");
        pane.classList.toggle("active", paneName === targetTab);
      });
    });
  });

  // --- MAIN NAVIGATION ---
  const navMap = {
    "home-button": "#domu",
    "about-button": "#o-mne",
    "portfolio-button": "#portfolio",
    "contact-button": "#kontakt"
  };

  Object.keys(navMap).forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        scrollToElement(navMap[id]);
      });
    }
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Inicializace filtru a limitu na mobilu
  runFilter("vse");
});

/**
 * 5. INITIALIZE TRANSITIONS ON DOM CONTENT LOAD
 */
document.addEventListener("DOMContentLoaded", () => {
  // Reveal elements on load
  const introSelectors = ["nav", ".hero-section", ".about-section"];
  introSelectors.forEach((sel, idx) => {
    const el = document.querySelector(sel);
    if (el) {
      setTimeout(() => {
        el.style.opacity = "1";
      }, idx * 250);
    }
  });

  initThemeToggle();
  initTiltEffect();
  initScrollParallax();
});

/**
 * 6. IMAGE CAROUSEL FOR FOTO ALBUMS
 */
let currentImage = 1;
const maxImages = 6;

const imgElement = document.getElementById('carusel1');
const imgElement2 = document.getElementById('carusel2');
const imgElement3 = document.getElementById('carusel3');
const imgElement4 = document.getElementById('carusel4');
const imgElement5 = document.getElementById('carusel5');
const imgElement6 = document.getElementById('carusel6');

function rotateImage() {
  const imagesToRotate = [
    { element: imgElement, prefix: 'disoa' },
    { element: imgElement2, prefix: 'wafk' },
    { element: imgElement3, prefix: 'beauty' },
    { element: imgElement4, prefix: 'hankwoody' },
    { element: imgElement5, prefix: 'relax_zen' },
    { element: imgElement6, prefix: 'volnocas' }
  ];

  imagesToRotate.forEach(item => {
    if (item.element) {
      const wrapper = item.element.parentElement;
      if (wrapper && wrapper.classList.contains('carousel-wrapper')) {
        wrapper.style.backgroundImage = `url('${item.element.src}')`;
      }
      item.element.style.opacity = '0';
    }
  });

  currentImage++;
  if (currentImage > maxImages) {
    currentImage = 1;
  }

  setTimeout(() => {
    imagesToRotate.forEach(item => {
      if (item.element) {
        item.element.src = `${item.prefix}${currentImage}.jpg`;
        
        item.element.onload = () => {
          item.element.style.opacity = '1';
        };

        if (item.element.complete) {
          item.element.style.opacity = '1';
        }
      }
    });
  }, 200);
}

setInterval(rotateImage, 4000);

/**
 * 7. SCROLL OBSERVER FOR FADE-IN SECTIONS
 */
const animationObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
    }
  });
}, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

document.querySelectorAll(".animate-on-scroll").forEach(el => {
  animationObserver.observe(el);
});

/**
 * 8. LIGHT/DARK THEME TOGGLE
 */
function initThemeToggle() {
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  if (!themeToggle) return;

  const savedTheme = localStorage.getItem("theme") || "dark";
  const isDark = savedTheme === "dark";

  const setDarkTheme = () => {
    document.documentElement.classList.add("dark-mode");
    document.documentElement.classList.remove("light-mode");
    if (themeIcon) themeIcon.textContent = "light_mode";
  };

  const setLightTheme = () => {
    document.documentElement.classList.add("light-mode");
    document.documentElement.classList.remove("dark-mode");
    if (themeIcon) themeIcon.textContent = "dark_mode";
  };

  if (isDark) setDarkTheme();
  else setLightTheme();

  themeToggle.addEventListener("click", () => {
    const isNowDark = document.documentElement.classList.contains("dark-mode");
    if (isNowDark) {
      setLightTheme();
      localStorage.setItem("theme", "light");
    } else {
      setDarkTheme();
      localStorage.setItem("theme", "dark");
    }
  });
}

/**
 * 9. INTERACTIVE HERO PARALLAX TEXT
 */
function initScrollParallax() {
  const bgText = document.querySelector(".hero-bg-text");
  if (!bgText) return;

  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    if (scrollY < 800) {
      bgText.style.transform = `translateY(${scrollY * 0.35}px)`;
    }
  });
}

/**
 * 10. 3D TILT EFFECT
 */
function initTiltEffect() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const tiltElements = document.querySelectorAll(".portfolio-item, .category-card, .hero-media-container, .about-image-wrapper, .contact-form, .billing-card");

  tiltElements.forEach(el => {
    let rect = null;

    el.addEventListener("mouseenter", () => {
      rect = el.getBoundingClientRect();
    });

    el.addEventListener("mousemove", (e) => {
      if (!rect) {
        rect = el.getBoundingClientRect();
      }
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const width = rect.width;
      const height = rect.height;

      // Jemný náklon: max ±1,5° (široké karty ±0,6°)
      const maxTilt = width > 700 ? 1.2 : 3;
      const rotateX = ((y / height) - 0.5) * -maxTilt;
      const rotateY = ((x / width) - 0.5) * maxTilt;

      el.style.transform = `perspective(1400px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.005, 1.005, 1)`;

      const media = el.querySelector("img, video, iframe, .category-card-bg");
      const title = el.querySelector("h3, .category-card-title");
      const desc = el.querySelector("p, .category-card-desc");
      const cards = el.querySelectorAll(".floating-card");

      if (media) media.style.transform = `translateZ(6px)`;
      if (title) title.style.transform = `translateZ(10px)`;
      if (desc) desc.style.transform = `translateZ(4px)`;
      
      if (cards.length > 0) {
        cards.forEach(card => {
          card.style.transform = `translateZ(14px)`;
        });
      }
    });

    el.style.transition = "transform 0.15s ease-out";

    el.addEventListener("mouseleave", () => {
      rect = null;
      el.style.transition = "transform 0.5s ease-out";
      el.style.transform = `perspective(1400px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;

      const media = el.querySelector("img, video, iframe, .category-card-bg");
      const title = el.querySelector("h3, .category-card-title");
      const desc = el.querySelector("p, .category-card-desc");
      const cards = el.querySelectorAll(".floating-card");

      if (media) {
        media.style.transition = "transform 0.5s ease-out";
        media.style.transform = `translateZ(0px) scale(1)`;
      }
      if (title) title.style.transform = `translateZ(0px)`;
      if (desc) desc.style.transform = `translateZ(0px)`;
      
      if (cards.length > 0) {
        cards.forEach(card => {
          card.style.transition = "transform 0.5s ease-out";
          card.style.transform = `translateZ(0px)`;
        });
      }
    });
  });
}

/**
 * HERO: nadpis ve stejné výšce jako hlava na fotce (jen desktop, text vlevo / fotka vpravo)
 * Hlava začíná ~3,9 % od horního okraje hero_img.webp. Bez JS platí přibližné CSS.
 */
(function alignHeroTextWithHead() {
  const HEAD_TOP = 0.039;
  const content = document.querySelector(".split-hero .hero-content");
  const title = document.querySelector(".split-hero .hero-title");
  const img = document.querySelector(".split-hero .hero-portrait-wrapper img");
  if (!content || !title || !img) return;

  const align = () => {
    content.style.paddingBottom = "";
    if (!window.matchMedia("(min-width: 901px)").matches) return;
    const imgRect = img.getBoundingClientRect();
    if (!imgRect.height) return;
    const headTop = imgRect.top + imgRect.height * HEAD_TOP;
    const diff = title.getBoundingClientRect().top - headTop;
    const current = parseFloat(getComputedStyle(content).paddingBottom) || 0;
    content.style.paddingBottom = Math.max(0, current + diff) + "px";
  };

  if (img.complete) align(); else img.addEventListener("load", align);
  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(align, 100); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(align);
  // měřit až po úvodní animaci (posun o 24 px by zkreslil výsledek)
  content.addEventListener("animationend", align);
  img.closest(".hero-media-container")?.addEventListener("animationend", align);
})();

/**
 * 11. HORIZONTÁLNÍ SCROLL (případová studie Relax Zen)
 * Na desktopu se pás přišpendlí a posouvá do strany podle svislého scrollu.
 * Na mobilu a při prefers-reduced-motion zůstane pás na posouvání prstem.
 */
(function initHorizontalScroll() {
  const wrappers = document.querySelectorAll("[data-hscroll]");
  if (!wrappers.length) return;

  const desktop = window.matchMedia("(min-width: 901px)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const items = [...wrappers].map((wrap) => ({
    wrap,
    track: wrap.querySelector(".hscroll-track"),
    bar: wrap.querySelector(".hscroll-progress span"),
    hint: wrap.querySelector(".hscroll-hint"),
    distance: 0,
  }));

  const layout = () => {
    const pin = desktop.matches && !reduced.matches;
    items.forEach((it) => {
      it.wrap.classList.toggle("is-pinned", pin);
      it.track.style.transform = "";
      if (!pin) {
        it.wrap.style.height = "";
        it.distance = 0;
        return;
      }
      it.distance = Math.max(0, it.track.scrollWidth - window.innerWidth);
      it.wrap.style.height = `${window.innerHeight + it.distance}px`;
    });
    update();
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    items.forEach((it) => {
      if (!it.distance) return;
      const top = it.wrap.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, -top / it.distance));
      it.track.style.transform = `translate3d(${-p * it.distance}px, 0, 0)`;
      if (it.bar) it.bar.style.transform = `scaleX(${p})`;
      if (it.hint) it.hint.style.opacity = p > 0.92 ? "0" : "1";
    });
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 120);
  });
  desktop.addEventListener("change", layout);
  reduced.addEventListener("change", layout);
  window.addEventListener("load", layout);
  layout();
})();

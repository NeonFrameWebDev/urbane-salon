(function () {
  'use strict';

  /* ======================================================
     LOADER
     ====================================================== */
  var loader = document.getElementById('loader');

  function dismissLoader() {
    loader.classList.add('fade-out');
    // After fade, hide the loader and reveal the page
    setTimeout(function () {
      loader.hidden = true;
      document.body.classList.add('page-ready');
    }, 320);
  }

  // Run loader for ~1 second then dismiss
  setTimeout(dismissLoader, 1000);


  /* ======================================================
     NAV: scroll state + sticky
     ====================================================== */
  var nav = document.getElementById('nav');

  function onNavScroll() {
    if ((window.scrollY || window.pageYOffset) > 80) {
      nav.classList.add('nav--scrolled');
    } else {
      nav.classList.remove('nav--scrolled');
    }
  }
  window.addEventListener('scroll', onNavScroll, { passive: true });
  onNavScroll();


  /* ======================================================
     NAV: mobile burger / drawer
     ====================================================== */
  var navLinks = document.getElementById('navLinks');
  var burger = document.getElementById('navBurger');

  function closeMenu() {
    navLinks.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  function openMenu() {
    navLinks.classList.add('open');
    burger.classList.add('open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  burger.addEventListener('click', function () {
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
  });


  /* ======================================================
     SMOOTH SCROLL (offset for nav height)
     ====================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (!id || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var navH = nav.offsetHeight;
      var y = target.getBoundingClientRect().top + window.scrollY - navH - 8;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });


  /* ======================================================
     HERO PARALLAX
     Desktop only -- disabled on touch devices per Halo's note.
     iOS Safari breaks background-attachment: fixed, so we
     animate background-position via JS instead.
     ====================================================== */
  var heroBg = document.getElementById('heroBg');
  var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroBg && !isTouch && !prefersReduced) {
    function onHeroParallax() {
      var scrollY = window.scrollY || window.pageYOffset;
      var heroHeight = heroBg.parentElement.offsetHeight;
      // Only active while hero is in view
      if (scrollY > heroHeight) return;
      // Shift background-position from 40% at top to ~60% at bottom of hero
      var ratio = scrollY / heroHeight;
      var posY = 40 + (ratio * 20);
      heroBg.style.backgroundPosition = 'center ' + posY + '%';
    }
    window.addEventListener('scroll', onHeroParallax, { passive: true });
    onHeroParallax();
  }
  // On touch/mobile: static fallback stays at center 40% (set in CSS)


  /* ======================================================
     SCROLL REVEAL (IntersectionObserver)
     ====================================================== */
  if ('IntersectionObserver' in window && !prefersReduced) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Stagger cards inside a grid
          var parent = entry.target.closest('.services__grid, .spa__grid, .reviews__grid');
          if (parent) {
            var siblings = Array.from(parent.querySelectorAll('.rise:not(.visible)'));
            var idx = siblings.indexOf(entry.target);
            if (idx > -1) {
              entry.target.style.transitionDelay = (idx * 80) + 'ms';
            }
          }
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });

    document.querySelectorAll('.rise').forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show everything
    document.querySelectorAll('.rise').forEach(function (el) {
      el.classList.add('visible');
    });
  }


  /* ======================================================
     GALLERY LIGHTBOX (desktop only)
     ====================================================== */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');
  var isMobile = window.matchMedia('(max-width: 767px)');

  function openLightbox(src, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.gallery__item').forEach(function (item) {
    item.addEventListener('click', function () {
      if (isMobile.matches) return;
      var src = this.getAttribute('data-src') || this.querySelector('img').src;
      var alt = this.querySelector('img').getAttribute('alt') || '';
      openLightbox(src, alt);
    });
    // Keyboard accessibility
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && !isMobile.matches) {
        e.preventDefault();
        var src = this.getAttribute('data-src') || this.querySelector('img').src;
        var alt = this.querySelector('img').getAttribute('alt') || '';
        openLightbox(src, alt);
      }
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });


  /* ======================================================
     STICKY MOBILE CTA
     Disappears when the Visit section scrolls into view.
     ====================================================== */
  var stickyCta = document.getElementById('stickyCta');
  var visitSection = document.getElementById('visit');

  if (stickyCta && visitSection && 'IntersectionObserver' in window) {
    var ctaObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          stickyCta.classList.add('hidden');
          stickyCta.setAttribute('aria-hidden', 'true');
        } else {
          stickyCta.classList.remove('hidden');
          stickyCta.setAttribute('aria-hidden', 'false');
        }
      });
    }, { threshold: 0.15 });
    ctaObserver.observe(visitSection);
  }

})();

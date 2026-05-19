/* =========================================================
   AGENCE ARCHES — Pack 2
   Interactions JS : header scroll, mega menu, FAQ, mobile nav
   ========================================================= */

(function () {
  'use strict';

  /* ---------- 1. Header scrolled ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (!header) return;
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Mega menu (desktop hover + click) ---------- */
  const navItems = document.querySelectorAll('.nav-item.has-children');

  navItems.forEach(item => {
    let timeout;

    // Hover desktop
    item.addEventListener('mouseenter', () => {
      if (window.innerWidth < 769) return;
      clearTimeout(timeout);
      // Fermer les autres
      navItems.forEach(other => {
        if (other !== item) other.classList.remove('is-open');
      });
      item.classList.add('is-open');
    });

    item.addEventListener('mouseleave', () => {
      if (window.innerWidth < 769) return;
      timeout = setTimeout(() => {
        item.classList.remove('is-open');
      }, 100);
    });

    // Click (mobile + accessibilité)
    const link = item.querySelector('.nav-link.has-mega');
    if (link) {
      link.addEventListener('click', (e) => {
        if (window.innerWidth < 769) {
          e.preventDefault();
          item.classList.toggle('is-open');
        }
      });
    }
  });

  // Click ailleurs → fermer
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-item.has-children')) {
      navItems.forEach(item => item.classList.remove('is-open'));
    }
  });

  /* ---------- 3. Mobile nav toggle ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('is-open');
      navMenu.classList.toggle('is-mobile-open');
      document.body.classList.toggle('no-scroll');
    });
  }

  /* ---------- 4. FAQ accordéons ---------- */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-q');
    if (!question) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Optionnel : fermer les autres
      // faqItems.forEach(other => other.classList.remove('open'));
      if (isOpen) {
        item.classList.remove('open');
      } else {
        item.classList.add('open');
      }
    });
  });

  /* ---------- 5. Année footer dynamique ---------- */
  const year = document.querySelector('.js-year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- 6. Smooth scroll pour ancres ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#' || href === '') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76;
        const top = target.getBoundingClientRect().top + window.scrollY - headerH - 20;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ---------- 7. Fade-in au scroll (IntersectionObserver) ---------- */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  /* ---------- 8. Slider (galerie pleine largeur) ---------- */
  document.querySelectorAll('[data-slider]').forEach(slider => {
    const track = slider.querySelector('[data-slider-track]');
    const slides = track ? track.children : [];
    const dots = slider.querySelectorAll('[data-slider-dot]');
    const prevBtn = slider.querySelector('[data-slider-prev]');
    const nextBtn = slider.querySelector('[data-slider-next]');

    if (!track || slides.length === 0) return;

    let current = 0;
    let autoPlayId = null;
    let isPaused = false;
    const AUTOPLAY_DELAY = 6000;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === current);
        // Reset l'animation de la barre de progression
        if (i === current) {
          const dot = d;
          // Forcer la réinitialisation de l'animation CSS
          const after = dot;
          dot.style.animation = 'none';
          dot.offsetHeight; // trigger reflow
          dot.style.animation = '';
        }
      });
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAutoplay() {
      stopAutoplay();
      autoPlayId = setInterval(() => {
        if (!isPaused) next();
      }, AUTOPLAY_DELAY);
    }

    function stopAutoplay() {
      if (autoPlayId) {
        clearInterval(autoPlayId);
        autoPlayId = null;
      }
    }

    // Événements
    if (nextBtn) nextBtn.addEventListener('click', () => {
      next();
      startAutoplay(); // redémarrer le timer après action manuelle
    });
    if (prevBtn) prevBtn.addEventListener('click', () => {
      prev();
      startAutoplay();
    });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goTo(i);
        startAutoplay();
      });
    });

    // Pause au survol
    slider.addEventListener('mouseenter', () => { isPaused = true; });
    slider.addEventListener('mouseleave', () => { isPaused = false; });

    // Pause si l'onglet n'est pas visible (économise les ressources)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { stopAutoplay(); }
      else { startAutoplay(); }
    });

    // Support tactile (swipe)
    let touchStartX = 0;
    let touchEndX = 0;
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      isPaused = true;
    }, { passive: true });
    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) next();
        else prev();
      }
      isPaused = false;
      startAutoplay();
    }, { passive: true });

    // Démarrer
    goTo(0);
    startAutoplay();
  });

})();

(() => {
  'use strict';

  const navBar = document.getElementById('top-nav');
  const progressBar = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  // 1. Scroll progress bar, sticky header state, and back-to-top visibility
  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
    if (navBar) navBar.classList.toggle('scrolled', scrollTop > 40);
    if (backToTop) backToTop.classList.toggle('show', scrollTop > 360);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2. Mobile drawer toggle
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a')) {
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 3. Scroll-Spy: highlight active section in top nav, mobile drawer, and right dots
  const sectionIds = ['hero', 'about', 'resume', 'projects', 'certifications', 'passion', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a, .mobile-drawer a'));
  const dotButtons = Array.from(document.querySelectorAll('.scroll-dot'));

  function setActiveSection(id) {
    navLinks.forEach((a) => {
      const li = a.parentElement;
      if (li) li.classList.toggle('active', a.getAttribute('href') === `#${id}`);
    });
    dotButtons.forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.target === id);
    });
  }

  dotButtons.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = document.getElementById(dot.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        // Pick the visible section closest to upper viewport
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.25] }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  // 4. Scroll-Triggered Reveal Animations, Skill Bars & Metric Counters
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  let countersAnimated = false;
  let skillsAnimated = false;

  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count || '0');
      const suffix = el.dataset.suffix || '';
      const duration = 900;
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function animateSkills() {
    if (skillsAnimated) return;
    skillsAnimated = true;
    document.querySelectorAll('.skills .progress-bar').forEach((bar) => {
      const val = bar.getAttribute('aria-valuenow') || '0';
      bar.style.width = `${val}%`;
    });
  }

  if ('IntersectionObserver' in window) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          if (entry.target.id === 'about' || entry.target.closest('#about')) {
            animateCounters();
            animateSkills();
          }
          revObs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    animateCounters();
    animateSkills();
  }

  // 5. Project Category Filters
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCols = Array.from(document.querySelectorAll('.project-col'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      projectCols.forEach((col) => {
        const cats = (col.dataset.category || '').split(' ');
        col.classList.toggle('is-hidden', filter !== 'all' && !cats.includes(filter));
      });
    });
  });

  // 6. Copy Email Helper
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('shushank.ss@gmail.com');
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy email'; }, 1800);
      } catch {
        window.location.href = 'mailto:shushank.ss@gmail.com';
      }
    });
  }
})();

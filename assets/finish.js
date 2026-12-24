/* ============================================================
   finish.js · 章节序号、导航状态、逐段浮现
   只做视觉与动效，不改故事文本和配件内容。
   ============================================================ */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 1）章节头的大号序号：序 / 一 / 二 … */
  const numerals = ['序', '壹', '贰', '叁', '肆', '终', '附'];
  document.querySelectorAll('main .chapter').forEach((chapter, i) => {
    if (chapter.querySelector('.ch-ghost')) return;
    const ghost = document.createElement('i');
    ghost.className = 'ch-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = numerals[i] || String(i + 1);
    chapter.prepend(ghost);
  });

  /* 2）纯数字的小卡（1,399 / 1,390 …）放大数字 */
  document.querySelectorAll('.tiles').forEach(tiles => {
    const b = tiles.querySelector(':scope > div > b');
    if (b && /^[\d,.\s]+$/.test(b.textContent.trim())) tiles.classList.add('numeric');
  });

  /* 3）导航滚动态 */
  const nav = document.querySelector('nav');
  const onScroll = () => {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 28);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* 4）逐段浮现：只对进入视口的段落加 .in，给滚动一点呼吸 */
  const selector = '.panel, .refs, footer';
  const targets = [...document.querySelectorAll(selector)];

  if (reduce.matches || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in'));
    return;
  }

  targets.forEach(el => el.classList.add('rv'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  targets.forEach(el => io.observe(el));

  /* 5）章节跳转：下面的懒加载图表把页面撑开后，落地再对齐一次 */
  const navLinks = [...document.querySelectorAll('nav div a[href^="#"]')];
  if (navLinks.length) {
    let timer = 0;
    let cancelled = false;
    const cancel = () => { cancelled = true; clearTimeout(timer); };
    ['wheel', 'touchstart', 'touchmove', 'keydown'].forEach(type =>
      window.addEventListener(type, cancel, { passive: true })
    );
    const align = (target, tries) => {
      if (cancelled || !target.isConnected) return;
      const navH = nav ? nav.getBoundingClientRect().height : 56;
      const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navH - 22);
      if (Math.abs(window.scrollY - y) > 14 && tries < 5) {
        window.scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });
        timer = setTimeout(() => align(target, tries + 1), 800);
      }
    };
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        cancelled = false;
        clearTimeout(timer);
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        timer = setTimeout(() => align(target, 0), 850);
      });
    });
  }
})();

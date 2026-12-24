/* ============================================================
   narrative.js · 浮层叙事
   · 把章节标题、正文、图注、场景里的叙述收进一个固定浮层
   · 原文留在暗处占位（可被读屏读到），滚到哪段，哪段滑入
   · 插画变成粘性整屏，章节之间铺一层雾化的旧画
   · 减少动态时完全退回原来的纸面排版
   ============================================================ */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;

  const main = document.querySelector('main#cover') || document.querySelector('main');
  if (!main) return;

  const CH_NUM = ['序', '壹', '贰', '叁', '肆', '终', '附'];
  const AMB = {
    ch0: 'assets/supper.webp',
    ch1: 'assets/canteen-cover.webp',
    ch2: 'assets/address-comic.webp',
    ch3: 'assets/art3.webp',
    ch4: 'assets/art5.webp',
    ch5: 'assets/art4.webp',
    ch6: ''
  };

  const chapters = [...main.querySelectorAll('.chapter')];
  const chapterIndex = el => {
    let idx = -1;
    for (let i = 0; i < chapters.length; i++) {
      if (chapters[i].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) idx = i;
    }
    return idx;
  };

  const hideSource = el => {
    el.classList.add('nv-src');
    el.querySelectorAll('a').forEach(a => a.tabIndex = -1);
  };

  const isContent = el => !!(el && el.matches && el.matches('.embed, .panel, .scene, .comic-split'));
  /* 一张卡在它后面的内容（图表/面板/插画）升到画面上方时就让位 */
  const stopAfter = el => {
    if (isContent(el.nextElementSibling)) return el.nextElementSibling;
    let p = el;
    while (p && p.parentElement && p.parentElement !== main) {
      p = p.parentElement;
      if (p.nextElementSibling) return isContent(p.nextElementSibling) ? p.nextElementSibling : null;
    }
    return null;
  };
  /* 章节卡：后面第一个真正的内容块（中间可以隔着正文）露头时就退场 */
  const nextContentAfter = el => {
    let n = el.nextElementSibling;
    while (n && !isContent(n)) n = n.nextElementSibling;
    return n || null;
  };
  /* 这张卡前面最近的内容块（图表/面板/插画） */
  const prevContentBefore = el => {
    let p = el;
    while (p && p.parentElement && p.parentElement !== main) {
      let s = p.previousElementSibling;
      while (s) {
        if (isContent(s)) return s;
        s = s.previousElementSibling;
      }
      p = p.parentElement;
    }
    return null;
  };

  const addEcho = (host, src) => {
    if (!host || !src || host.querySelector('.nv-echo')) return;
    const echo = document.createElement('div');
    echo.className = 'nv-echo';
    echo.setAttribute('aria-hidden', 'true');
    echo.style.backgroundImage = 'url("' + src + '")';
    host.prepend(echo);
  };

  const beats = [];
  const addBeat = beat => {
    beat.chapter = beat.chapter ?? chapterIndex(beat.anchors[0]);
    beats.push(beat);
  };

  /* 1）章节标题 ------------------------------------------------ */
  chapters.forEach((ch, i) => {
    const ghost = ch.querySelector('.ch-ghost');
    addBeat({
      type: 'chapter',
      anchors: [ch],
      chapter: i,
      num: (ghost && ghost.textContent.trim()) || CH_NUM[i] || String(i + 1),
      kicker: ch.querySelector('span')?.textContent.trim() || '',
      title: ch.querySelector('h2')?.textContent.trim() || ''
    });
    hideSource(ch);
  });

  /* 2）场景：每段话成为一步；插画留在底层 --------------------- */
  main.querySelectorAll('.scene').forEach(scene => {
    const still = scene.querySelector('.still');
    const img = still?.querySelector('img');
    if (still && img) addEcho(still, img.getAttribute('src') || '');
    scene.querySelectorAll('.steps > div').forEach(step => {
      addBeat({ type: 'step', anchors: [step], html: step.innerHTML });
      beats[beats.length - 1].prev = prevContentBefore(step);
      hideSource(step);
    });
  });

  /* 3）四格漫画：同样的舞台与文字层 --------------------------- */
  const comic = main.querySelector('.comic-split');
  if (comic) {
    const pic = comic.querySelector('.pic');
    const cimg = comic.querySelector('.comic-wrap img');
    if (pic && cimg) addEcho(pic, cimg.getAttribute('src') || '');
    comic.querySelectorAll('.txt > p').forEach(p => {
      addBeat({ type: 'prose', anchors: [p], html: p.innerHTML });
      beats[beats.length - 1].prev = prevContentBefore(p);
      hideSource(p);
    });
  }

  /* 4）「第X张桌子」：小标题和紧跟的正文合成一张卡 ------------ */
  const paired = new Set();
  main.querySelectorAll('h3.desk').forEach(desk => {
    const span = desk.querySelector('span');
    const kicker = span ? span.textContent.trim() : '';
    const title = [...desk.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    const next = desk.nextElementSibling;
    if (next && next.matches('div.prose') && !next.closest('.panel,.embed,.refs')) {
      addBeat({ type: 'desk', anchors: [desk, next], kicker, title, html: next.innerHTML });
      beats[beats.length - 1].stop = stopAfter(next);
      beats[beats.length - 1].prev = prevContentBefore(desk);
      hideSource(desk);
      hideSource(next);
      paired.add(next);
    } else {
      addBeat({ type: 'desk', anchors: [desk], kicker, title, html: '' });
      beats[beats.length - 1].stop = stopAfter(desk);
      beats[beats.length - 1].prev = prevContentBefore(desk);
      hideSource(desk);
    }
  });

  /* 5）正文段落：整块成卡；夹在菜单牌两侧的段落各自成卡 ------- */
  main.querySelectorAll('.prose').forEach(prose => {
    if (prose.closest('.panel,.embed,.refs,.comic-split,.front')) return;
    if (paired.has(prose)) return;
    if (prose.querySelector(':scope > .menuboard')) {
      prose.querySelectorAll(':scope > p').forEach(p => {
        addBeat({ type: 'prose', anchors: [p], html: p.innerHTML });
        beats[beats.length - 1].stop = stopAfter(p);
        hideSource(p);
      });
      return;
    }
    const isNote = prose.classList.contains('note');
    addBeat({ type: isNote ? 'note' : 'prose', anchors: [prose], html: prose.innerHTML });
    beats[beats.length - 1].stop = stopAfter(prose);
    hideSource(prose);
  });

  /* 6）图注 ---------------------------------------------------- */
  main.querySelectorAll('.embed > figcaption').forEach(cap => {
    addBeat({ type: 'caption', anchors: [cap], html: cap.innerHTML });
    beats[beats.length - 1].stop = cap.nextElementSibling || cap.parentElement?.querySelector('iframe') || null;
    hideSource(cap);
  });

  /* 7）资料说明 ------------------------------------------------- */
  main.querySelectorAll('p.module-source').forEach(p => {
    addBeat({ type: 'note', anchors: [p], html: p.innerHTML });
    beats[beats.length - 1].stop = stopAfter(p);
    hideSource(p);
  });

  /* 按文档顺序排好，选“离视线中心最近”的一段 -------------------- */
  beats.sort((a, b) => {
    const r = a.anchors[0].compareDocumentPosition(b.anchors[0]);
    if (r & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (r & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });

  /* 雾化底图 ---------------------------------------------------- */
  const amb = document.createElement('div');
  amb.id = 'nv-ambient';
  amb.setAttribute('aria-hidden', 'true');
  amb.innerHTML = '<div class="nv-amb-img"></div><div class="nv-amb-img"></div><div class="nv-amb-veil"></div><div class="nv-amb-num"></div>';
  const ambImgs = [...amb.querySelectorAll('.nv-amb-img')];
  const ambNum = amb.querySelector('.nv-amb-num');
  document.body.prepend(amb);
  let ambCur = '';
  let ambNext = 0;
  let ambChapter = -2;
  let chapterForce = -1;

  const setAmbient = () => {
    const vh = innerHeight;
    let idx = -1;
    if (chapterForce >= 0) {
      idx = chapterForce;
    } else {
      for (let i = 0; i < chapters.length; i++) {
        if (chapters[i].getBoundingClientRect().top <= vh * 0.48) idx = i;
      }
    }
    if (idx === ambChapter) return;
    ambChapter = idx;
    if (idx < 0) {
      amb.classList.remove('on');
      ambImgs.forEach(l => l.classList.remove('on'));
      ambCur = '';
      return;
    }
    amb.classList.add('on');
    const num = CH_NUM[idx] || String(idx + 1);
    if (ambNum.textContent !== num) ambNum.textContent = num;
    const id = 'ch' + idx;
    const src = AMB[id] || '';
    if (src === ambCur) return;
    ambCur = src;
    ambImgs.forEach(l => l.classList.remove('on'));
    if (src) {
      const layer = ambImgs[ambNext];
      ambNext = 1 - ambNext;
      layer.style.backgroundImage = 'url("' + src + '")';
      layer.classList.add('on');
    }
  };

  /* 叙事卡片 ---------------------------------------------------- */
  const layer = document.createElement('div');
  layer.id = 'nv-layer';
  layer.setAttribute('aria-hidden', 'true');
  const slots = [0, 1].map(() => {
    const s = document.createElement('div');
    s.className = 'nv-slot';
    return s;
  });
  layer.append(...slots);
  document.body.append(layer);

  let curSlot = 0;      // index of the visible slot
  let curBeat = -1;
  let seq = 0;
  let activeChapter = -1;

  const setNav = i => {
    const links = [...document.querySelectorAll('nav div a')];
    links.forEach(a => a.removeAttribute('aria-current'));
    const ch = chapters[i];
    if (!ch) return;
    const link = links.find(a => a.getAttribute('href') === '#' + ch.id);
    if (!link) return;
    link.setAttribute('aria-current', 'location');
    /* 手机上导航是横滑条，把当前章带进视野 */
    if (innerWidth <= 760) {
      const bar = link.parentElement;
      const br = bar.getBoundingClientRect();
      const lr = link.getBoundingClientRect();
      if (lr.right > br.right - 18 || lr.left < br.left + 6) {
        bar.scrollTo({ left: bar.scrollLeft + lr.left - br.left - 28, behavior: reduce.matches ? 'auto' : 'smooth' });
      }
    }
  };

  const buildCard = beat => {
    const wrap = document.createElement('div');
    wrap.className = 'nv-inner';
    if (beat.type === 'chapter') {
      wrap.innerHTML = '<i class="nv-ch-num" aria-hidden="true"></i><div class="nv-ch-kicker"></div><h2 class="nv-ch-title"></h2><div class="nv-ch-rule"></div>';
      wrap.querySelector('.nv-ch-num').textContent = beat.num;
      wrap.querySelector('.nv-ch-kicker').textContent = beat.kicker;
      wrap.querySelector('.nv-ch-title').textContent = beat.title;
    } else if (beat.type === 'desk') {
      wrap.innerHTML = '<div class="nv-desk-kicker"></div><h3 class="nv-desk-title"></h3>';
      wrap.querySelector('.nv-desk-kicker').textContent = beat.kicker;
      wrap.querySelector('.nv-desk-title').textContent = beat.title;
      if (beat.html) {
        const body = document.createElement('div');
        body.className = 'nv-body';
        body.innerHTML = beat.html;
        wrap.append(body);
      }
    } else if (beat.type === 'caption') {
      wrap.innerHTML = '<div class="nv-cap">' + beat.html + '</div>';
    } else if (beat.type === 'note') {
      wrap.innerHTML = '<div class="nv-note">' + beat.html + '</div>';
    } else {
      wrap.innerHTML = '<div class="nv-body">' + beat.html + '</div>';
    }
    return wrap;
  };

  const hideCards = () => {
    document.documentElement.classList.remove('nv-chapter');
    document.documentElement.classList.remove('nv-card');
    activeChapter = -1;
    chapterForce = -1;
    if (curBeat < 0) return;
    curBeat = -1;
    const token = ++seq;
    const old = slots[curSlot];
    old.classList.remove('on');
    old.classList.add('out');
    setTimeout(() => {
      if (token === seq && !old.classList.contains('on')) {
        old.className = 'nv-slot';
        old.replaceChildren();
      }
    }, 640);
  };

  const showBeat = i => {
    if (i === curBeat) return;
    const beat = beats[i];
    if (!beat) { hideCards(); return; }
    const token = ++seq;
    const old = slots[curSlot];
    const nextIdx = 1 - curSlot;
    const next = slots[nextIdx];
    next.className = 'nv-slot is-' + beat.type;
    next.scrollTop = 0;
    next.replaceChildren(buildCard(beat));
    void next.offsetWidth;
    next.classList.add('on');
    curSlot = nextIdx;
    curBeat = i;
    document.documentElement.classList.add('nv-card');
    document.documentElement.classList.toggle('nv-chapter', beat.type === 'chapter');
    activeChapter = beat.type === 'chapter' ? beat.chapter : -1;
    chapterForce = beat.type === 'chapter' ? beat.chapter : -1;
    if (beat.type === 'chapter') setNav(beat.chapter);
    setAmbient();
    old.classList.remove('on');
    old.classList.add('out');
    setTimeout(() => {
      if (token === seq && old !== slots[curSlot]) {
        old.className = 'nv-slot';
        old.replaceChildren();
      }
    }, 640);
  };

  /* 选卡：按“谁离视线中心最近” --------------------------------- */
  const rectOf = beat => {
    let top = Infinity, bottom = -Infinity;
    for (const el of beat.anchors) {
      const r = el.getBoundingClientRect();
      if (r.top < top) top = r.top;
      if (r.bottom > bottom) bottom = r.bottom;
    }
    return { top, bottom };
  };

  /* 当画面中心正停在图表 / 面板 / 地图里时，让文字层退场 */
  const contentAtCenter = () => {
    const mid = innerHeight * 0.5;
    const blocks = main.querySelectorAll('figure.embed iframe, .panel, #route-story');
    for (const el of blocks) {
      const r = el.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) return true;
    }
    return false;
  };

  const syncCards = () => {
    const vh = innerHeight;
    const center = vh * 0.5;
    /* 章节：整屏标题卡，在自己的窗口内优先展示 */
    let chBest = -1, chD = Infinity;
    for (let i = 0; i < beats.length; i++) {
      if (beats[i].type !== 'chapter') continue;
      const r = beats[i].anchors[0].getBoundingClientRect();
      if (r.top >= vh * 0.86 || r.bottom <= vh * 0.42) continue;
      const d = Math.abs((r.top + r.bottom) / 2 - center);
      if (d < chD) { chD = d; chBest = i; }
    }
    if (chBest >= 0) { showBeat(chBest); return; }
    if (contentAtCenter()) { hideCards(); return; }
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < beats.length; i++) {
      if (beats[i].type === 'chapter') continue;
      if (beats[i].stop && beats[i].stop.getBoundingClientRect().top < vh * (beats[i].stopMargin ?? 0.22)) continue;
      if (beats[i].prev && beats[i].prev.getBoundingClientRect().bottom > vh * 0.14) continue;
      const r = rectOf(beats[i]);
      if (r.top >= vh * 0.92 || r.bottom <= vh * 0.08) continue;
      const d = Math.abs((r.top + r.bottom) / 2 - center);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best < 0) { hideCards(); return; }
    /* 轻微滞回：当前卡还稳稳在视野里，就不急着换 */
    if (curBeat >= 0 && curBeat !== best && beats[curBeat] && beats[curBeat].type !== 'chapter') {
      const cr = rectOf(beats[curBeat]);
      const stopped = beats[curBeat].stop && beats[curBeat].stop.getBoundingClientRect().top < vh * (beats[curBeat].stopMargin ?? 0.22);
      const prevShown = beats[curBeat].prev && beats[curBeat].prev.getBoundingClientRect().bottom > vh * 0.14;
      if (!stopped && !prevShown && !(cr.top >= vh * 0.92 || cr.bottom <= vh * 0.08)) {
        const cd = Math.abs((cr.top + cr.bottom) / 2 - center);
        if (cd <= bestD + 36) best = curBeat;
      }
    }
    showBeat(best);
  };

  /* 滚动节奏：慢滑实时换卡，快滑先收起，停下来再出现 ---------- */
  let lastY = scrollY;
  let lastT = performance.now();
  let fast = false;
  let syncTimer = 0;
  let raf = 0;
  let hideTimer = 0;

  const scheduleSync = (delay = 0) => {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; syncCards(); });
    }, delay);
  };

  const onScroll = () => {
    const now = performance.now();
    const dy = Math.abs(scrollY - lastY);
    const dt = Math.max(16, now - lastT);
    lastY = scrollY;
    lastT = now;
    setAmbient();
    if (activeChapter >= 0 && document.documentElement.classList.contains('nv-chapter')) setNav(activeChapter);
    if (dy / dt * 1000 > 1100) {
      fast = true;
      clearTimeout(syncTimer);
      clearTimeout(hideTimer);
      syncTimer = setTimeout(() => { fast = false; scheduleSync(0); }, 180);
      hideTimer = setTimeout(() => { if (fast) hideCards(); }, 360);
    } else {
      fast = false;
      clearTimeout(hideTimer);
      scheduleSync(30);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { setAmbient(); scheduleSync(0); });

  /* 点击卡内引用/链接时，滚动途中暂时收起，停稳再按落点显示 --- */
  document.addEventListener('click', event => {
    const a = event.target.closest && event.target.closest('a[href^="#"]');
    if (!a) return;
    hideCards();
  }, true);

  /* 启动 -------------------------------------------------------- */
  document.documentElement.classList.add('nv-on');
  setAmbient();
  requestAnimationFrame(() => { syncCards(); });

  /* 调试/联动入口 */
  window.__nv = { beats, syncCards, showBeat, hideCards };
})();

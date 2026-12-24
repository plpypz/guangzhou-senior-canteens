(() => {const host=document.querySelector('#route-story'),root=host.attachShadow({mode:'open'});
root.append(document.querySelector('#route-template').content.cloneNode(true));
const wrapper=root.querySelector('.route-body');
(() => {
  const section = root.querySelector('.map-scroll');
  const stage = section.querySelector('.map-stage');
  const map = stage.querySelector('.scroll-map');
  const world = map.querySelector('.camera-world');
  const districtLines = map.querySelector('.district-lines');
  const outline = map.querySelector('.hover-outline');
  const tileHolder = stage.querySelector('.camera-tiles');
  const storyTrack = section.querySelector('.story-track');
  const mapCards = [...storyTrack.querySelectorAll('[data-map-step]')];
  const people = storyTrack.querySelector('.people-five');
  const legends = [...stage.querySelectorAll('.legend-pane')];
  const tip = stage.querySelector('.map-tip');
  const { population, cityBounds, centerBounds } = JSON.parse(root.querySelector('#street-map-data').textContent);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const names = ['age', 'meals', 'center'];
  const focus = new Set(['越秀区', '荔湾区']);
  const format = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 });
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  const withWorldPoint = element => ({ element, x: Number(element.dataset.x), y: Number(element.dataset.y) });
  const pins = [...map.querySelectorAll('.bubble-pin')].map(withWorldPoint);
  const labels = [...map.querySelectorAll('.district-label')].map(withWorldPoint);
  const callouts = [...map.querySelectorAll('.street-callout')].map(element => ({
    ...withWorldPoint(element),
    left: element.dataset.side === 'left',
    radius: Number(element.dataset.radius),
    line: element.querySelector('path'),
    name: element.querySelector('.callout-name'),
    count: element.querySelector('.callout-count'),
  }));
  const areas = new Map([...map.querySelectorAll('path[data-street]')].map(element => [Number(element.dataset.street), element]));
  const pinByStreet = new Map(pins.map(pin => [Number(pin.element.dataset.street), pin.element]));

  let width;
  let height;
  let compact;
  let city;
  let center;
  let camera;
  let flight;
  let tiles = [];
  let drawingPaths;
  let tileLayout = '';
  let step = 0;
  let frame = 0;
  let needsMeasure = true;
  let needsScroll = true;
  let hovered = null;

  function fit(bounds, horizontalPad, top, bottom) {
    const scale = Math.min((width - horizontalPad * 2) / (bounds.right - bounds.left), (bottom - top) / (bounds.bottom - bounds.top));
    return {
      x: (bounds.left + bounds.right) / 2,
      y: (bounds.top + bounds.bottom) / 2,
      scale,
      screenY: (top + bottom) / 2,
    };
  }

  function offset(view) {
    return { x: width / 2 - view.x * view.scale, y: view.screenY - view.y * view.scale };
  }

  function prepareTiles() {
    if (typeof Path2D !== 'function') return;
    const layout = `${width}/${height}/${city.screenY}/${center.screenY}`;
    if (tileLayout === layout) return;
    if (!drawingPaths) {
      const read = (root, selector) => [...root.querySelectorAll(selector)].map(element => ({
        path: new Path2D(element.getAttribute('d')),
        fill: element.getAttribute('fill'),
        center: element.classList.contains('center-border'),
      }));
      drawingPaths = {
        outerLand: read(world, '.outer-land path'), centerLand: read(world, '.center-land path'),
        borders: read(districtLines, 'path'),
      };
    }

    function bake(view, bounds, paths, layer, location) {
      const shift = offset(view);
      const left = Math.floor(bounds.left * view.scale + shift.x) - 8;
      const top = Math.floor(bounds.top * view.scale + shift.y) - 8;
      const tileWidth = Math.ceil((bounds.right - bounds.left) * view.scale) + 17;
      const tileHeight = Math.ceil((bounds.bottom - bounds.top) * view.scale) + 17;
      const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_100_000 / (tileWidth * tileHeight)));
      const canvas = document.createElement('canvas');
      canvas.className = `tile-${layer} tile-${location}`;
      canvas.style.width = `${tileWidth}px`;
      canvas.style.height = `${tileHeight}px`;
      canvas.width = Math.ceil(tileWidth * density);
      canvas.height = Math.ceil(tileHeight * density);
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      const pixelScale = density * view.scale;
      ctx.setTransform(pixelScale, 0, 0, pixelScale, (shift.x - left) * density, (shift.y - top) * density);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (layer === 'land') {
        ctx.strokeStyle = '#526b59';
        ctx.lineWidth = .66 / view.scale;
        for (const { path, fill } of paths) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = fill;
          ctx.fill(path, 'evenodd');
          ctx.globalAlpha = .51;
          ctx.stroke(path);
        }
      } else {
        ctx.strokeStyle = '#395544';
        for (const { path, center: highlighted } of paths) {
          ctx.globalAlpha = location === 'detail' && !highlighted ? .23 : 1;
          ctx.lineWidth = (location === 'detail' && highlighted ? 1.5 : 1.12) / view.scale;
          ctx.stroke(path);
        }
      }
      return { canvas, scale: view.scale, x: shift.x - left, y: shift.y - top, layer, location };
    }

    const detailOffset = offset(center);
    const detailBounds = {
      left: -detailOffset.x / center.scale,
      right: (width - detailOffset.x) / center.scale,
      top: -detailOffset.y / center.scale,
      bottom: (height - detailOffset.y) / center.scale,
    };
    const next = [
      bake(city, cityBounds, drawingPaths.outerLand, 'land', 'outer'),
      bake(center, centerBounds, drawingPaths.centerLand, 'land', 'center'),
      bake(city, cityBounds, drawingPaths.borders, 'border', 'wide'),
      bake(center, detailBounds, drawingPaths.borders, 'border', 'detail'),
    ];
    if (next.some(tile => !tile)) return;
    tileLayout = layout;
    tiles = next;
    tileHolder.replaceChildren(...tiles.map(tile => tile.canvas));
    stage.setAttribute('data-raster', '');
  }

  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    compact = width <= 900;
    map.setAttribute('viewBox', `0 0 ${width} ${height}`);
    if (compact) {
      const top = Math.min(121, height * .3);
      const firstCardTop = mapCards[0].getBoundingClientRect().top - storyTrack.getBoundingClientRect().top;
      const bottom = Math.max(top + 64, firstCardTop - 13);
      city = fit(cityBounds, 16, top, bottom);
      center = fit(centerBounds, 23, top + 10, bottom - 3);
    } else {
      city = fit(cityBounds, 24, height * .032, height * .968);
      center = fit(centerBounds, Math.min(330, width * .224), height * .113, height * .887);
    }
    const symbolScale = compact ? 120 / 176 : 1;
    for (const { element } of pins) element.firstElementChild.setAttribute('transform', `scale(${symbolScale})`);
    prepareTiles();
    flight = null;
    stage.removeAttribute('data-moving');
    draw(step === 2 ? center : city);
    stage.toggleAttribute('data-center-ready', step === 2);
  }

  function positionCallout(item, x, y) {
    const direction = item.left ? -1 : 1;
    const labelX = clamp(x + direction * (compact ? 76 : item.left ? 148 : 159), compact ? 65 : 100, width - (compact ? 65 : 100));
    const labelY = y - (item.left ? (compact ? 38 : 35) : (compact ? 63 : 142));
    const lineEnd = labelX - direction * 8;
    const edge = item.radius * (compact ? 120 / 176 : 1) + 6;
    const offset = compact ? 22 : 48;
    const leader = item.left
      ? `M${x - edge},${y + 3} L${x - offset},${y + (compact ? 6 : 20)} L${lineEnd + (compact ? 12 : 36)},${labelY + 3} H${lineEnd}`
      : `M${x + edge},${y} L${x + (compact ? 18 : 37)},${y - (compact ? 15 : 30)} V${labelY + 3} H${lineEnd}`;
    item.line.setAttribute('d', leader);
    for (const [element, lineY] of [[item.name, labelY], [item.count, labelY + (compact ? 20 : 27)]]) {
      element.setAttribute('x', labelX);
      element.setAttribute('y', lineY);
      element.setAttribute('text-anchor', item.left ? 'end' : 'start');
    }
  }

  function draw(view) {
    camera = view;
    const { x: dx, y: dy } = offset(view);
    const matrix = `matrix(${view.scale} 0 0 ${view.scale} ${dx.toFixed(3)} ${dy.toFixed(3)})`;
    // Slide cached tiles during the camera move. The exact vector hit areas return when it lands.
    const zoom = Math.log(view.scale / city.scale) / Math.log(center.scale / city.scale);
    const detailMix = clamp((zoom - .25) / .55, 0, 1);
    for (const tile of tiles) {
      const scale = view.scale / tile.scale;
      tile.canvas.style.transform = `translate(${(dx - tile.x * scale).toFixed(3)}px, ${(dy - tile.y * scale).toFixed(3)}px) scale(${scale})`;
      if (tile.layer === 'border') tile.canvas.style.opacity = tile.location === 'detail' ? detailMix : 1 - detailMix;
    }
    if (!flight || tiles.length === 0) {
      world.setAttribute('transform', matrix);
      districtLines.setAttribute('transform', matrix);
    }

    const inView = (x, y) => x > -25 && y > -25 && x < width + 25 && y < height + 25;
    for (const pin of pins) {
      const x = pin.x * view.scale + dx;
      const y = pin.y * view.scale + dy;
      const offscreen = !inView(x, y);
      if (pin.offscreen !== offscreen) {
        pin.offscreen = offscreen;
        pin.element.style.visibility = offscreen ? 'hidden' : '';
      }
      if (!offscreen) pin.element.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    }
    for (const label of labels) {
      label.element.setAttribute('x', (label.x * view.scale + dx).toFixed(2));
      label.element.setAttribute('y', (label.y * view.scale + dy).toFixed(2));
    }
    for (const item of callouts) positionCallout(item, item.x * view.scale + dx, item.y * view.scale + dy);
  }

  function scrollStep() {
    const mapTop = stage.getBoundingClientRect().top;
    stage.toggleAttribute('data-title-past', mapCards[0].getBoundingClientRect().top < mapTop + height * .29);
    for (let index = mapCards.length - 1; index > 0; index--) {
      const readingLine = mapTop + height * (step >= index ? .795 : .765);
      if (mapCards[index].getBoundingClientRect().top <= readingLine) return index;
    }
    return 0;
  }

  function setStep(next, now) {
    const zoomChanged = (step === 2) !== (next === 2);
    step = next;
    hideTip();
    stage.dataset.stage = names[next];
    legends.forEach((legend, index) => legend.setAttribute('aria-hidden', String((next === 0) !== (index === 0))));
    if (!zoomChanged) return;
    const destination = next === 2 ? center : city;
    stage.removeAttribute('data-center-ready');
    if (motion.matches) {
      flight = null;
      stage.removeAttribute('data-moving');
      draw(destination);
      stage.toggleAttribute('data-center-ready', next === 2);
      return;
    }
    flight = { from: camera, to: destination, start: now, duration: next === 2 ? 1080 : 940 };
    if (tiles.length) stage.setAttribute('data-moving', '');
  }

  function tick(now) {
    frame = 0;
    if (needsMeasure) {
      needsMeasure = false;
      measure();
    }
    if (needsScroll) {
      needsScroll = false;
      const next = scrollStep();
      if (next !== step) setStep(next, now);
    }
    if (!flight) return;
    const { from, to, start, duration } = flight;
    const elapsed = clamp((now - start) / duration, 0, 1);
    const eased = elapsed * elapsed * (3 - 2 * elapsed);
    if (elapsed >= 1) {
      flight = null;
      stage.removeAttribute('data-moving');
    }
    draw({
      x: lerp(from.x, to.x, eased),
      y: lerp(from.y, to.y, eased),
      scale: Math.exp(lerp(Math.log(from.scale), Math.log(to.scale), eased)),
      screenY: lerp(from.screenY, to.screenY, eased),
    });
    if (step === 2 && elapsed > .84) stage.setAttribute('data-center-ready', '');
    if (flight) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function observePeople() {
    const delay = 1600;
    const reveal = () => people.setAttribute('data-figures-visible', '');
    if (!('IntersectionObserver' in window)) {
      setTimeout(reveal, delay);
      return;
    }

    const firstCard = mapCards[0];
    const threshold = .76;
    let isInView = false;
    let timer = null;

    function updateDelay() {
      if (!isInView || document.visibilityState !== 'visible') {
        clearTimeout(timer);
        timer = null;
        return;
      }
      if (timer !== null) return;
      timer = setTimeout(() => {
        timer = null;
        const card = firstCard.getBoundingClientRect();
        const visibleHeight = Math.min(window.innerHeight, card.bottom) - Math.max(0, card.top);
        if (document.visibilityState !== 'visible' || visibleHeight < card.height * threshold) return;
        observer.disconnect();
        document.removeEventListener('visibilitychange', updateDelay);
        reveal();
      }, delay);
    }

    const observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      isInView = entry.isIntersecting && entry.intersectionRatio >= threshold;
      updateDelay();
    }, { threshold });
    document.addEventListener('visibilitychange', updateDelay);
    // Start the reading pause only after the card has had an opportunity to paint.
    requestAnimationFrame(() => requestAnimationFrame(() => observer.observe(firstCard)));
  }

  function canInspect(id) {
    return population[id] && (step !== 2 || focus.has(population[id].district));
  }

  function hideTip() {
    if (hovered !== null) pinByStreet.get(hovered)?.classList.remove('is-active');
    hovered = null;
    outline.classList.remove('is-on');
    tip.hidden = true;
  }

  function openTip(id, x, y) {
    if (!canInspect(id)) {
      hideTip();
      return;
    }
    if (hovered !== id) {
      hideTip();
      hovered = id;
      const { district, name, percent, meals } = population[id];
      const aging = `60 岁及以上人口占比 ${format.format(percent)}%`;
      tip.querySelector('b').textContent = `${district} · ${name}`;
      tip.querySelector('.tip-main').textContent = step === 0 ? aging : `名录饭堂 ${format.format(meals)} 家`;
      tip.querySelector('.tip-secondary').textContent = step === 0 ? '' : aging;
      tip.hidden = false;
      outline.setAttribute('d', areas.get(id).getAttribute('d'));
      outline.classList.add('is-on');
      pinByStreet.get(id)?.classList.add('is-active');
    }
    const left = x + 16 + tip.offsetWidth <= width - 10 ? x + 16 : x - tip.offsetWidth - 13;
    const top = y - tip.offsetHeight - 13 >= 8 ? y - tip.offsetHeight - 13 : y + 15;
    tip.style.transform = `translate(${clamp(left, 8, Math.max(8, width - tip.offsetWidth - 8))}px, ${clamp(top, 8, Math.max(8, height - tip.offsetHeight - 8))}px)`;
  }

  function inspectPointer(event, toggle = false) {
    const street = event.target.closest('[data-street]');
    if (!street) {
      hideTip();
      return;
    }
    const id = Number(street.getAttribute('data-street'));
    if (toggle && id === hovered) {
      hideTip();
      return;
    }
    const area = stage.getBoundingClientRect();
    openTip(id, event.clientX - area.left, event.clientY - area.top);
  }

  map.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') inspectPointer(event);
  });
  map.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') hideTip();
  });
  map.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch') inspectPointer(event, true);
  });
  map.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideTip();
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const ids = [...areas.keys()].filter(canInspect);
    const current = ids.indexOf(hovered);
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    const next = ids[current === -1 ? 0 : (current + direction + ids.length) % ids.length];
    const shape = areas.get(next).getBoundingClientRect();
    const area = stage.getBoundingClientRect();
    openTip(next, shape.left + shape.width / 2 - area.left, shape.top + shape.height / 2 - area.top);
  });
  map.addEventListener('blur', hideTip);

  window.addEventListener('scroll', () => {
    needsScroll = true;
    if (hovered !== null) hideTip();
    schedule();
  }, { passive: true });
  window.addEventListener('resize', () => {
    needsMeasure = true;
    needsScroll = true;
    hideTip();
    schedule();
  }, { passive: true });
  motion.addEventListener('change', () => {
    needsMeasure = true;
    schedule();
  });
  wrapper.classList.add('map-enhanced');
  observePeople();
  if (document.fonts) document.fonts.ready.then(() => {
    needsMeasure = true;
    schedule();
  });
  tick(performance.now());
})();

(() => {
  const story = root.querySelector('.walk-story');
  const stage = story.querySelector('.walk-stage');
  const pictures = [...stage.querySelectorAll('.road-picture')];
  const maps = pictures.map(picture => picture.querySelector('.road-map'));
  const names = [...stage.querySelectorAll('.street-labels p')];
  const tip = stage.querySelector('.walk-tip');
  const tipTitle = tip.querySelector('strong');
  const tipDetail = tip.querySelector('.tip-detail');
  const tipPlace = tip.querySelector('.tip-place');
  const { screen, scale, guide } = JSON.parse(root.querySelector('#walk-data').textContent);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 820px)');
  const format = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 });
  const limit = (value, low, high) => Math.max(low, Math.min(high, value));
  const cellSize = 40;
  const cellKey = (x, y) => `${x},${y}`;
  let current = 0;
  let inspectAfter = 0;
  let pendingFrame = 0;
  let activeItem = null;

  function indexLines(lines) {
    const cells = new Map();
    for (const line of lines) {
      const [ax, ay, bx, by] = line;
      const left = Math.floor((Math.min(ax, bx) - 32) / cellSize);
      const right = Math.floor((Math.max(ax, bx) + 32) / cellSize);
      const top = Math.floor((Math.min(ay, by) - 32) / cellSize);
      const bottom = Math.floor((Math.max(ay, by) + 32) / cellSize);
      for (let x = left; x <= right; x++) {
        for (let y = top; y <= bottom; y++) {
          const key = cellKey(x, y);
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push(line);
        }
      }
    }
    return cells;
  }
  const nearby = guide.map(map => indexLines(map.lines));

  function layout() {
    const view = small.matches ? [406, 0, 740, screen.height] : [0, 0, screen.width, screen.height];
    for (const map of maps) map.setAttribute('viewBox', view.join(' '));
    const mapScale = Math.min(maps[0].clientWidth / view[2], maps[0].clientHeight / view[3]);
    const bar = stage.querySelector('.map-scale');
    const barScale = Math.min(bar.clientWidth / 172, bar.clientHeight / 47);
    if (barScale > 0) {
      const end = (1 + 250 * scale * mapScale / barScale).toFixed(2);
      bar.querySelector('path').setAttribute('d', `M1 10v7H${end}v-7`);
      bar.querySelector('text:last-of-type').setAttribute('x', end);
    }
    hideTip();
    schedule();
  }

  function seek() {
    pendingFrame = 0;
    const box = story.getBoundingClientRect();
    const progress = -box.top / Math.max(1, box.height - stage.clientHeight);
    const next = progress >= (current === 0 ? .48 : .44) ? 1 : 0;
    if (next === current) return;
    hideTip();
    current = next;
    stage.dataset.street = String(current);
    pictures.forEach((picture, index) => picture.setAttribute('aria-hidden', String(current !== index)));
    names.forEach((name, index) => name.setAttribute('aria-hidden', String(current !== index)));
    inspectAfter = motion.matches ? 0 : performance.now() + 920;
  }

  function schedule() {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(seek);
  }

  function enter() {
    if (!('IntersectionObserver' in window)) {
      stage.classList.add('walk-started');
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      stage.classList.add('walk-started');
      observer.disconnect();
    }, { threshold: .24 });
    requestAnimationFrame(() => requestAnimationFrame(() => observer.observe(stage)));
  }

  function segmentDistance(x, y, [x0, y0, x1, y1]) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const length = dx * dx + dy * dy;
    const offset = length ? limit(((x - x0) * dx + (y - y0) * dy) / length, 0, 1) : 0;
    return Math.hypot(x - x0 - offset * dx, y - y0 - offset * dy);
  }

  function chooseItem(x, y, radius) {
    let pin = null;
    let pinDistance = radius + 2;
    for (const candidate of guide[current].pins) {
      const delta = Math.hypot(x - candidate[0], y - candidate[1]);
      if (delta < pinDistance) {
        pin = candidate;
        pinDistance = delta;
      }
    }
    if (pin) return { type: 'hall', info: pin };
    let road = null;
    let roadDistance = radius;
    const key = cellKey(Math.floor(x / cellSize), Math.floor(y / cellSize));
    for (const candidate of nearby[current].get(key) ?? []) {
      const delta = segmentDistance(x, y, candidate);
      if (delta < roadDistance) {
        road = candidate;
        roadDistance = delta;
      }
    }
    return road ? { type: 'road', info: road } : null;
  }

  function hideTip() {
    if (!activeItem) return;
    maps[current].removeAttribute('data-inspect');
    activeItem = null;
    tip.hidden = true;
  }

  function display(item, x, y) {
    const map = maps[current];
    if (activeItem !== item.info) {
      activeItem = item.info;
      map.dataset.inspect = item.type;
      if (item.type === 'hall') {
        const [cx, cy, id, radius] = item.info;
        const [name, local, street] = guide[current].halls[id];
        tipTitle.textContent = name;
        tipDetail.textContent = local ? street : `邻街 · ${street}`;
        tipPlace.textContent = '';
        const ring = map.querySelector('.hall-focus');
        ring.setAttribute('cx', cx);
        ring.setAttribute('cy', cy);
        ring.setAttribute('r', radius + 3);
      } else {
        const [x0, y0, x1, y1, minutes, hall, name] = item.info;
        tipTitle.textContent = minutes == null ? '模型中未找到步行路线' : `步行约 ${format.format(minutes)} 分钟`;
        tipDetail.textContent = hall == null ? '' : `最近饭堂 · ${guide[current].halls[hall][0]}`;
        const neighbour = hall == null || guide[current].halls[hall][1] ? '' : ` · 饭堂在${guide[current].halls[hall][2]}`;
        tipPlace.textContent = `${name ? name + ' · ' : ''}从这段路中间出发${neighbour}`;
        map.querySelector('.road-focus').setAttribute('d', `M${x0},${y0}L${x1},${y1}`);
      }
      tip.hidden = false;
    }
    const right = x + tip.offsetWidth + 28 < stage.clientWidth;
    const above = y > tip.offsetHeight + 22;
    const left = limit(right ? x + 14 : x - 14 - tip.offsetWidth, 8, Math.max(8, stage.clientWidth - tip.offsetWidth - 8));
    const top = limit(above ? y - 12 - tip.offsetHeight : y + 14, 8, Math.max(8, stage.clientHeight - tip.offsetHeight - 8));
    tip.style.transform = `translate(${left}px,${top}px)`;
  }

  function inspect(event, toggle = false) {
    if (performance.now() < inspectAfter || !stage.classList.contains('walk-started')) return;
    const matrix = maps[current].getScreenCTM();
    if (!matrix || matrix.a <= 0) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const radius = Math.min(30, (toggle ? 13 : 8) / matrix.a);
    const item = chooseItem(p.x, p.y, radius);
    if (!item || (toggle && item.info === activeItem)) {
      hideTip();
      return;
    }
    const box = stage.getBoundingClientRect();
    display(item, event.clientX - box.left, event.clientY - box.top);
  }

  stage.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') inspect(event); });
  stage.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') hideTip(); });
  stage.addEventListener('pointerup', event => { if (event.pointerType === 'touch') inspect(event, true); });
  window.addEventListener('scroll', () => { hideTip(); schedule(); }, { passive: true });
  window.addEventListener('resize', layout, { passive: true });
  motion.addEventListener('change', () => { inspectAfter = 0; });
  enter();
  layout();
})();

})();
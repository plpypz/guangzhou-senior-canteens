const chapters = [...document.querySelectorAll('.chapter')];
const links = [...document.querySelectorAll('nav div a')];
const progress = document.querySelector('.progress');
function readPosition(){
  progress.style.width = 100 * scrollY / Math.max(1,document.documentElement.scrollHeight - innerHeight) + '%';
  let active = chapters.filter(el => el.getBoundingClientRect().top <= innerHeight * .48).pop();
  links.forEach(link => {
    if(active && link.hash === '#' + active.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll',readPosition,{passive:true});
readPosition();

const expandedFrames = [...document.querySelectorAll('iframe')];
window.addEventListener('message', event => {
  const frame = expandedFrames.find(item => item.contentWindow === event.source);
  if (!frame) return;
  const heightEvent = frame.getAttribute('src') === 'figures/voices.html'
    ? 'canteen-voices-height' : 'canteen-layout';
  if (event.data?.type !== heightEvent) return;
  const height = event.data.height;
  if (Number.isSafeInteger(height) && height > 0 && height <= 2000000) {
    frame.style.height = (height + 1) + 'px';
  }
});

(() => {
  const frame = document.querySelector('iframe[name="article-voices"]');
  if (!frame) return;
  const page = document.documentElement;
  const nav = document.querySelector('nav');
  let ready = false;
  let pinned = false;
  let complete = false;
  let ignoreUntil = 0;
  let previousY = scrollY;
  let previousOverflow;
  let previousGutter;
  let accumulated = 0;
  let lastInput = 0;
  let touchY;

  const send = type => frame.contentWindow?.postMessage({ type }, '*');
  const alignAt = () => scrollY + frame.getBoundingClientRect().top - nav.getBoundingClientRect().bottom - 8;

  function align() {
    const target = alignAt();
    if (Math.abs(scrollY - target) > 1) scrollTo({ top: target, behavior: 'instant' });
  }

  function fit() {
    const viewport = visualViewport?.height ?? innerHeight;
    frame.style.height = `${Math.max(200, Math.min(820, Math.floor(viewport - nav.getBoundingClientRect().height - 16)))}px`;
    if (pinned) align();
  }

  function pin() {
    pinned = true;
    previousOverflow = page.style.overflowY;
    previousGutter = page.style.scrollbarGutter;
    page.style.scrollbarGutter = 'stable';
    page.style.overflowY = 'hidden';
    frame.setAttribute('data-scroll-pinned', '');
    align();
    send('voices:pin');
  }

  function release() {
    if (!pinned) return;
    pinned = false;
    page.style.overflowY = previousOverflow;
    page.style.scrollbarGutter = previousGutter;
    frame.removeAttribute('data-scroll-pinned');
    previousY = scrollY;
    accumulated = 0;
    send('voices:unpin');
  }

  function onScroll() {
    const y = scrollY;
    if (pinned) align();
    else if (ready && !complete && performance.now() >= ignoreUntil && y > previousY) {
      const stop = alignAt();
      if (previousY <= stop + 1 && y >= stop) pin();
    }
    previousY = scrollY;
  }

  function navigatePast() {
    /* 导航是整段跳转，给平滑滚动留够时间，别在半路被「听意见」锁住 */
    ignoreUntil = performance.now() + 3200;
    release();
  }

  function advance(delta) {
    if (!pinned || !Number.isFinite(delta) || !delta) return;
    const now = performance.now();
    if (now - lastInput > 170 || Math.sign(delta) !== Math.sign(accumulated)) accumulated = 0;
    lastInput = now;
    accumulated += delta;
    if (Math.abs(accumulated) < 32) return;
    if (accumulated > 0) {
      accumulated = 0;
      send('voices:advance');
    } else {
      const retreat = Math.max(-240, accumulated);
      release();
      scrollBy({ top: retreat, behavior: 'instant' });
    }
  }

  function keyboardScroll(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented ||
        event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return 0;
    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === 'End') return 64;
    if (event.key === 'ArrowUp' || event.key === 'PageUp' || event.key === 'Home') return -64;
    if (event.key === ' ' && !(event.target instanceof Element && event.target.closest('a, button, summary'))) return event.shiftKey ? -64 : 64;
    return 0;
  }

  addEventListener('message', event => {
    if (event.source !== frame.contentWindow) return;
    const data = event.data;
    if (data?.type === 'voices:ready') ready = true;
    if (data?.type === 'voices:input') advance(data.delta);
    if (data?.type === 'voices:complete') {
      complete = true;
      frame.setAttribute('data-playback-complete', '');
      release();
    }
  });
  frame.addEventListener('load', () => send('voices:check'));
  send('voices:check');
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', fit);
  visualViewport?.addEventListener('resize', fit);
  new ResizeObserver(fit).observe(nav);
  addEventListener('hashchange', navigatePast);
  nav.addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]')) navigatePast();
  });
  addEventListener('wheel', event => {
    if (!pinned || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    advance(event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1));
  }, { passive: false });
  addEventListener('keydown', event => {
    if (!pinned) return;
    const delta = keyboardScroll(event);
    if (!delta) return;
    event.preventDefault();
    if (!event.repeat) advance(delta);
  });
  addEventListener('touchstart', event => {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : undefined;
  }, { passive: true });
  addEventListener('touchmove', event => {
    if (pinned && event.touches.length === 1) event.preventDefault();
  }, { passive: false });
  addEventListener('touchend', event => {
    if (touchY !== undefined && event.touches.length === 0) advance(touchY - event.changedTouches[0].clientY);
    touchY = undefined;
  }, { passive: true });
  fit();
})();

const chatFrame = document.querySelector('iframe[src="figures/chat.html"]');
const formFrame = document.querySelector('iframe[src="figures/form.html"]');
const platformFrame = document.querySelector('iframe[src="figures/platform.html"]');
function playChat(){chatFrame.contentWindow.postMessage({type:'ch2:play'},'*')}
const chatObserver = new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)) playChat();
});
chatObserver.observe(chatFrame);
chatFrame.addEventListener('load',()=>{chatObserver.unobserve(chatFrame);chatObserver.observe(chatFrame)});
window.addEventListener('message',event=>{
  const frame = [chatFrame,formFrame,platformFrame].find(el=>el.contentWindow===event.source);
  if(!frame)return;
  const message=event.data;
  if(message?.type==='ch2:height' && Number.isSafeInteger(message.h) && message.h>0 && message.h<100000)frame.style.height=(message.h+6)+'px';
  if(frame===platformFrame && message?.type==='ch2:chat')chatFrame.scrollIntoView({block:'start'});
  if(frame===chatFrame && message?.type==='ch2:print')formFrame.scrollIntoView({block:'start'});
});

/* 漫画气泡：滚到它跟前 2 秒后才浮出来 */
(function(){
  var b = document.querySelector('.think');
  if(!b) return;
  function show(){ b.classList.add('in'); }
  if(!('IntersectionObserver' in window)){ show(); return; }
  var timer = null;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting && !timer){
        timer = setTimeout(function(){ show(); io.disconnect(); }, 2000);
      }
    });
  }, {threshold:0.55});
  io.observe(b);

})();

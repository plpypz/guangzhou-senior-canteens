if (window !== parent) {
  let lastHeight = 0;
  function syncHeight() {
    const height = Math.ceil(document.body.getBoundingClientRect().height);
    if (height !== lastHeight) {
      lastHeight = height;
      parent.postMessage({type:'canteen-layout',height}, '*');
    }
  }
  new ResizeObserver(syncHeight).observe(document.body);
  window.addEventListener('load', syncHeight);
  syncHeight();
}

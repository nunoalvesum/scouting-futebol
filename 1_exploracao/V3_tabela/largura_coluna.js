/* Arrastar a largura da coluna dos nomes na V3 (telemóvel) */
(function () {
  const v = LS.get('nmw', null);
  if (v) document.documentElement.style.setProperty('--nmw', v + 'px');
  let st = null;
  document.addEventListener(
    'pointerdown',
    (e) => {
      const h = e.target.closest('.rsz');
      if (!h || e.pointerType === 'touch') return;
      e.preventDefault();
      e.stopPropagation();
      h.classList.add('on');
      try {
        h.setPointerCapture(e.pointerId);
      } catch (_) {}
      st = { x: e.clientX, w: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nmw')) || 96, h };
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!st) return;
      e.preventDefault();
      const w = Math.max(16, Math.min(220, st.w + e.clientX - st.x));
      document.documentElement.style.setProperty('--nmw', w + 'px');
      st.cur = w;
    },
    { passive: false },
  );
  const end = () => {
    if (!st) return;
    st.h.classList.remove('on');
    if (st.cur) LS.set('nmw', Math.round(st.cur));
    st = null;
    window._rszT = Date.now();
  };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('.rsz') || Date.now() - (window._rszT || 0) < 300) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
})();
(function () {
  let t = null;
  const cur = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nmw')) || 96;
  document.addEventListener(
    'touchstart',
    (e) => {
      const h = e.target.closest && e.target.closest('.rsz');
      if (!h) return;
      e.preventDefault();
      h.classList.add('on');
      t = { x: e.touches[0].clientX, w: cur(), h };
    },
    { passive: false, capture: true },
  );
  document.addEventListener(
    'touchmove',
    (e) => {
      if (!t) return;
      e.preventDefault();
      const w = Math.max(16, Math.min(220, t.w + e.touches[0].clientX - t.x));
      document.documentElement.style.setProperty('--nmw', w + 'px');
      t.cur = w;
    },
    { passive: false, capture: true },
  );
  const end = () => {
    if (!t) return;
    t.h.classList.remove('on');
    if (t.cur) LS.set('nmw', Math.round(t.cur));
    t = null;
    window._rszT = Date.now();
  };
  document.addEventListener('touchend', end, true);
  document.addEventListener('touchcancel', end, true);
})();

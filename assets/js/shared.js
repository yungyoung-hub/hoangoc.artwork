/* Shared helpers: device mockups, touch overlays, video control, lightbox */
(function () {
  const M = window.MEDIA || { posters: {}, touches: {} };
  const url = p => p.split('/').map(encodeURIComponent).join('/');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mediaTag(p, alt, cls) {
    cls = cls || '';
    if (p.src) {
      const poster = M.posters[p.src] ? ` poster="${url(M.posters[p.src])}"` : '';
      return `<video class="${cls}" muted loop playsinline preload="none" data-src="${url(p.src)}"${poster} aria-label="${esc(alt)}"></video>`;
    }
    return `<img class="${cls}" src="${url(p.img)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  }

  /* Render one piece as a device / frame. Returns HTML string. */
  function renderPiece(p, alt) {
    alt = alt || '';
    const touch = p.src && M.touches[p.src] ? ` data-touch="${esc(p.src)}"` : '';
    if (p.type === 'phone') {
      let screen;
      if (p.fit === 'portal') {
        screen = `
          <div class="portal">
            <div class="portal__status"><span>9:41</span><span class="portal__icons"><i></i><i></i><i></i></span></div>
            <div class="portal__head"><b>AWING</b><span>Partner Wi-Fi</span></div>
            <div class="portal__ad" style="aspect-ratio:${p.ratio || 0.7}">${mediaTag(p, alt)}</div>
            <div class="portal__cta">Kết nối Wi-Fi miễn phí</div>
            <div class="portal__foot">Advertising · Powered by AWING</div>
          </div>`;
      } else if (p.fit === 'scroll') {
        screen = `<div class="scroll-shot">${mediaTag(p, alt)}</div>`;
      } else {
        screen = `${mediaTag(p, alt, 'cover')}<div class="touch-layer" aria-hidden="true"></div>`;
      }
      return `<div class="dev dev-phone"${touch}><div class="dev-phone__body"><div class="dev-phone__screen">${screen}</div><span class="dev-phone__island"></span></div></div>`;
    }
    if (p.type === 'desktop') {
      const inner = p.scroll ? `<div class="scroll-shot scroll-shot--slow">${mediaTag(p, alt)}</div>` : mediaTag(p, alt, 'cover');
      return `<div class="dev dev-desktop"><div class="dev-desktop__screen"><div class="browser-bar"><i></i><i></i><i></i><span>awing-summit.vn</span></div><div class="dev-desktop__view">${inner}</div></div><div class="dev-desktop__neck"></div><div class="dev-desktop__foot"></div></div>`;
    }
    if (p.type === 'screen') {
      return `<div class="dev dev-screen"><div class="dev-screen__panel" style="aspect-ratio:${p.ratio || 16 / 9}">${mediaTag(p, alt, 'cover')}</div><div class="dev-screen__stand"></div></div>`;
    }
    const ratio = p.ratio ? ` style="aspect-ratio:${p.ratio}"` : '';
    return `<div class="dev art-frame"><div class="art-frame__mat"><div class="art-frame__media"${ratio}>${mediaTag(p, alt, p.ratio ? 'cover' : '')}</div></div></div>`;
  }

  /* ---------- Touch overlays (recorded taps & swipes) ---------- */
  const playing = new Set();
  let rafOn = false;
  function bindTouches(root) {
    root.querySelectorAll('[data-touch]').forEach(dev => {
      if (dev._touchBound) return;
      const data = M.touches[dev.getAttribute('data-touch')];
      const video = dev.querySelector('video');
      const layer = dev.querySelector('.touch-layer');
      if (!data || !video || !layer) return;
      dev._touchBound = true;
      const marks = data.touches.map(t => {
        const el = document.createElement('span');
        el.className = 'tap' + (t.kind === 'swipe' ? ' tap--swipe' : '');
        layer.appendChild(el);
        return { t, el };
      });
      const entry = { video, marks, w: data.w, h: data.h };
      video.addEventListener('play', () => { playing.add(entry); loop(); });
      video.addEventListener('pause', () => playing.delete(entry));
    });
  }
  function loop() {
    if (rafOn) return; rafOn = true;
    const step = () => {
      if (!playing.size) { rafOn = false; return; }
      playing.forEach(({ video, marks, w, h }) => {
        const ct = video.currentTime;
        marks.forEach(({ t, el }) => {
          if (t.kind === 'swipe') {
            const end = t.t1 + 0.12;
            if (ct >= t.t - 0.08 && ct <= end) {
              const k = Math.min(1, Math.max(0, (ct - t.t) / (t.t1 - t.t)));
              el.style.left = (t.x + (t.x2 - t.x) * k) / w * 100 + '%';
              el.style.top = (t.y + (t.y2 - t.y) * k) / h * 100 + '%';
              el.style.opacity = 1; el.style.transform = 'translate(-50%,-50%) scale(1)';
            } else el.style.opacity = 0;
          } else {
            const d = ct - t.t;
            if (d >= -0.12 && d < 0.6) {
              const k = Math.max(0, d) / 0.6;
              el.style.left = t.x / w * 100 + '%'; el.style.top = t.y / h * 100 + '%';
              el.style.opacity = d < 0 ? 0.9 : 1 - k;
              el.style.transform = `translate(-50%,-50%) scale(${d < 0 ? 0.8 : 0.8 + k * 0.9})`;
            } else el.style.opacity = 0;
          }
        });
      });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Video control ---------- */
  function setVideos(root, on) {
    root.querySelectorAll('video[data-src]').forEach(v => {
      if (on) {
        if (!v.getAttribute('src')) { v.src = v.dataset.src; v.preload = 'auto'; }
        if (REDUCED) v.controls = true;
        else if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
  }
  /* Play videos only while visible (for flat pages). */
  function autoplayInView(root) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => setVideos(e.target, e.isIntersecting));
    }, { rootMargin: '120px 0px', threshold: 0.15 });
    root.querySelectorAll('.dev').forEach(d => { if (d.querySelector('video')) io.observe(d); });
    return io;
  }

  window.Shared = { url, esc, renderPiece, bindTouches, setVideos, autoplayInView, REDUCED };
})();

/* Language switch (EN / VI).
   Load after data.js and data-vi.js, before the page scripts.
   The choice comes from ?lang=vi|en, then the last choice saved in this browser. */
(function () {
  const KEY = 'hn-lang';
  const q = new URLSearchParams(location.search).get('lang');
  let lang = q === 'vi' || q === 'en' ? q : null;
  try { if (lang) localStorage.setItem(KEY, lang); else lang = localStorage.getItem(KEY); } catch (e) {}
  if (lang !== 'vi') lang = 'en';
  const VI = window.VI || {};
  const UI = (lang === 'vi' && VI.ui) || {};

  window.LANG = lang;
  window.L = s => (UI[s] != null ? UI[s] : s);
  document.documentElement.lang = lang;

  /* ---------- content ---------- */
  if (lang === 'vi') {
    const CAP = VI.captions || {};
    const cap = c => {
      if (!c) return c;
      if (typeof c === 'string') return CAP[c] || c;
      return { ...c, client: CAP[c.client] || c.client, title: CAP[c.title] || c.title };
    };
    const fixItems = items => (items || []).forEach(it => { if (it.caption) it.caption = cap(it.caption); });
    // copy b over a: strings replace, arrays of objects merge index by index
    const merge = (a, b) => {
      Object.keys(b).forEach(k => {
        const v = b[k];
        if (Array.isArray(v) && Array.isArray(a[k]) && v.length && typeof v[0] === 'object') v.forEach((x, n) => { if (a[k][n]) merge(a[k][n], x); });
        else if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object') merge(a[k], v);
        else a[k] = v;
      });
    };

    if (VI.profile && window.PROFILE) merge(window.PROFILE, VI.profile);

    (window.PROJECTS || []).forEach(p => {
      const v = (VI.projects || {})[p.id];
      (p.gallery || []).forEach(g => fixItems(g.items));
      if (p.caseStudy) p.caseStudy.phases.forEach(ph => fixItems(ph.media));
      if (!v) return;
      const { galleryTitles, links, deliverables, ...rest } = v;
      if (deliverables) p.deliverables = deliverables.map((d, n) => d.replace('{n}', parseInt(p.deliverables[n], 10) || ''));
      merge(p, rest);
      (galleryTitles || []).forEach((t, n) => { if (p.gallery[n]) p.gallery[n].title = t; });
      (links || []).forEach((t, n) => { if (p.links && p.links[n]) p.links[n].label = t; });
    });

    /* static page text: elements whose text or label matches a key in VI.ui */
    document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = L(el.innerHTML.trim()); });
    document.querySelectorAll('[aria-label]').forEach(el => { el.setAttribute('aria-label', L(el.getAttribute('aria-label'))); });
  }

  /* ---------- EN / VI switch ---------- */
  const nav = document.querySelector('.topbar__nav, .pbar__nav');
  if (nav) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn lang-btn';
    b.setAttribute('aria-label', lang === 'vi' ? 'Switch to English' : 'Chuyển sang tiếng Việt');
    b.innerHTML = `<span class="${lang === 'en' ? 'is-on' : ''}">EN</span><i aria-hidden="true">/</i><span class="${lang === 'vi' ? 'is-on' : ''}">VI</span>`;
    b.addEventListener('click', () => {
      const next = lang === 'vi' ? 'en' : 'vi';
      try { localStorage.setItem(KEY, next); } catch (e) {}
      const u = new URL(location.href);
      if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); location.replace(u.toString()); }
      else location.reload();
    });
    nav.insertBefore(b, nav.firstChild);
  }
})();

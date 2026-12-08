/* Project page: full set of deliverables for one project */
(function () {
  const { renderPiece, bindTouches, autoplayInView, esc, url } = window.Shared;
  const PROJ = window.PROJECTS, PR = window.PROFILE;
  const N = PROJ.length;
  const pad = n => String(n).padStart(2, '0');
  const id = new URLSearchParams(location.search).get('p');
  let j = PROJ.findIndex(p => p.id === id);
  if (j < 0) j = 0;
  const p = PROJ[j], i = j + 1, next = PROJ[(j + 1) % N];
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

  document.title = `${p.title} — ${PR.name}`;
  document.documentElement.style.setProperty('--accent', p.accent || '#ff5a1f');
  document.getElementById('themeBtn').addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
  });
  document.getElementById('backLink').href = 'index.html#' + i;
  const cl = document.getElementById('contactLink'); if (cl) cl.href = 'index.html#' + (N + 1);

  const count = g => g.items.length;
  const total = p.gallery.reduce((a, g) => a + count(g), 0) + (p.caseStudy ? p.caseStudy.phases.reduce((a, ph) => a + (ph.media || []).length, 0) : 0);

  function item(it, k) {
    const cap = it.caption ? (typeof it.caption === 'string' ? `<figcaption class="mono">${esc(it.caption)}</figcaption>`
      : `<figcaption><b>${esc(it.caption.client)}</b><span>${esc(it.caption.title)}</span></figcaption>`) : '';
    const zoom = (it.type === 'frame' || it.type === 'phone') && it.img ? ` data-zoom="${esc(it.img)}"` : '';
    const cls = `pitem pitem--${it.type}${it.wide ? ' pitem--wide' : ''}`;
    if (zoom) return `<figure class="${cls}"><button class="pitem__zoom" type="button"${zoom} aria-label="Enlarge image ${k + 1}">${renderPiece({ ...it, ratio: it.ratio }, p.title)}</button>${cap}</figure>`;
    return `<figure class="${cls}">${renderPiece(it, p.title)}${cap}</figure>`;
  }

  const main = document.getElementById('main');
  main.innerHTML = `
    <section class="phero">
      <div class="phero__text">
        <p class="pcount"><b>${pad(i)}</b> / ${pad(N)}</p>
        <h1 class="phero__title">${esc(p.title)}</h1>
        <p class="pmeta"><i></i>${esc(p.kicker)}</p>
        <dl class="phero__meta">
          <div><dt class="mono">Client</dt><dd>${esc(p.client)}</dd></div>
          <div><dt class="mono">Year</dt><dd>${esc(p.year)}</dd></div>
          <div><dt class="mono">Discipline</dt><dd>${p.tags.map(esc).join(', ')}</dd></div>
          <div><dt class="mono">Pieces</dt><dd>${total} works</dd></div>
        </dl>
        ${(p.links || []).length ? `<div class="plinks">${p.links.map(l => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${OUT}</a>`).join('')}</div>` : ''}
      </div>
      <div class="phero__media phero__media--${(p.hero || p.wall[0]).type}">${renderPiece(p.hero || p.wall[0], p.title)}</div>
    </section>

    ${p.keyMessage ? `<section class="pkey"><p class="mono pkey__k">Key message</p><p class="pkey__t">${esc(p.keyMessage)}</p></section>` : ''}

    <section class="pstory pstory--2" aria-label="Process">
      <div><h2 class="mono"><span>01</span> The brief</h2><p>${esc(p.challenge)}</p></div>
      <div><h2 class="mono"><span>02</span> My approach — from message to idea</h2><p>${esc(p.approach)}</p></div>
    </section>

    ${p.system ? `<section class="psystem" aria-label="One idea, every touchpoint">
      <h2 class="mono"><span>03</span> One idea, every touchpoint</h2>
      <ol class="psystem__list">${p.system.map((x, n) => `<li><span class="mono">${pad(n + 1)}</span><b>${esc(x.t)}</b><p>${esc(x.d)}</p></li>`).join('')}</ol>
    </section>` : ''}

    ${p.caseStudy ? (() => { const c = p.caseStudy; return `<section class="pcase" aria-label="Case study">
      <h2 class="mono"><span>${pad(p.system ? 4 : 3)}</span> Case study</h2>
      <p class="pcase__title">${esc(c.title)}</p>
      <dl class="pcase__facts">${c.facts.map(f => `<div><dt class="mono">${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('')}</dl>
      <ol class="pcase__phases">${c.phases.map(ph => `<li class="${ph.wide ? 'is-wide' : ''}"><div class="pcase__body"><p class="mono pcase__tag">${esc(ph.tag)}</p><h3>${esc(ph.title)}</h3><p>${esc(ph.text)}</p>${ph.points ? `<ul>${ph.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p class="pcase__stat">${esc(ph.stat)}</p>${ph.demo ? `<a class="btn pcase__demo" href="${esc(ph.demo)}" target="_blank" rel="noopener">Try the clickable demo ${OUT}</a>` : ''}</div>${ph.media ? `<div class="pcase__media pcase__media--${ph.split ? 'split' : ph.media.length}">${ph.media.map(item).join('')}</div>` : ''}</li>`).join('')}</ol>
      ${c.resultsNote ? `<p class="mono pcase__note">${esc(c.resultsNote)}</p>` : ''}<ul class="pcase__results">${c.results.map(r => `<li><b>${esc(r.n)}</b><span>${esc(r.t)}</span></li>`).join('')}</ul>
      ${c.quote ? `<p class="pcase__quote">${esc(c.quote)}</p>` : ''}
    </section>`; })() : ''}

    <section class="pstory pstory--role" aria-label="Role">
      <div><h2 class="mono"><span>${pad(3 + (p.system ? 1 : 0) + (p.caseStudy ? 1 : 0))}</span> Role</h2><p>${esc(p.role)}</p><ul>${p.deliverables.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div>
    </section>

    ${p.gallery.map((g, gi) => `
      <section class="pgroup">
        <header class="pgroup__head">
          <h2 class="pgroup__title"><span class="mono">${pad(gi + 1)}</span>${esc(g.title)}</h2>
          ${g.link ? `<a class="pgroup__link mono" href="${esc(g.link)}" target="_blank" rel="noopener">Open the article ${OUT}</a>` : `<span class="mono">${count(g)} ${count(g) > 1 ? 'pieces' : 'piece'}</span>`}
        </header>
        <div class="pgrid pgrid--${g.layout}">${g.items.map(item).join('')}</div>
      </section>`).join('')}

    <a class="pnext" href="project.html?p=${encodeURIComponent(next.id)}">
      <span class="mono">Next piece — Room ${pad((j + 1) % N + 1)}</span>
      <span class="pnext__t">${esc(next.title)} ${ARROW}</span>
      <span class="pnext__k">${esc(next.kicker)}</span>
    </a>

    <footer class="pfoot">
      <p class="pfoot__t">Let’s make the<br><em>next piece together.</em></p>
      <ul>
        <li><a href="mailto:${esc(PR.email)}">${esc(PR.email)}</a></li>
        <li><a href="tel:${esc(PR.phoneRaw)}">${esc(PR.phone)}</a></li>
        <li>${esc(PR.location)}</li>
      </ul>
      <a class="btn" href="index.html#${i}">Back to the gallery</a>
    </footer>`;

  bindTouches(main);
  autoplayInView(main);

  /* Lightbox */
  const lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg'), lbCap = document.getElementById('lbCap');
  const zooms = [...main.querySelectorAll('[data-zoom]')];
  let at = 0, opener = null;
  function show(k) {
    at = (k + zooms.length) % zooms.length;
    const src = zooms[at].dataset.zoom;
    lbImg.src = url(src);
    lbImg.alt = `${p.title} — image ${at + 1}`;
    lbCap.textContent = `${pad(at + 1)} / ${pad(zooms.length)}`;
  }
  zooms.forEach((b, k) => b.addEventListener('click', () => { opener = b; show(k); lb.hidden = false; requestAnimationFrame(() => lb.classList.add('is-open')); lb.querySelector('[data-lb="close"]').focus(); document.body.style.overflow = 'hidden'; }));
  function close() { lb.classList.remove('is-open'); setTimeout(() => { lb.hidden = true; }, 250); document.body.style.overflow = ''; opener && opener.focus(); }
  lb.addEventListener('click', e => {
    const a = e.target.closest('[data-lb]');
    if (a) { const v = a.dataset.lb; if (v === 'close') close(); else show(at + (v === 'next' ? 1 : -1)); }
    else if (e.target === lb) close();
  });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });

  /* Reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.08 });
  main.querySelectorAll('.pitem, .pstory > div, .pgroup__head, .pkey, .psystem__list li, .pcase__phases > li, .pcase__results li').forEach(el => io.observe(el));
})();

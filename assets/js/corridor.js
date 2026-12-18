/* =========================================================
   Corridor — WebGL gallery walk (Three.js)
   Stations: 0 entrance · 1..N projects · N+1 contact
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const { esc, url, renderPiece, bindTouches, setVideos, REDUCED } = window.Shared;
  const PROJ = window.PROJECTS, PR = window.PROFILE, M = window.MEDIA;
  const N = PROJ.length, LAST = N + 1;
  const pad = n => String(n).padStart(2, '0');
  const T = window.THREE;

  // WebGL textures need http:// (file:// blocks image/video uploads)
  const glOK = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  if (!T || !glOK || location.protocol === 'file:') { $('#nogl').hidden = false; document.body.classList.remove('is-intro'); return; }

  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>'
  };

  /* ================= Theme ================= */
  const THEME = {
    dark: { bg: new T.Color('#050505'), line: new T.Color('#e8e8e8') },
  };
  const theme = 'dark';

  /* ================= Corridor path ================= */
  const W = 6, H = 4.5, CELL = 0.75;
  const ROOM = 15, AHEAD = 6.2, TUNNEL = 12;
  const TI = PROJ.findIndex(p => p.scene === 'tunnel') + 1;  // station of the tunnel room
  // camera s for each station; the tunnel room (07) is longer
  const camS = [0];
  for (let i = 1; i <= LAST; i++) camS[i] = camS[i - 1] + ROOM + (i === TI + 1 ? TUNNEL : 0);
  const S0 = -8, S1 = camS[LAST] + 26;
  const tunnelS = camS[TI] + 3.2;

  function pathPos(s, out = new T.Vector3()) {
    const x = 4.2 * Math.sin(s * 0.05) + 1.8 * Math.sin(s * 0.019 + 0.8);
    const y = 0.9 * Math.sin(s * 0.034 + 1.4);
    return out.set(x, y, -s);
  }
  const _a = new T.Vector3(), _b = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  function frame(s) {
    const P = pathPos(s);
    const t = pathPos(s + 0.05, _a).sub(pathPos(s - 0.05, _b)).normalize();
    const R = new T.Vector3().crossVectors(t, UP).normalize();
    const U = new T.Vector3().crossVectors(R, t).normalize();
    return { P, T: t.clone(), R, U };
  }

  /* ================= Renderer ================= */
  const host = $('#gl');
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = T.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(62, 1, 0.05, 120);
  const FOG = { near: 8, far: 46 };
  scene.fog = new T.Fog(THEME[theme].bg.clone(), FOG.near, FOG.far);
  scene.background = THEME[theme].bg.clone();

  /* ---------- corridor shell with procedural grid ---------- */
  const gridMat = new T.ShaderMaterial({
    side: T.DoubleSide,
    extensions: { derivatives: true },
    uniforms: {
      uBg: { value: THEME[theme].bg.clone() },
      uLine: { value: THEME[theme].line.clone() },
      uAccent: { value: new T.Color('#ffffff') },
      uReveal: { value: S0 },
      uCell: { value: CELL },
      uWidth: { value: 0.01 },
      uFogNear: { value: FOG.near },
      uFogFar: { value: FOG.far },
      uLitS: { value: -999 },
      uLit: { value: 0 }
    },
    vertexShader: `
      attribute vec2 auv;
      varying vec2 vUv; varying float vDepth;
      void main() {
        vUv = auv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uBg, uLine, uAccent;
      uniform float uReveal, uCell, uWidth, uFogNear, uFogFar, uLitS, uLit;
      varying vec2 vUv; varying float vDepth;
      float line(float c) {
        float d = abs(fract(c / uCell + 0.5) - 0.5) * uCell;
        float aa = fwidth(c);
        float w = max(uWidth, aa * 0.55);
        float a = 1.0 - smoothstep(w, w + aa, d);
        return a * clamp(uWidth / w * 1.6, 0.25, 1.0);
      }
      void main() {
        float g = max(line(vUv.x), line(vUv.y));
        float rev = 1.0 - smoothstep(uReveal - 2.5, uReveal, vUv.y);
        float lit = exp(-pow((vUv.y - uLitS) / 6.0, 2.0)) * uLit;
        float fog = smoothstep(uFogNear, uFogFar, vDepth);
        vec3 lc = mix(uLine, uAccent, lit * 0.18);
        float k = g * rev * (1.0 - fog) * (0.62 + 0.38 * lit);
        gl_FragColor = vec4(mix(uBg, lc, k), 1.0);
      }`
  });

  function buildShell() {
    const step = 0.3, n = Math.ceil((S1 - S0) / step) + 1;
    const corners = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]];
    // faces: floor (0->1), right wall (1->2), ceiling (2->3), left wall (3->0)
    const faces = [[0, 1, W], [1, 2, H], [2, 3, W], [3, 0, H]];
    const pos = [], uv = [], idx = [];
    for (let f = 0; f < 4; f++) {
      const base = pos.length / 3;
      const [ca, cb, len] = faces[f];
      for (let k = 0; k < n; k++) {
        const s = S0 + k * step, F = frame(s);
        [ca, cb].forEach((c, e) => {
          const v = F.P.clone().addScaledVector(F.R, corners[c][0]).addScaledVector(F.U, corners[c][1]);
          pos.push(v.x, v.y, v.z); uv.push(e ? len : 0, s);
        });
        if (k < n - 1) {
          const a = base + k * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('auv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    scene.add(new T.Mesh(g, gridMat));
    // end cap
    const Fe = frame(S1 - 0.2);
    const cap = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ color: THEME[theme].bg, fog: false }));
    cap.position.copy(Fe.P); cap.lookAt(Fe.P.clone().sub(Fe.T));
    cap.userData.isCap = true;
    scene.add(cap);
    return cap;
  }
  const cap = buildShell();

  /* ================= Media helpers ================= */
  const videos = new Map();     // src -> {el, tex}
  window.__galleryVideos = videos; // debug handle
  const pieceMats = [];         // materials that fade in after intro
  // Room images wait until the portrait (the first thing on screen) has arrived,
  // so it does not share the connection with ~70 other files.
  const queued = []; let mediaOn = false;
  const later = fn => (mediaOn ? fn() : queued.push(fn));
  function startMedia() { if (mediaOn) return; mediaOn = true; queued.splice(0).forEach(fn => fn()); }
  setTimeout(startMedia, 2500);   // safety net if the portrait is slow or fails
  const imgLoader = new T.ImageLoader();
  function imgTex(src) {
    const t = new T.Texture();
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    later(() => imgLoader.load(url(src), im => { t.image = im; t.needsUpdate = true; }));
    return t;
  }
  function vidTex(src) {
    if (videos.has(src)) return videos.get(src).tex;
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.crossOrigin = 'anonymous';
    v.dataset.src = url(src);
    const tex = new T.VideoTexture(v);
    tex.colorSpace = T.SRGBColorSpace;
    // show poster until the video plays
    const poster = M.posters[src];
    const entry = { el: v, tex, station: -1, poster: poster ? imgTex(poster) : null };
    videos.set(src, entry);
    return tex;
  }
  function mediaMat(p) {
    const map = p.src ? vidTex(p.src) : imgTex(p.img);
    const m = new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true, opacity: 0 });
    if (p.src) { const e = videos.get(p.src); if (e.poster) { m.map = e.poster; m.userData.video = e; } }
    pieceMats.push(m);
    return m;
  }
  function solidMat(color) {
    const m = new T.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0 });
    pieceMats.push(m); return m;
  }
  function roundedGeo(w, h, r) {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new T.ShapeGeometry(s, 8);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
    return g;
  }

  /* ---------- piece builders (local space: x right, y up, facing +z) ---------- */
  const tapSets = [];   // {video, marks:[{t, mesh}], w, h, sw, sh}
  const scrollers = []; // desktop long screenshots
  function buildPiece(p, size) {
    const g = new T.Group();
    let w, h;
    if (p.type === 'phone') {
      h = size || 2.7; w = h * 0.482;
      const body = new T.Mesh(roundedGeo(w, h, w * 0.16), solidMat(0x101010));
      const sw = w * 0.92, sh = sw * 844 / 390;
      const screen = new T.Mesh(roundedGeo(sw, sh, sw * 0.12), mediaMat(p));
      screen.position.z = 0.004;
      const island = new T.Mesh(roundedGeo(sw * 0.26, sh * 0.026, sh * 0.013), solidMat(0x000000));
      island.position.set(0, sh / 2 - sh * 0.045, 0.008);
      g.add(body, screen, island);
      if (p.fit === 'scroll' && p.img) {
        // long mobile screenshot: show one screen's worth and glide down the page
        const tex = screen.material.map; tex.wrapT = T.ClampToEdgeWrapping;
        const im = new Image(); later(() => { im.src = url(p.img); });
        im.onload = () => { const frac = Math.min(1, (sh / sw) * im.width / im.height); scrollers.push({ tex, frac }); tex.repeat.set(1, frac); tex.offset.y = 1 - frac; };
      }
      const data = p.src && M.touches[p.src];
      if (data) {
        const marks = data.touches.map(t => {
          const m = new T.Mesh(new T.CircleGeometry(sw * 0.075, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
          m.position.z = 0.012; g.add(m);
          return { t, mesh: m };
        });
        tapSets.push({ entry: videos.get(p.src), marks, dw: data.w, dh: data.h, sw, sh });
      }
    } else if (p.type === 'desktop') {
      w = size || 3.5; const sh = w * 0.6, bar = w * 0.035, pad = w * 0.014;
      h = sh + bar + pad * 2;
      const body = new T.Mesh(roundedGeo(w, h, w * 0.012), solidMat(0x0e0e0e));
      body.position.y = 0;
      const barM = new T.Mesh(new T.PlaneGeometry(w - pad * 2, bar), solidMat(0x1f1f1f));
      barM.position.set(0, h / 2 - pad - bar / 2, 0.003);
      [0xff5f57, 0xfebc2e, 0x28c840].forEach((c, k) => {
        const d = new T.Mesh(new T.CircleGeometry(bar * 0.2, 16), solidMat(c));
        d.position.set(-w / 2 + pad + bar * (0.6 + k * 0.55), h / 2 - pad - bar / 2, 0.006); g.add(d);
      });
      const mat = mediaMat(p);
      const scr = new T.Mesh(new T.PlaneGeometry(w - pad * 2, sh), mat);
      scr.position.set(0, -h / 2 + pad + sh / 2, 0.003);
      if (p.scroll && p.img) {
        const tex = mat.map; tex.wrapT = T.ClampToEdgeWrapping;
        const im = new Image(); later(() => { im.src = url(p.img); });
        im.onload = () => { const frac = Math.min(1, ((w - pad * 2) / sh) ** -1 * im.width / im.height); scrollers.push({ tex, frac }); tex.repeat.set(1, frac); tex.offset.y = 1 - frac; };
      }
      const neck = new T.Mesh(new T.PlaneGeometry(w * 0.14, w * 0.09), solidMat(0xa9a6a1));
      neck.position.set(0, -h / 2 - w * 0.045, -0.002);
      const foot = new T.Mesh(roundedGeo(w * 0.32, w * 0.018, w * 0.008), solidMat(0xc4c1bc));
      foot.position.set(0, -h / 2 - w * 0.095, 0);
      g.add(body, barM, scr, neck, foot);
      h += w * 0.1;
    } else if (p.type === 'screen') {
      w = size || 3; const r = p.ratio || 16 / 9; const iw = w * 0.96, ih = iw / r;
      h = ih + w * 0.04;
      const body = new T.Mesh(roundedGeo(w, h, w * 0.012), solidMat(0x0b0b0b));
      const scr = new T.Mesh(new T.PlaneGeometry(iw, ih), mediaMat(p)); scr.position.z = 0.003;
      g.add(body, scr);
    } else {
      // flat artwork, no frame (template style)
      const r = p.ratio || 1;
      h = size || 2.4; w = h * r;
      if (w > 3.8) { w = 3.8; h = w / r; }
      const m = new T.Mesh(new T.PlaneGeometry(w, h), mediaMat(p));
      g.add(m);
    }
    g.userData.size = { w, h };
    return g;
  }

  /* ---------- place a group on a corridor surface ---------- */
  // face: 'left' | 'right' | 'ceil' | 'floor'; s along corridor; u offset (height on walls / across on ceil+floor)
  function mount(g, face, s, u = 0) {
    const F = frame(s);
    let x, y, z, pos;
    if (face === 'left' || face === 'right') {
      const side = face === 'left' ? -1 : 1;
      pos = F.P.clone().addScaledVector(F.R, side * (W / 2 - 0.03)).addScaledVector(F.U, u);
      z = F.R.clone().multiplyScalar(-side); y = F.U.clone(); x = F.T.clone().multiplyScalar(-side);
    } else if (face === 'ceil') {
      pos = F.P.clone().addScaledVector(F.U, H / 2 - 0.03).addScaledVector(F.R, u);
      x = F.R.clone(); y = F.T.clone().negate(); z = F.U.clone().negate();
    } else {
      pos = F.P.clone().addScaledVector(F.U, -H / 2 + 0.03).addScaledVector(F.R, u);
      x = F.R.clone(); y = F.T.clone(); z = F.U.clone();
    }
    const m = new T.Matrix4().makeBasis(x, y, z);
    g.quaternion.setFromRotationMatrix(m);
    g.position.copy(pos);
    scene.add(g);
    return g;
  }

  /* ================= Build the rooms ================= */
  const hits = [];          // meshes for raycasting → {station, piece}
  const stationGroups = []; // station -> [groups]
  const wallRows = [];
  const side = i => (i === 0 ? 1 : i % 2 ? -1 : 1);
  const faceOf = i => (side(i) < 0 ? 'left' : 'right');
  const anchor = i => camS[i] + AHEAD;
  function register(g, station, piece) {
    g.userData.station = station; g.userData.piece = piece;
    g.traverse(o => { if (o.isMesh) { o.userData.owner = g; hits.push(o); } });
    (stationGroups[station] = stationGroups[station] || []).push(g);
  }
  function hangRow(items, i, face, sizeFn, gap = 0.55, yOff = 0.1, shift = 0) {
    const groups = items.map((p, k) => buildPiece(p, sizeFn(p, k)));
    const total = groups.reduce((a, g) => a + g.userData.size.w, 0) + gap * (groups.length - 1);
    let cum = 0;
    groups.forEach((g, k) => {
      const w = g.userData.size.w;
      // along s: nearest piece first
      mount(g, face, anchor(i) + shift - total / 2 + cum + w / 2, yOff);
      cum += w + gap;
    });
    return groups;
  }
  const wallSize = p => p.size ? p.size : p.type === 'phone' ? 2.75 : p.type === 'desktop' ? 3.6 : p.type === 'screen' ? 3.1 : 2.5;

  // Entrance: the portrait floating mid-corridor, cut into tiny tiles of the original halftone photo.
  // At rest the tiles rebuild the photo exactly; the pointer scatters them, a click opens the profile,
  // and walking on flies through it.
  const PS = 4.6;                                   // s of the portrait plane
  let P_layout = () => {};
  const portrait = (function () {
    const F = frame(PS);
    const root = new T.Group();
    // wide screens: figure right of the title; narrow screens: centred, smaller, lifted above it
    P_layout = () => {
      const narrow = innerWidth / innerHeight < 0.9;
      root.position.copy(F.P).addScaledVector(F.U, narrow ? 0.2 : -0.45).addScaledVector(F.R, narrow ? -0.62 : 1.6);
      root.scale.setScalar(narrow ? 0.72 : 1);
    };
    P_layout();
    root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(F.R, F.U, F.T.clone().negate()));
    scene.add(root);
    const P = { root, ready: false, H: 5.4, W: 0, mouse: { x: 0, y: 0, on: false }, pulse: null, awake: false };
    const photo = new T.Texture();
    photo.minFilter = T.LinearFilter; photo.generateMipmaps = false; photo.colorSpace = T.NoColorSpace;
    P.mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: {
        uPhoto: { value: photo }, uColor: { value: THEME[theme].line.clone() }, uTile: { value: new T.Vector2(0.01, 0.01) },
        uScale: { value: 600 }, uCell: { value: 0.04 }, uDz: { value: PS }, uFade: { value: 0 }
      },
      vertexShader: `
        uniform float uScale, uCell, uDz, uFade;
        attribute vec2 aUv; attribute float aR;
        varying vec2 vUv; varying float vA;
        void main() {
          vec3 p = position;
          // fly-through: as the camera reaches the plane the tiles part around it
          float near = 1.0 - smoothstep(0.0, 3.4, uDz);
          vec2 dir = p.xy + vec2(0.0001, 0.0);
          p.xy += normalize(dir) * near * near * (1.4 + aR * 2.8);
          p.z += near * near * (aR - 0.5) * 3.5;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uCell * uScale / max(0.2, -mv.z);
          vUv = aUv;
          // the photo ends at the shoulders: dissolve the last rows instead of a hard edge
          float foot = 1.0 - smoothstep(0.8, 0.985, 1.0 - aUv.y);
          vA = uFade * smoothstep(-1.4, 0.0, uDz) * (1.0 - near * 0.3) * foot;
        }`,
      fragmentShader: `
        uniform sampler2D uPhoto; uniform vec3 uColor; uniform vec2 uTile;
        varying vec2 vUv; varying float vA;
        void main() {
          vec2 uv = vec2(vUv.x + gl_PointCoord.x * uTile.x, vUv.y - gl_PointCoord.y * uTile.y);
          vec3 c = texture2D(uPhoto, uv).rgb;
          float l = dot(c, vec3(0.3, 0.59, 0.11));
          // the photo's dark ground drops out; the halftone dots keep their own size and tone
          float a = smoothstep(0.13, 0.62, l) * vA;
          if (a < 0.01) discard;
          gl_FragColor = vec4(uColor, a);
        }`
    });
    const im = new Image();
    im.onload = () => {
      photo.image = im; photo.needsUpdate = true;
      // crop to the figure. The arm reaches down-left, so the crop starts at 28%; the baked-in
      // type (top-left) and the background bokeh are masked out tile by tile below.
      const cx0 = 0.28, cx1 = 0.995, cy0 = 0.06, cy1 = 1, CX = 0.75;  // CX: horizontal centre of the figure
      const masked = (u, v) => (u < 0.49 && v < 0.5) || (u < 0.34 && v < 0.64) || (u > 0.84 && v < 0.42);
      const sw = im.width * (cx1 - cx0), sh = im.height * (cy1 - cy0);
      const TU = 0.49 / 132, COLS = Math.round((cx1 - cx0) / TU), ROWS = Math.round(COLS * sh / sw);
      // small copy of the crop: skips tiles that are pure background
      const c = document.createElement('canvas'); c.width = COLS; c.height = ROWS;
      const cx = c.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high';
      cx.drawImage(im, im.width * cx0, im.height * cy0, sw, sh, 0, 0, COLS, ROWS);
      const d = cx.getImageData(0, 0, COLS, ROWS).data;
      const cell = P.H / ROWS;
      const tu = (cx1 - cx0) / COLS, tv = (cy1 - cy0) / ROWS;
      const ux = u => (u - CX) / tu * cell;          // source u -> local x, figure centred on 0
      P.x0 = ux(cx0); P.x1 = ux(cx1); P.W = ux(0.995) - ux(0.505);
      const pos = [], uvs = [], rnd = [];
      for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
        const o = (r * COLS + q) * 4, L = 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2];
        if (L < 34 || masked(cx0 + (q + 0.5) * tu, cy0 + (r + 0.5) * tv)) continue;
        pos.push(ux(cx0 + (q + 0.5) * tu), (ROWS / 2 - r - 0.5) * cell, (Math.random() - 0.5) * 0.02);
        uvs.push(cx0 + q * tu, 1 - (cy0 + r * tv)); rnd.push(Math.random());
      }
      const geo = new T.BufferGeometry();
      const pa = new T.BufferAttribute(new Float32Array(pos), 3); pa.setUsage(T.DynamicDrawUsage);
      geo.setAttribute('position', pa);
      geo.setAttribute('aUv', new T.BufferAttribute(new Float32Array(uvs), 2));
      geo.setAttribute('aR', new T.BufferAttribute(new Float32Array(rnd), 1));
      P.geo = geo; P.home = new Float32Array(pos); P.vel = new Float32Array(pos.length);
      P.mat.uniforms.uCell.value = cell * 1.02;
      P.mat.uniforms.uTile.value.set(tu, tv);
      const pts = new T.Points(geo, P.mat); pts.frustumCulled = false; pts.renderOrder = 2;
      root.add(pts);
      // soft backing so the grid does not show through the glyphs
      const bc = document.createElement('canvas'); bc.width = bc.height = 128;
      const bx = bc.getContext('2d'), gr = bx.createRadialGradient(64, 64, 8, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      bx.fillStyle = gr; bx.fillRect(0, 0, 128, 128);
      P.back = new T.Mesh(new T.PlaneGeometry(P.W * 1.5, P.H * 1.25), new T.MeshBasicMaterial({ map: new T.CanvasTexture(bc), color: THEME[theme].bg.clone(), transparent: true, opacity: 0, depthWrite: false, fog: false }));
      P.back.position.z = -0.25; P.back.renderOrder = 1;
      root.add(P.back);
      // invisible plane: bounds for the pointer and the cue
      P.plane = new T.Mesh(new T.PlaneGeometry(P.x1 - P.x0, P.H), new T.MeshBasicMaterial({ visible: false }));
      P.plane.position.x = (P.x0 + P.x1) / 2;
      root.add(P.plane);
      P.ready = true;
      startMedia();
    };
    im.onerror = startMedia;
    im.src = url(PR.portrait);

    const _pl = new T.Plane(), _n = new T.Vector3(), _hit = new T.Vector3();
    // returns true when the pointer is over the figure itself
    P.pointer = function (raycaster) {
      if (!P.ready) return false;
      _n.set(0, 0, 1).applyQuaternion(root.quaternion);
      _pl.setFromNormalAndCoplanarPoint(_n, root.position);
      if (!raycaster.ray.intersectPlane(_pl, _hit)) { P.mouse.on = false; return false; }
      root.worldToLocal(_hit);
      const inside = _hit.x > P.x0 - 0.35 && _hit.x < P.x1 + 0.35 && Math.abs(_hit.y) < P.H / 2 + 0.35;
      P.mouse.x = _hit.x; P.mouse.y = _hit.y; P.mouse.on = inside;
      if (inside) P.awake = true;
      return _hit.x > P.x0 && _hit.x < P.x1 && Math.abs(_hit.y) < P.H / 2;
    };
    P.leave = () => { P.mouse.on = false; };
    P.sendPulse = function (x, y) { P.pulse = { x, y, t: performance.now() }; P.awake = true; };
    P.update = function (now, dt) {
      if (!P.ready) return;
      const u = P.mat.uniforms;
      u.uDz.value = PS - cam.s; u.uFade.value = REDUCED ? 1 : intro.fade;
      u.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
      root.visible = cam.s < PS + 1.6;
      P.back.material.opacity = u.uFade.value * Math.max(0, Math.min(1, (PS - cam.s - 0.6) / 2.4)) * 0.9;
      if (!root.visible || REDUCED || !P.awake) return;
      const pos = P.geo.attributes.position.array, H = P.home, V = P.vel, n = pos.length;
      const m = P.mouse, R = 0.6, R2 = R * R, k = Math.min(2, dt * 60), damp = Math.pow(0.86, k);
      let pr = -1, px = 0, py = 0;
      if (P.pulse) { pr = (now - P.pulse.t) / 1000 * 3.2; px = P.pulse.x; py = P.pulse.y; if (pr > 4.5) P.pulse = null; }
      let energy = 0;
      for (let i = 0; i < n; i += 3) {
        let vx = V[i], vy = V[i + 1], vz = V[i + 2];
        const x = pos[i], y = pos[i + 1];
        if (m.on) {
          const dx = x - m.x, dy = y - m.y, d2 = dx * dx + dy * dy;
          if (d2 < R2) { const dd = Math.sqrt(d2) + 1e-4, f = (1 - dd / R) * 0.05 * k; vx += dx / dd * f; vy += dy / dd * f; vz += f * 1.1; }
        }
        if (pr >= 0) {
          const dx = H[i] - px, dy = H[i + 1] - py, dd = Math.sqrt(dx * dx + dy * dy) + 1e-4, w = Math.abs(dd - pr);
          if (w < 0.14) { const f = (1 - w / 0.14) * 0.028 * k; vx += dx / dd * f; vy += dy / dd * f; vz += f * 2.2; }
        }
        vx += (H[i] - x) * 0.05 * k; vy += (H[i + 1] - y) * 0.05 * k; vz += (H[i + 2] - pos[i + 2]) * 0.05 * k;
        vx *= damp; vy *= damp; vz *= damp;
        pos[i] += vx * k; pos[i + 1] += vy * k; pos[i + 2] += vz * k;
        V[i] = vx; V[i + 1] = vy; V[i + 2] = vz;
        energy += Math.abs(vx) + Math.abs(vy) + Math.abs(vz) + Math.abs(H[i] - pos[i]) + Math.abs(H[i + 1] - pos[i + 1]);
      }
      P.geo.attributes.position.needsUpdate = true;
      if (!m.on && !P.pulse && energy < 0.02) P.awake = false;
    };
    P.setTheme = t => { P.mat.uniforms.uColor.value.copy(THEME[t].line); if (P.back) P.back.material.color.copy(THEME[t].bg); };
    return P;
  })();

  // Wallpaper: one image papered over walls, ceiling and floor of a room, mirrored so the tiles meet seamlessly
  const wallpapers = [];
  function buildWallpaper(wp, i) {
    const s0 = camS[i] - 1, s1 = camS[i] + ROOM - 1.2, step = 0.3, n = Math.ceil((s1 - s0) / step) + 1;
    const mat = new T.ShaderMaterial({
      side: T.DoubleSide, transparent: true, depthWrite: false,
      uniforms: {
        uMap: { value: null }, uBg: { value: THEME[theme].bg.clone() }, uFade: { value: 0 },
        uS0: { value: s0 }, uS1: { value: s1 }, uFogNear: { value: FOG.near }, uFogFar: { value: FOG.far }
      },
      vertexShader: `
        attribute vec3 aw; varying vec3 vW; varying float vDepth;
        void main() { vW = aw; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `
        uniform sampler2D uMap; uniform vec3 uBg; uniform float uFade, uS0, uS1, uFogNear, uFogFar;
        varying vec3 vW; varying float vDepth;
        void main() {
          vec3 c = texture2D(uMap, vW.xy).rgb * 0.68;
          float edge = smoothstep(uS0, uS0 + 1.4, vW.z) * smoothstep(uS1, uS1 - 1.4, vW.z);
          float fog = smoothstep(uFogNear, uFogFar, vDepth);
          gl_FragColor = vec4(mix(uBg, c, (1.0 - fog)), edge * uFade);
        }`
    });
    const im = new Image();
    im.onload = () => {
      const [l, t, r, b] = wp.crop || [0, 0, 1, 1];
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * (r - l)); c.height = Math.round(im.height * (b - t));
      c.getContext('2d').drawImage(im, im.width * l, im.height * t, c.width, c.height, 0, 0, c.width, c.height);
      const tex = new T.CanvasTexture(c);
      tex.colorSpace = T.NoColorSpace; tex.wrapS = T.MirroredRepeatWrapping; tex.wrapT = T.ClampToEdgeWrapping;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      mat.uniforms.uMap.value = tex;
      const aspect = c.width / c.height, e = 0.012;
      const cs = [[-W / 2 + e, -H / 2 + e], [W / 2 - e, -H / 2 + e], [W / 2 - e, H / 2 - e], [-W / 2 + e, H / 2 - e]];
      // [corner a, corner b, v at a, v at b, size across]: floor, right wall, ceiling, left wall
      const faces = [[0, 1, 0, 1, W], [1, 2, 0, 1, H], [2, 3, 0, 1, W], [3, 0, 1, 0, H]];
      const pos = [], aw = [], idx = [];
      faces.forEach(([ca, cb, va, vb, across]) => {
        const base = pos.length / 3, tile = across * aspect;
        for (let k = 0; k < n; k++) {
          const sv = Math.min(s1, s0 + k * step), F = frame(sv);
          [[ca, va], [cb, vb]].forEach(([cn, v]) => {
            const P = F.P.clone().addScaledVector(F.R, cs[cn][0]).addScaledVector(F.U, cs[cn][1]);
            pos.push(P.x, P.y, P.z); aw.push((sv - s0) / tile, v, sv);
          });
          if (k < n - 1) { const a = base + k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
      });
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('aw', new T.Float32BufferAttribute(aw, 3));
      g.setIndex(idx);
      const mesh = new T.Mesh(g, mat); mesh.renderOrder = -1; mesh.frustumCulled = false;
      scene.add(mesh);
    };
    later(() => { im.src = url(wp.img); });
    wallpapers.push(mat);
  }

  // Projects
  PROJ.forEach((p, j) => {
    const i = j + 1, face = faceOf(i);
    if (p.wallpaper) buildWallpaper(p.wallpaper, i);
    if (p.scene === 'tunnel') return buildTunnel(p, i);
    if (p.scene === 'columns') buildColumns(p, i, face);
    else {
      const gs = hangRow(p.wall, i, face, wallSize, 0.55, 0.1, p.wallShift || 0);
      gs.forEach((g, k) => register(g, i, k));
      makeRow(i, gs);
      if (p.wall2) {   // a second row on the opposite wall; its pieces follow p.wall in the popup
        const opp = face === 'left' ? 'right' : 'left';
        hangRow(p.wall2, i, opp, wallSize, 0.55, 0.1, p.wall2Shift || 0).forEach((g, k) => register(g, i, p.wall.length + k));
      }
    }
    (p.extras || []).forEach((x, k) => {
      const ratio = x.ratio || 1;
      const g = buildPiece({ type: 'frame', img: x.img, src: x.src, ratio }, x.size || Math.min(2.2, 3.4 / ratio));
      if (x.face === 'left' || x.face === 'right') mount(g, x.face, anchor(i) + (x.s || 0), x.u || 0.1);  // wall: u is height
      else mount(g, x.face, x.face === 'ceil' ? anchor(i) + 2.2 : anchor(i) - 0.6, (face === 'left' ? 1 : -1) * 0.6);
      register(g, i, 0);
    });
  });

  // wallRows[station] = the hung pieces, used to place the "click to open" cue
  function makeRow(i, groups) { wallRows[i] = groups; }

  function buildTunnel(p, i) {
    const list = p.tunnel.slice();
    // capacity per face: [face, rows(across), cols(along)]
    const plan = [['left', 2, 5], ['right', 2, 5], ['ceil', 3, 3], ['floor', 2, 2]];
    let n = 0;
    plan.forEach(([face, rows, cols]) => {
      const across = face === 'left' || face === 'right' ? H : W;
      const cellA = across / rows, cellS = TUNNEL / cols;
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
        const it = list[n++]; if (!it) return;
        const ratio = it.ratio || 0.7;
        // fit inside the cell (on walls height is across, on ceil/floor height is along s)
        let h, w;
        if (face === 'left' || face === 'right') { h = cellA * 0.84; w = h * ratio; if (w > cellS * 0.84) { w = cellS * 0.84; h = w / ratio; } }
        else { h = cellS * 0.8; w = h * ratio; if (w > cellA * 0.84) { w = cellA * 0.84; h = w / ratio; } }
        const g = buildPiece({ type: 'frame', src: it.src, ratio }, h);
        const u = -across / 2 + cellA * (r + 0.5);
        mount(g, face, tunnelS + cellS * (c + 0.5), face === 'left' || face === 'right' ? u : u);
        register(g, i, 0);
      }
    });
  }

  function buildColumns(p, i, face) {
    const C = p.columns, cw = 0.86, gap = 0.06, h = 4.05;
    const total = C.cols * cw + (C.cols - 1) * gap;
    const base = imgTex(C.img);
    base.wrapS = T.ClampToEdgeWrapping; base.wrapT = T.RepeatWrapping;
    const colPx = C.w / C.cols, visible = Math.min(1, (h / cw) * colPx / C.h);
    const grp = new T.Group();
    for (let c = 0; c < C.cols; c++) {
      const tex = base.clone(); tex.needsUpdate = true;
      tex.repeat.set(1 / C.cols, visible); tex.offset.set(c / C.cols, Math.random());
      const m = new T.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0 });
      pieceMats.push(m);
      const mesh = new T.Mesh(new T.PlaneGeometry(cw, h), m);
      mesh.position.x = -total / 2 + c * (cw + gap) + cw / 2;
      grp.add(mesh);
      scrollers.push({ tex, speed: (c % 2 ? -1 : 1) * (0.03 + (c % 3) * 0.006), loop: true });
    }
    grp.userData.size = { w: total, h };
    mount(grp, face, anchor(i), 0);
    register(grp, i, 0);
  }

  /* ================= Camera ================= */
  // pose = {s, lat (sideways offset), look (distance ahead), lookLat}
  function poseFor(i) {
    if (i === 0) return { s: camS[0], lat: -0.7, look: PS, lookLat: -0.6, lift: 0 };
    if (i === LAST) return { s: camS[LAST], lat: 0, look: 10, lookLat: 0, lift: 0 };
    if (PROJ[i - 1] && PROJ[i - 1].scene === 'tunnel') return { s: camS[i], lat: 0, look: 9, lookLat: 0, lift: 0 };
    const sd = side(i);
    return { s: camS[i], lat: -sd * 0.95, look: AHEAD, lookLat: sd * 1.65, lift: 0 };
  }
  const cam = { ...poseFor(0) };
  let cur = 0, tween = null, lockUntil = 0;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const _pos = new T.Vector3(), _look = new T.Vector3();
  function applyCamera(px = 0, py = 0) {
    const F = frame(cam.s), L = frame(cam.s + cam.look);
    _pos.copy(F.P).addScaledVector(F.R, cam.lat).addScaledVector(F.U, 0.05 + cam.lift);
    _look.copy(L.P).addScaledVector(L.R, cam.lookLat + px * 0.35).addScaledVector(L.U, 0.05 - py * 0.25);
    camera.position.copy(_pos);
    camera.up.copy(F.U);
    camera.lookAt(_look);
  }

  function go(i, instant) {
    i = Math.max(0, Math.min(LAST, i));
    if (i === cur && !instant) return;
    const from = { ...cam }, to = poseFor(i), steps = Math.abs(i - cur) || 1;
    cur = i;
    onStation();
    if (instant || REDUCED) { Object.assign(cam, to); tween = null; lockUntil = performance.now() + (REDUCED ? 500 : 0); return; }
    tween = { from, to, t0: performance.now(), dur: Math.min(3200, 1500 + (steps - 1) * 380) };
  }

  /* ================= Intro: lines draw to the end of the corridor ================= */
  const intro = { t0: performance.now() + 250, dur: REDUCED ? 0 : 2600, done: REDUCED, fade: REDUCED ? 1 : 0 };
  function skipIntro() { if (!intro.done) { intro.dur = 0; } }

  /* ================= Video control ================= */
  let activeStation = -2;
  // A room plays at most MAXV videos (the ones nearest the viewer; the rest keep their poster),
  // and they start one after another, so a room full of motion ads (the tunnel) does not freeze.
  const MAXV = 8, _wp = new T.Vector3();
  let startQ = [], startTimer = 0;
  function syncVideos() {
    const want = tween ? Math.round(nearestStation()) : cur;
    if (want === activeStation) return;
    activeStation = want;
    const keep = new Set();
    [want, cur].forEach(st => {
      const found = [];
      (stationGroups[st] || []).forEach(g => g.traverse(o => { if (o.material && o.material.userData && o.material.userData.video) found.push(o); }));
      const eye = frame(camS[st]).P;
      found.map(o => ({ o, d: o.getWorldPosition(_wp).distanceToSquared(eye) }))
        .sort((a, b) => a.d - b.d).slice(0, MAXV).forEach(x => keep.add(x.o.material));
    });
    pieceMats.forEach(m => {
      const e = m.userData.video;
      if (e && !keep.has(m) && !e.el.paused) e.el.pause();
    });
    startQ = [...keep];
    if (!startTimer) startNext();
  }
  function startNext() {
    startTimer = 0;
    let m;
    while ((m = startQ.shift())) {
      const e = m.userData.video;
      if (!e.el.paused) { m.map = e.tex; continue; }
      if (!e.el.getAttribute('src')) { e.el.src = e.el.dataset.src; e.el.preload = 'auto'; }
      e.el.play().then(() => { m.map = e.tex; m.needsUpdate = true; }).catch(() => {});
      startTimer = setTimeout(startNext, 160);
      return;
    }
  }
  function nearestStation() {
    let best = 0, d = Infinity;
    camS.forEach((s, k) => { const dd = Math.abs(s - cam.s); if (dd < d) { d = dd; best = k; } });
    return best;
  }

  /* ================= Render loop ================= */
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let last = performance.now();
  function frameLoop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    // intro reveal
    if (!intro.done) {
      const k = intro.dur ? Math.max(0, Math.min(1, (now - intro.t0) / intro.dur)) : 1;
      const e = 1 - Math.pow(1 - k, 2.2);
      gridMat.uniforms.uReveal.value = cam.s - 1 + e * (S1 - cam.s + 3);
      if (k >= 1) { intro.done = true; document.body.classList.remove('is-intro'); }
    } else gridMat.uniforms.uReveal.value = S1 + 10;
    if (intro.done && intro.fade < 1) intro.fade = Math.min(1, intro.fade + dt / 0.9);
    if (intro.fade > 0 || REDUCED) {
      const op = REDUCED ? 1 : intro.fade;
      pieceMats.forEach(m => { if (m.opacity !== op) m.opacity = op; });
    }
    // camera tween
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.dur), k = ease(t), mid = Math.sin(Math.PI * k);
      for (const key of ['s', 'lat', 'look', 'lookLat', 'lift']) cam[key] = tween.from[key] + (tween.to[key] - tween.from[key]) * k;
      cam.lookLat *= 1 - mid * 0.75; cam.lat *= 1 - mid * 0.5; cam.look += mid * 3;
      if (t >= 1) { tween = null; lockUntil = now + 380; activeStation = -2; }
    }
    look.x += (look.tx - look.x) * 0.05; look.y += (look.ty - look.y) * 0.05;
    applyCamera(look.x, look.y);
    // highlight grid around the current room
    const litTarget = tween ? 0 : (cur > 0 && cur < LAST ? 1 : 0);
    gridMat.uniforms.uLit.value += (litTarget - gridMat.uniforms.uLit.value) * 0.05;
    gridMat.uniforms.uLitS.value = cur === TI ? tunnelS + TUNNEL / 2 : anchor(cur);
    // long screenshots / columns
    scrollers.forEach(sc => {
      if (sc.loop) sc.tex.offset.y = (sc.tex.offset.y + sc.speed * dt + 1) % 1;
      else sc.tex.offset.y = (1 - sc.frac) * (0.5 + 0.5 * Math.cos(now / 1000 * (2 * Math.PI / 22)));
    });
    // taps
    tapSets.forEach(ts => {
      const v = ts.entry.el; if (v.paused) { ts.marks.forEach(m => (m.mesh.material.opacity = 0)); return; }
      const ct = v.currentTime;
      ts.marks.forEach(({ t, mesh }) => {
        let on = false, x = t.x, y = t.y, a = 0, sc = 1;
        if (t.kind === 'swipe') {
          if (ct >= t.t - 0.08 && ct <= t.t1 + 0.12) { const k = Math.min(1, Math.max(0, (ct - t.t) / (t.t1 - t.t))); x = t.x + (t.x2 - t.x) * k; y = t.y + (t.y2 - t.y) * k; on = true; a = 0.7; }
        } else { const d = ct - t.t; if (d >= -0.12 && d < 0.6) { on = true; a = d < 0 ? 0.6 : 0.6 * (1 - d / 0.6); sc = 0.8 + Math.max(0, d) * 1.4; } }
        mesh.material.opacity = on ? a : 0;
        mesh.scale.setScalar(sc);
        mesh.position.x = (x / ts.dw - 0.5) * ts.sw;
        mesh.position.y = (0.5 - y / ts.dh) * ts.sh;
      });
    });
    portrait.update(now, dt);
    wallpapers.forEach(m => { m.uniforms.uFade.value = REDUCED ? 1 : intro.fade; });
    updateCue();
    syncVideos();
    updateContact();
    renderer.render(scene, camera);
    requestAnimationFrame(frameLoop);
  }

  /* ================= HUD ================= */
  const hud = $('#hud');
  function hudHTML(i) {
    if (i === 0) return `
      <p class="hud__count"><b>00</b> / ${pad(N)}</p>
      <h1 class="hud__title hud__title--name">${esc(PR.name)}</h1>
      <p class="hud__meta"><i style="background:var(--text)"></i>${esc(PR.role)} · ${esc(PR.since)} · ${esc(PR.location)}</p>
      <p class="hud__lead">${esc(PR.intro)}</p>
      <div class="hud__actions"><button class="btn btn--solid" type="button" data-go="1">${L('Begin the walk')} ${ICON.arrow}</button><button class="btn" type="button" data-profile>${L('About me')}</button></div>`;
    if (i === LAST) return '';
    const p = PROJ[i - 1];
    return `
      <p class="hud__count"><b>${pad(i)}</b> / ${pad(N)}</p>
      <h2 class="hud__title">${esc(p.title)}</h2>
      <p class="hud__meta"><i style="background:${esc(p.accent)}"></i>${esc(p.kicker)} · ${esc(p.year)}</p>
      <div class="hud__actions">
        <button class="btn btn--solid" type="button" data-open="${i - 1}">${L('Enter the room')} ${ICON.arrow}</button>
        <a class="btn" href="project.html?p=${encodeURIComponent(p.id)}">${L('View the project')} ${ICON.out}</a>
      </div>`;
  }
  let hudTimer;
  function onStation() {
    hud.classList.add('is-out');
    clearTimeout(hudTimer);
    hudTimer = setTimeout(() => {
      hud.innerHTML = hudHTML(cur);
      hud.dataset.station = cur;
      hud.dataset.side = cur > 0 && cur < LAST && !PROJ[cur - 1].scene && side(cur) < 0 ? 'right' : 'left';
      hud.querySelectorAll('[data-go]').forEach(bindGo);
      hud.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openDetail(+b.dataset.open, 0, null)));
      hud.classList.remove('is-out');
    }, REDUCED ? 0 : 420);
    const acc = cur > 0 && cur < LAST ? PROJ[cur - 1].accent : '#ff5a1f';
    document.documentElement.style.setProperty('--accent', acc);
    gridMat.uniforms.uAccent.value.set(acc);
    document.body.classList.toggle('at-end', cur === LAST);
    if (cur > 0) $('#hint').classList.add('is-gone');
    history.replaceState(null, '', '#' + cur);
    if (cur !== lastCounted && window.gcCount) {
      lastCounted = cur;
      const room = cur === 0 ? 'Intro' : cur === LAST ? 'Contact' : PROJ[cur - 1].title;
      window.gcCount('/#' + cur, pad(cur) + ' · ' + room);
    }
  }
  let lastCounted = -1;
  function bindGo(el) {
    el.addEventListener('click', e => { e.preventDefault(); const v = el.dataset.go; go(v === 'last' ? LAST : +v); });
  }
  document.querySelectorAll('[data-go]').forEach(bindGo);

  /* ================= Contact (floating in the corridor, no background) ================= */
  const contact = $('#contact');
  $('#cMail').href = 'mailto:' + PR.email; $('#cMail').textContent = PR.email;
  $('#cTel').href = 'tel:' + PR.phoneRaw; $('#cTel').textContent = PR.phone;
  $('#cLoc').textContent = PR.location;
  function updateContact() {
    const d = camS[LAST] - cam.s; // 0 at the end
    const k = Math.max(0, Math.min(1, 1 - d / 9));
    const show = k > 0.01 && intro.done;
    if (contact.hidden === show) contact.hidden = !show;
    if (show) {
      const e = k * k * (3 - 2 * k);
      contact.style.opacity = e.toFixed(3);
      contact.style.transform = `translate(-50%, -50%) scale(${(0.55 + 0.45 * e).toFixed(4)})`;
      contact.style.pointerEvents = k > 0.95 ? 'auto' : 'none';
    }
  }

  /* ================= Picking ================= */
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hits, false)[0];
    return hit && hit.distance < 24 ? hit.object.userData.owner : null;
  }
  let hoverG = null;
  host.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && !REDUCED) { look.tx = (e.clientX / innerWidth - 0.5) * 2; look.ty = (e.clientY / innerHeight - 0.5) * 2; }
    const g = intro.done ? pick(e) : null;
    const overPortrait = intro.done && cur === 0 && !tween && portrait.pointer(ray);
    if (g !== hoverG) {
      if (hoverG) hoverG.scale.setScalar(1);
      hoverG = g;
      if (g && g.userData.station === cur) g.scale.setScalar(1.03);
    }
    host.style.cursor = g ? 'pointer' : overPortrait ? 'crosshair' : '';
  });
  host.addEventListener('pointerleave', () => portrait.leave());
  host.addEventListener('click', e => {
    if (!intro.done) { skipIntro(); return; }
    const g = pick(e);
    if (!g && cur === 0 && !tween && portrait.pointer(ray)) { portrait.sendPulse(portrait.mouse.x, portrait.mouse.y); setTimeout(openProfile, 260); return; }
    if (!g) return;
    const st = g.userData.station;
    if (st !== cur) { go(st); return; }
    if (st >= 1 && st <= N) openDetail(st - 1, g.userData.piece || 0, g);
  });
  /* "Click to open" cue: a small pill that sits just above the work hung in the current room */
  const cue = document.createElement('button');
  cue.type = 'button'; cue.className = 'wall-cue'; cue.tabIndex = -1;
  const touch = matchMedia('(hover: none)').matches;
  const CUE = {
    wall: `<span class="wall-cue__dot"></span>${L(touch ? 'Tap the work to open' : 'Click the work to open')} ${ICON.arrow}`,
    portrait: `<span class="wall-cue__dot"></span>${L(touch ? 'Tap the portrait for my profile' : 'Move to scatter · click for my profile')}`
  };
  let cueMode = '';
  document.body.appendChild(cue);
  cue.addEventListener('click', () => {
    if (cur === 0) { portrait.sendPulse(0, 0); setTimeout(openProfile, 260); return; }
    if (cur >= 1 && cur <= N) openDetail(cur - 1, 0);
  });
  function updateCue() {
    const atPortrait = cur === 0 && portrait.ready;
    const row = atPortrait ? [portrait.plane] : wallRows[cur];
    const show = row && row.length && !tween && intro.fade >= 1 && !open && profile.hidden && cur >= 0 && cur <= N;
    cue.classList.toggle('is-on', !!show);
    if (!show) return;
    const mode = atPortrait ? 'portrait' : 'wall';
    if (mode !== cueMode) { cueMode = mode; cue.innerHTML = CUE[mode]; }
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    row.forEach(g => { const q = screenRect(g); l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.left + q.width); b = Math.max(b, q.top + q.height); });
    const x = Math.max(90, Math.min(innerWidth - 90, (l + r) / 2));
    const above = (atPortrait ? innerWidth / innerHeight < 0.9 || b > innerHeight - 70 : true) && t > 96, y = above ? t - 12 : Math.min(innerHeight - 40, b + 12);
    cue.style.transform = `translate(${x}px, ${y}px) translate(-50%, ${above ? '-100%' : '0'})`;
  }
  function screenRect(g) {
    const box = new T.Box3().setFromObject(g), pts = [];
    for (let k = 0; k < 8; k++) pts.push(new T.Vector3(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).project(camera));
    const xs = pts.map(p => (p.x + 1) / 2 * innerWidth), ys = pts.map(p => (1 - p.y) / 2 * innerHeight);
    const l = Math.min(...xs), t = Math.min(...ys);
    return { left: l, top: t, width: Math.max(...xs) - l, height: Math.max(...ys) - t };
  }

  /* ================= Detail popup ================= */
  const detail = $('#detail'), dMedia = $('#dMedia'), dThumbs = $('#dThumbs'), dCopy = $('#dCopy');
  let open = null, lastFocus = null;
  function copyHTML(j) {
    const p = PROJ[j], i = j + 1, next = j < N - 1 ? PROJ[j + 1] : null;
    return `
      <p class="hud__count"><b>${pad(i)}</b> / ${pad(N)}</p>
      <h2 id="dTitle" class="detail__title">${esc(p.title)}</h2>
      <p class="hud__meta"><i style="background:${esc(p.accent)}"></i>${esc(p.kicker)}</p>
      <dl class="detail__meta">
        <div><dt>${L('Client')}</dt><dd>${esc(p.client)}</dd></div>
        <div><dt>${L('Year')}</dt><dd>${esc(p.year)}</dd></div>
        <div><dt>${L('Discipline')}</dt><dd>${p.tags.map(esc).join(', ')}</dd></div>
      </dl>
      ${p.keyMessage ? `<blockquote class="keymsg"><span class="keymsg__k">${L('Key message')}</span><p>${esc(p.keyMessage)}</p></blockquote>` : ''}
      <section class="detail__sec"><h3><span>01</span> ${L('The brief')}</h3><p>${esc(p.challenge)}</p></section>
      <section class="detail__sec"><h3><span>02</span> ${L('My approach — from message to idea')}</h3><p>${esc(p.approach)}</p></section>
      ${p.system ? `<section class="detail__sec"><h3><span>03</span> ${L('One idea, every touchpoint')}</h3>
        <dl class="tp">${p.system.map(x => `<div><dt>${esc(x.t)}</dt><dd>${esc(x.d)}</dd></div>`).join('')}</dl></section>` : ''}
      ${p.caseStudy ? `<section class="detail__sec"><h3><span>${p.system ? '04' : '03'}</span> ${L('What the data changed')}</h3>
        <div class="cs-ph">${p.caseStudy.phases.map(ph => `<div class="cs-ph__row"><div class="cs-ph__txt"><p class="cs-ph__tag">${esc(ph.tag)}</p><p>${esc(ph.stat)}</p>${ph.demo ? `<a class="cs-demo" href="${esc(ph.demo)}" target="_blank" rel="noopener">${L('Try the demo ↗')}</a>` : ''}</div>${ph.media ? `<div class="cs-ph__media">${ph.media.slice(0, 3).map(m => m.img ? `<img class="${m.ratio > 1 ? 'is-wide' : ''}" src="${url(m.img)}" alt="${esc(m.caption || ph.title)}" loading="lazy">` : `<video src="${url(m.src)}" muted loop autoplay playsinline aria-label="${esc(m.caption || ph.title)}"></video>`).join('')}</div>` : ''}</div>`).join('')}</div>
        ${p.caseStudy.resultsNote ? `<p class="cs-note">${esc(p.caseStudy.resultsNote)}</p>` : ''}<ul class="cs-res">${p.caseStudy.results.map(r => `<li><b>${esc(r.n)}</b><span>${esc(r.t)}</span></li>`).join('')}</ul></section>` : ''}
      <section class="detail__sec"><h3><span>${String(3 + (p.system ? 1 : 0) + (p.caseStudy ? 1 : 0)).padStart(2, '0')}</span> ${L('Role')}</h3>${p.role ? `<p>${esc(p.role)}</p>` : ''}
        <ul class="detail__list">${p.deliverables.map(d => `<li>${esc(d)}</li>`).join('')}</ul></section>
      <div class="detail__actions"><a class="btn btn--solid" href="project.html?p=${encodeURIComponent(p.id)}">${L('View the project')} ${ICON.out}</a>${(p.links || []).map(l => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${ICON.out}</a>`).join('')}</div>
      <button class="detail__next" type="button" data-next>
        <span>${next ? L('Next piece — ') + pad(i + 1) : L('End of the walk')}</span>
        <span class="detail__next-t">${esc(next ? next.title : L('Contact'))} ${ICON.arrow}</span>
      </button>`;
  }
  function showPiece(j, k) {
    const p = PROJ[j];
    setVideos(dMedia, false);
    const pc = pieces(p);
    dMedia.innerHTML = renderPiece(pc[k], p.title);
    dMedia.dataset.type = pc[k].type;
    bindTouches(dMedia); setVideos(dMedia, true);
    dThumbs.innerHTML = pc.length > 1 ? pc.map((w, n) => `<button type="button" data-k="${n}" aria-label="${L('Show piece ')}${n + 1}" aria-pressed="${n === k}">${pad(n + 1)}</button>`).join('') : '';
    dThumbs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { open.k = +b.dataset.k; showPiece(j, open.k); }));
  }
  const pieces = p => p.wall.concat(p.wall2 || []);
  function openDetail(j, k, group) {
    lastFocus = document.activeElement;
    if (!group) group = (stationGroups[j + 1] || [])[0] || null;
    open = { j, k: Math.min(k, pieces(PROJ[j]).length - 1), group };
    detail.hidden = false;
    dCopy.innerHTML = copyHTML(j); dCopy.scrollTop = 0; bindNext();
    showPiece(j, open.k);
    videos.forEach(e => { if (!e.el.paused) e.el.pause(); }); activeStation = -2;
    document.body.classList.add('detail-open');
    requestAnimationFrame(() => {
      detail.classList.add('is-open');
      peel(group, true);
      $('.detail__close').focus({ preventScroll: true });
    });
  }
  function peel(group, opening) {
    const dev = dMedia.firstElementChild;
    if (!dev || !group || REDUCED) return;
    const a = screenRect(group), b = dev.getBoundingClientRect();
    if (!a.width || !b.width || a.width > innerWidth * 2) return;
    const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const sc = Math.max(0.05, Math.min(a.width / b.width, a.height / b.height));
    const ry = side(open.j + 1) < 0 ? 50 : -50;
    const fromT = `translate(${dx}px, ${dy}px) perspective(1400px) rotateY(${ry}deg) scale(${sc})`;
    group.visible = !opening ? group.visible : false;
    if (opening) {
      dev.style.transition = 'none'; dev.style.transform = fromT; dev.getBoundingClientRect();
      dev.style.transition = 'transform 1s cubic-bezier(.16,1,.3,1)'; dev.style.transform = '';
    } else {
      dev.style.transition = 'transform .6s cubic-bezier(.65,0,.35,1)'; dev.style.transform = fromT;
    }
  }
  function closeDetail() {
    if (!open) return;
    const { group, j } = open;
    if (cur === j + 1 && group) peel(group, false);
    detail.classList.remove('is-open'); detail.classList.add('is-closing');
    setTimeout(() => {
      detail.hidden = true; detail.classList.remove('is-closing');
      setVideos(dMedia, false); dMedia.innerHTML = '';
      stationGroups.forEach(gs => gs && gs.forEach(g => (g.visible = true)));
      document.body.classList.remove('detail-open');
      activeStation = -2;
      (lastFocus && lastFocus.isConnected ? lastFocus : hud).focus({ preventScroll: true });
    }, REDUCED ? 0 : 620);
    open = null;
  }
  function bindNext() {
    dCopy.querySelector('[data-next]').addEventListener('click', () => {
      const j = open.j;
      if (j === N - 1) { closeDetail(); setTimeout(() => go(LAST), 300); return; }
      stationGroups.forEach(gs => gs && gs.forEach(g => (g.visible = true)));
      go(j + 2);
      detail.classList.add('is-swapping');
      setTimeout(() => {
        open = { j: j + 1, k: 0, group: (stationGroups[j + 2] || [])[0] || null };
        if (open.group) open.group.visible = false;
        dCopy.innerHTML = copyHTML(j + 1); dCopy.scrollTop = 0; bindNext();
        showPiece(j + 1, 0);
        detail.classList.remove('is-swapping');
      }, REDUCED ? 0 : 380);
    });
  }
  detail.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDetail(); });

  /* ================= Index ================= */
  const indexPanel = $('#indexPanel');
  $('#indexList').innerHTML = PROJ.map((p, j) => `
    <li><button type="button" data-k="${j + 1}"><span class="index-list__n">${pad(j + 1)}</span><span class="index-list__t">${esc(p.title)}</span><span class="index-list__k"><i style="background:${esc(p.accent)}"></i>${esc(p.kicker)}</span></button></li>`).join('');
  $('#indexList').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { closeIndex(); go(+b.dataset.k); }));
  function openIndex() { lastFocus = document.activeElement; indexPanel.hidden = false; requestAnimationFrame(() => indexPanel.classList.add('is-open')); indexPanel.querySelector('.index-list button').focus(); }
  function closeIndex() { indexPanel.classList.remove('is-open'); setTimeout(() => { indexPanel.hidden = true; }, 300); lastFocus && lastFocus.focus && lastFocus.focus(); }
  $('#openIndex').addEventListener('click', openIndex);

  /* ================= Profile drawer (from the portrait) ================= */
  const profile = $('#profile'), pfBody = $('#pfBody');
  pfBody.innerHTML = `
    <p class="eyebrow"><b>00</b> — ${L('About')}</p>
    <h2 class="pf__name" id="pfName">${esc(PR.name)}</h2>
    <p class="pf__head">${esc(PR.headline || PR.role)}</p>
    <p class="pf__bio">${esc(PR.bio || PR.intro)}</p>
    <section class="pf__sec"><h3>${L('Experience')} <span>${L('Where I’ve worked')}</span></h3>
      ${(PR.experience || []).map(j => `
        <div class="pf__job">
          <div class="pf__job-top"><h4 class="pf__co">${esc(j.company)}</h4><span class="pf__dates">${esc(j.dates)}</span></div>
          <p class="pf__role">${esc(j.role)}${j.tag ? ` <span class="pf__tag">${esc(j.tag)}</span>` : ''}</p>
          ${j.intro ? `<p class="pf__intro">${esc(j.intro)}</p>` : ''}
          ${j.groups.map(g => `<div class="pf__group">${g.h ? `<h4>${esc(g.h)}</h4>` : ''}<ul>${g.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}
        </div>`).join('')}
    </section>
    ${PR.leadership ? `<section class="pf__sec"><h3>Leadership <span>&amp; collaboration</span></h3><div class="pf__group"><ul>${PR.leadership.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></section>` : ''}
    ${PR.education ? `<section class="pf__sec"><h3>${L('Education')}</h3>
      ${PR.education.map(e => `
        <div class="pf__job">
          <div class="pf__job-top"><h4 class="pf__co">${esc(e.school)}</h4><span class="pf__dates">${esc(e.dates)}</span></div>
          <p class="pf__role">${esc(e.course)}${e.note ? ` <span class="pf__tag">${esc(e.note)}</span>` : ''}</p>
        </div>`).join('')}
    </section>` : ''}
    ${PR.skills ? `<section class="pf__sec"><h3>${L('Skills')}</h3><ul class="pf__chips">${PR.skills.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
    <section class="pf__sec"><h3>${L('Toolkit')}</h3><ul class="pf__chips">${(PR.toolkit || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>
    ${PR.brands ? `<section class="pf__sec"><h3>Brands <span>I’ve designed for</span></h3><p class="pf__brands">${PR.brands.map(esc).join(' · ')}</p></section>` : ''}
    <section class="pf__sec"><h3>${L('Contact')}</h3>
      <ul class="pf__contact"><li><a href="mailto:${esc(PR.email)}">${esc(PR.email)}</a></li><li><a href="tel:${esc(PR.phoneRaw)}">${esc(PR.phone)}</a></li><li>${esc(PR.location)}</li></ul>
      ${PR.status ? `<p class="pf__status">${esc(PR.status)}</p>` : ''}
    </section>
    <div class="detail__actions"><button class="btn btn--solid" type="button" data-pf-walk>${L('Begin the walk')} ${ICON.arrow}</button></div>`;
  function openProfile() {
    if (!profile.hidden) return;
    lastFocus = document.activeElement; profile.hidden = false; pfBody.scrollTop = 0;
    document.body.classList.add('profile-open');
    requestAnimationFrame(() => profile.classList.add('is-open'));
    profile.querySelector('.profile__close').focus({ preventScroll: true });
  }
  function closeProfile(then) {
    profile.classList.remove('is-open'); document.body.classList.remove('profile-open');
    setTimeout(() => { profile.hidden = true; if (then) then(); }, 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  profile.addEventListener('click', e => {
    if (e.target.closest('[data-close-profile]')) closeProfile();
    else if (e.target.closest('[data-pf-walk]')) closeProfile(() => go(1));
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-profile]')) openProfile(); });
  indexPanel.addEventListener('click', e => { if (e.target === indexPanel || e.target.closest('[data-close-index]')) closeIndex(); });


  /* ================= Input ================= */
  const busy = () => tween != null || performance.now() < lockUntil;
  const modal = () => !detail.hidden || !indexPanel.hidden || !profile.hidden;
  let acc = 0, lastWheel = 0;
  addEventListener('wheel', e => {
    if (modal()) return;
    e.preventDefault();
    if (!intro.done) { skipIntro(); return; }
    const now = performance.now();
    if (now - lastWheel > 220) acc = 0;
    lastWheel = now;
    if (busy()) { lockUntil = Math.max(lockUntil, now + 120); return; }
    acc += e.deltaY + e.deltaX * 0.5;
    if (Math.abs(acc) > 28) { go(cur + Math.sign(acc)); acc = 0; }
  }, { passive: false });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!detail.hidden) closeDetail(); else if (!indexPanel.hidden) closeIndex(); else if (!profile.hidden) closeProfile(); return; }
    if (modal()) { if (e.key === 'Tab') trapFocus(e); return; }
    if (!intro.done) { skipIntro(); }
    const t = e.target;
    if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key) || (e.key === ' ' && t.tagName !== 'BUTTON' && t.tagName !== 'A')) { e.preventDefault(); if (!busy()) go(cur + 1); }
    else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); if (!busy()) go(cur - 1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(LAST);
  });
  function trapFocus(e) {
    const root = !detail.hidden ? detail : !indexPanel.hidden ? indexPanel : profile;
    const f = [...root.querySelectorAll('button, a[href]')].filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  }
  let ty0 = null, tx0 = null;
  addEventListener('touchstart', e => { if (modal()) return; ty0 = e.touches[0].clientY; tx0 = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchmove', e => { if (!modal() && ty0 != null) e.preventDefault(); }, { passive: false });
  addEventListener('touchend', e => {
    if (ty0 == null || modal()) return;
    const dy = ty0 - e.changedTouches[0].clientY, dx = tx0 - e.changedTouches[0].clientX; ty0 = null;
    const d = Math.abs(dy) > Math.abs(dx) ? dy : dx;
    if (!intro.done) { if (Math.abs(d) > 20) skipIntro(); return; }
    if (Math.abs(d) > 45 && !busy()) go(cur + Math.sign(d));
  });
  addEventListener('hashchange', () => { const h = parseInt(location.hash.slice(1), 10); if (!isNaN(h) && h !== cur) go(h); });

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 78 : 62;
    P_layout();
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);

  /* ================= Init ================= */
  resize();
  const start = parseInt((location.hash || '').slice(1), 10);
  cur = -1;
  go(isNaN(start) ? 0 : Math.max(0, Math.min(LAST, start)), true);
  requestAnimationFrame(frameLoop);
})();

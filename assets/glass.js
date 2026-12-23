// The hero is a dusty pane: "اغسلني" is finger-written on it, and the visitor wipes it clean.
(() => {
  const hero = document.getElementById('top'), pane = document.getElementById('dust'), ctx = pane.getContext('2d');
  const hint = document.getElementById('hint'), payoff = document.getElementById('payoff');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const WORD = 'اغسلني', CLEAN_AT = .5, COLS = 24, ROWS = 16;
  const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let W = 0, H = 0, K = 1, brush = null, cloth = 0, grid = null, dusty = 0, wiped = 0, last = null, started = false;

  /* a strip of microfibre: uneven columns leave streaks along the direction of travel */
  function makeBrush(w) {
    const c = document.createElement('canvas'), h = 40; c.width = w * K; c.height = h * K;
    const g = c.getContext('2d'); g.scale(K, K);
    for (let x = 0, a = .8; x < w; x += 1.5) {
      a = clamp(a + rand(-.2, .2), .22, .95);
      const edge = clamp(Math.min(x, w - x) / 14, 0, 1);
      g.fillStyle = `rgba(0,0,0,${(a * edge).toFixed(3)})`; g.fillRect(x, rand(0, 9), 1.7, h - 14);
    }
    return c;
  }
  function wipe(x0, y0, x1, y1, count = true) {
    const d = Math.hypot(x1 - x0, y1 - y0); if (d < 1) return;
    const n = Math.ceil(d / 7), turn = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 1; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.drawImage(brush, -cloth / 2, -20, cloth, 40); ctx.restore();
      if (count) mark(x, y);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function mark(x, y) {
    const r = cloth * .42, cw = W / COLS, ch = H / ROWS;
    for (let c = Math.floor((x - r) / cw); c <= (x + r) / cw; c++) for (let q = Math.floor((y - r) / ch); q <= (y + r) / ch; q++) {
      const k = q * COLS + c;
      if (c >= 0 && c < COLS && q >= 0 && q < ROWS && grid[k] === 1) { grid[k] = 2; wiped++; }
    }
    if (wiped / dusty > CLEAN_AT) finish();
  }

  function grain() {
    const c = document.createElement('canvas'), s = 240; c.width = c.height = s;
    const g = c.getContext('2d'), img = g.createImageData(s, s), p = img.data;
    for (let i = 0; i < p.length; i += 4) { const lightSpeck = Math.random() > .5; p[i] = lightSpeck ? 255 : 88; p[i + 1] = lightSpeck ? 242 : 62; p[i + 2] = lightSpeck ? 218 : 38; p[i + 3] = Math.random() ** 3 * 70; }
    g.putImageData(img, 0, 0); return c;
  }
  function settle() {
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    const base = ctx.createLinearGradient(0, 0, W * .3, H); base.addColorStop(0, '#CDB38F'); base.addColorStop(.5, '#D8C3A2'); base.addColorStop(1, '#BE9F78');
    ctx.globalAlpha = .91; ctx.fillStyle = base; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    const big = Math.max(W, H);
    for (let i = 0; i < 46; i++) { // the film is thicker in some places, thinner in others
      const x = rand(0, W), y = rand(0, H), r = rand(.07, .32) * big, thin = i % 3 === 0, g = ctx.createRadialGradient(x, y, 0, x, y, r), tone = thin ? '0,0,0' : i % 2 ? '255,241,217' : '122,88,54';
      ctx.globalCompositeOperation = thin ? 'destination-out' : 'source-atop';
      g.addColorStop(0, `rgba(${tone},${rand(.06, .17)})`); g.addColorStop(1, `rgba(${tone},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < W / 44; i++) { // where drops ran down
      const x = rand(0, W), y = rand(-.1, .8) * H, l = rand(.06, .34) * H, w = rand(1.5, 5), g = ctx.createLinearGradient(0, y, 0, y + l);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.85, `rgba(0,0,0,${rand(.05, .2)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(x, y, w, l);
    }
    ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = ctx.createPattern(grain(), 'repeat'); ctx.fillRect(0, 0, W, H);
    for (let i = 0, n = W * H / 2600; i < n; i++) { // dried spots
      const x = rand(0, W), y = rand(0, H), r = .8 + rand(0, 1) ** 6 * 9;
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgba(0,0,0,${rand(.03, .17)})`; ctx.beginPath(); ctx.ellipse(x, y, r, r * rand(.85, 1.2), 0, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = `rgba(112,82,50,${rand(.06, .24)})`; ctx.lineWidth = rand(.5, 1.2); ctx.stroke();
    }
  }
  /* the word as one finger leaves it: never quite level, with the dust it pushed lying along both sides */
  function trace(size, paint) {
    const c = document.createElement('canvas'), out = document.createElement('canvas'); c.width = out.width = Math.ceil(W * K); c.height = out.height = Math.ceil(size * 2 * K);
    const g = c.getContext('2d'), o = out.getContext('2d'); g.scale(K, K); g.translate(W / 2, size); hand(g, size);
    const m = g.measureText(WORD); g.translate(0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); paint(g);
    for (let x = 0; x < c.width; x += 2) { const t = x / K / size; o.drawImage(c, x, 0, 2, c.height, x, K * size * (Math.sin(t * 3.2) * .026 + Math.sin(t * 7.5 + 2) * .011), 2, c.height); }
    return out;
  }
  const hand = (g, size) => { g.font = `200 ${size}px "Playpen Sans Arabic", "Almarai", sans-serif`; g.textAlign = 'center'; g.direction = 'rtl'; g.lineJoin = g.lineCap = 'round'; };
  function write() {
    const narrow = W < 860, top = 104, room = document.querySelector('.hero-copy').offsetTop - cloth * .42 - top;
    ctx.save(); hand(ctx, 100); const m = ctx.measureText(WORD), tall = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100, wide = m.width / 100;
    const size = Math.min(W * (narrow ? .9 : .62) / wide, room * .93 / (tall + wide * .06)), finger = size * .06;
    ctx.translate(W * (narrow ? .5 : .48), top + room * .5); ctx.rotate(-.06);
    const put = layer => ctx.drawImage(layer, -W / 2, -size, W, size * 2);
    put(trace(size, g => {
      for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(92,62,33,.06)'; g.lineWidth = finger * (1.2 + i * .36); g.strokeText(WORD, size * .009, size * .016); }
      g.strokeStyle = 'rgba(255,244,222,.24)'; g.lineWidth = finger * 1.45; g.strokeText(WORD, -size * .005, -size * .007);
    }));
    ctx.globalCompositeOperation = 'destination-out';
    put(trace(size, g => {
      for (let i = 0; i < 12; i++) { // loose passes keep the edge soft and leave a little film behind
        g.globalAlpha = .27; g.lineWidth = finger * rand(.7, 1.15); const x = rand(-1, 1) * size * .006, y = rand(-1, 1) * size * .006;
        g.strokeText(WORD, x, y); g.fillText(WORD, x, y);
      }
    }));
    ctx.restore(); ctx.globalCompositeOperation = 'source-over';
  }
  /* someone already wiped where the menu and the headline sit, so both stay readable */
  function clearForCopy() {
    const narrow = W < 860, lane = cloth * .66, copyTop = document.querySelector('.hero-copy').offsetTop;
    const pass = (y, from, to, loose = 0) => {
      for (let i = 0; i < 4; i++) {
        let px = from, py = y + rand(-6, 6); const end = to + (i ? rand(-loose, loose * .3) : 0);
        for (let t = 1; t <= 8; t++) { const x = from + (end - from) * t / 8, ny = y + Math.sin(t * .8) * 7 + rand(-3, 3); wipe(px, py, x, ny, false); px = x; py = ny; }
      }
    };
    pass(26, W + 60, -60);
    for (let y = H + lane * .2; y > copyTop - lane * .1; y -= lane) pass(y, -70, narrow ? W + 70 : W * .52 + rand(-10, 170), 120);
    for (let q = 0; q < ROWS; q++) for (let c = 0; c < COLS; c++) {
      const x = (c + .5) * W / COLS, y = (q + .5) * H / ROWS, copy = y > copyTop - lane * .5 && (narrow || x < W * .54);
      grid[q * COLS + c] = y > 70 && !copy ? 1 : 0;
    }
    dusty = grid.reduce((s, v) => s + (v === 1), 0);
  }

  function lay() {
    W = hero.clientWidth; H = hero.clientHeight; K = Math.min(devicePixelRatio || 1, 1.75);
    pane.width = W * K; pane.height = H * K; ctx.setTransform(K, 0, 0, K, 0, 0);
    cloth = clamp(W * .13, 86, 190); brush = makeBrush(cloth); grid = new Uint8Array(COLS * ROWS); wiped = 0; last = null;
    hero.style.setProperty('--copy', document.querySelector('.hero-copy').offsetTop + 'px');
    settle(); write(); clearForCopy();
    hero.classList.remove('clean'); payoff.textContent = '';
    hint.textContent = mouse ? 'امسح الغبار بالماوس' : 'امسح الغبار بإصبعك';
  }
  function finish() {
    if (hero.classList.contains('clean')) return;
    hero.classList.add('clean'); payoff.textContent = 'كذا أحسن.'; hint.textContent = 'رجّع الغبار';
  }
  /* one swipe by itself, so people see that the glass can be wiped */
  function show(path, ms, then) {
    const t0 = performance.now(); let p = path(0);
    (function step(now) {
      const t = clamp((now - t0) / ms, 0, 1), q = path(t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
      if (started && !then) return;
      wipe(p[0], p[1], q[0], q[1], !!then); p = q;
      if (t < 1 && !hero.classList.contains('clean')) requestAnimationFrame(step); else if (then) then();
    })(t0);
  }

  const at = e => { const r = pane.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  pane.addEventListener('pointerdown', e => { last = at(e); });
  pane.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && !e.buttons && !last) return;
    const p = at(e); if (last) { started = true; wipe(...last, ...p); } last = p;
  });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(n => pane.addEventListener(n, e => { if (n === 'pointerleave' || e.pointerType !== 'mouse') last = null; }));
  hint.addEventListener('click', () => {
    if (hero.classList.contains('clean')) { lay(); return; }
    started = true; if (calm) { finish(); return; }
    show(t => [W * (.5 + .52 * Math.sin(t * 22)), 70 + (H - 70) * t], 1500, finish);
  });

  let seenW = 0, timer = 0;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (hero.clientWidth !== seenW && !hero.classList.contains('clean')) { seenW = hero.clientWidth; lay(); } }, 180); });
  const font = document.fonts ? Promise.race([document.fonts.load('200 80px "Playpen Sans Arabic"', WORD), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
  Promise.all([font, document.fonts ? document.fonts.load('400 40px Rakkas', WORD) : 0]).catch(() => {}).then(() => {
    seenW = hero.clientWidth; lay(); hero.classList.add('ready');
    if (!calm) setTimeout(() => { if (!started && scrollY < H * .4) show(t => [W * (.99 - (W < 860 ? .5 : .27) * t), H * ((W < 860 ? .51 : .75) + .03 * Math.sin(t * 3))], 850); }, 1500);
  });
})();

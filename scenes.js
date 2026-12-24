// One drawing per story. Each entry is set up with (width, height, pixelRatio, still)
// and returns draw(context, seconds, pointer). `made` collects the working canvases so that
// site.js can free them when a scene is far off screen.
const SCENES = (() => {
const TAU = Math.PI * 2;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const made = [];
const sheet = (w, h, d) => { const v = document.createElement('canvas'); made.push(v); v.width = Math.max(1, w * d); v.height = Math.max(1, h * d); const c = v.getContext('2d'); c.scale(d, d); return [v, c]; };
const disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
const line = (c, pts, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
const poly = (c, pts, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
// Printed dots that shrink towards one side: the texture shared by all scenes
const dots = (c, x, y, w, h, step, col, f) => { c.fillStyle = col; c.beginPath(); let row = 0; for (let j = y; j < y + h; j += step * .5, row++) for (let i = x + (row % 2) * step / 2; i < x + w; i += step) { const r = f(i, j) * step * .5; if (r > .3) { c.moveTo(i + r, j); c.arc(i, j, r, 0, TAU); } } c.fill(); };
// Where the picture sits: right of centre on wide screens, upper middle on phones
const spot = (W, H) => W > 760 ? { x:W * .66, y:H * .4, r:Math.min(W * .27, H * .34) } : { x:W * .52, y:H * .29, r:Math.min(W * .4, H * .2) };

/* A march of people carrying instruments where placards would be */
function march(W, H, d) {
  const [bg, b] = sheet(W, H, d), wide = W > 760;
  const sx = wide ? W * .7 : W * .56, sy = wide ? H * .56 : H * .72, sr = wide ? Math.min(W * .3, H * .5) : W * .46;
  dots(b, 0, 0, W, H, 13, '#f0430c', (x, y) => Math.max(0, (y / H - .25)) * .9);
  disc(b, sx, sy, sr, '#ffd02e');
  b.save(); b.beginPath(); b.arc(sx, sy, sr, 0, TAU); b.clip();
  dots(b, sx - sr, sy - sr, sr * 2, sr * 2, 11, '#ff8a1c', (x, y) => Math.max(0, (y - sy) / sr + .1) * 1.05); b.restore();
  const n = Math.max(7, Math.round(W / 105)), ink = '#1b0f14', tops = ['bucket','phone','drone','pill','dish','vial','lens','drop'];
  const R = rng(77), P = Array.from({ length:n }, (_, i) => ({ x:(i + .5) / n * W + (R() - .5) * 26, s:.85 + R() * .3, k:tops[i % 8], q:R() * TAU, l:R() * .5 + 1.15, tilt:(R() - .5) * .16 }));
  const u = wide ? Math.min(H * (H < 780 ? .088 : .108), 120) : Math.min(H * .088, 84);
  function tool(c, k, s, t) {
    const y = '#fff3d6';
    if (k === 'bucket') { poly(c, [[-.3*s,-.6*s],[.3*s,-.6*s],[.22*s,0],[-.22*s,0]], ink); c.strokeStyle = ink; c.lineWidth = s*.05; c.beginPath(); c.arc(0,-.6*s,.29*s,Math.PI,0); c.stroke(); disc(c,0,-.3*s,.12*s,'#dce319'); }
    if (k === 'phone') { c.fillStyle = ink; c.beginPath(); c.roundRect(-.2*s,-.72*s,.4*s,.72*s,.06*s); c.fill(); c.fillStyle = '#19c08a'; c.fillRect(-.15*s,-.62*s,.3*s,.46*s); disc(c,0,-.42*s,.07*s,ink); }
    if (k === 'drone') { line(c,[[-.45*s,-.35*s],[.45*s,-.35*s]],.06*s,ink); c.fillStyle = ink; c.beginPath(); c.roundRect(-.17*s,-.42*s,.34*s,.22*s,.07*s); c.fill(); for (const q of [-.45,.45]) { line(c,[[q*s,-.35*s],[q*s,-.47*s]],.05*s,ink); c.fillStyle = ink; c.beginPath(); c.ellipse(q*s,-.48*s,.26*s*Math.abs(Math.cos(t*13))+.03*s,.025*s,0,0,TAU); c.fill(); } disc(c,0,-.2*s,.06*s,'#e0147f'); }
    if (k === 'pill') { c.save(); c.translate(0,-.35*s); c.rotate(.7); c.fillStyle = ink; c.beginPath(); c.roundRect(-.16*s,-.36*s,.32*s,.72*s,.16*s); c.fill(); c.fillStyle = y; c.beginPath(); c.roundRect(-.11*s,-.31*s,.22*s,.31*s,[.11*s,.11*s,0,0]); c.fill(); c.restore(); }
    if (k === 'dish') { c.fillStyle = ink; c.beginPath(); c.arc(0,-.35*s,.36*s,.35,.35+Math.PI); c.fill(); line(c,[[0,-.35*s],[.22*s,-.72*s]],.045*s,ink); disc(c,.22*s,-.72*s,.07*s,'#1546d8'); }
    if (k === 'vial') { c.fillStyle = ink; c.beginPath(); c.roundRect(-.14*s,-.75*s,.28*s,.75*s,[0,0,.14*s,.14*s]); c.fill(); c.fillRect(-.2*s,-.8*s,.4*s,.09*s); c.fillStyle = '#e0147f'; c.beginPath(); c.roundRect(-.09*s,-.42*s,.18*s,.37*s,[0,0,.09*s,.09*s]); c.fill(); }
    if (k === 'lens') { c.strokeStyle = ink; c.lineWidth = .09*s; c.beginPath(); c.arc(0,-.4*s,.29*s,0,TAU); c.stroke(); disc(c,0,-.4*s,.24*s,'#8fd6f2'); }
    if (k === 'drop') { c.fillStyle = '#c40d2c'; c.beginPath(); c.moveTo(0,-.8*s); c.bezierCurveTo(.12*s,-.55*s,.3*s,-.42*s,.3*s,-.25*s); c.arc(0,-.25*s,.3*s,0,Math.PI); c.bezierCurveTo(-.3*s,-.42*s,-.12*s,-.55*s,0,-.8*s); c.fill(); }
  }
  function person(c, o, t, p) {
    o.up = (o.up || 0) + ((p.on ? Math.max(0, 1 - Math.abs(p.x - o.x) / 190) : 0) - (o.up || 0)) * .12;
    const s = u * o.s * (1 + o.up * .16), step = Math.sin(t * 2.6 + o.q), x = o.x, y = H * .97 + Math.abs(step) * -5;
    const lean = o.tilt + step * .025 + (p.on ? Math.max(-1, Math.min(1, (p.x - x) / 260)) * .2 : 0), top = -s * (1 + o.l + o.up * .25), hx = s * .2;
    c.save(); c.translate(x, y);
    line(c, [[-.1*s,-.7*s],[(-.12-.12*step)*s,.2*s]], .15*s, ink); line(c, [[.08*s,-.7*s],[(.1+.12*step)*s,.2*s]], .15*s, ink);
    c.fillStyle = ink; c.beginPath(); c.moveTo(-.21*s,-1.25*s); c.quadraticCurveTo(0,-1.42*s,.21*s,-1.25*s); c.lineTo(.24*s,-.5*s); c.lineTo(-.24*s,-.5*s); c.fill();
    disc(c, 0, -1.6*s, .17*s, ink);
    if (o.k === 'drone') { // the drone flies free; its pilot holds the controller
      const cy = -.98*s; c.save(); c.translate(.12*s + Math.sin(t * .7 + o.q) * s * .35 + (p.on ? (p.x - x) * .12 : 0), top - .95*s + Math.sin(t * 1.3 + o.q) * s * .14); c.rotate(Math.cos(t * .7 + o.q) * .09); tool(c, 'drone', s * 1.25, t + o.q); c.restore();
      line(c, [[.16*s,-1.2*s],[.42*s,-1.0*s],[.3*s,cy]], .1*s, ink); line(c, [[-.15*s,-1.2*s],[-.16*s,-.92*s],[.1*s,cy]], .1*s, ink);
      line(c, [[.32*s,cy - .05*s],[.4*s,cy - .34*s]], .035*s, ink); c.fillStyle = '#fff3d6'; c.strokeStyle = ink; c.lineWidth = .04*s; c.beginPath(); c.roundRect(.03*s, cy - .1*s, .36*s, .19*s, .05*s); c.fill(); c.stroke(); disc(c, .12*s, cy, .035*s, ink); disc(c, .3*s, cy, .035*s, '#e0147f');
      c.restore(); return;
    }
    c.save(); c.translate(hx, -1.0*s); c.rotate(lean); line(c, [[0,.3*s],[0,top]], .05*s, ink); c.translate(0, top); tool(c, o.k, s * .95, t + o.q); c.restore();
    line(c, [[.15*s,-1.2*s],[.36*s,-.98*s],[hx - Math.sin(lean)*-.3*s,-1.3*s]], .1*s, ink); line(c, [[-.15*s,-1.2*s],[-.2*s,-.9*s],[hx,-.88*s]], .1*s, ink);
    c.restore();
  }
  return (c, t, p) => { c.drawImage(bg, 0, 0, W, H); P.forEach(o => person(c, o, t, p)); c.fillStyle = ink; c.fillRect(0, H * .975, W, H); };
}

/* Stacks blow smoke; the bucket pulls it in and the bag swells */
function sniff(W, H, d) {
  const S = W > 760 ? { x:W * .66, y:H * .36, r:Math.min(W * .2, H * .25) } : spot(W, H), r = S.r, ink = '#17170c', [bg, b] = sheet(W, H, d), R = rng(9);
  dots(b, 0, 0, W, H, 14, '#c3c800', (x, y) => Math.max(0, .75 - y / H) * .9);
  const base = S.y + r * .95, bx = S.x - r * .72, by = base, bw = r * .5, bh = r * 1.0;
  const stacks = [[S.x + r * .35, .95], [S.x + r * .75, 1.3], [S.x + r * 1.1, .75]];
  stacks.forEach(([x, h]) => { const w = r * .13; poly(b, [[x - w, base], [x - w * .62, base - r * h], [x + w * .62, base - r * h], [x + w, base]], ink); b.fillStyle = '#dce319'; b.fillRect(x - w * .7, base - r * h * .88, w * 1.4, r * .07); });
  b.fillStyle = ink; b.fillRect(S.x + r * .12, base - r * .32, r * 1.25, r * .32);
  for (let i = 0; i < 3; i++) { b.beginPath(); b.arc(S.x + r * (.3 + i * .4), base - r * .32, r * .15, Math.PI, 0); b.fill(); }
  b.fillRect(0, base, W, 5);
  let fill = .35, work = 0, ph = 0, lt = 0; const Q = Array.from({ length:190 }, () => ({ l:R(), k:R(), q:R() * TAU, s:R() }));
  return (c, t, p) => {
    c.drawImage(bg, 0, 0, W, H);
    work += (Math.min(1, p.v / 9) - work) * .08; ph += (t - lt) * (2 + work * 12); lt = t;
    const pull = Math.max(work, .45 + .35 * Math.sin(t * .8));
    fill += (.35 + .15 * Math.sin(t * .8) + work * .65 - fill) * .04;
    const mx = bx, my = by - bh * 1.38;
    for (const q of Q) {
      const l = (q.l + t * (.07 + .05 * q.s)) % 1, st = stacks[(q.k * 3) | 0], x0 = st[0], y0 = base - r * st[1];
      const fx = x0 - l * r * (1.1 + q.s) + Math.sin(l * 9 + q.q) * r * .1, fy = y0 - Math.sin(l * 2.3) * r * (.25 + q.s * .5);
      const g = q.s < .62 ? Math.pow(l, 2.4) * Math.min(1, pull + .35) : 0;
      const x = fx + (mx - fx) * g, y = fy + (my - fy) * g;
      q.dx = (q.dx || 0) * .93; q.dy = (q.dy || 0) * .93;
      if (p.on) { const ax = x + q.dx - p.x, ay = y + q.dy - p.y, m = Math.hypot(ax, ay) + 1, z = r * .75; if (m < z) { q.dx += ax / m * (1 - m / z) * r * .06; q.dy += ay / m * (1 - m / z) * r * .06; } }
      disc(c, x + q.dx, y + q.dy, r * (.035 + .13 * Math.sin(l * Math.PI)) * (1 - g * .8), q.k > .5 ? ink : '#6f7300');
    }
    // bag inside a cut-away bucket
    c.fillStyle = '#fffbe0'; c.strokeStyle = ink; c.lineWidth = r * .045; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(bx - bw, by - bh); c.lineTo(bx + bw, by - bh); c.lineTo(bx + bw * .78, by); c.lineTo(bx - bw * .78, by); c.closePath(); c.fill(); c.stroke();
    const bag = .25 + fill * .62; c.fillStyle = ink; c.beginPath(); c.ellipse(bx, by - bh * .48, bw * .8 * bag, bh * .42 * Math.sqrt(bag), 0, 0, TAU); c.fill();
    c.save(); c.clip(); dots(c, bx - bw, by - bh, bw * 2, bh, 9, '#dce319', (x, y) => .35 + .35 * Math.sin(x * .05 + t * 2 + y * .04)); c.restore();
    line(c, [[bx, by - bh * .85], [bx, my]], r * .07, ink); poly(c, [[bx - r * .17, my - r * .06], [bx + r * .17, my - r * .06], [bx + r * .04, my + r * .09], [bx - r * .04, my + r * .09]], ink);
    c.fillStyle = ink; c.beginPath(); c.roundRect(bx - bw * 1.12, by - bh * 1.1, bw * 2.24, bh * .13, 4); c.fill();
    // hand pump
    const k = Math.sin(ph) * r * .07, px = bx - bw * 1.45;
    if (px > r * .1) { line(c, [[bx - bw * .92, by - bh * .7], [px, by - bh * .7], [px, by - bh * .5]], r * .04, ink); c.fillStyle = ink; c.fillRect(px - r * .07, by - bh * .5, r * .14, bh * .5); line(c, [[px, by - bh * .5], [px, by - bh * .62 - k]], r * .03, ink); line(c, [[px - r * .1, by - bh * .64 - k], [px + r * .1, by - bh * .64 - k]], r * .05, ink); }
  };
}

/* Fifty drops, one per resident tested; all hold lead, half at dangerous levels */
function bleed(W, H, d) {
  const wide = W > 760, x0 = wide ? W * .4 : W * .05, x1 = wide ? W * .94 : W * .88, y0 = wide ? H * .08 : H * .1, y1 = wide ? H * .55 : H * .46;
  const cols = 10, cw = (x1 - x0) / cols, ch = (y1 - y0) / 5, s = Math.min(cw * .46, ch * .36), R = rng(31);
  const D = Array.from({ length:50 }, (_, i) => ({ x:x0 + cw * (i % 10 + .5), y:y0 + ch * ((i / 10 | 0) + .55), q:R() * TAU, k:R(), v:0 }));
  [...D].sort((a, b) => a.k - b.k).forEach((o, i) => o.lv = i < 25 ? .62 + R() * .25 : .16 + R() * .2);
  const path = (c, s) => { c.beginPath(); c.moveTo(0, -1.5 * s); c.bezierCurveTo(.3 * s, -.85 * s, s, -.4 * s, s, .15 * s); c.arc(0, .15 * s, s, 0, Math.PI); c.bezierCurveTo(-s, -.4 * s, -.3 * s, -.85 * s, 0, -1.5 * s); c.closePath(); };
  return (c, t, p) => {
    for (const o of D) {
      const near = p.on ? Math.max(0, 1 - Math.hypot(p.x - o.x, p.y - o.y) / (s * 5.5)) : 0;
      o.v += (near - o.v) * .15; const g = s * (1 + o.v * .8 + .03 * Math.sin(t * 2 + o.q));
      c.save(); c.translate(o.x, o.y); c.save(); c.translate(g * .16, g * .16); path(c, g); c.fillStyle = '#f58a99'; c.fill(); c.restore();
      path(c, g); c.fillStyle = '#c40d2c'; c.fill(); c.clip();
      const top = g * 1.15 - g * 2.4 * (o.lv + o.v * .12); c.fillStyle = '#2a0710'; c.beginPath(); c.moveTo(-g * 1.2, g * 1.3);
      for (let i = -12; i <= 12; i++) c.lineTo(i / 10 * g, top + Math.sin(i * .5 + t * 2.4 + o.q) * g * .07); c.lineTo(g * 1.2, g * 1.3); c.fill();
      c.lineWidth = g * .13; c.strokeStyle = '#ff9fac'; c.lineCap = 'round'; c.beginPath(); c.arc(0, .15 * g, g * .72, 2.6, 3.5); c.stroke(); c.restore();
    }
  };
}

/* Blank planners' map on top, lived-in map beneath; rubbing removes the blank */
function map(W, H, d, still) {
  const wide = W > 760, R = rng(5), [A, a] = sheet(W, H, d), [B, b] = sheet(W, H, d);
  const coast = y => W * (wide ? .82 : .74) + Math.sin(y / H * 7) * W * .05 + Math.sin(y / H * 17 + 1) * W * .015;
  const land = (c, f, off = 0) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); for (let y = 0; y <= H; y += 8) c.lineTo(coast(y) + off, y); c.lineTo(0, H); c.fill(); };
  const river = (c, w, col, y0) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = 0; x <= W; x += 10) { const y = y0 + Math.sin(x / W * 9 + y0) * H * .035; if (x < coast(y) + 6) x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
  const road = (c, w, col, dash) => { c.setLineDash(dash || []); c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(W * (wide ? .5 : .2), -10); c.lineTo(W * (wide ? .66 : .56), H + 10); c.stroke(); c.setLineDash([]); };
  // beneath
  b.fillStyle = '#1546d8'; b.fillRect(0, 0, W, H);
  for (let i = 5; i > 0; i--) { land(b, i % 2 ? '#2c62ee' : '#1f53e4', i * W * .022); }
  land(b, '#f2b53a');
  const field = (x, y, w, h, q, col) => { b.save(); b.translate(x, y); b.rotate(q); b.beginPath(); b.roundRect(-w / 2, -h / 2, w, h, 8); b.fillStyle = col; b.fill(); b.clip(); b.strokeStyle = '#1b0f1455'; b.lineWidth = 2; for (let i = -w; i < w; i += 9) { b.beginPath(); b.moveTo(i, -h); b.quadraticCurveTo(i + 8, 0, i, h); b.stroke(); } b.restore(); };
  const ok = (x, y) => x < coast(y) - 34;
  for (let i = 0; i < W * H / 9000; i++) { const x = R() * W, y = R() * H; if (ok(x, y)) field(x, y, 50 + R() * 70, 34 + R() * 44, R() * 3, ['#e8641f','#3f9a45','#ffd55e','#2c7d3c','#d8452b'][R() * 5 | 0]); }
  river(b, 16, '#1546d8', H * .27); river(b, 12, '#1546d8', H * .7);
  for (let i = 0; i < W * H / 5200; i++) { const x = R() * W, y = R() * H; if (!ok(x, y)) continue; const s = 8 + R() * 5; disc(b, x + 3, y + 3, s, '#1b0f1466'); disc(b, x, y, s, '#fff6e3'); b.strokeStyle = '#1b0f14'; b.lineWidth = 2; b.beginPath(); b.arc(x, y, s, 0, TAU); for (let k = 0; k < 8; k++) { b.moveTo(x, y); b.lineTo(x + Math.cos(k * TAU / 8) * s, y + Math.sin(k * TAU / 8) * s); } b.stroke(); }
  for (let i = 0; i < 26; i++) { const y = R() * H, x = coast(y) + 26 + R() * W * .14; b.save(); b.translate(x, y); b.fillStyle = '#ffd55e'; b.beginPath(); b.ellipse(0, 0, 12, 5, 0, 0, TAU); b.fill(); poly(b, [[-10, 0], [-19, -6], [-19, 6]], '#ffd55e'); b.restore(); }
  b.font = `700 ${wide ? 19 : 15}px Instrument, sans-serif`; b.textBaseline = 'middle';
  [['sweet potato', .46, .17], ['wetland', .7, .29], ['homes', .53, .42], ['crayfish', .84, .13], ['fishing', .85, .5], ['paths', .68, .5], ['farms', .3, .3]].forEach(([w, x, y]) => {
    if (!wide) { x = x > .8 ? .72 : x * .8; y = .06 + y; } const m = b.measureText(w).width; b.fillStyle = '#1b0f14'; b.fillRect(x * W, y * H - 15, m + 18, 30); b.fillStyle = '#fff'; b.fillText(w, x * W + 9, y * H + 1); });
  // on top
  a.fillStyle = '#1546d8'; a.fillRect(0, 0, W, H); land(a, '#e9e4d6'); road(a, 26, '#1b0f14'); road(a, 3, '#e9e4d6', [22, 16]);
  a.save(); a.strokeStyle = '#d8452b'; a.lineWidth = 4; const mx = W * (wide ? .69 : .5), my = H * (wide ? .12 : .16), mw = W * (wide ? .1 : .2), mh = H * .24; a.strokeRect(mx, my, mw, mh); a.beginPath(); a.rect(mx, my, mw, mh); a.clip(); a.lineWidth = 3; a.beginPath(); for (let i = -mh; i < mw; i += 16) { a.moveTo(mx + i, my + mh); a.lineTo(mx + i + mh, my); } a.stroke(); a.restore();
  a.globalCompositeOperation = 'destination-out';
  const br = Math.min(W, H) * (wide ? .115 : .13); let lx, ly;
  const rub = (x, y) => { const n = lx == null ? 1 : Math.max(1, Math.hypot(x - lx, y - ly) / 12 | 0); for (let i = 1; i <= n; i++) { const X = lx == null ? x : lx + (x - lx) * i / n, Y = lx == null ? y : ly + (y - ly) * i / n; a.beginPath(); for (let k = 0; k < 26; k++) { const q = k / 26 * TAU, rr = br * (.88 + .12 * Math.sin(k * 2.4)); a.lineTo(X + Math.cos(q) * rr, Y + Math.sin(q) * rr); } a.fill(); } lx = x; ly = y; };
  const auto = s => [W * (wide ? .56 : .42) + Math.sin(s * 1.5) * W * (wide ? .2 : .3), H * (wide ? .1 : .16) + s * H * .055];
  for (let s = 0; s < (still ? 7 : 2.4); s += .05) rub(...auto(s)); let done = 2.4, was = false;
  return (c, t, p) => {
    if (p.on) { if (!was) lx = null; rub(p.x, p.y); was = true; } else if (!p.used && !still && done < 7) { done = Math.max(done, 2.4 + t * .7); rub(...auto(done)); } else was = false;
    c.drawImage(B, 0, 0, W, H); c.drawImage(A, 0, 0, W, H);
    // solid ground behind the words
    const g = c.createLinearGradient(0, H * .52, 0, H * .7); g.addColorStop(0, '#1546d800'); g.addColorStop(1, '#1546d8'); c.fillStyle = g; c.fillRect(0, H * .52, W, H);
  };
}

/* 5,000 capsules, counted */
function smuggle(W, H, d) {
  const S = spot(W, H), R = rng(12), wide = W > 760, L = wide ? 21 : 12, T = L * .42, SPR = [];
  for (let k = 0; k < 48; k++) { const [v, c] = sheet(L + 6, L + 6, d); c.translate(L / 2 + 3, L / 2 + 3); c.rotate(k / 48 * TAU);
    const pink = k % 3; c.fillStyle = '#04211e'; c.beginPath(); c.roundRect(-L / 2, -T / 2, L, T, T / 2); c.fill();
    c.fillStyle = ['#ff5fa2','#ffd02e','#ff5a1f'][pink]; c.beginPath(); c.roundRect(-L / 2 + 1, -T / 2 + 1, L / 2 - 1, T - 2, [T / 2, 0, 0, T / 2]); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, -T / 2 + 1, L / 2 - 1, T - 2, [0, T / 2, T / 2, 0]); c.fill(); SPR.push(v); }
  const rx = wide ? W * .36 : W * .52, ry = wide ? H * .36 : H * .2, cx = wide ? W * .66 : W * .5, cy = wide ? H * .35 : H * .31;
  const N = Array.from({ length:5000 }, () => { const q = R() * TAU, m = Math.pow(R(), .55); const x = cx + Math.cos(q) * rx * m, y = cy + Math.sin(q) * ry * m * (1 + .1 * Math.sin(q * 3)); return { x, y, hx:x, hy:y, k:R() * 48 | 0, vx:0, vy:0 }; });
  const [bg, b] = sheet(W, H, d); dots(b, 0, 0, W, H, 15, '#008d7e', (x, y) => .15 + .5 * y / H);
  return (c, t, p) => {
    c.drawImage(bg, 0, 0, W, H);
    const px = p.on ? p.x : cx + Math.cos(t * .5) * rx * .55, py = p.on ? p.y : cy + Math.sin(t * .83) * ry * .5, rr = Math.min(W, H) * (p.on ? .17 : .11), r2 = rr * rr, w = L + 6;
    for (const o of N) { const dx = o.x - px, dy = o.y - py, q = dx * dx + dy * dy; if (q < r2 && q > .01) { const m = Math.sqrt(q), f = (1 - m / rr) * 5; o.vx += dx / m * f; o.vy += dy / m * f; } o.vx = (o.vx + (o.hx - o.x) * .02) * .8; o.vy = (o.vy + (o.hy - o.y) * .02) * .8; o.x += o.vx; o.y += o.vy; c.drawImage(SPR[o.k], o.x - w / 2, o.y - w / 2, w, w); }
  };
}

/* Colonies spread in a petri dish */
function brew(W, H, d, still) {
  const S = spot(W, H), wide = W > 760, r = wide ? Math.min(W * .3, H * .4) : W * .42, cx = S.x, cy = wide ? H * .42 : H * .31, R = rng(21), [bg, b] = sheet(W, H, d);
  dots(b, 0, 0, W, H, 16, '#c20a6b', (x, y) => Math.max(0, 1 - Math.hypot(x - cx, y - cy) / (r * 2)) * .9);
  disc(b, cx + r * .05, cy + r * .07, r * 1.07, '#8d0650'); disc(b, cx, cy, r * 1.07, '#fff3e6'); disc(b, cx, cy, r, '#ffd9a8'); b.strokeStyle = '#e0147f'; b.lineWidth = 3; b.beginPath(); b.arc(cx, cy, r, 0, TAU); b.stroke();
  const cols = ['#1546d8','#00a08f','#e0147f','#ff5a1f','#5b1046'], rods = [], max = 1100, l = r * .06;
  const add = (x, y, q, k, col) => { if (rods.length < max && Math.hypot(x - cx, y - cy) < r * .93) rods.push({ x, y, q, a:0, k, col, n:.4 + R() * 2.6 }); };
  const seed = (x, y) => { const col = cols[R() * 5 | 0]; for (let i = 0; i < 4; i++) add(x + (R() - .5) * l, y + (R() - .5) * l, R() * TAU, 0, col); };
  for (let i = 0; i < 9; i++) { const q = i * 2.4, m = Math.sqrt((i + .5) / 9) * r * .72; seed(cx + Math.cos(q) * m, cy + Math.sin(q) * m); }
  const grow = dt => { const n = rods.length; for (let i = 0; i < n; i++) { const o = rods[i]; o.a += dt; if (o.a > o.n && o.k < 9) { o.a = 0; o.k++; o.n = .8 + R() * 2.4; const q = o.q + (R() - .5) * 1.5, s = R() < .5 ? 1 : -1; add(o.x + Math.cos(q) * l * s * 1.5, o.y + Math.sin(q) * l * s * 1.5, q, o.k, o.col); } } };
  for (let i = 0; i < (still ? 110 : 75); i++) grow(.1); let lt = 0, lf = 0;
  return (c, t, p) => {
    const dt = Math.min(.05, t - lt); lt = t; grow(dt * .5);
    while (p.taps.length) seed(...p.taps.pop()); if (p.on && t - lf > .12) { lf = t; if (rods.length > max - 80) rods.splice(0, 60); seed(p.x, p.y); }
    c.drawImage(bg, 0, 0, W, H); c.lineCap = 'round';
    for (const o of rods) { let w = Math.sin(t * 3 + o.x) * .16; if (p.on) { const ax = p.x - o.x, ay = p.y - o.y, m = Math.hypot(ax, ay) + 1; if (m < r * .7) { const k = 1 - m / (r * .7); w += Math.sin(Math.atan2(ay, ax) - o.q) * k * 1.2; if (m > l) { o.x += ax / m * k * .7; o.y += ay / m * k * .7; } } }
      const dx = Math.cos(o.q + w) * l * .55, dy = Math.sin(o.q + w) * l * .55; c.strokeStyle = o.col; c.lineWidth = l * .72; c.beginPath(); c.moveTo(o.x - dx, o.y - dy); c.lineTo(o.x + dx, o.y + dy); c.stroke(); disc(c, o.x + dx * .4, o.y + dy * .4, l * .13, '#fff3e6'); }
    c.strokeStyle = '#ffffffcc'; c.lineWidth = r * .035; c.beginPath(); c.arc(cx, cy, r * .93, 3.5, 4.4); c.stroke();
  };
}

/* Layers of trunks; every tap drops a picture record */
function watch(W, H, d) {
  const [bg, b] = sheet(W, H, d), R = rng(44), wide = W > 760, hor = H * .66;
  b.fillStyle = '#19a56d'; b.fillRect(0, 0, W, H); disc(b, W * .68, H * .3, Math.min(W, H) * .3, '#d7e64a'); disc(b, W * .68, H * .3, Math.min(W, H) * .24, '#eff58a');
  [['#0d8a5b', 17, .016, .5], ['#08694a', 9, .026, .58], ['#063d2c', 5, .046, .66]].forEach(([col, n, w, y], L) => {
    if (!wide) n = Math.round(n * .55); const tw = Math.max(9, w * W * (wide ? .8 : 1.5));
    for (let i = 0; i < n; i++) { const x = (i + R() * .9) / n * W, k = tw * (.6 + R() * .7); b.fillStyle = col; b.beginPath(); b.moveTo(x - k / 2, -5); b.lineTo(x + k / 2, -5); b.bezierCurveTo(x + k * .4, H * y * .6, x + k * .5, H * y, x + k * 1.5, H * (y + .06)); b.lineTo(x - k * 1.5, H * (y + .06)); b.bezierCurveTo(x - k * .5, H * y, x - k * .4, H * y * .6, x - k / 2, -5); b.fill();
      for (let j = 0; j < 4; j++) disc(b, x + (R() - .5) * k * 6, R() * H * .03, k * (.7 + R() * .7), col); }
    b.fillStyle = col; b.fillRect(0, H * (y + .05), W, H);
    if (L < 2) dots(b, 0, H * (y - .2), W, H * .3, 10, '#d7e64a22', () => .5);
  });
  const icon = { // simple picture records, drawn for this site
    stump:(c, s) => { poly(c, [[-.45*s,.45*s],[-.3*s,-.1*s],[.3*s,-.1*s],[.45*s,.45*s]], '#063d2c'); c.fillStyle = '#ff5a1f'; c.beginPath(); c.ellipse(0,-.1*s,.3*s,.12*s,0,0,TAU); c.fill(); },
    snare:(c, s) => { c.strokeStyle = '#063d2c'; c.lineWidth = .1*s; c.beginPath(); c.arc(0,.1*s,.34*s,0,TAU); c.moveTo(0,-.24*s); c.lineTo(.2*s,-.6*s); c.stroke(); },
    gun:(c, s) => { line(c,[[-.5*s,.05*s],[.5*s,-.2*s]],.11*s,'#063d2c'); poly(c,[[-.55*s,0],[-.2*s,-.08*s],[-.3*s,.3*s],[-.6*s,.35*s]],'#063d2c'); },
    fish:(c, s) => { c.fillStyle = '#063d2c'; c.beginPath(); c.ellipse(.06*s,0,.38*s,.2*s,0,0,TAU); c.fill(); poly(c,[[-.25*s,0],[-.55*s,-.22*s],[-.55*s,.22*s]],'#063d2c'); disc(c,.25*s,-.04*s,.04*s,'#fff'); },
    honey:(c, s) => { for (const [x,y] of [[0,-.26],[-.24,.12],[.24,.12]]) { c.fillStyle = y<0?'#ff9b1a':'#063d2c'; c.beginPath(); for (let i=0;i<6;i++) c.lineTo((x+Math.sin(i*TAU/6)*.23)*s,(y+Math.cos(i*TAU/6)*.23)*s); c.fill(); } },
    hand:(c, s) => { c.strokeStyle = '#c40d2c'; c.lineCap = 'round'; c.lineWidth = .13*s; for (let i=0;i<4;i++) { c.beginPath(); c.moveTo((-.2+i*.14)*s,.1*s); c.lineTo((-.27+i*.18)*s,(-.42+Math.abs(i-1.5)*.08)*s); c.stroke(); } c.beginPath(); c.moveTo(.2*s,.25*s); c.lineTo(.46*s,0); c.stroke(); c.fillStyle='#c40d2c'; c.beginPath(); c.roundRect(-.28*s,0,.52*s,.5*s,.16*s); c.fill(); }
  }, K = Object.keys(icon);
  const s0 = wide ? 38 : 26, pins = []; let n = 0, next = 1.6, was = null, glow = 0;
  const put = (x, y, t) => { pins.push({ x, y, t, k:K[n++ % 6] }); if (pins.length > 26) pins.shift(); };
  (wide ? [[.5,.24],[.62,.45],[.76,.2],[.88,.42],[.4,.44],[.72,.56]] : [[.2,.32],[.5,.4],[.8,.3],[.3,.5],[.72,.52]]).forEach(q => put(q[0] * W, q[1] * H, -9));
  return (c, t, p) => {
    c.drawImage(bg, 0, 0, W, H);
    while (p.taps.length) { const [x, y] = p.taps.pop(); put(x, y, t); }
    if (p.on) { if (!was || Math.hypot(p.x - was[0], p.y - was[1]) > (wide ? 120 : 70)) { if (p.y < H * .72) put(p.x, p.y, t); was = [p.x, p.y]; } glow += (1 - glow) * .1; } else glow *= .9;
    if (glow > .02) { const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, s0 * 6); g.addColorStop(0, `rgba(239,245,138,${.6 * glow})`); g.addColorStop(1, 'rgba(239,245,138,0)'); c.fillStyle = g; c.fillRect(p.x - s0 * 6, p.y - s0 * 6, s0 * 12, s0 * 12); }
    if (!p.used && t > next && n < 14) { next = t + 1.6; put(W * (wide ? .38 + R() * .55 : .12 + R() * .74), H * (.25 + R() * .3), t); }
    for (const o of pins) { const a = Math.min(1, (t - o.t) * 4), s = s0 * (a < 1 ? 1.25 * a : 1), w = ((t * .6 + o.x) % 1.6) / 1.6;
      c.strokeStyle = `rgba(239,245,138,${1 - w})`; c.lineWidth = 3; c.beginPath(); c.ellipse(o.x, o.y, s0 * 1.7 * w, s0 * .6 * w, 0, 0, TAU); c.stroke();
      c.save(); c.translate(o.x, o.y - s * 1.55); c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(0, 0, s, .8, Math.PI - .8, true); c.lineTo(0, s * 1.55); c.closePath(); c.fill(); c.lineJoin = 'round'; icon[o.k](c, s * 1.1); c.restore(); }
  };
}

/* An imaginary view from orbit, blurred into blocks until someone looks */
function witness(W, H, d) {
  const [A, a] = sheet(W, H, d), R = rng(63), wide = W > 760, U = wide ? 1 : .7;
  a.fillStyle = '#dba45f'; a.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { a.fillStyle = ['#e4b475','#cd9350','#c2843f'][i % 3] + '88'; a.beginPath(); a.ellipse(R() * W, R() * H, 60 + R() * 190, 14 + R() * 46, -.4, 0, TAU); a.fill(); }
  const rot = -.22; a.save(); a.translate(W * .6, H * .36); a.rotate(rot); const g = 104 * U;
  for (let i = -11; i < 12; i++) for (let j = -7; j < 8; j++) { const x = i * g, y = j * g, q = R(); if (q < .12) continue; const w = g * .8;
    a.fillStyle = '#b87a3d'; a.fillRect(x, y, w, w); a.fillStyle = '#e9c190'; a.fillRect(x + 3, y + 3, w - 6, w - 6);
    for (let k = 0; k < 4; k++) { const bw = w * (.2 + R() * .2), bh = w * (.18 + R() * .2), bx = x + 6 + (k % 2) * w * .5, by = y + 6 + (k >> 1) * w * .5; a.fillStyle = '#5a3417'; a.fillRect(bx + 5 * U, by + 5 * U, bw, bh); const burnt = R() < .2; a.fillStyle = burnt ? '#2b170c' : ['#fff1d8','#f6dcae','#8fb7c4','#d9dede'][R() * 4 | 0]; a.fillRect(bx, by, bw, bh); if (burnt) { a.fillStyle = '#7a4a26'; a.fillRect(bx + 4, by + 4, bw * .35, bh * .4); } }
    if (R() < .45) { const x2 = x + w * .8, y2 = y + w * .8; disc(a, x2 + 4, y2 + 4, 9 * U, '#5a3417'); disc(a, x2, y2, 9 * U, '#3e6b38'); } }
  for (let k = 0; k < 26; k++) { a.fillStyle = k % 3 ? '#fff' : '#20120a'; a.fillRect((R() * 20 - 10) * g - g * .13, (R() - .5) * 12 * g, 7 * U, 14 * U); }
  a.strokeStyle = '#8a5526'; a.lineWidth = 3; for (const k of [0, 9]) { a.beginPath(); a.moveTo(-W, g * 1.9 + k); a.bezierCurveTo(-W * .2, g * 1.88 + k, W * .1, -g * 1.2 + k, W, -g * .1 + k); a.stroke(); }
  a.restore();
  const px = wide ? 30 : 20, cols = Math.ceil(W / px), rows = Math.ceil(H / px), [m, mc] = sheet(cols, rows, 1); mc.drawImage(A, 0, 0, W * d, H * d, 0, 0, W / px, H / px);
  let x = W * .62, y = H * .34; const r = Math.min(W, H) * (wide ? .25 : .27);
  return (c, t, p) => {
    const tx = p.on ? p.x : W * (wide ? .64 : .5) + Math.sin(t * .4) * W * .16, ty = p.on ? p.y : H * (wide ? .36 : .28) + Math.sin(t * .63) * H * .08; x += (tx - x) * .12; y += (ty - y) * .12;
    c.imageSmoothingEnabled = false; c.drawImage(m, 0, 0, cols * px, rows * px); c.imageSmoothingEnabled = true;
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const z = 1.7; c.translate(x, y); c.scale(z, z); c.translate(-x, -y); c.drawImage(A, 0, 0, W, H); c.restore();
    c.strokeStyle = '#20120a'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 4; k++) { const q = k * TAU / 4; c.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r); c.lineTo(x + Math.cos(q) * r * .86, y + Math.sin(q) * r * .86); } c.stroke();
    const g2 = c.createLinearGradient(0, H * .54, 0, H * .72); g2.addColorStop(0, '#dba45f00'); g2.addColorStop(1, '#dba45f'); c.fillStyle = g2; c.fillRect(0, H * .5, W, H);
  };
}

/* One mosquito the size of the argument, and a swarm */
function release(W, H, d) {
  const wide = W > 760, S = spot(W, H), r = wide ? Math.min(W * .3, H * .4) : W * .42, cx = wide ? W * .66 : W * .54, cy = H * (wide ? .36 : .32), ink = '#101826', R = rng(8), [bg, b] = sheet(W, H, d);
  disc(b, cx, cy, r * 1.08, '#fff6e3'); b.save(); b.beginPath(); b.arc(cx, cy, r * 1.08, 0, TAU); b.clip(); dots(b, cx - r * 1.1, cy - r * 1.1, r * 2.2, r * 2.2, 13, '#ffb8a0', (x, y) => Math.max(0, (y - cy) / r) * .95); b.restore();
  const sw = Array.from({ length:wide ? 90 : 50 }, () => ({ x:R() * W, y:R() * H * .7, vx:0, vy:0, q:R() * TAU, s:.6 + R() * .7 }));
  function bug(c, s, t, big) { // faces left
    const f = Math.sin(t * (big ? 34 : 60));
    c.lineCap = c.lineJoin = 'round';
    const leg = (pts, w) => { c.strokeStyle = ink; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0]*s, pts[1]*s); c.quadraticCurveTo(pts[2]*s, pts[3]*s, pts[4]*s, pts[5]*s); c.quadraticCurveTo(pts[6]*s, pts[7]*s, pts[8]*s, pts[9]*s); c.stroke(); if (big) { c.strokeStyle = '#fff6e3'; c.setLineDash([s*.03, s*.12]); c.lineWidth = w * .7; c.stroke(); c.setLineDash([]); } };
    const k = big ? Math.sin(t * 1.4) * .02 : 0;
    if (big) { leg([-.12,.06,-.42,-.12+k,-.5,.25,-.55,.5,-.72,.78+k], s*.022); leg([-.05,.1,-.2,-.02,-.24,.36,-.26,.6,-.36,.86-k], s*.022); leg([.02,.1,.26,-.1+k,.32,.32,.36,.6,.3,.88], s*.022); leg([.05,.06,.34,-.4,.6,.02,.72,.24,.96,.1+k], s*.022); }
    for (const [q, col] of [[-.34 - f * .13, '#1546d855'], [-.62 + f * .13, '#1546d877']]) { c.save(); c.translate(-.02*s, -.1*s); c.rotate(q); c.fillStyle = big ? col : '#10182655'; c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(.2*s,-.2*s,.75*s,-.22*s,.86*s,-.04*s); c.bezierCurveTo(.75*s,.1*s,.25*s,.08*s,0,0); c.fill(); if (big) { c.strokeStyle = ink; c.lineWidth = s*.009; c.stroke(); c.beginPath(); for (const v of [-.12,-.07,-.02,.03]) { c.moveTo(.04*s,0); c.quadraticCurveTo(.4*s,v*1.4*s,.8*s,(v*.7-.03)*s); } c.stroke(); } c.restore(); }
    c.save(); c.rotate(.42); c.fillStyle = '#c40d2c'; c.beginPath(); c.moveTo(0,-.08*s); c.bezierCurveTo(.25*s,-.17*s,.62*s,-.12*s,.7*s,0); c.bezierCurveTo(.62*s,.12*s,.25*s,.15*s,0,.08*s); c.fill(); if (big) { c.clip(); c.fillStyle = ink; for (let i = 0; i < 6; i++) c.fillRect((.1+i*.1)*s,-.2*s,.035*s,.4*s); dots(c, 0, 0, .7*s, .2*s, s*.03, '#7a0519', () => .7); } c.restore();
    c.fillStyle = ink; c.beginPath(); c.ellipse(-.07*s,-.05*s,.17*s,.14*s,-.4,0,TAU); c.fill(); disc(c,-.27*s,.02*s,.085*s,ink);
    if (big) { disc(c,-.29*s,.01*s,.05*s,'#e0147f'); disc(c,-.305*s,-.005*s,.014*s,'#fff'); line(c,[[-.32*s,.06*s],[-.62*s,.36*s]],s*.022,ink); for (const v of [-.1,.02]) { line(c,[[-.32*s,-.03*s],[-.56*s,(-.02+v)*s]],s*.012,ink); for (let i = 1; i < 5; i++) line(c,[[(-.32-i*.05)*s,(-.03+i*.02*(v*8+.1))*s],[(-.35-i*.05)*s,(-.1+v*.5)*s]],s*.006,ink); } }
  }
  let mx = 0, my = 0;
  return (c, t, p) => {
    c.drawImage(bg, 0, 0, W, H);
    mx += ((p.on ? (p.x - cx) / W : 0) - mx) * .07; my += ((p.on ? (p.y - cy) / H : 0) - my) * .07;
    c.save(); c.translate(cx - r * .04 + mx * r * .5, cy + my * r * .4 + Math.sin(t * 1.7) * r * .03); c.rotate(-.08 + my * .5 - mx * .35); bug(c, r * 1.05, t, true); c.restore();
    const hit = p.down;
    for (const o of sw) { o.vx += Math.cos(o.q + t * 1.7 * o.s) * .16; o.vy += Math.sin(o.q * 3 + t * 2.1) * .14; if (p.on) { const dx = o.x - p.x, dy = o.y - p.y, m = Math.hypot(dx, dy) + 1; if (hit && m < 200) { o.vx += dx / m * 2.4; o.vy += dy / m * 2.4; } else if (!hit && m < 420) { o.vx -= dx / m * .12; o.vy -= dy / m * .12; } }
      o.vx *= .95; o.vy *= .95; o.x = (o.x + o.vx + W + 20) % (W + 20); o.y += o.vy; if (o.y < H * .03) o.vy += .3; if (o.y > H * (wide ? .68 : .5)) o.vy -= .5;
      c.save(); c.translate(o.x, o.y); c.scale(o.vx > 0 ? -1 : 1, 1); bug(c, 17 * o.s, t + o.q, false); c.restore(); }
  };
}

/* An open palm made of genome letters; touch wipes them out */
function refuse(W, H, d) {
  const wide = W > 760, step = wide ? 17 : 11, h = wide ? H * .86 : H * .48, x0 = wide ? W * .7 : W * .53, y0 = wide ? H * .47 : H * .33, floor = H * (wide ? .77 : .53), R = rng(99);
  const [v, m] = sheet(W, H, 1); m.fillStyle = m.strokeStyle = '#fff'; m.lineCap = 'round'; m.translate(x0, y0); m.scale(h, h);
  const f = (x1, y1, x2, y2, w) => { m.lineWidth = w; m.beginPath(); m.moveTo(x1, y1); m.lineTo(x2, y2); m.stroke(); };
  f(-.13, .04, -.205, -.26, .083); f(-.045, .0, -.07, -.39, .088); f(.045, .0, .065, -.41, .088); f(.13, .04, .195, -.31, .083); f(-.1, .22, -.31, .0, .088);
  m.beginPath(); m.moveTo(-.18, .0); m.quadraticCurveTo(0, -.07, .178, .0); m.bezierCurveTo(.21, .2, .17, .34, .11, .42); m.lineTo(.11, .7); m.lineTo(-.1, .7); m.lineTo(-.1, .42); m.bezierCurveTo(-.17, .32, -.2, .2, -.18, 0); m.fill();
  const px = m.getImageData(0, 0, W | 0, H | 0).data, G = [], F = [];
  for (let y = step; y < floor; y += step) for (let x = step; x < W; x += step * .82) if (px[((y | 0) * (W | 0) + (x | 0)) * 4 + 3] > 90) G.push({ x, y, k:R() * 4 | 0, v:1, q:R() }); else F.push({ x, y, k:R() * 4 | 0, q:R() });
  const col = ['#ff8a1c','#ffd02e','#ff5a1f','#ffe9cf'];
  return (c, t, p) => {
    c.font = `700 ${step * 1.12}px Instrument, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ax = p.on ? p.x : -999, sweep = p.used ? -999 : y0 + h * .5 - ((t * .12) % 1.4) * h, rr = Math.min(W, H) * .2;
    if (p.on) for (const o of F) { const m = Math.hypot(o.x - ax, o.y - p.y); if (m < rr * 1.7) { c.globalAlpha = (1 - m / (rr * 1.7)) * .55; c.fillStyle = col[o.k]; c.fillText('ACGT'[(o.k + (t * 4 + o.q * 9 | 0)) % 4], o.x, o.y); } } // stray code follows the pointer
    c.globalAlpha = 1;
    for (let k = 0; k < 4; k++) { c.fillStyle = col[k];
      for (const o of G) { if (o.k !== k) continue;
        if (Math.hypot(o.x - ax, o.y - p.y) < rr || Math.abs(o.y - sweep) < step * 1.3) o.v = -1.5 - o.q * 2; else o.v = Math.min(1, o.v + .03);
        const ex = o.x - ax, ey = o.y - p.y, em = Math.hypot(ex, ey) + 1, ek = Math.max(0, 1 - em / (rr * 2)) * rr * .5; o.dx = (o.dx || 0) + (ex / em * ek - (o.dx || 0)) * .15; o.dy = (o.dy || 0) + (ey / em * ek - (o.dy || 0)) * .15; const X = o.x + o.dx, Y = o.y + o.dy;
        if (o.v <= 0) { c.fillRect(X - 1.5, Y - 1.5, 3, 3); continue; }
        const l = 'ACGT'[(k + ((t * .5 + o.q * 9) % 9 < .5 ? 1 : 0)) % 4]; if (o.v < 1) c.globalAlpha = o.v; c.fillText(l, X, Y); c.globalAlpha = 1; } }
  };
}
/* Ninety-four candles; passing over them lights them */
function count(W, H, d, still) {
  const wide = W > 760, R = rng(94), cols = wide ? 16 : 10, x0 = wide ? W * .36 : W * .06, x1 = wide ? W * .94 : W * .87, y0 = H * (wide ? .15 : .12), y1 = H * (wide ? .56 : .5);
  const rows = Math.ceil(94 / cols), cw = (x1 - x0) / cols, ch = (y1 - y0) / (rows - 1 || 1), s = Math.min(cw * .32, ch * .26), [bg, b] = sheet(W, H, d), C = [];
  for (let i = 0; i < 94; i++) { const h = s * (1.5 + R() * 1.1), o = { x:x0 + cw * (i % cols + .5) + (R() - .5) * cw * .2, y:y0 + ch * (i / cols | 0) + s * .8, h, q:R() * TAU, lit:R() < (still ? .6 : .16) ? 1 : 0, v:0 }; if (still) o.v = o.lit; C.push(o);
    b.fillStyle = '#25103f'; b.beginPath(); b.ellipse(o.x, o.y + 2, s * 1.05, s * .3, 0, 0, TAU); b.fill(); b.fillStyle = '#efe3ff'; b.beginPath(); b.roundRect(o.x - s * .5, o.y - h, s, h, [s * .22, s * .3, 3, 3]); b.fill(); b.fillStyle = '#b79bdc'; b.fillRect(o.x + s * .14, o.y - h + s * .2, s * .36, h - s * .2); line(b, [[o.x, o.y - h], [o.x, o.y - h - s * .28]], s * .11, '#25103f'); }
  const [halo, hc] = sheet(s * 7, s * 7, 1), g = hc.createRadialGradient(s * 3.5, s * 3.5, 0, s * 3.5, s * 3.5, s * 3.5); g.addColorStop(0, 'rgba(255,190,70,.55)'); g.addColorStop(1, 'rgba(255,190,70,0)'); hc.fillStyle = g; hc.fillRect(0, 0, s * 7, s * 7);
  return (c, t, p) => {
    for (const o of C) { if (p.on && Math.hypot(p.x - o.x, p.y - (o.y - o.h)) < Math.max(s * 2.6, 34)) o.lit = 1; o.v += (o.lit - o.v) * .1; if (o.v > .02) { c.globalAlpha = o.v; c.drawImage(halo, o.x - s * 3.5, o.y - o.h - s * 4.1, s * 7, s * 7); } }
    c.globalAlpha = 1; c.drawImage(bg, 0, 0, W, H);
    for (const o of C) if (o.v > .02) { const f = s * o.v * (1 + .1 * Math.sin(t * 7 + o.q)), lean = Math.sin(t * 2.3 + o.q) * .1 + (p.on ? Math.max(-.5, Math.min(.5, (o.x - p.x) / 500)) * Math.max(0, 1 - Math.hypot(p.x - o.x, p.y - o.y) / 260) : 0);
      c.save(); c.translate(o.x, o.y - o.h - s * .1); c.rotate(lean); for (const [k, col] of [[1, '#ff9b1a'], [.6, '#fff0b0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, -1.7 * f * k); c.bezierCurveTo(.25 * f * k, -1.1 * f * k, .55 * f * k, -.6 * f * k, 0, 0); c.bezierCurveTo(-.55 * f * k, -.6 * f * k, -.25 * f * k, -1.1 * f * k, 0, -1.7 * f * k); c.fill(); } c.restore(); }
  };
}

/* A heap of scrap: one pipe is hot, and the needle knows */
function scan(W, H, d) {
  const wide = W > 760, S = spot(W, H), R = rng(235), cx = S.x, cy = H * (wide ? .34 : .29), rx = wide ? W * .27 : W * .44, ry = H * (wide ? .22 : .15), [bg, b] = sheet(W, H, d), ink = '#1c0508';
  dots(b, 0, 0, W, H, 15, '#c00a22', (x, y) => Math.max(0, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry) * .5) * .9);
  const hot = { x:cx + rx * (wide ? .32 : .3), y:cy + ry * .05, q:-.5, l:Math.min(W, H) * .34, w:Math.min(W, H) * .062 };
  const pipe = (c, o, a, z) => { c.save(); c.translate(o.x, o.y); c.rotate(o.q); c.fillStyle = ink; c.beginPath(); c.roundRect(-o.l / 2 - 3, -o.w / 2 - 3, o.l + 6, o.w + 6, 5); c.fill(); c.fillStyle = a; c.fillRect(-o.l / 2, -o.w / 2, o.l, o.w); c.fillStyle = z; c.fillRect(-o.l / 2, o.w * .1, o.l, o.w * .4); c.fillStyle = a; c.fillRect(-o.l / 2 + o.w * .5, -o.w * .72, o.w * .4, o.w * 1.44); c.fillStyle = ink; c.beginPath(); c.ellipse(o.l / 2, 0, o.w * .2, o.w * .5, 0, 0, TAU); c.fill(); c.restore(); };
  const m0 = Math.min(W, H);
  for (let i = 0; i < 46; i++) { const q = R() * TAU, m = Math.sqrt(R()), x = cx + Math.cos(q) * rx * m, y = cy + Math.sin(q) * ry * m; if (i % 6 === 5) { const r = m0 * (.03 + R() * .035); b.strokeStyle = ink; b.lineWidth = r * .75; b.beginPath(); b.arc(x, y, r, 0, TAU); b.stroke(); b.strokeStyle = '#f1cdbb'; b.lineWidth = r * .45; b.beginPath(); b.arc(x, y, r, 0, TAU); b.stroke(); } else pipe(b, { x, y, q:R() * 3.1, l:m0 * (.13 + R() * .2), w:m0 * (.02 + R() * .035) }, ['#fff3e6','#e9b9a6','#8d2430','#d9d2cc'][i % 4], ['#e0c5b5','#c98f7c','#5f1420','#a79d97'][i % 4]); }
  pipe(b, hot, '#fff3e6', '#e0c5b5');
  let x = cx, y = cy, n = .1; const P = [];
  return (c, t, p) => {
    c.drawImage(bg, 0, 0, W, H);
    x += ((p.on ? p.x : cx + Math.sin(t * .8) * rx * .8) - x) * .15; y += ((p.on ? p.y : cy + Math.sin(t * 1.3) * ry * .5) - y) * .15;
    const near = Math.max(.06, 1 - Math.hypot(x - hot.x, y - hot.y) / (m0 * .5)); n += (near + (Math.random() - .5) * .1 * near - n) * .16;
    if (n > .25) { c.globalAlpha = Math.min(1, (n - .25) * 1.8); pipe(c, hot, '#ffe92e', '#ff9b1a'); c.globalAlpha = 1; }
    for (let i = 0; i < n * n * 9; i++) if (P.length < 260) { const q = Math.random() * TAU; P.push({ x:hot.x + (Math.random() - .5) * hot.l * .8, y:hot.y - (Math.random() - .5) * hot.l * .35, vx:Math.cos(q) * (2 + Math.random() * 7), vy:Math.sin(q) * (2 + Math.random() * 7), a:1 }); }
    c.strokeStyle = '#ffe92e'; c.lineCap = 'round'; for (let i = P.length; i--;) { const o = P[i]; o.x += o.vx; o.y += o.vy; o.a -= .03; if (o.a <= 0) { P.splice(i, 1); continue; } c.lineWidth = 1 + o.a * 3; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x - o.vx * 2.2, o.y - o.vy * 2.2); c.stroke(); }
    // the meter follows the hand
    const r = m0 * (wide ? .13 : .15); c.save(); c.translate(x, y); c.fillStyle = ink; c.beginPath(); c.roundRect(-r * 1.1, -r * .82, r * 2.2, r * 1.55, r * .16); c.fill(); c.fillStyle = '#fff3e6'; c.beginPath(); c.roundRect(-r * .95, -r * .68, r * 1.9, r * 1.02, r * .08); c.fill();
    c.lineCap = 'butt'; [['#19a56d', 0, .4], ['#ffd02e', .4, .7], ['#e3122c', .7, 1]].forEach(([k, a, z]) => { c.strokeStyle = k; c.lineWidth = r * .14; c.beginPath(); c.arc(0, r * .28, r * .74, Math.PI * (1.12 + a * .76), Math.PI * (1.12 + z * .76)); c.stroke(); });
    const q = Math.PI * (1.12 + Math.max(0, Math.min(1, n)) * .76); line(c, [[0, r * .28], [Math.cos(q) * r * .74, r * .28 + Math.sin(q) * r * .74]], r * .05, ink); disc(c, 0, r * .28, r * .08, ink); disc(c, -r * .6, r * .54, r * .09, n > .55 && t * 8 % 2 < 1 ? '#ffe92e' : '#6b1a24'); c.fillStyle = '#6b1a24'; for (let i = 0; i < 5; i++) c.fillRect(r * (.1 + i * .16), r * .46, r * .07, r * .16); c.restore();
  };
}

/* Seeds fall where the hand passes, and grow */
function sow(W, H, d, still) {
  const wide = W > 760, R = rng(15), [bg, b] = sheet(W, H, d), rows = [.25, .4, .56].map(k => k * (wide ? 1 : .84)), amp = H * .012, ink = '#2a1206', gy = (k, x) => H * rows[k] + Math.sin(x / W * 5 + k * 2) * amp, x0 = wide ? W * .34 : 0;
  dots(b, 0, 0, W, H, 16, '#ffd84d', (x, y) => Math.max(0, 1 - y / (H * .5)) * .9);
  const plants = [], falling = [], cols = ['#c40d2c','#fff6e3','#7a3dbb','#ff5a1f','#2a1206'];
  const grow = (x, k, a) => { plants.push({ x, k, a, q:R() * TAU, h:H * (.075 + k * .018 + R() * .045), kind:R() * 4 | 0 }); if (plants.length > 130) plants.shift(); };
  for (let i = 0; i < (wide ? 30 : 16); i++) grow(x0 + R() * (W - x0), i % 3, still ? 1 : R());
  const leaf = (c, x, y, l, q, f) => { c.save(); c.translate(x, y); c.rotate(q); c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .32, l, 0); c.quadraticCurveTo(l * .5, l * .2, 0, 0); c.fill(); c.restore(); };
  function plant(c, o, t, p) {
    const a = Math.min(1, o.a), h = o.h * (1 - Math.pow(1 - a, 3)), y = gy(o.k, o.x), g = ['#1d7a3c','#2f9a45','#0f5c33','#4aa32f'][o.kind];
    const sway = Math.sin(t * 1.4 + o.q) * .05 + (p.on ? Math.max(0, 1 - Math.hypot(p.x - o.x, p.y - y + h) / 170) * Math.sign(o.x - p.x) * .35 : 0);
    c.save(); c.translate(o.x, y); c.rotate(sway); line(c, [[0, 2], [0, -h]], Math.max(2, h * .05), g);
    for (let i = 1; i < 5; i++) if (a > i * .18) { const l = h * .42 * Math.min(1, (a - i * .18) * 4); leaf(c, 0, -h * i * .19, l, i % 2 ? -.5 : Math.PI + .5, g); }
    if (a > .85) { const s = h * .17 * Math.min(1, (a - .85) * 7); if (o.kind === 0) { for (let i = 0; i < 9; i++) leaf(c, 0, -h, s * 1.5, i * TAU / 9, '#ff7a1a'); disc(c, 0, -h, s * .65, ink); } else if (o.kind === 1) { c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(s * .5, -h * .62, s * .42, s * 1.1, .35, 0, TAU); c.fill(); leaf(c, s * .2, -h * .45, s * 1.5, -1.3, g); } else if (o.kind === 2) for (let i = 0; i < 12; i++) disc(c, (i % 3 - 1) * s * .42, -h - (i / 3 | 0) * s * .42, s * .28, '#c40d2c'); else for (const [q, z] of [[-1, .8], [1, .55], [-1, .4]]) { c.fillStyle = '#7a3dbb'; c.beginPath(); c.ellipse(q * s, -h * z, s * .28, s * .85, q * .5, 0, TAU); c.fill(); } }
    c.restore();
  }
  let last = 0, lx = -99, au = 0;
  const drop = (x, y) => { let k = rows.findIndex((r, i) => gy(i, x) > y); if (k < 0) k = 2; falling.push({ x:x + (R() - .5) * 26, y:Math.min(y, gy(k, x) - 4), k, v:0, f:cols[R() * 5 | 0], r:4 + R() * 3 }); };
  return (c, t, p) => {
    const dt = Math.min(.05, Math.max(0, t - last)); last = t; c.drawImage(bg, 0, 0, W, H);
    if (p.on && Math.abs(p.x - lx) + (p.v > 1 ? 6 : 0) > 24) { lx = p.x; drop(p.x, p.y); } else if (!p.used && !still && t > au) { au = t + .5; drop(x0 + R() * (W - x0), H * .1); }
    for (let k = 0; k < 3; k++) {
      c.fillStyle = ['#8a4a1f','#74391a','#5a2c14'][k]; c.beginPath(); c.moveTo(0, gy(k, 0)); for (let x = 0; x <= W; x += 24) c.lineTo(x, gy(k, x)); c.lineTo(W, gy(k, W) + H * .042); for (let x = W; x >= 0; x -= 24) c.lineTo(x, gy(k, x) + H * .034 + Math.sin(x * .05) * 3); c.lineTo(0, gy(k, 0)); c.fill();
      for (const o of plants) if (o.k === k) { if (o.a < 1) o.a += dt * .42; plant(c, o, t, p); }
    }
    for (let i = falling.length; i--;) { const o = falling[i]; o.v += .5; o.y += o.v; c.fillStyle = o.f; c.beginPath(); c.ellipse(o.x, o.y, o.r, o.r * .65, o.y * .05, 0, TAU); c.fill(); if (o.y >= gy(o.k, o.x)) { grow(o.x, o.k, 0); falling.splice(i, 1); } }
  };
}

/* Result sheets turn over and get checked by the crowd */
function tally(W, H, d, still) {
  const wide = W > 760, R = rng(76), n = wide ? 13 : 7, x0 = wide ? W * .33 : -W * .04, w = (W * 1.02 - x0) / n, h = w * 1.28, rows = Math.ceil(H * (wide ? .58 : .5) / h), S = [];
  const face = k => { const [v, c] = sheet(w, h, d), m = w * .06; c.fillStyle = '#17201a33'; c.fillRect(m * 1.7, m * 1.7, w - m * 2, h - m * 2); c.fillStyle = k ? (k === 5 ? '#ff5a4a' : '#0b8f4d') : '#ffffff'; c.fillRect(m, m, w - m * 2, h - m * 2); const q = k ? '#fff' : '#b9c0b8'; c.fillStyle = q; c.fillRect(w * .16, h * .14, w * .42, h * .05);
    if (!k) for (let i = 0; i < 5; i++) { c.fillRect(w * .16, h * (.3 + i * .12), w * .4, h * .025); c.strokeStyle = q; c.strokeRect(w * .64, h * (.27 + i * .12), w * .2, h * .08); }
    else { const z = rng(k * 77); for (let i = 0; i < 4; i++) { const g = 2 + z() * 4 | 0; for (let j = 0; j < g; j++) line(c, [[w * (.18 + j * .065), h * (.28 + i * .11)], [w * (.17 + j * .065), h * (.355 + i * .11)]], Math.max(1.5, w * .02), '#fff'); if (g > 4) line(c, [[w * .15, h * (.35 + i * .11)], [w * .44, h * (.28 + i * .11)]], Math.max(1.5, w * .02), '#fff'); }
      if (k === 5) { c.font = `700 ${w * .5}px Instrument, sans-serif`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('?', w * .7, h * .86); } else line(c, [[w * .5, h * .74], [w * .62, h * .86], [w * .84, h * .58]], w * .075, '#fff'); } return v; };
  const F = [0, 1, 2, 3, 4, 5].map(face);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) S.push({ x:x0 + (i + .5) * w, y:(j + .5) * h - h * .12, q:(R() - .5) * .12, k:R() < .1 ? 5 : 1 + (R() * 4 | 0), f:0, to:still && R() < .5 ? 1 : 0, u:R() });
  return (c, t, p) => {
    const ax = p.on ? p.x : x0 + (W - x0) * (.5 + .42 * Math.sin(t * .7)), ay = p.on ? p.y : rows * h * (.45 + .3 * Math.sin(t * 1.1)), z = w * (p.on ? 1.5 : 1.1);
    for (const o of S) { const m = Math.hypot(o.x - ax, o.y - ay); if (m < z) { o.to = 1; o.at = t; } else if (o.to && !still && t - o.at > 7 + o.u * 9) o.to = 0;
      o.f += (o.to - o.f) * .13; const flip = Math.cos(o.f * Math.PI), lift = p.on ? Math.max(0, 1 - m / (z * 1.4)) : 0; c.save(); c.translate(o.x, o.y - lift * 8); c.rotate(o.q); c.scale(Math.max(.03, Math.abs(flip)) * (1 + lift * .12), 1 + lift * .12); c.drawImage(F[flip > 0 ? 0 : o.k], -w / 2, -h / 2, w, h); c.restore(); }
  };
}

/* A river before and after the mine, with sample tubes at eight sites */
function test(W, H, d) {
  const wide = W > 760, R = rng(420), ink = '#1f0d08', [bg, b] = sheet(W, H, d), x0 = wide ? W * .3 : -20, L = W + 40 - x0, ry = x => H * (wide ? .33 : .27) + Math.sin((x - x0) / L * 7.2) * H * (wide ? .075 : .05), rw = H * (wide ? .15 : .105), mx = x0 + L * (wide ? .36 : .34);
  dots(b, 0, 0, W, H, 15, '#9d3a20', (x, y) => Math.max(0, 1 - y / (H * .7)) * .75);
  const mix = x => Math.max(0, Math.min(1, (x - mx) / (L * .1)));
  for (let x = x0; x < W + 20; x += 3) { const k = mix(x), z = wide ? Math.min(1, (x - x0) / (L * .14)) : 1; b.fillStyle = '#6f2412'; b.fillRect(x, ry(x) - rw / 2 * z + 9, 4, rw * z); b.fillStyle = `rgb(${95 + k * 160 | 0},${200 - k * 72 | 0},${235 - k * 215 | 0})`; b.fillRect(x, ry(x) - rw / 2 * z, 4, rw * z); }
  // the mine and its pipe
  const my = ry(mx) - rw * .5, u = H * (wide ? .115 : .085); poly(b, [[mx - u * 1.7, my - u * .35], [mx - u * .7, my - u * 1.65], [mx + u * .1, my - u * .95], [mx + u * .75, my - u * 1.4], [mx + u * 1.6, my - u * .35]], ink); poly(b, [[mx - u * .7, my - u * 1.65], [mx - u * .4, my - u * 1.38], [mx - u * .95, my - u * .35], [mx - u * 1.7, my - u * .35]], '#5a2a1c'); b.fillStyle = ink; b.fillRect(mx - u * .16, my - u * .5, u * .32, u * .5); b.fillRect(mx - u * .24, my - u * .1, u * .48, u * .14);
  const flow = Array.from({ length:wide ? 170 : 90 }, () => ({ x:x0 + R() * L, k:R() - .5, s:.6 + R(), dy:0, l:8 + R() * 22 })), fish = Array.from({ length:wide ? 13 : 8 }, (_, i) => ({ u:R(), k:(R() - .5) * .6, s:H * .013 * (1 + R() * .6), q:R() * TAU, dx:0, dy:0, dead:i % 2 }));
  const tubes = Array.from({ length:8 }, (_, i) => ({ x:x0 + L * (.1 + i * .115), f:0 })), ts = Math.min(W * .035, H * .042);
  return (c, t, p) => {
    c.drawImage(bg, 0, 0, W, H); c.lineCap = 'round';
    for (const o of flow) { o.x += o.s * 1.6; if (o.x > W + 20) o.x = x0; const y = ry(o.x) + o.k * rw * .85; if (p.on) { const m = Math.hypot(o.x - p.x, y + o.dy - p.y); if (m < 90) o.dy += (y + o.dy > p.y ? 1 : -1) * (1 - m / 90) * 5; } o.dy *= .9; const yy = Math.max(ry(o.x) - rw * .46, Math.min(ry(o.x) + rw * .46, y + o.dy)); if (wide && o.x < x0 + L * .14) continue; c.strokeStyle = mix(o.x) > .5 ? '#c2410c' : '#e6f8ff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(o.x - o.l, Math.max(ry(o.x - o.l) - rw * .46, Math.min(ry(o.x - o.l) + rw * .46, ry(o.x - o.l) + o.k * rw * .85 + o.dy * .6))); c.lineTo(o.x, yy); c.stroke(); }
    disc(c, mx, my + 3 + Math.sin(t * 5) * 2, u * .2, '#ffa21a');
    for (const o of fish) { const span = o.dead ? [mx + L * .1, W * .97 - mx - L * .1] : [x0 + L * .15, mx - x0 - L * .19], drift = o.dead ? (o.u + t * .012) % 1 : .5 + .5 * Math.sin(t * .25 + o.q); let x = span[0] + drift * span[1], y = ry(x) + o.k * rw; if (p.on) { const ax = x + o.dx - p.x, ay = y + o.dy - p.y, m = Math.hypot(ax, ay) + 1; if (m < 120) { o.dx += ax / m * (1 - m / 120) * (o.dead ? 1.5 : 7); o.dy += ay / m * (1 - m / 120) * 2; } } o.dx *= .94; o.dy *= .92; x += o.dx; y = Math.max(ry(x) - rw * .38, Math.min(ry(x) + rw * .38, y + o.dy));
      c.save(); c.translate(x, y); if (o.dead) c.scale(1, -1); else if (Math.cos(t * .25 + o.q) < 0) c.scale(-1, 1); const w = o.dead ? 0 : Math.sin(t * 9 + o.q) * .35, s = o.s; c.fillStyle = o.dead ? '#fff3e6' : '#123c63'; c.beginPath(); c.ellipse(0, 0, s * 1.7, s * .8, 0, 0, TAU); c.fill(); poly(c, [[-s * 1.3, 0], [-s * 2.5, -s * (.8 + w)], [-s * 2.5, s * (.8 - w)]], c.fillStyle); if (o.dead) { line(c, [[s * .8, -s * .3], [s * 1.2, s * .1]], 1.6, ink); line(c, [[s * 1.2, -s * .3], [s * .8, s * .1]], 1.6, ink); } else disc(c, s, -s * .15, s * .2, '#fff'); c.restore(); }
    for (const o of tubes) { const y = ry(o.x) + rw * .5 + ts * (1.1 - o.f * .25), near = p.on ? Math.abs(p.x - o.x) < W * .05 && p.y < H * .62 : Math.abs((t * .11 % 1.15) * L + x0 - o.x) < L * .05; o.f += ((near ? 1 : .28) - o.f) * (near ? .1 : .006); const k = mix(o.x), hh = ts * 2.5; c.fillStyle = '#fff3e6'; c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.roundRect(o.x - ts * .38, y, ts * .76, hh, [2, 2, ts * .38, ts * .38]); c.fill(); c.save(); c.clip(); c.fillStyle = k > .5 ? '#ff9a14' : '#4fc3ee'; c.fillRect(o.x - ts, y + hh * (1 - o.f * .85) + Math.sin(t * 3 + o.x) * 2, ts * 2, hh); c.restore(); c.stroke(); c.fillStyle = ink; c.fillRect(o.x - ts * .52, y - ts * .12, ts * 1.04, ts * .24); }
  };
}

/* A clinic whose shutters open for whoever comes to look */
function inspect(W, H, d) {
  const wide = W > 760, R = rng(450), ink = '#0c2b22', cols = wide ? 6 : 4, rows = wide ? 3 : 4, bw = wide ? W * .53 : W * .8, bx = wide ? W * .4 : W * .06, by = H * (wide ? .13 : .13), bh = H * (wide ? .43 : .37), [bg, b] = sheet(W, H, d);
  dots(b, 0, 0, W, H, 15, '#8fd9b8', (x, y) => Math.max(0, .9 - y / (H * .8)));
  b.fillStyle = '#5fae8c'; b.fillRect(bx + 12, by + 12, bw, bh); b.fillStyle = '#fffdf5'; b.fillRect(bx, by, bw, bh); b.fillStyle = '#e3122c'; b.fillRect(bx - 8, by - H * .025, bw + 16, H * .045);
  const s = H * .035; b.fillStyle = '#fffdf5'; b.fillRect(bx + bw / 2 - s * 1.5, by - H * .075, s * 3, H * .075); b.fillStyle = '#e3122c'; b.fillRect(bx + bw / 2 - s * .25, by - H * .062, s * .5, s * 1.4); b.fillRect(bx + bw / 2 - s * .7, by - H * .062 + s * .45, s * 1.4, s * .5);
  const cw = bw / cols, ch = (bh - H * .035) / rows, w = cw * .72, h = ch * .74, V = [], kinds = ['shelf','queue','clock','pills','tap','empty'];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) V.push({ x:bx + cw * (i + .5), y:by + H * .03 + ch * (j + .5), k:kinds[(i * 5 + j * 2 + (i * j) % 3) % 6], o:0, q:R() * TAU });
  function room(c, k, t, q) { const z = Math.min(w, h);
    c.fillStyle = { shelf:'#ffd02e', queue:'#ff8a7a', clock:'#8fd6f2', pills:'#ffd02e', tap:'#8fd6f2', empty:'#e8dcc6' }[k]; c.fillRect(-w / 2, -h / 2, w, h);
    if (k === 'shelf' || k === 'empty') for (let i = 0; i < 2; i++) { const y = -h * .02 + i * h * .38; c.fillStyle = ink; c.fillRect(-w * .42, y, w * .84, h * .05); if (k === 'shelf' || i) for (let j = 0; j < (k === 'shelf' ? 4 : 1); j++) { c.fillStyle = ['#e3122c','#1546d8','#fffdf5','#0b8f4d'][j]; c.fillRect(-w * .36 + j * w * .2, y - h * .24, w * .13, h * .24); } }
    if (k === 'queue') for (let i = 0; i < 4; i++) { const x = -w * .33 + i * w * .22, y = Math.sin(t * 2 + i) * h * .012; c.fillStyle = ink; disc(c, x, -h * .1 + y, z * .1, ink); c.beginPath(); c.roundRect(x - z * .13, h * .03 + y, z * .26, h * .5, z * .1); c.fill(); }
    if (k === 'clock') { disc(c, 0, 0, z * .38, ink); disc(c, 0, 0, z * .31, '#fffdf5'); for (const [v, l] of [[t * 2 + q, .25], [t * .17 + q, .16]]) line(c, [[0, 0], [Math.sin(v) * z * l, -Math.cos(v) * z * l]], z * .05, ink); }
    if (k === 'pills') { c.fillStyle = ink; c.beginPath(); c.roundRect(-z * .22, -z * .2, z * .44, z * .58, z * .06); c.fill(); c.fillRect(-z * .26, -z * .36, z * .52, z * .14); c.fillStyle = '#fffdf5'; c.fillRect(-z * .22, -z * .02, z * .44, z * .22); c.fillStyle = '#e3122c'; c.fillRect(-z * .03, z * .01, z * .06, z * .16); c.fillRect(-z * .08, z * .06, z * .16, z * .06); }
    if (k === 'tap') { line(c, [[-z * .4, -z * .16], [z * .12, -z * .16], [z * .12, 0]], z * .13, ink); line(c, [[-z * .14, -z * .16], [-z * .14, -z * .36]], z * .06, ink); line(c, [[-z * .26, -z * .36], [-z * .02, -z * .36]], z * .07, ink); const f = (t * .7 + q) % 1; disc(c, z * .12, z * (.08 + f * .4), z * .05 * (1 - f * .4), '#1546d8'); }
  }
  return (c, t, p) => {
    c.drawImage(bg, 0, 0, W, H); const ax = p.on ? p.x : bx + bw * (.5 + .45 * Math.sin(t * .6)), ay = p.on ? p.y : by + bh * (.5 + .35 * Math.sin(t * .97)), z = Math.max(cw, ch) * (p.on ? 1.7 : 1.35);
    for (const o of V) { const want = Math.max(0, Math.min(1, (1 - Math.hypot(o.x - ax, o.y - ay) / z) * 2.4)); o.o += (want - o.o) * (want > o.o ? .16 : .025); c.save(); c.translate(o.x, o.y); c.fillStyle = ink; c.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
      c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); if (o.o > .02) room(c, o.k, t, o.q); const g = w / 2 * (1 - o.o * .93); for (const k of [-1, 1]) { c.fillStyle = k < 0 ? '#0b8f6a' : '#0a7d5d'; c.fillRect(k < 0 ? -w / 2 : w / 2 - g, -h / 2, g, h); c.fillStyle = '#ffffff30'; for (let i = 1; i < 7; i++) c.fillRect(k < 0 ? -w / 2 + g * .15 : w / 2 - g * .85, -h / 2 + h * i / 7 - 1, g * .7, 2.5); } c.restore(); c.restore(); }
  };
}

/* A lake whose surface moves with the hand, and a tube that takes the sample */
function dip(W, H, d) {
  const wide = W > 760, R = rng(65), sl = H * (wide ? .3 : .24), step = 10, N = Math.ceil(W / step) + 2, yy = new Float32Array(N), vy = new Float32Array(N), [bg, b] = sheet(W, H, d), ink = '#06232b';
  b.fillStyle = '#ffd98a'; b.fillRect(0, 0, W, H * .5); disc(b, W * (wide ? .74 : .72), sl * .75, Math.min(W, H) * .15, '#ff7a45');
  [['#e79a6a', .5, .1, 3], ['#b8627a', .3, .075, 5], ['#6b4a78', .12, .05, 8]].forEach(([k, o, a, f]) => { b.fillStyle = k; b.beginPath(); b.moveTo(0, H * .5); for (let x = 0; x <= W; x += 8) b.lineTo(x, sl - H * o * .16 - (Math.sin(x / W * f + f) + Math.sin(x / W * f * 2.3)) * H * a * .32); b.lineTo(W, H * .5); b.fill(); });
  const fish = Array.from({ length:wide ? 26 : 14 }, (_, i) => ({ x:R() * W, y:sl + H * (.1 + R() * .26), vx:(R() < .5 ? -1 : 1) * (.5 + R()), vy:0, s:H * (.011 + R() * .012), f:['#ffd02e','#ff5a1f','#fff3d6','#ff8fc4','#dce319'][i % 5], q:R() * TAU })), bub = [];
  let tx = W * .66, ty = sl, fill = .3, px = 0, py = 0;
  const surf = x => { const i = Math.max(0, Math.min(N - 2, x / step)), k = i | 0; return sl + yy[k] + (yy[k + 1] - yy[k]) * (i - k); };
  return (c, t, p) => {
    c.drawImage(bg, 0, 0, W, H);
    if (p.on) { const k = Math.round(p.x / step), f = Math.max(0, 1 - Math.abs(p.y - sl) / (H * .35)); for (let i = -5; i <= 5; i++) if (vy[k + i] !== undefined) vy[k + i] += Math.max(-9, Math.min(9, (p.y - py) * .3 + (p.x - px) * .12 * Math.sign(i || 1))) * f * (1 - Math.abs(i) / 6); px = p.x; py = p.y; if (p.v > 4 && p.y > sl && bub.length < 60) bub.push({ x:p.x, y:p.y, r:2 + R() * 6 }); }
    for (let n = 0; n < 3; n++) { for (let i = 0; i < N; i++) { const l = yy[Math.max(0, i - 1)], r = yy[Math.min(N - 1, i + 1)]; vy[i] = (vy[i] + (l + r - 2 * yy[i]) * .09 - yy[i] * .006) * .986; } for (let i = 0; i < N; i++) yy[i] = Math.max(-H * .1, Math.min(H * .1, yy[i] + vy[i] * .5)); }
    const wave = (off, k, a) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, H); for (let i = 0; i < N; i++) c.lineTo(i * step, sl + yy[i] * a + off + Math.sin(i * .17 + t * 1.3 + off) * 4); c.lineTo(W, H); c.fill(); };
    wave(-6, '#fff3d6', 1); wave(0, '#19b3c4', 1); wave(H * .07, '#0b92a8', .7); wave(H * .17, '#00788f', .4); wave(H * .29, '#00647a', .2);
    for (const o of fish) { if (p.on) { const ax = o.x - p.x, ay = o.y - p.y, m = Math.hypot(ax, ay) + 1; if (m < 150) { o.vx += ax / m * (1 - m / 150) * .9; o.vy += ay / m * (1 - m / 150) * .5; } } o.vx += Math.sign(o.vx) * (.9 - Math.abs(o.vx)) * .03; o.vy = o.vy * .94 + Math.sin(t + o.q) * .01; o.x += o.vx; o.y += o.vy; if (o.x < -30) o.x = W + 20; if (o.x > W + 30) o.x = -20; o.y = Math.max(sl + H * .07, Math.min(H * (wide ? .62 : .54), o.y));
      const s = o.s, w = Math.sin(t * 8 + o.q) * .3; c.save(); c.translate(o.x, o.y); c.scale(o.vx < 0 ? -1 : 1, 1); c.fillStyle = o.f; c.beginPath(); c.ellipse(0, 0, s * 1.6, s * .95, 0, 0, TAU); c.fill(); poly(c, [[-s * 1.2, 0], [-s * 2.3, -s * (.85 + w)], [-s * 2.3, s * (.85 - w)]], o.f); c.fillStyle = ink; c.fillRect(-s * .5, -s * .8, s * .25, s * 1.6); c.fillRect(s * .15, -s * .85, s * .25, s * 1.7); disc(c, s, -s * .2, s * .2, ink); c.restore(); }
    c.strokeStyle = '#d9fbff'; c.lineWidth = 2; for (let i = bub.length; i--;) { const o = bub[i]; o.y -= 1.6 + o.r * .15; o.x += Math.sin(o.y * .06) * .8; if (o.y < surf(o.x)) { bub.splice(i, 1); continue; } c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.stroke(); }
    // sampling tube
    tx += ((p.on ? p.x : W * (wide ? .64 : .5) + Math.sin(t * .5) * W * .12) - tx) * .09; ty += ((p.on ? Math.min(p.y, H * .5) : sl + H * .02 + Math.sin(t * 1.1) * H * .05) - ty) * .09;
    const w = Math.min(W, H) * (wide ? .075 : .095), h = w * 3.3, top = ty - h * .6, under = Math.max(0, Math.min(1, (top + h - surf(tx)) / h)); fill += (Math.max(.12, under) - fill) * .05;
    c.save(); c.translate(tx, top); c.rotate(Math.max(-.3, Math.min(.3, (p.on ? p.x - tx : 0) / 300))); line(c, [[0, -H], [0, 0]], 3, ink); c.fillStyle = '#ffffffb0'; c.beginPath(); c.roundRect(-w / 2, 0, w, h, [4, 4, w / 2, w / 2]); c.fill(); c.save(); c.clip(); c.fillStyle = '#dce319'; c.fillRect(-w, h * (1 - fill * .9) + Math.sin(t * 3) * 3, w * 2, h); c.restore(); c.strokeStyle = ink; c.lineWidth = w * .07; c.stroke(); c.fillStyle = ink; for (let i = 1; i < 5; i++) c.fillRect(w * .16, h * (.2 + i * .13), w * .3, 3); c.fillRect(-w * .64, -w * .16, w * 1.28, w * .3); c.restore();
  };
}

return { march, sniff, bleed, map, smuggle, brew, watch, witness, release, refuse, count, scan, sow, tally, test, inspect, dip, made };
})();

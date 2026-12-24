{
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rail = document.getElementById('rail');
rail.innerHTML = [...document.querySelectorAll('.scene:not(.hero)')].map(e => { const v = e.querySelector('h2').firstChild.textContent.trim(); return `<a href="#${e.id}" aria-label="${v}"><i></i><b>${v}</b></a>`; }).join('');

const all = [...document.querySelectorAll('.scene')].map(el => {
  const cv = el.querySelector('canvas'), c = cv.getContext('2d');
  const o = { el, cv, c, p:{x:0,y:0,v:0,on:false,down:false,used:false,taps:[]}, seen:false, t:0, draw:null };
  const size = () => {
    const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75);
    if (o.W === r.width && o.H === r.height) return;
    o.W = r.width; o.H = r.height; cv.width = r.width * d; cv.height = r.height * d; o.d = d;
    (o.sheets || []).forEach(v => { v.width = v.height = 0; }); o.draw = null; if (still) once(o);
  };
  const at = e => { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; if (o.p.on) o.p.v = Math.min(60, o.p.v + Math.hypot(x - o.p.x, y - o.p.y) * .3); o.p.x = x; o.p.y = y; o.p.on = true; o.p.used = true; el.classList.add('used'); if (still) once(o); };
  cv.addEventListener('pointermove', at);
  cv.addEventListener('pointerdown', e => { o.p.down = true; at(e); o.p.taps.push([o.p.x, o.p.y]); if (still) once(o); });
  for (const n of ['pointerup','pointercancel']) addEventListener(n, () => { o.p.down = false; });
  cv.addEventListener('pointerleave', () => { o.p.on = false; });
  o.size = size;
  return o;
});
function once(o) {
  if (!o.W) return;
  if (!o.draw) { SCENES.made.length = 0; o.draw = SCENES[o.el.dataset.scene](o.W, o.H, o.d, still); o.sheets = SCENES.made.splice(0); }
  o.c.setTransform(o.d, 0, 0, o.d, 0, 0);
  o.c.clearRect(0, 0, o.W, o.H);
  o.c.save(); o.draw(o.c, still ? 6 : o.t, o.p); o.c.restore();
}
const seeing = new IntersectionObserver(es => es.forEach(e => {
  const o = all.find(a => a.el === e.target); o.seen = e.isIntersecting;
  if (o.seen) { o.size(); once(o); }
}), { rootMargin:'10%' });
// Phones limit canvas memory: free a scene once it is well out of view
const far = new IntersectionObserver(es => es.forEach(e => {
  const o = all.find(a => a.el === e.target);
  if (!e.isIntersecting && o.draw) { o.sheets.forEach(v => { v.width = v.height = 0; }); o.sheets = []; o.draw = null; o.cv.width = o.cv.height = 1; o.W = 0; }
}), { rootMargin:'120% 0px' });
const here = new IntersectionObserver(es => es.forEach(e => {
  const a = rail.querySelector(`[href="#${e.target.id}"]`);
  if (a) a.toggleAttribute('aria-current', e.isIntersecting);
}), { rootMargin:'-50% 0px -49% 0px' });
const sized = new ResizeObserver(() => all.forEach(o => o.seen && o.size()));
all.forEach(o => { seeing.observe(o.el); far.observe(o.el); here.observe(o.el); });
sized.observe(document.body);
const foot = new IntersectionObserver(es => document.body.classList.toggle('nofoot', es[0].isIntersecting), { rootMargin:'-35% 0px 0px' });
foot.observe(document.getElementById('act'));
let last = 0;
function loop(n) {
  const dt = Math.min(.05, (n - last) / 1000); last = n;
  for (const o of all) if (o.seen) { o.t += dt; o.p.v *= .92; once(o); }
  requestAnimationFrame(loop);
}
if (!still) requestAnimationFrame(loop);
}

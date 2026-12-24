{
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const main = document.getElementById('main'), rail = document.getElementById('rail'), list = document.getElementById('srclist');
main.insertAdjacentHTML('beforeend', STORIES.map(s => `
<section id="${s.id}" class="scene" data-scene="${s.id}" style="--bg:${s.bg};--ink:${s.ink}">
  <canvas aria-hidden="true"></canvas>
  ${s.big ? `<p class="fig" style="margin:0"><b class="big">${s.big}</b><span>${s.small}</span></p>` : ''}
  <p class="hint" aria-hidden="true">${s.hint}</p>
  <div class="copy"><h2>${s.verb}</h2>
    <p class="fact">${s.fact}<a class="where" href="#src-${s.id}">${s.where}</a></p>
    <p class="ask">${s.ask}</p></div>
</section>`).join(''));
rail.innerHTML = STORIES.map(s => `<a href="#${s.id}" aria-label="${s.verb}"><i></i><b>${s.verb}</b></a>`).join('');
list.innerHTML = STORIES.map(s => s.src.map((x, i) => `<li${i ? '' : ` id="src-${s.id}"`}><a href="${x[1]}">${x[0]}</a></li>`).join('')).join('');

const all = [...document.querySelectorAll('.scene')].map(el => {
  const cv = el.querySelector('canvas'), c = cv.getContext('2d');
  const o = { el, cv, c, p:{x:0,y:0,on:false,down:false,used:false,taps:[]}, seen:false, t:0, draw:null };
  const size = () => {
    const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75);
    if (o.W === r.width && o.H === r.height) return;
    o.W = r.width; o.H = r.height; cv.width = r.width * d; cv.height = r.height * d; o.d = d;
    o.draw = null; if (still) once(o);
  };
  const at = e => { const r = cv.getBoundingClientRect(); o.p.x = e.clientX - r.left; o.p.y = e.clientY - r.top; o.p.on = true; o.p.used = true; el.classList.add('used'); if (still) once(o); };
  cv.addEventListener('pointermove', at);
  cv.addEventListener('pointerdown', e => { o.p.down = true; at(e); o.p.taps.push([o.p.x, o.p.y]); if (still) once(o); });
  for (const n of ['pointerup','pointercancel']) addEventListener(n, () => { o.p.down = false; });
  cv.addEventListener('pointerleave', () => { o.p.on = false; });
  o.size = size;
  return o;
});
function once(o) {
  if (!o.W) return;
  if (!o.draw) o.draw = SCENES[o.el.dataset.scene](o.W, o.H, o.d, still);
  o.c.setTransform(o.d, 0, 0, o.d, 0, 0);
  o.c.clearRect(0, 0, o.W, o.H);
  o.c.save(); o.draw(o.c, still ? 6 : o.t, o.p); o.c.restore();
}
const seeing = new IntersectionObserver(es => es.forEach(e => {
  const o = all.find(a => a.el === e.target); o.seen = e.isIntersecting;
  if (o.seen) { o.size(); once(o); }
}), { rootMargin:'10%' });
const here = new IntersectionObserver(es => es.forEach(e => {
  const a = rail.querySelector(`[href="#${e.target.id}"]`);
  if (a) a.toggleAttribute('aria-current', e.isIntersecting);
}), { rootMargin:'-50% 0px -49% 0px' });
const sized = new ResizeObserver(() => all.forEach(o => o.seen && o.size()));
all.forEach(o => { seeing.observe(o.el); here.observe(o.el); });
sized.observe(document.body);
const foot = new IntersectionObserver(es => document.body.classList.toggle('nofoot', es[0].isIntersecting), { rootMargin:'-35% 0px 0px' });
foot.observe(document.getElementById('sources'));
let last = 0;
function loop(n) {
  const dt = Math.min(.05, (n - last) / 1000); last = n;
  for (const o of all) if (o.seen) { o.t += dt; once(o); }
  requestAnimationFrame(loop);
}
if (!still) requestAnimationFrame(loop);
}

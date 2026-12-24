// Original music, off until the visitor asks for it. The file loads only on the first press.
{
const LOOP = 105.344, PAD = .5; // seconds; the file repeats its edges so the loop has no gap
const b = document.getElementById('sound'), label = b.querySelector('span');
let ctx, gain, on = false, ready = null, stop = 0;
const show = s => { label.textContent = s; b.setAttribute('aria-pressed', on); };
async function load() {
  const buf = await ctx.decodeAudioData(await (await fetch('music.mp3')).arrayBuffer());
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + LOOP;
  s.connect(gain); s.start(0, PAD);
}
const fade = (v, t) => { const n = ctx.currentTime; gain.gain.cancelScheduledValues(n); gain.gain.setValueAtTime(gain.gain.value, n); gain.gain.linearRampToValueAtTime(v, n + t); };
b.addEventListener('click', async () => {
  on = !on; clearTimeout(stop);
  if (!on) { fade(0, .4); stop = setTimeout(() => ctx.suspend(), 450); show('Play music'); return; }
  try {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); }
    ctx.resume(); show('Loading'); await (ready ||= load());
    if (on) { show('Stop music'); fade(.65, 1.2); }
  } catch { on = false; ready = null; show('Music unavailable'); }
});
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : on && ctx.resume(); });
}

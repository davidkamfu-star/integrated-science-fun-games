import {FIRST_MASS, POWER, limits, sample} from '../model.js';
import {diagram, fmtT, fmtTime} from '../observations.js';

const byId = id => document.getElementById(id);
const timeline = byId('time');
const maxTime = Number(timeline.max);
const bounds = limits(FIRST_MASS);
const dots = [];
let seconds = 0;
let playing = false;
let previous = null;
let animation = 0;
let bench = null;
let saved = [];
let completed = false;

for (let i = 0; i < 32; i++) {
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  dot.setAttribute('r', 5.2);
  dot.setAttribute('fill', '#26758d');
  byId('particles').append(dot);
  dots.push(dot);
}
function stateAt(time) {
  return sample(FIRST_MASS, time * POWER);
}
function drawParticles(s) {
  // Ordered sites give way from one edge. Released molecules move past
  // their neighbours within the liquid region. Each dot persists throughout.
  const ordered = Math.round(dots.length * (1 - s.fraction));
  for (const [i, dot] of dots.entries()) {
    const column = Math.floor(i / 4), row = i % 4;
    let x = 56 + 32 * column + (row % 2) * 6;
    let y = 22 + 19 * row;
    if (i < ordered) {
      x += 1.3 * Math.sin(seconds * 2.4 + i);
      y += 1.3 * Math.cos(seconds * 2.4 + i);
    } else {
      const mix = seconds * .24;
      x += 13 * Math.sin(mix + row * 2.1 + column);
      y += 12 * Math.sin(mix * .89 + row * 1.9 + column * 2.1);
    }
    dot.setAttribute('cx', x.toFixed(2));
    dot.setAttribute('cy', y.toFixed(2));
  }
  byId('particle-note').textContent = s.fraction === 0
    ? 'Ice: the water molecules vibrate around fixed positions.'
    : s.fraction === 1 ? 'Liquid: the same water molecules can move past one another.'
    : 'Both states: some molecules still vibrate in fixed positions. Others can move past one another.';
}
function render() {
  const s = stateAt(seconds);
  timeline.value = String(Math.round(seconds));
  byId('clock').textContent = fmtTime(seconds);
  byId('thermometer').textContent = fmtT(s.temp);
  byId('ice').textContent = s.ice.toFixed(1) + ' g';
  byId('liquid').textContent = s.liquid.toFixed(1) + ' g';
  if (bench) bench.draw(s, true);
  else byId('drawing').innerHTML = diagram(s, true, 1);
  drawParticles(s);
  const times = [0, bounds.meltStart / POWER, bounds.meltEnd / POWER].filter(t => t < seconds);
  times.push(seconds);
  const points = times.map(t => [42 + 1.4 * t, 60 - 4.4 * stateAt(t).temp]);
  byId('trace').setAttribute('d', points.map(([x,y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' '));
  const [x,y] = points.at(-1);
  byId('cursor').setAttribute('cx', x);
  byId('cursor').setAttribute('cy', y);
}
function pause() {
  playing = false;
  previous = null;
  cancelAnimationFrame(animation);
  byId('play').textContent = seconds >= maxTime ? 'Replay heating' : 'Play heating';
}
function tick(now) {
  if (!playing) return;
  if (previous === null) previous = now;
  if (now - previous >= 50) {
    seconds = Math.min(maxTime, seconds + Math.min(now - previous, 250) * .008);
    previous = now;
    render();
  }
  if (seconds >= maxTime) pause();
  else animation = requestAnimationFrame(tick);
}
function toggle() {
  if (playing) { pause(); return; }
  if (seconds >= maxTime) seconds = 0;
  playing = true;
  byId('play').textContent = 'Pause heating';
  animation = requestAnimationFrame(tick);
}
function say(message) { byId('feedback').textContent = message; }
function capture() {
  if (saved.length >= 2) return;
  pause();
  const s = stateAt(seconds);
  if (s.fraction <= 0 || s.fraction >= 1) {
    say(s.fraction === 0 ? 'There is no liquid yet. Move time forward until some ice has melted.' : 'All the ice has melted. Rewind to a moment with both ice and water.');
    return;
  }
  if (saved.some(r => Math.abs(r.ice - s.ice) < 1)) {
    say('These ice masses are too close to compare clearly. Move the slider until the ice mass changes by at least 1 g.');
    return;
  }
  saved.push({...s, time:seconds, heater:true});
  saved.sort((a,b) => a.time - b.time);
  byId('readings').replaceChildren(...saved.map(r => {
    const li = document.createElement('li');
    li.textContent = fmtTime(r.time) + ' · ' + fmtT(r.temp) + ' · ' + r.ice.toFixed(1) + ' g of ice';
    return li;
  }));
  byId('again').hidden = false;
  if (saved.length === 1) {
    say('First reading saved. Find another mixture at the same temperature with a different ice mass.');
  } else {
    byId('capture').disabled = true;
    byId('explain').hidden = false;
    say('Compare your two readings. What changed while the heater was on?');
    byId('explain').scrollIntoView({block:'nearest'});
  }
}
function verdict(event) {
  const choice = event.target.closest('[data-verdict]')?.dataset.verdict;
  if (!choice || saved.length !== 2 || completed) return;
  if (choice !== 'melt') {
    say(choice === 'hot' ? 'Check the two temperatures in your evidence. Did either reading rise?' : 'The heater supplied 100 W at both moments. Look at the ice mass to see what changed.');
    return;
  }
  const [a,b] = saved;
  completed = true;
  let persisted = true;
  try { localStorage.setItem('science-melting-replay-evidence-v1', JSON.stringify({version:1,evidence:saved})); }
  catch { persisted = false; }
  say('Evidence accepted. Both readings show 0 °C while the amount of ice falls.');
  byId('result').textContent = 'From ' + fmtTime(a.time) + ' to ' + fmtTime(b.time) + ', the ice mass fell from ' + a.ice.toFixed(1) + ' g to ' + b.ice.toFixed(1) + ' g. The energy supplied melted ice.' + (persisted ? '' : ' Keep these readings for your answer on this device.');
  byId('finish').hidden = false;
  byId('explain').hidden = true;
  byId('finish').querySelector('a').focus({preventScroll:true});
}
timeline.oninput = () => { pause(); seconds = Number(timeline.value); render(); };
byId('play').onclick = toggle;
byId('capture').onclick = capture;
byId('explain').onclick = verdict;
byId('again').onclick = () => {
  seconds = 0; pause(); saved = []; completed = false;
  byId('readings').replaceChildren();
  for (const id of ['explain','finish','again']) byId(id).hidden = true;
  byId('capture').disabled = false;
  say('New round. Find two melting readings.'); render(); timeline.focus();
};
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });
render();
try {
  const {createBench} = await import('../bench-three.js');
  bench = createBench(byId('stage'), {read:capture, heat:toggle, lost() {
    bench?.canvas.remove(); bench?.stop(); bench = null;
    byId('drawing').hidden = false; byId('view-name').textContent = 'Side view'; render();
  }});
  bench.canvas.setAttribute('aria-label','3D beaker. Drag or use arrow keys to rotate. Select the thermometer to save a reading or the heater to play or pause.');
  byId('drawing').hidden = true;
  byId('view-name').textContent = '3D · drag to rotate';
  // The original bench draws on demand. Camera controls also work while paused.
  for (const event of ['pointermove','keydown','wheel']) bench.canvas.addEventListener(event, () => bench?.draw(stateAt(seconds), true));
  new ResizeObserver(() => bench?.draw(stateAt(seconds), true)).observe(byId('stage'));
  render();
} catch { /* The illustrated bench supports the same evidence challenge. */ }

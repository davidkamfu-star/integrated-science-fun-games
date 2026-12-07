const $ = id => document.getElementById(id);
const cases = [
  {stop:3, go:6, first:2, last:3},
  {stop:2, go:5, first:3, last:2},
  {stop:4, go:7, first:2, last:4}
];
let journey = 0, t = 0, frame = 0, lastTick = 0, running = false, readings = [];
function distance(time) {
  const {stop, go, first, last} = cases[journey];
  return Math.min(time, stop) * first + Math.max(0, time - go) * last;
}
const round = v => Number(v.toFixed(1));
function render() {
  const d = distance(t), {stop,go} = cases[journey];
  $('time').value = t;
  $('moment').textContent = round(t) + ' s';
  $('distance').textContent = round(d) + ' m';
  $('trolley').setAttribute('transform', 'translate(' + (50 + 24 * d) + ' 139)');
  const times = [0,stop,go].filter(v => v < t).concat(t);
  $('line').setAttribute('d', times.map((v,i) => (i ? 'L' : 'M') + (38 + 24*v) + ',' + (150 - 6*distance(v))).join(' '));
  $('cursor').setAttribute('cx', 38 + 24*t);
  $('cursor').setAttribute('cy', 150 - 6*d);
}
function pause() {
  running = false; cancelAnimationFrame(frame); lastTick = 0;
  $('play').textContent = t >= 10 ? 'Replay journey' : 'Play journey';
}
function tick(now) {
  if (!running) return;
  if (!lastTick) lastTick = now;
  if (now-lastTick >= 100) {
    t = Math.min(10,round(t+.1)); lastTick = now; render();
  }
  if (t >= 10) pause(); else frame = requestAnimationFrame(tick);
}
$('play').onclick = () => {
  if (running) { pause(); return; }
  if (t >= 10) t = 0;
  running = true; $('play').textContent = 'Pause journey'; frame = requestAnimationFrame(tick);
};
$('time').oninput = () => { t = Number($('time').value); pause(); render(); };
function say(text) { $('feedback').textContent = text; }
$('capture').onclick = () => {
  pause();
  const {stop,go} = cases[journey];
  if (t < stop || t > go) { say('Here the line slopes upwards: the distance is changing. Find a level part of the line and save a moment there.'); return; }
  if (readings.includes(t)) { say('You already saved this time. Choose a different time on the flat part.'); return; }
  readings.push(t); readings.sort((a,b) => a-b);
  $('readings').replaceChildren(...readings.map(v => {const li = document.createElement('li'); li.textContent = v + ' s · ' + distance(v) + ' m'; return li;}));
  if (readings.length === 1) { say('One reading saved. Find a different time at the same distance.'); return; }
  say('Both readings show the same distance while time passes. The trolley was at rest.');
  $('capture').disabled = true; $('speed').hidden = false;
  $('question').textContent = 'From ' + go + ' s to 10 s the trolley travels from the ' + distance(go) + ' m mark to the ' + distance(10) + ' m mark. Find its speed during this part.';
};
$('speed').onsubmit = event => {
  event.preventDefault();
  const {go,last} = cases[journey];
  if (Number($('answer').value) !== last) {
    say('Use the change in distance, ' + distance(10) + ' − ' + distance(go) + ' m, and divide by the time for this part, 10 − ' + go + ' s.'); return;
  }
  say('Correct. ' + (distance(10)-distance(go)) + ' m ÷ ' + (10-go) + ' s = ' + last + ' m/s.');
  $('finish').hidden = false;
};
$('restart').onclick = () => {
  journey = (journey+1) % cases.length; t = 0; pause(); readings = [];
  $('speed').hidden = $('finish').hidden = true; $('readings').replaceChildren();
  $('answer').value = ''; $('capture').disabled = false;
  say('New journey. Find the new rest interval.'); render();
};
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
for (let i=0; i<=20; i++) {
  const x = 50 + 24*i;
  $('sleepers').insertAdjacentHTML('beforeend','<path d="M'+(x-15)+' 147l23 -40" stroke="#96a5af" stroke-width="5"/>');
  if (i % 5 === 0) $('markers').insertAdjacentHTML('beforeend','<text x="'+x+'" y="177">'+i+' m</text>');
}
render();

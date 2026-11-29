// Pure water at normal atmospheric pressure. Energy is in joules, mass in grams.
export const POWER = 100;
export const FIRST_MASS = 50;
export const RETEST_MASS = 100;
const ICE_HEAT = 2.1;
const FUSION = 334;
const WATER_HEAT = 4.18;
export function limits(mass) {
  const meltStart = mass * ICE_HEAT * 10;
  const meltEnd = meltStart + mass * FUSION;
  return {meltStart, meltEnd, end: meltEnd + mass * WATER_HEAT * 8};
}
export function sample(mass, energy) {
  const {meltStart, meltEnd} = limits(mass);
  const fraction = Math.max(0, Math.min(1, (energy - meltStart) / (mass * FUSION)));
  const liquid = mass * fraction;
  const temp = energy < meltStart ? -10 + energy / (mass * ICE_HEAT)
    : energy <= meltEnd ? 0 : (energy - meltEnd) / (mass * WATER_HEAT);
  return {mass, ice: mass-liquid, liquid, fraction, temp,
    phase: fraction === 0 ? 'Solid ice' : fraction === 1 ? 'Liquid water' : 'Ice + water'};
}
export function newRun(mass) {
  return {mass, energy:0, time:0, heater:false, paused:true, readings:[], marks:{}, trace:[[0,-10]], visited:[]};
}
export function advance(run, seconds, observationStops) {
  if (run.paused || seconds <= 0) return '';
  if (!run.heater) {run.time+=seconds; return '';}
  const {meltStart,meltEnd,end} = limits(run.mass);
  const stops = observationStops ? [[meltStart+(meltEnd-meltStart)*.23,'early'],[meltStart+(meltEnd-meltStart)*.72,'late'],[end,'end']] : [[end,'end']];
  const [target, name] = stops.find(([at,label])=>at>run.energy && !run.visited.includes(label)) || [end,'end'];
  const next = Math.min(target,run.energy+POWER*seconds);
  for (const [e,key] of [[meltStart,'start'],[meltEnd,'end']]) {
    if(run.energy<e && next>=e) {
      run.marks[key]=(e/POWER);
      run.trace.push([run.time+(e-run.energy)/POWER,0]);
    }
  }
  run.time+=(next-run.energy)/POWER;
  run.energy=next;
  if(next===target) {
    run.visited.push(name);run.paused=true;
    run.trace.push([run.time,sample(run.mass,next).temp]);
    return name;
  }
  return '';
}
export function reading(run) {
  return {...sample(run.mass,run.energy), time:run.time, heater:run.heater};
}
export function evidencePair(readings) {
  for(let i=0;i<readings.length;i++) {
    const a=readings[i];
    if(a.phase!=='Ice + water'||!a.heater)continue;
    const b=readings.slice(i+1).find(b=>b.heater && b.phase==='Ice + water' && b.fraction-a.fraction>=.19);
    if(b)return [a,b];
  }
  return null;
}
export const plateauSeconds = run => run.marks.end-run.marks.start;

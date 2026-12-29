import {limits, sample, evidencePair} from './model.js';

export const MASS = 50;
export const powers = [50, 100, 200];
export const heat = limits(MASS);
export const duration = watts => heat.end / watts;
export const meltTime = watts => (heat.meltEnd - heat.meltStart) / watts;
export const milestones = [0.25, 0.75].map(f => heat.meltStart + f * (heat.meltEnd - heat.meltStart));

export function observation(watts, energy) {
  const joules = Math.max(0, Math.min(energy, heat.end));
  return {...sample(MASS, joules), watts, energy:joules, time:joules/watts, heater:true};
}

// Each curve is a constant-power run. The timeline measures heater-on seconds.
export function tick(energy, seconds, watts, stops = []) {
  const target = Math.min(heat.end, energy + Math.max(0,seconds)*watts);
  const stop = stops.find(j => energy < j && j <= target);
  return {energy:stop ?? target, paused:stop !== undefined || target >= heat.end};
}

export function findPair(log,watts) {
  const ordered = log.filter(r=>r.watts===watts && r.ice>=0.05 && r.liquid>=0.05).sort((a,b)=>a.time-b.time);
  return evidencePair(ordered);
}

export function curve(watts, joules) {
  return [0, heat.meltStart, heat.meltEnd].filter(e => e < joules)
    .concat(joules).map(e=>observation(watts,e));
}

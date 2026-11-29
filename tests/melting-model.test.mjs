import test from 'node:test';
import assert from 'node:assert/strict';
import {advance, evidencePair, limits, newRun, plateauSeconds, reading, sample} from '../lab/melting/model.js';

test('energy and mass stay consistent across both phase boundaries', () => {
  for (const mass of [50,100]) {
    const {meltStart,meltEnd,end}=limits(mass);
    for(const energy of [0,meltStart-0.0001,meltStart,meltStart+0.0001,(meltStart+meltEnd)/2,meltEnd-0.0001,meltEnd,meltEnd+0.0001,end]){
      const state=sample(mass,energy);
      assert.ok(Math.abs(state.ice+state.liquid-mass)<1e-8);
      if(state.ice>0)assert.ok(state.temp<=0);
      if(state.ice>0 && state.liquid>0)assert.equal(state.temp,0);
      if(state.temp>0)assert.equal(state.ice,0);
    }
  }
});

test('clock pause, heater interruptions and doubling mass', () => {
  for(const mass of [50,100]){
    const run=newRun(mass);
    run.heater=true;advance(run,12,false);
    assert.equal(run.time,0);
    run.paused=false;advance(run,20,false);
    run.heater=false;advance(run,60,false);
    assert.equal(run.energy,2000);assert.equal(run.time,80);
    run.heater=true;advance(run,1000,false);
    assert.equal(plateauSeconds(run),mass*334/100);
    assert.equal(reading(run).temp,8);
  }
});

test('observation stops yield two different heater-on mixtures', () => {
  const run=newRun(50);
  run.heater=true;
  for(const marker of ['early','late','end']){
    run.paused=false;
    assert.equal(advance(run,999,true),marker);
    assert.equal(run.paused,true);
    run.readings.push(reading(run));
  }
  const [a,b]=evidencePair(run.readings);
  assert.equal(a.temp,0);assert.equal(b.temp,0);
  assert.ok(a.time<b.time && a.ice>b.ice);
  assert.equal(evidencePair([a,a]),null);
});

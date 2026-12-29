import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {heat, observation, tick, milestones, meltTime, duration, findPair, curve} from '../lab/melting/frozen-model.js';
import {readBench,updateSample} from '../lab/melting/frozen-bench.js';

test('power changes only elapsed time, including replay and automatic observation stops',()=>{
  assert.deepEqual([50,100,200].map(meltTime),[334,167,83.5]);
  for(const w of [50,100,200]){
    const first=tick(0,500,w,milestones);
    const next=tick(first.energy,500,w,milestones);
    assert.equal(first.paused,true);
    assert.equal(next.paused,true);
    const a=observation(w,first.energy), b=observation(w,next.energy);
    assert.equal(a.ice,37.5);
    assert.equal(b.ice,12.5);
    assert.equal(a.temp,0);
    assert.deepEqual(findPair([b,a],w),[a,b]);
    assert.equal(findPair([a,observation(w*2,next.energy)],w),null);
    assert.equal(findPair([a,a],w),null);
    assert.equal(tick(next.energy,500,w,milestones).energy,heat.end);
    const trace=curve(w,heat.end);
    assert.deepEqual(trace.map(r=>r.temp),[-10,0,0,8]);
    assert.equal(trace.at(-1).time,duration(w));
    for(let e=0;e<=heat.end;e+=11){
      const r=observation(w,e);
      assert.ok(Math.abs(r.ice+r.liquid-50)<1e-9);
      if(r.ice && r.liquid)assert.equal(r.temp,0);
      assert.deepEqual(curve(w,e).at(-1),r);
    }
  }
});

test('Blender GLB loads into the shared Three.js runtime and rewinds without geometry drift',async()=>{
  const f=await readFile(new URL('../lab/melting/apparatus.glb',import.meta.url));
  const parts=readBench(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength));
  assert.equal(parts.filter(p=>p.name.startsWith('Ice')).length,18);
  const part=name=>parts.find(p=>p.name===name);
  for(const p of parts){
    const geometry=p.geometry;
    assert.equal(geometry.getAttribute('position').count,geometry.getAttribute('normal').count);
    assert.ok(geometry.index.array.every(i=>i<geometry.getAttribute('position').count));
    geometry.computeBoundingSphere();
    assert.ok(Number.isFinite(geometry.boundingSphere.radius),p.name);
  }
  for(const f of [0,.25,.75,1,0]){
    updateSample(parts,f,true,100);
    assert.equal(part('Ice00').visible,f<1);
    assert.equal(part('Surface').visible,f>0);
    assert.ok(Math.abs(part('Ice00').scale.x**3-(1-f))<1e-6);
    assert.ok(Number.isFinite(part('Water').position.y));
  }
});

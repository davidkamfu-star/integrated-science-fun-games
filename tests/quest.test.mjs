import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {units} from '../assets/fieldbook-data.js';
import {cases} from '../quest/cases.js';
import {group,animate} from '../quest/exhibit.js';
import {heroes,sample,progress} from '../quest/state.js';
import {readBench} from '../lab/melting/frozen-bench.js';
import {softwareFrame} from '../lab/melting/software-view.js';
import {PerspectiveCamera} from '../lab/melting/three-runtime.js';
import {diagram,plot} from '../quest/diagrams.js';
import {save} from '../revision/records.js';
const b=await readFile(new URL('../quest/exhibits.glb',import.meta.url));
const parts=readBench(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
test('All regions load a visible Blender exhibit, including CPU rendering',()=>{
  assert.equal(heroes.length,11);
  const cam=new PerspectiveCamera(32,1,.1,80);
  cam.position.set(3,5.4,9);cam.lookAt(0,.82,0);
  for(const hero of heroes){
    const collection=group(parts,hero,true);
    assert.ok(collection.some(p=>p.name.startsWith(hero+':')));
    const pixels=softwareFrame(collection,cam,128,128);
    assert.ok(pixels.filter((x,i)=>i%4===3&&x).length>900,hero);
  }
});
test('62 original mission paths, table and diagram states, both trials and deterministic replay',()=>{
  const ids=units.flatMap(u=>u.missions.map(m=>m.id));
  assert.equal(ids.length,62);
  assert.deepEqual(Object.keys(cases),ids.filter(id=>id!=='2.1'));
  assert.equal(new Set(Object.values(cases).map(c=>c.question)).size,61);
  for(const [id,c] of Object.entries(cases)){
    assert.ok(c.options[c.right]&&c.term!==c.trap&&c.why);
    assert.equal(c.trials[0].length,c.trials[1].length);
    const models=group(parts,c.model,false);
    assert.ok(models.length>0,id);
    const coordinates=s=>{animate(models,id,s);return models.map(m=>{m.updateMatrix();assert.ok(m.matrix.elements.every(Number.isFinite),id);return [...m.matrix.elements,m.visible,m.material.color.getHex()]})};
    const start=coordinates(sample(c,0,0));
    for(const j of [0,1])for(const [i,v] of c.trials[j].entries()){
      const s=sample(c,j,i);
      assert.equal(s.value,v);assert.equal(s.x,sample(c,1-j,i).x);
      coordinates(s);
      assert.doesNotMatch(diagram(c,s,id)+plot(c,s,[[0],[0]]),/NaN|undefined|Infinity/,id);
    }
    assert.deepEqual(coordinates(sample(c,0,0)),start,id);
  }
});
test('Science examples use consistent dimensions and results',()=>{
 const data=id=>cases[id].trials;
 assert.deepEqual(data('1.4').map(a=>a.at(-1)-a[0]),[10,20]);
 assert.deepEqual(data('2.3').map(a=>a.indexOf(6)),[2,4]);
 assert.deepEqual(data('6.5')[1].map(v=>Math.round(v*3)),[300,320,340,360]);
 assert.deepEqual(data('7.7').map(a=>a.reduce((s,n)=>s+n)/a.length),[12,24]);
 assert.deepEqual(data('8.4').map(a=>3/a.at(-1)),[5,10]);
 assert.deepEqual(data('8.7').map(a=>a.at(-1)/100*100),[40,8]);
 assert.deepEqual(data('11.1').map(a=>(a[4]-a[2])/2),[1,3]);
 assert.deepEqual(data('11.4').map(a=>a[2]),[3.2,19.6]);
});
test('Correction belongs to one exam attempt. A guided answer or retest cannot inflate mastery.',()=>{
 const id='3.1',exam={status:'done',marks:[true,false],indices:[0,1],attempt:2};
 save(id,'quest',{logs:[[2],[2]],prediction:0,written:true});
 save(id,'exam',exam);
 save(id,'retest',{...exam,indices:[1],marks:[null,true],examAttempt:1});
 assert.equal(progress(id).missed,1);
 save(id,'retest',{...exam,indices:[1],marks:[null,true],examAttempt:2});
 assert.equal(progress(id).recovered,true);assert.equal(progress(id).skills[4],false);
 save(id,'exam',{...exam,attempt:3,marks:[true,true]});assert.equal(progress(id).skills[4],true);
});

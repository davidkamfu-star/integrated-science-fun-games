import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {units} from '../assets/fieldbook-data.js';
import {newAttempt, result, retestParts, score} from '../revision/records.js';
import {graph} from '../revision/figures.js';

test('each textbook section has three different two-part writing tasks',async()=>{
  let total=0;
  for(const u of units){
    const data=JSON.parse(await readFile(new URL('../revision/units/'+u.id+'.json',import.meta.url)));
    assert.deepEqual(Object.keys(data),u.missions.map(m=>m.id));
    for(const [id,l] of Object.entries(data)){
      const tasks=[l.guide,l.exam,l.retest];
      assert.equal(new Set(tasks.map(t=>t.stem)).size,3,id);
      assert.equal(l.skills.length,2,id);
      for(const text of [l.goal,l.terms,l.concept,l.coach,...l.skills])assert.ok(text.trim(),id);
      for(const task of tasks){
        assert.equal(task.parts.length,2,id);
        for(const part of task.parts){assert.equal(part.length,2,id);assert.ok(part.every(t=>t.trim()),id);}
      }
      total++;
    }
  }
  assert.equal(total,62);
});
test('a retest targets missed points and a new draft retains the last completed result',()=>{
  const exam=newAttempt();
  exam.status='done';exam.marks=[true,false];
  assert.deepEqual(retestParts(exam),[1]);
  const retry=newAttempt([0,1],exam);
  assert.equal(retry.attempt,2);
  assert.deepEqual(retestParts(retry),[1]);
  assert.equal(score(result(retry)),1);
  assert.deepEqual(retestParts({...exam,marks:[true,true]}),[0,1]);
  assert.deepEqual(retestParts(null),[0,1]);
});
test('melting and motion exams supply an accessible data table with each graph',()=>{
  for(const id of ['2.1','11.1']){
    for(const mode of ['exam','retest']){
      const figure=graph(id,mode);
      assert.match(figure,/<table>/);
      assert.match(figure,/<svg/);
      assert.equal((figure.match(/<circle /g)||[]).length,4);
    }
  }
});

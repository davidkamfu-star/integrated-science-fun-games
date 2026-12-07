import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {units} from '../assets/fieldbook-data.js';
import {notePage} from '../revision/notes.js';

test('all textbook topics open complete notes with a worked example and a separate recall check',async()=>{
  const questions=new Set();
  for(const unit of units){
    const bank=JSON.parse(await readFile(new URL('../revision/units/'+unit.id+'.json',import.meta.url)));
    for(const m of unit.missions){
      const lesson=bank[m.id], n=lesson.notes;
      assert.equal(n.explain.length,2,m.id);
      assert.ok(n.explain.every(p=>p.trim()),m.id);
      assert.ok(n.table.length>=3 && n.table[0].length>=2,m.id);
      assert.ok(n.table.every(row=>row.length===n.table[0].length && row.every(cell=>cell.trim())),m.id);
      const {sections,reading,transfer}=n.deeper;
      assert.equal(sections.length,2,m.id);
      assert.ok(sections.every(([title,body])=>title.trim() && body.trim()),m.id);
      assert.match(reading.book,/^[12][AB]$/);
      assert.equal(reading.unit,unit.id);
      assert.ok(reading.pdfStart>=2,m.id);
      assert.ok(transfer.hintZh.trim(),m.id);
      for(const q of [n.example,n.recall,transfer]){
        assert.ok(q.question.trim() && q.answer.trim(),m.id);
        assert.ok(!questions.has(q.question),m.id);
        assert.ok(![lesson.exam.stem,lesson.retest.stem].includes(q.question),m.id);
        questions.add(q.question);
      }
      const html=notePage(m,lesson,'','');
      assert.match(html,/<details><summary>Check my answer/);
      assert.ok(!html.includes('undefined')&&!html.includes('NaN'),m.id);
    }
  }
  assert.equal(questions.size,186);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {calculation} from '../quest/investigation.js';
import {cases} from '../quest/cases.js';
test('Every numerical investigation has a specific data question and independently checked answer',()=>{
 const expected={'1.4':20,'2.3':2,'2.6':8,'3.1':14,'3.4':10,'5.1':16,'5.2':22,'5.3':3,'6.1':6,'6.2':20,'6.3':55,'6.4':6,'6.5':20,'7.1':42,'7.3':120,'7.4':90,'7.7':24,'8.2':.3,'8.4':10,'8.7':8,'9.3':3,'9.5':.3,'10.3':4,'10.4':6,'10.6':13,'11.1':3,'11.3':8,'11.4':3.2,'11.5':4};
 for(const [id,c] of Object.entries(cases)){
   const q=calculation(id,c);
   assert.equal(!!q,typeof c.trials[0][0]==='number',id);
   if(q){assert.ok(q.unit&&q.help&&q.ask);assert.equal(q.answer,expected[id],id)}
 }
});

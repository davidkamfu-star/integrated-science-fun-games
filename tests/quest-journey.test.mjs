import {calculation} from '../quest/investigation.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {cases} from '../quest/cases.js';
import {read,save} from '../revision/records.js';
test('Play both conditions, rewind, record, explain, and reach exam links for each trial mission',async()=>{
  const nodes={},events={},storage=new Map();
  const element=id=>nodes[id]??={innerHTML:'',value:'',classList:{toggle(){}},addEventListener(name,fn){this[name]=fn},setAttribute(){},scrollIntoView(){}};
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  globalThis.document={body:element('body'),getElementById:element,querySelector:element,addEventListener(){}};
  globalThis.window={scrollTo(){},addEventListener(name,f){events[name]=f}};
  globalThis.matchMedia=()=>({matches:true});globalThis.location={hash:''};
  globalThis.cancelAnimationFrame=()=>{};globalThis.requestAnimationFrame=()=>1;
  globalThis.fetch=async path=>({json:async()=>JSON.parse(await readFile(new URL(path,import.meta.url)))});
  save('world','options',{lite:true});
  await import('../quest/world.js');
  const click=key=>element('app').click({target:{closest:()=>({dataset:{do:key}})},preventDefault(){}});
  for(const [id,c] of Object.entries(cases)){
    location.hash='#'+id;await events.hashchange();
    const state=()=>read(id,'quest');
    assert.equal(state().step,0,id);click('predict0');
    click('play');click('play');click('end');click('save');click('back');click('trial1');click('end');click('save');
    assert.equal(state().step,2,id);
    const a=c.trials[id.split('.').reduce((a,b)=>a+Number(b),0)%2];
    if(typeof a[0]==='number'){element('reading').value='';click('read');assert.equal(state().step,2);element('reading').value=String(calculation(id,c).answer);click('read')}
    else click('choice'+(a.length-1));
    click('conclude'+(1-c.right));assert.ok(!state().conclusion);click('conclude'+c.right);assert.ok(state().conclusion);click('trap');assert.equal(state().step,3);click('idea');click('model');
    assert.equal(state().shown,undefined);
    element('writing').oninput({target:{value:'I observed '+a.at(-1)+'. '+c.why}});
    click('model');click('finish');assert.equal(state().step,5);
    assert.ok(element('task').innerHTML.includes(id+'/exam')&&element('task').innerHTML.includes(id+'/retest'),id);
    click('replay10');click('view');click('view');
  }
});

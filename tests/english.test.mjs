import test from 'node:test';
import assert from 'node:assert/strict';
import {ice,question,dictionary,commands} from '../english/language.js';
import {readings,iceText} from '../english/lab.js';
import {schedule,restore,get,wordCheck,backup} from '../english/records.js';
import {lessons} from '../english/lessons.js';
const store=new Map();
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
test('2.1 original wording, phrase boundaries, power, energy, mass and time',()=>{
 assert.equal(question(ice),'Explain why the temperature of the ice-water mixture remains constant even though the heater continues to supply energy.');
 const words=dictionary(ice).tokens(question(ice)).filter(t=>t[1]).map(t=>t[1].word);
 for(const w of ['even though','remains constant','continue','explain'])assert.ok(words.includes(w));
 for(const w of [50,100,200]){
  const [a,b]=readings(w);assert.deepEqual([a.temp,b.temp,a.ice,b.ice,a.liquid,b.liquid],[0,0,37.5,12.5,12.5,37.5]);assert.equal((b.time-a.time)*w,25*334);
 }
 assert.match(iceText(100),/52.25 s and 135.75 s/);
});
test('A mistake shortens the next delay. Review files do not change independent scores',()=>{
 let r=null,day=40;for(const gap of [1,3,7,14]){r=schedule(r,true,day);assert.equal(r.due,day+gap);day=r.due}
 assert.equal(schedule(r,false,day).due,day+1);
 wordCheck('2.1','melting',false);const data=backup(['2.1']);store.clear();restore(data,[ice]);
 assert.deepEqual(get('2.1').saved,['melting']);assert.equal(get('2.1').marks.length,0);assert.throws(()=>restore({},[ice]));store.clear();
});
test('Learning path from word retrieval to the independent question and retest',async()=>{
 const els={},events={};
 const el=id=>els[id]??={id,value:'',style:{},setAttribute(){},classList:{add(){},remove(){}},getBoundingClientRect:()=>({top:0}),querySelector:el,querySelectorAll:()=>[],scrollIntoView(){},isConnected:false};
 globalThis.document={getElementById:el};globalThis.window={scrollTo(){},addEventListener(k,f){events[k]=f}};
 globalThis.location={hash:'#2.1'};globalThis.matchMedia=()=>({matches:true});globalThis.cancelAnimationFrame=()=>{};
 await import('../english/app.js');
 const view=()=>el('app').innerHTML;
 function click(k){el('app').onclick({target:{closest:()=>({dataset:{do:k}})}})}
 function choose(word){
  const a=[...view().matchAll(/data-do="option(\d+)"[^>]*>(.*?)<\/button>/g)].find(m=>m[2]===word.replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;').replaceAll('>','&gt;'));
  assert.ok(a,word+' in '+view().slice(0,90));click('option'+a[1]);assert.match(el('feedback').innerHTML,/accept/);click('accept');
 }
 for(const l of lessons){
  location.hash='#'+l.id+'/start';events.hashchange();
  assert.ok(view().includes('value="'+l.id+'" selected>'),l.id);
  const words=dictionary(l).words;
  for(const w of l.key.slice(0,3))choose(words[w].meaning);
  click('step1');const cmd=l.chunks[0];choose(cmd);choose(words[cmd.toLowerCase()].meaning);choose(l.chunks[l.focus]);
  click('step2');el('nextStop').onclick();el('save').onclick();
  if(l.id!=='2.1'){await new Promise(r=>setImmediate(r));el('condition').onchange({target:{value:'1'}})}
  el('nextStop').onclick();el('save').onclick();assert.ok(!el('labnext').hidden);el('labnext').onclick();
  choose(l.id==='2.1'?'Temperature stayed constant as ice mass decreased.':l.c.options[l.c.right]);
  choose(l.pieces[1]);click('piece0');click('piece1');click('piece2');click('order');choose(l.pieces.join(' '));
  el('draft').value='';click('model');assert.match(el('feedback').textContent,/Write one/);
  el('draft').value=l.model;el('draft').oninput({target:el('draft')});click('model');el('mark0').checked=true;el('mark1').checked=true;click('mark');
  assert.ok(view().includes(l.id+'/exam')&&view().includes(l.id+'/retest'));assert.ok(!view().includes('class="engWord"'));
  assert.deepEqual(get(l.id).done,[0,1,2,3,4]);
 }
});
test('62 distinct guided prompts, science vocabulary, sentence tasks and mark-by-mark criteria',async()=>{
 const {units}=await import('../assets/fieldbook-data.js');
 assert.deepEqual(lessons.map(l=>l.id),units.flatMap(u=>u.missions.map(m=>m.id)));
 assert.equal(new Set(lessons.map(question)).size,62);
 for(const l of lessons){
  const d=dictionary(l);
  assert.ok(commands[l.chunks[0].toLowerCase()]&&l.focus<l.chunks.length,l.id);
  assert.equal(l.pieces.length,3);assert.equal(l.marks.length,2);assert.notEqual(l.error,l.pieces.join(' '));
  assert.ok(l.marks.every(x=>x.length>10)&&l.model&&l.starter&&l.notes.length===l.chunks.length);
  assert.match(l.zh,/\p{Script=Han}/u);
  for(const w of l.key){const v=d.words[w];assert.ok(v.zh&&v.meaning&&v.example,w)}
  assert.equal(d.tokens(question(l)).map(x=>x[0]).join(''),question(l));
 }
});

import {vocabulary as V,commands,esc,dictionary,question,speak,mix} from './language.js';
import {get,put,stats,wordDialog,wordCheck,schedule,today,backup,restore} from './records.js';
import {lessons,forReview} from './lessons.js';
import {labHTML,enterLab,isIce,evidence} from './lab.js?v=2';
import {units} from '../assets/fieldbook-data.js';
const $=id=>document.getElementById(id),root=$('app');
const steps=['Words','Decode','3D lab','Build','Write','Exam'];
const act=(id,label,cl='')=>`<button class="${cl}" data-do="${id}">${esc(label)}</button>`;
const next=(k,label='Continue →')=>act(k,label,'main');
const go=(href,label,cl='')=>`<a class="${cl}" href="${href}">${esc(label)}</a>`;
const help=zh=>`<details><summary>繁中提示</summary><p lang="zh-HK">${esc(zh)}</p>${act('canto','▶ 粵語')}</details>`;
const word=w=>'<button class="tag" data-word="'+esc(w)+'">'+esc(w)+'</button>';
const set=(k,v)=>{const r=get(l.id);r[k]=v;put(l.id,r)};
let l,d,stage,part,sequence=[],deck=[],options=[],dispose,currentWord,quiz,reviewMode=false;
function page(html){
 dispose?.();dispose=null;root.innerHTML=html;
}
function frame(body,short=false){
 const r=get(l.id),ice=isIce(l);
 document.title=l.id+' · '+l.title+' | Science English';
 page(`<div class="route"><a href="#topics">‹ Science English</a><select id="jump" aria-label="Change topic">${lessons.map(x=>'<option value="'+x.id+'" '+(x.id===l.id?'selected':'')+'>'+x.id+' · '+esc(x.title)+'</option>').join('')}</select></div>
 <section class="cover"><div><small>UNIT ${l.id} &nbsp; / &nbsp; READ · INVESTIGATE · WRITE</small><h1>${esc(l.title)}</h1><div class="links">${go('../revision/#'+l.id+'/learn','Notes')}${go(ice?'../lab/melting/':'../quest/#'+l.id,'Full 3D mission')}${go('../revision/#'+l.id+'/exam','Direct exam ↗')}</div></div><div class="island" style="background-position:${((parseInt(l.id)-1)%4)*100/3}% ${Math.floor((parseInt(l.id)-1)/4)*50}%"></div></section>
 <div class="steps">${steps.map((s,i)=>act('step'+i,((r.done.includes(i)||i===5&&stats(l.id).exam===2)?'✓ ':i+1+' ')+s,i===stage?'active':'')).join('')}</div>
 <div class="work ${stage===2?'lab':''}"><section class="card focus" id="activity" tabindex="-1"><small>${short?'REVIEW':'STEP '+(stage+1)+' / 6'} &nbsp; · &nbsp; ${steps[stage].toUpperCase()}</small>${body}<div id="feedback" role="status"></div></section>
 <aside>${stage===5?'<section class="card"><h3>On your own</h3><p>The exam uses a different context. Word help is off. After submitting, compare each part with its marking point.</p></section>':`<section class="card reference"><small>GUIDED QUESTION &nbsp; · &nbsp; ORIGINAL</small><p class="q">${d.mark(question(l))}</p><div class="row">${act('say','▶ Listen')}${act('stuck',r.stuck?'✓ Saved for review':'I find this hard')}</div><p class="muted">Tap a dotted word for its meaning. 點按虛線詞語查看解釋。</p></section>
 <details class="card"><summary>Word bank · 詞語庫</summary>${['Science','Everyday','Phrase','Command'].map(kind=>'<h3>'+kind+'</h3>'+Object.values(d.words).filter(x=>x.kind===kind&&(l.key.includes(x.word)||V[x.word]&&kind!=='Science'||question(l).toLowerCase().includes(x.word))).map(x=>word(x.word)).join('')).join('')}</details>`}
 <section class="card"><h3>My evidence</h3>${esc(evidence(l)||'Collect observations in the lab.')}<div>${go('#progress','My review →')}</div></section></aside></div>`);
 $('jump').onchange=e=>location.hash=e.target.value;
 if(stage===5||stage===2&&part===0||stage===4)focusIfOffscreen();
}
function focusIfOffscreen(){
 const el=$('activity');if(el&&el.getBoundingClientRect().top< -100)el.scrollIntoView({block:'start'});
}
function fail(reason,msg){
 const r=get(l.id);if(!r.miss.includes(reason))r.miss.push(reason);
 r.review=schedule(r.review,false);put(l.id,r);$('feedback').textContent=msg;
}
function done(i){
 const r=get(l.id);if(!r.done.includes(i))r.done.push(i);
 r.stage=Math.max(r.stage,Math.min(i+1,5));put(l.id,r);
}
function step(i){
 stage=i;part=0;sequence=[];reviewMode=false;
 if(i===0){
 const r=get(l.id),due=Object.keys(r.known).filter(k=>r.known[k].due<=today()&&d.words[k]);
 deck=[...new Set([...due,...l.key.filter(k=>!r.known[k]),...l.key.filter(k=>!r.known[k]?.ok),...l.key])].slice(0,3);vocab();
 }else if(i===1)decode();else if(i===2)lab();else if(i===3)build();else if(i===4)write();else exam();
 focusIfOffscreen();
}
function choices(title,ask,correct,wrong,reason,category,success,extra=''){
 options=mix([correct,...wrong]);quiz={correct,reason,category,success,wrong:false};
 frame(`<h2>${esc(title)}</h2>${extra}<p class="ask">${esc(ask)}</p><div class="answers">${options.map((t,i)=>act('option'+i,t)).join('')}</div>`);
}
function respond(i){
 const ok=options[i]===quiz.correct;
 if(stage===0)wordCheck(l.id,currentWord,ok);
 if(!ok){
   quiz.wrong=true;
   let tip=quiz.reason;
   if(stage===0){
     const other=Object.values(d.words).find(x=>x.meaning===options[i]);
     tip='“'+currentWord+'” means '+d.words[currentWord].zh+'. '+(other?'The meaning you chose is for “'+other.word+'” ('+other.zh+'). ':'')+d.words[currentWord].example;
   }
   fail(quiz.category,tip+' Try again.');return
 }
 const buttons=root.querySelectorAll('.answers button');buttons.forEach((b,j)=>{b.disabled=true;if(j===i)b.classList.add('right')});
 $('feedback').innerHTML='<b>✓ '+(quiz.wrong?'Corrected':'Correct')+'</b> '+esc(stage===0?d.words[currentWord].zh+' · '+quiz.reason:quiz.reason)+'<div>'+next('accept')+'</div>';
}
function vocab(){
 if(part===deck.length){if(!reviewMode)done(0);frame('<h2>Words in context</h2>'+deck.map(w=>'<p>'+word(w)+' '+esc(d.words[w].example)+'</p>').join('')+next('step1','Decode the question →')+act('step0','Practise more words'));return}
 currentWord=deck[part];const entry=d.words[currentWord];
 const close=[['constant','remains constant','remain','same','fixed','equal'],['energy','thermal energy','kinetic energy'],['change of state','melting','melting point'],['compare','compared with'],['explain','give a reason'],['evidence','justify','support your answer with evidence']].find(group=>group.includes(currentWord))||[];
 const rivals=mix([...new Set([...l.key,'increase','decrease','explain','compare','remain','absorb','temperature'].filter(k=>k!==currentWord&&!close.includes(k)&&d.words[k]))]).slice(0,2);
 choices('What does this mean?',entry.word,entry.meaning,rivals.map(k=>d.words[k].meaning),entry.example,'Vocabulary',()=>{part++;vocab()},`<div class="row">${act('hear','▶ Hear word')}${word(entry.word)}<small>${part+1} / ${deck.length}</small></div><p>${esc(entry.example)}</p>`);
}
function decode(){
 const cmd=l.chunks[0].toLowerCase();
 if(part===0)return choices('Find the instruction','Tap the part that tells you what to do.',l.chunks[0],l.chunks.slice(1),'Look for the action word. '+V[cmd].meaning,'Command word',()=>{part++;decode()});
 if(part===1)return choices('What will earn the mark?',l.chunks[0],V[cmd].meaning,[commands[cmd],cmd==='describe'?'Explain only why it happened.':'Copy a few keywords without answering.'],V[cmd].example,'Question meaning',()=>{part++;decode()});
 if(part===2)return choices('Find the clue',l.clue,l.chunks[l.focus],l.chunks.filter((_,i)=>i!==l.focus),l.notes[l.focus],'Question meaning',()=>{part++;decode()});
 done(1);
 frame(`<h2>Read in short parts</h2><p>Read the bold words first. Use each tip to plan what to write.</p>${l.chunks.map((t,i)=>'<div class="chunk '+({Command:'blue',Science:'green',Observation:'purple',Condition:'orange',Contrast:'red',Evidence:'purple'}[l.roles[i]])+'"><small>'+l.roles[i]+'</small><div>'+d.mark(t)+'</div>'+esc(l.notes[i])+'</div>').join('')}${help(l.zh)}${next('step2','Test it in 3D →')}${act('step1','Try again')}`);
}
function lab(){
 frame(labHTML(l));dispose=enterLab(l,()=>{
   part=1;const c=l.c;
   choices(isIce(l)?'Read the graph':'Use your observations',isIce(l)?'Which description matches your two readings?':c.question,isIce(l)?'Temperature stayed constant as ice mass decreased.':c.options[c.right],isIce(l)?['Temperature decreased as ice mass decreased.','Temperature rose because the heater was on.']:[c.options[1-c.right]],isIce(l)?'Compare the temperature and ice mass separately.':c.why,'Evidence',()=>{done(2);step(3)},'<p class="evidence">'+esc(evidence(l))+'</p>');focusIfOffscreen();
 });
}
function build(){
 if(part===0)return choices('Complete the sentence',l.pieces[0]+' _____ '+l.pieces[2],l.pieces[1],isIce(l)?['releases energy','stops absorbing energy']:[l.trap],l.pieces.join(' '),'Concept',()=>{part++;sequence=[];build()});
 if(part===1){
   const order=mix([0,1,2]);if(order.join()==='0,1,2')order.reverse();
   frame('<h2>Sentence rescue</h2><p>Tap the three parts in order.</p><p class="evidence" id="sentence">…</p><div class="row">'+order.map(i=>act('piece'+i,l.pieces[i])).join('')+'</div>'+act('undo','Undo')+next('order','Check order'));return
 }
 choices('Spot the mistake','Which sentence gives the correct science?',l.pieces.join(' '),[l.error],l.model,'Concept',()=>{done(3);step(4)});
}
function write(){
 const r=get(l.id);
 frame(`<h2>Write your answer</h2><p class="q">${d.mark(question(l))}</p><p class="muted">Give your answer and support it with one relevant reason, reading or calculation.</p><p class="evidence">${esc(evidence(l)||'Try the 3D lab first if you need evidence.')}</p><details><summary>Help me start</summary><p>${esc(l.starter)}</p>${l.key.slice(0,4).map(word).join('')}</details>${help(l.zh)}<label for="draft">Your English answer · guided</label><textarea id="draft" rows="5" maxlength="2000" ${part?'readonly':''}>${esc(r.draft)}</textarea>
 ${part?`<div class="evidence"><b>Model answer</b><p>${esc(l.model)}</p></div><p>Self-check the science. Equivalent wording is fine. Tick only points you made.</p>${l.marks.map((m,i)=>'<label class="tick"><input type="checkbox" id="mark'+i+'" '+(r.marks[i]?'checked':'')+'>'+esc(m)+' (1)</label>').join('')}${act('edit','Edit answer')}${next('mark','Save self-check')}`:next('model','See marking points')}`);
 $('draft').oninput=e=>set('draft',e.target.value);
}
function exam(){
 const r=get(l.id),s=stats(l.id);
 frame(`<h2>Ready to answer alone?</h2>${r.done.includes(4)?'<p>Guided answer · '+s.marks+' / 2 self-marked</p>'+l.marks.map((m,i)=>'<p class="'+(r.marks[i]?'evidence':'warn')+'">'+(r.marks[i]?'✓ ':'Practise again · ')+esc(m)+'</p>').join(''):''}<p>Read a new question. Write both parts in English without hints. After you mark them, the retest selects any missing points.</p>${go('../revision/#'+l.id+'/exam','Independent question ↗','main')}<p>Independent score · ${s.exam===null?'Not marked':s.exam+' / 2'}</p>${go('../revision/#'+l.id+'/retest',s.missed.length?'Retest missed points →':'Try a retest →','plain')}${act('step4','Practise writing again')}`);
}
function action(k,b){
 if(k.startsWith('step'))return step(+k.slice(4));
 if(k.startsWith('option'))return respond(+k.slice(6));
 if(k==='accept'){quiz.success();focusIfOffscreen();return}
 if(['hear','say','canto'].includes(k)){
   if(!speak(k==='hear'?currentWord:k==='canto'?l.zh:question(l),k==='canto'))b.textContent='Voice unavailable';
   return
 }
 if(k==='stuck'){const v=!get(l.id).stuck;set('stuck',v);b.textContent=v?'✓ Saved for review':'I find this hard';return}
 if(k.startsWith('piece')||k==='undo'){
   if(k==='undo')sequence.pop();else sequence.push(+k.at(-1));
   for(let i=0;i<3;i++)root.querySelector('[data-do="piece'+i+'"]').disabled=sequence.includes(i);
   $('sentence').textContent=sequence.map(i=>l.pieces[i]).join(' ')||'…';$('feedback').textContent='';return
 }
 if(k==='order'){
   if(sequence.join()!=='0,1,2'){sequence=[];build();fail('Sentence order','Start with “'+l.pieces[0]+'”. Then attach the action and the rest of the idea.');return}
   part=2;return build()
 }
 if(k==='model'){if(!$('draft').value.trim()){$('feedback').textContent='Write one idea before opening the model.';return}part=1;write();return}
 if(k==='edit'){part=0;write();return}
 if(k==='mark'){
   const r=get(l.id);r.marks=[$('mark0').checked,$('mark1').checked];r.review=schedule(r.review,r.marks.every(Boolean));
   if(!r.marks.every(Boolean)&&!r.miss.includes('Guided writing'))r.miss.push('Guided writing');
   put(l.id,r);done(4);step(5);return
 }
}
root.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.word){wordDialog(l,b.dataset.word);return}
 if(b.dataset.do)action(b.dataset.do,b);
};
function route(){
 const hash=location.hash.slice(1)||'2.1', [id,mode]=hash.split('/');
 window.speechSynthesis?.cancel();window.scrollTo(0,0);
 l=lessons.find(x=>x.id===id)||lessons[0];l=forReview(l,Object.keys(get(l.id).known));d=dictionary(l);
 if(id==='topics')return directory();if(id==='academy')return academy();if(id==='progress')return report();
 if(mode==='lab'){step(2);return}if(mode==='decode'){step(1);return}if(mode==='write'){step(4);return}
 if(mode==='review'){deck=[...new Set([...stats(l.id).due,...get(l.id).saved])].filter(k=>d.words[k]);if(deck.length){stage=0;part=0;reviewMode=true;return vocab()}}
 step(mode==='exam'?5:mode==='start'?0:get(l.id).stage);
}
window.addEventListener('hashchange',route);window.addEventListener('pageshow',e=>{if(e.persisted)route()});
route();

function directory(){
 page(`<section class="cover"><div><small>SCIENCE QUEST · ENGLISH</small><h1>Read the question.<br>Build your answer.</h1>${go('#2.1/start','Start with melting →')}</div><div class="island" style="background-position:33.333% 0"></div></section>
 <section class="card" style="margin-top:15px"><h2>Find a topic</h2><p>Work on a few words, investigate the science and write an answer without help.</p><input type="search" aria-label="Search topics" id="search" placeholder="Try 2.1, melting or temperature">${lessons.map(x=>'<div class="topic" data-find="'+esc([x.id,x.title,...x.key,...x.chunks].join(' ').toLowerCase())+'"><b>'+esc(x.id+' · '+x.title)+'</b><div class="row">'+go('#'+x.id,'English lesson')+go('../revision/#'+x.id+'/learn','Notes')+go('../revision/#'+x.id+'/exam','Exam')+'</div></div>').join('')}<p id="empty" hidden>No results. Try a topic number.</p></section>`);
 $('search').oninput=e=>{let n=0;for(const el of root.querySelectorAll('[data-find]')){el.hidden=!el.dataset.find.includes(e.target.value.trim().toLowerCase());if(!el.hidden)n++}$('empty').hidden=n!==0};
}
const examples={
 state:['State the temperature at 30 s.','0 °C.','It stays flat.','Give a value and its unit.'],
 name:['Name the instrument used.','Thermometer.','0 °C.','Give the name, not its reading.'],
 describe:['Describe the temperature between 30 s and 70 s.','It remains at 0 °C.','The ice absorbs energy.','Report the trend and value.'],
 explain:['Explain why the temperature stays constant.','Energy is absorbed to melt the ice.','The graph is flat.','Include a cause.'],
 compare:['Compare the ice masses at 30 s and 70 s.','There is 12 g less ice at 70 s than at 30 s.','There is 16 g at 70 s.','Refer to both readings.'],
 identify:['Identify a change of state in the record.','Melting.','The temperature is zero.','Match the falling ice mass to the change.'],
 suggest:['Suggest one check before blaming the thermometer.','Test its response in warmer water.','It must be faulty.','Propose a way to test the claim.'],
 calculate:['Calculate the decrease in ice mass.','28 g − 16 g = 12 g.','12.','Show working and units.'],
 deduce:['Deduce if melting is complete at 70 s.','No. There are 16 g of ice left.','It is 0 °C, so it must be complete.','The remaining solid is decisive.'],
 determine:['Determine the interval between readings.','70 s − 30 s = 40 s.','70 s.','Use both times.'],
 justify:['Justify the claim that the amount of ice changed.','Ice mass fell from 28 g to 16 g.','There is ice.','Quote the change.'],
 predict:['Predict the trend just after all the ice melts if heating continues.','Liquid water warms up.','The temperature was 0 °C before.','Look ahead.'],
 distinguish:['Distinguish the observation from the conclusion.','The ice mass falls. This supports melting.','Melting is the only measurement.','Separate the measurement and the idea it supports.']
};
function academy(){
 page('<section class="card"><small>COMMAND WORD ACADEMY</small><h1>One experiment, different answers</h1><p class="evidence">A heater warms pure ice. At 30 s, the ice mass is 28 g. At 70 s it is 16 g. The thermometer reads 0 °C both times.</p><select aria-label="Command word" id="cmd">'+Object.keys(examples).map(k=>'<option>'+k+'</option>').join('')+'</select><div id="example"></div><h3>Tricky phrases</h3>'+Object.values(V).filter(x=>x.kind==='Phrase').map(x=>word(x.word)).join('')+'<p>'+go('#2.1/start','Use this in a lesson →')+'</p></section>');
 $('cmd').onchange=()=>{
   const k=$('cmd').value,q=examples[k];
   $('example').innerHTML='<h2>'+q[0]+'</h2>'+word(k)+'<p>'+V[k].meaning+'</p><div class="answers">'+mix([1,2]).map(i=>'<button data-choice="'+i+'">'+q[i]+'</button>').join('')+'</div><p id="result" role="status"></p>';
   $('example').onclick=e=>{const i=e.target.dataset.choice;if(i)$('result').textContent=(i==='1'?'✓ Correct. ':'Look again. ')+q[3]};
 };$('cmd').onchange();
}
function report(){
 const rows=lessons.map(x=>({...stats(x.id),lesson:x})),n=f=>rows.filter(f).length;
 const needed=rows.filter(x=>x.missed.length||x.stuck||x.due.length||x.review<=today());
 const plan=needed[0]||rows.find(x=>!x.done.includes(4))||rows[0];
 const skills=['Vocabulary practice','Question comprehension','Experimental skills','Data interpretation','Answer construction','Guided writing','Independent 2/2'];
 const ids=lessons.map(x=>x.id);
 page(`<section class="cover"><div><small>MY REVIEW · THIS DEVICE</small><h1>Today’s 15 minutes</h1>${go('#'+plan.id+(plan.due.length?'/review':'/start'),plan.id+' · '+plan.lesson.title+' →')}</div></section>
 <div class="work" style="margin-top:16px"><section class="card"><h2>What to practise</h2><p>3 min words · 3 min reading · 3 min investigation · 4 min writing · 2 min corrections</p>
 ${needed.map(x=>'<p>'+go('#'+x.id+(x.due.length?'/review':'/start'),x.id+' · '+x.lesson.title)+' '+(x.due.length?x.due.length+' words due ':'')+(x.stuck?'Reading flagged ':'')+(x.missed.length?go('../revision/#'+x.id+'/retest','Retest '+x.missed.length+' point(s)'):'')+'</p>').join('')||'<p>No overdue reviews.</p>'}
 <h3>My difficult words</h3>${rows.filter(x=>x.words.length).map(x=>'<p>'+go('#'+x.id+'/review',x.id+' · '+x.words.join(' · '))+'</p>').join('')||'Save a word or try a word quiz.'}
 <h3>My questions & mistakes</h3>${rows.filter(x=>x.flags.length||x.stuck||x.exam!==null||x.done.length).map(x=>'<article class="topic"><div>'+go('#'+x.id,x.id+' · '+x.lesson.title)+'<small>'+esc(x.flags.join(' · '))+'</small><small>Guided '+(x.done.includes(4)?x.marks+'/2':'—')+' · Independent '+(x.exam===null?'—':x.exam+'/2')+'</small>'+(x.review!=null?'<small>Review '+new Date(x.review*86400000).toISOString().slice(0,10)+'</small>':'')+'</div></article>').join('')||'Your practice will appear here.'}</section>
 <aside><section class="card"><h2>Topics completed</h2>${skills.map((k,i)=>{const a=n(x=>i===6?x.exam===2:i===2?get(x.id).log?.filter(Boolean).length===2:x.done.includes(i>2?i-1:i));return '<div>'+k+' · '+a+'/'+rows.length+'</div><progress max="'+rows.length+'" value="'+a+'" aria-label="'+k+'"></progress>'}).join('')}<p class="muted">Written marks are self-checked. Repeat words after 1, 3, 7 and 14 days. A mistake brings the word back tomorrow.</p></section>
 <section class="card"><h3>My progress file</h3><p>Save a copy on a private device. Includes guided answers and an exam summary. Import adds language progress while keeping local work and exam scores.</p><button id="export">Export JSON</button><label>Import English progress<input type="file" id="import" accept="application/json,.json"></label><p id="status" role="status"></p></section></aside></div>`);
 $('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(backup(ids),null,2)],{type:'application/json'}));a.download='Science-English-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
 $('import').onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>3000000)throw Error();const n=restore(JSON.parse(await f.text()),lessons);report();$('status').textContent='Merged '+n+' records.'}catch{$('status').textContent='Choose a valid Science English progress file.'}};
}

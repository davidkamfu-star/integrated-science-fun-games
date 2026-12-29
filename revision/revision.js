import {notePage} from './notes.js?v=study2';
import {assist} from '../english/records.js';
import {lessons,enrich} from '../english/lessons.js';
import {unitIcon} from '../assets/unit-icons.js';
import {units} from '../assets/fieldbook-data.js';
import {graph} from './figures.js';
import {newAttempt,read,result,retestParts,save,score} from './records.js';
import {bindSketch,sketch} from './sketch.js';

const root=document.querySelector('#revision');
const topics=new Map(units.flatMap(u=>u.missions.map(m=>[m.id,m])));
const banks=new Map();
const modes=['learn','guide','exam','retest'];
const names={learn:'Notes',guide:'Guided practice',exam:'Exam question',retest:'Retest'};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=(id,mode='learn')=>'#'+id+'/'+mode;
const button=(href,text,primary=false)=>'<a class="btn '+(primary?'primary':'')+'" href="'+href+'">'+esc(text)+'</a>';
let revision=0;
let active=null;

async function bank(n){
  if(!banks.has(n)){
    const request=fetch('./units/'+n+'.json?v=study2').then(r=>{
      if(!r.ok)throw Error('Missing unit');return r.json();
    }).catch(err=>{banks.delete(n);throw err;});
    banks.set(n,request);
  }
  return banks.get(n);
}
function place(html,title){
  root.innerHTML=html;
  document.title=title+' · Science revision';
}
function heading(m,mode){
  return '<a class="back" href="#topics">‹ All revision topics</a><section class="hero"><p class="kicker">Unit '+m.id.split('.')[0]+' · Section '+m.id+'</p><h1>'+esc(m.section)+'</h1><p class="lead">'+esc(active.lesson.goal)+'</p></section><div class="steps" aria-label="Section activities">'+modes.map(key=>'<a href="'+url(m.id,key)+'" '+(key===mode?'aria-current="page"':'')+'>'+names[key]+'</a>').join('')+'</div>';
}
function directory(){
  const blocks=units.map(u=>'<details class="unit directory-unit tone-'+((u.id-1)%4)+'"><summary>'+unitIcon(u.id)+'<span><small>Unit '+u.id+' · '+u.missions.length+' topics</small><strong>'+esc(u.title)+'</strong></span><b class="disclose" aria-hidden="true">+</b></summary>'+u.missions.map(m=>'<div class="topic" data-name="'+esc((m.id+' '+m.section+' '+m.title+' '+m.prompt+' '+u.title).toLowerCase())+'"><b>'+m.id+' · '+esc(m.section)+'</b><div class="row">'+button(url(m.id),'Read notes',true)+button('../english/#'+m.id,'Science English')+button(url(m.id,'exam'),'Exam question')+'</div></div>').join('')+'</details>').join('');
  place('<section class="directory-intro"><div><p class="overline">Integrated Science</p><h1>Revision notes</h1><p>Choose a topic to learn the ideas, study a worked example and check what you can recall.</p></div><a class="sample-link" href="'+url('2.1','learn')+'"><img src="../assets/melting-studio.webp" width="96" height="76" alt=""><span><small>Sample notes · 2.1</small><b>The melting plateau →</b></span></a></section><div class="search-strip"><label for="search">Find a topic</label><input id="search" type="search" placeholder="Search by name or section number"><span>'+units.length+' units · '+topics.size+' topics</span></div><p id="empty" hidden>No matching topic.</p><div class="directory-grid">'+blocks+'</div>','Revision notes');
  document.querySelector('#search').oninput=e=>{
    const term=e.target.value.toLowerCase().trim();let total=0;
    for(const group of root.querySelectorAll('.unit')){
      let count=0;
      for(const row of group.querySelectorAll('.topic')){
        row.hidden=!row.dataset.name.includes(term);if(!row.hidden)count++;
      }
      group.hidden=count===0;group.open=!!term&&count>0;total+=count;
    }
    document.querySelector('#empty').hidden=total>0;
  };
}
function recordFor(id,mode){
  const old=read(id,mode);
  if(mode!=='retest')return old || newAttempt();
  const exam=result(read(id,'exam'));
  const examAttempt=exam?.attempt??0;
  if(old && old.examAttempt===examAttempt)return old;
  return {...newAttempt(retestParts(exam),old),examAttempt};
}
function terms(lesson){
  return '<details class="term"><summary>Key words · 繁中提示</summary><p lang="zh-HK">'+esc(lesson.terms)+'</p></details>';
}
function learn(m,l){
  const links=[button(url(m.id,'guide'),'Try guided practice',true),button(url(m.id,'exam'),'Try an exam question')];
  if(m.id==='2.1')links.push(button('../lab/melting/replay/','Play the melting time challenge'),button('../lab/melting/','Run the full lab'));
  if(m.id==='11.1')links.push(button('../lab/motion/','Play the trolley time challenge'));
  links.push(button('../quest/#'+m.id,'Play Science Quest'));
  links.push(button('../#mission-'+m.id,'Try the topic mission'));
  return notePage(m,l,terms(l),links.join(''));
}
function labPair(){
  try{
    for(const key of ['science-melting-replay-evidence-v1','integrated-science-lab-2.1-badge-v1']){
      const a=JSON.parse(localStorage.getItem(key));
      const pair=a?.evidence;
      if(a?.version===1 && Array.isArray(pair)&&pair.length===2 && pair.every(r=>r.heater&&[r.time,r.ice,r.temp].every(Number.isFinite)&&Math.abs(r.temp)<.05) && pair[1].time>pair[0].time && pair[0].ice>pair[1].ice)return pair.map(r=>({t:Number(r.time.toFixed(1)),ice:r.ice.toFixed(1)}));
    }
  }catch{/* Sample data are available to everyone. */}
  return null;
}
function guidedItem(m,l,rec){
  if(m.id!=='2.1')return l.guide;
  const pair=rec.labPair;if(!pair)return l.guide;
  const [a,b]=pair;return {stem:'Your saved melting investigation: at '+a.t+' s the ice mass was '+a.ice+' g; at '+b.t+' s it was '+b.ice+' g. The thermometer read 0 °C and the heater was on at both times.',parts:[[l.guide.parts[0][0],'At '+a.t+' s and '+b.t+' s the reading stayed at 0 °C.'],l.guide.parts[1]]};
}
function input(i,p,rec,label,draw=false){
  const completed=label==='Your response';
  return '<div class="part"><label class="mainlabel" for="answer'+i+'"><span class="num">'+String.fromCharCode(97+i)+'.</span>'+esc(p)+'</label>'+(draw?sketch(rec.strokes,!completed):'')+
    (completed?'<small>Your response</small><p class="response">'+esc(rec.answers[i]||'See sketch.')+'</p>':'<textarea id="answer'+i+'" data-answer="'+i+'" maxlength="2400" aria-label="'+esc(p)+'">'+esc(rec.answers[i])+'</textarea>')+'</div>';
}
function guidance(m,l,rec){
  const q=guidedItem(m,l,rec);
  const blocks=q.parts.map(([prompt,answer],i)=>{
    if(i===1&&!rec.shown[0])return '';
    return input(i,prompt,rec,rec.shown[i]?'Your response':'Write')+(rec.shown[i]?'<div class="model" id="model'+i+'"><strong>Worked answer</strong><p>'+esc(answer)+'</p></div>':'<button data-reveal="'+i+'">Compare with the worked answer</button>');
  }).join('');
  return '<section class="card"><h2>Guided practice</h2><p>'+esc(q.stem)+'</p>'+(m.id==='2.1'?'<p class="meta">'+(rec.labPair?'Readings from your completed lab.':'Example readings. You can also collect your own in the melting lab.')+' <a href="../lab/melting/">Open lab</a></p>':'')+'<details class="term"><summary>Need a science hint?</summary><p>'+esc(l.concept)+'</p></details>'+terms(l)+'<details class="term"><summary>How to start</summary><p>'+esc(l.coach)+'</p></details>'+blocks+'<p class="alert" role="status"></p>'+(rec.shown.every(Boolean)?'<div class="actions">'+button(url(m.id,'exam'),'Try a new exam question',true)+'</div>':'')+'</section>';
}
function sectionTask(m,l,mode,rec){
  const q=l[mode], reviewing=rec.status==='mark', completed=rec.status==='done';
  const targeted=mode==='retest'&&rec.indices.length===1;
  const header=mode==='exam'?'Independent exam question':'Retest';
  let out='<section class="exam-layout"><div class="exam-source"><div class="spread"><h2>'+header+'</h2><small>Original practice · '+rec.indices.length+' mark'+(rec.indices.length===1?'':'s')+'</small></div>';
  if(targeted)out+='<div class="source">Focus on your missed point: '+esc(l.skills[rec.indices[0]])+'.</div>';
  if(rec.attempt>1)out+='<p class="meta">Repeat attempt on this question.</p>';
  out+='<p class="lead">'+esc(q.stem)+'</p>'+graph(m.id,mode)+'</div><div class="exam-writing"><h2>Your answer</h2>';
  for(const i of rec.indices){
    out+=input(i,q.parts[i][0],rec,rec.status==='draft'?'Write':'Your response',m.id==='1.4'&&i===0);
    if(reviewing||completed){
      out+='<div class="model"><strong>Marking point · 1 mark</strong><p>'+esc(q.parts[i][1])+'</p>';
      if(reviewing)out+='<fieldset><legend>Did your answer communicate this point?</legend>'+[[true,'Earned'],[false,'Needs practice']].map(([value,label])=>'<label><input type="radio" name="mark'+i+'" data-mark="'+i+'" value="'+value+'" '+(rec.marks[i]===value?'checked':'')+'> '+label+'</label>').join('')+'</fieldset>';
      else out+='<b>'+ (rec.marks[i]?'Earned':'Practise again')+' · '+esc(l.skills[i])+'</b>';
      out+='</div>';
    }
  }
  if(reviewing)out+='<p class="meta">Self-mark each part. Equivalent wording that gives the same science earns the point.</p><button class="primary" data-action="finish">Save self-marked result</button>';
  else if(completed){
    const verdict=score(rec)+' / '+rec.indices.length+' self-marked';
    out+='<div class="feedback"><strong>'+verdict+'</strong>'+(score(rec)<rec.indices.length?'<p>'+esc(l.coach)+'</p>':'')+'</div><div class="actions">'+(mode==='exam'?'<button class="primary" data-action="new-retest">'+(score(rec)<rec.indices.length?'Retest the missed points':'Try the transfer retest')+'</button>':button('#progress','View my revision',true))+button('../quest/#'+m.id,'Return to Science Quest')+button('../quest/#progress','Quest progress')+button('../english/#'+m.id+'/exam','English lesson')+button('../english/#progress','English review')+button(url(m.id,'learn'),'Review concept')+'<button data-action="repeat">Practise this question again</button></div>';
  }else out+='<button class="primary" data-action="submit">Submit and see marking points</button>';
  return out+'<p class="alert" role="status"></p></div></section>';
}
function drawActivity(focus){
  const {m,lesson:l,mode,record:rec}=active;
  let content;
  if(mode==='learn')content=learn(m,l);
  else if(mode==='guide')content=guidance(m,l,rec);
  else content=sectionTask(m,l,mode,rec);
  const supported=mode==='learn'||mode==='guide';
  const support=supported?'<div class="actions">'+button('../english/#'+m.id,'Read · Lab · Write')+'<button id="tapWords" aria-pressed="false">Turn on word help · 詞義</button></div>':'';
  place(heading(m,mode)+support+content,m.section+' · '+names[mode]);
  root.onclick=null;
  if(supported){
    const toggle=root.querySelector('#tapWords');
    const apply=()=>{
      const lesson=lessons.find(x=>x.id===m.id);
      if(!lesson)return;
      toggle.textContent='Hide word help';toggle.setAttribute('aria-pressed','true');
      assist(root,enrich(lesson,[l.concept,...l.notes.study.paragraphs,l.guide.stem,...l.guide.parts.flat(),...l.notes.explain].join(' ')));
    };
    if(active.showWords)apply();
    toggle.onclick=()=>{active.showWords=!active.showWords;if(active.showWords)apply();else drawActivity()};
  }
  if(m.id==='1.4'&&mode!=='learn')bindSketch(rec,()=>save(m.id,mode,rec));
  if(focus){const el=root.querySelector(focus);if(el){if(!el.matches('textarea,input,button,a'))el.tabIndex=-1;el.focus({preventScroll:true});}}
}
function report(){
  const rows=[],follow=[];
  for(const m of topics.values()){
    const g=read(m.id,'guide'),e=result(read(m.id,'exam')),r=result(read(m.id,'retest'));
    if(!g&&!e&&!r&&!read(m.id,'exam')&&!read(m.id,'retest'))continue;
    const scoreText=v=>v?score(v)+'/'+v.indices.length:'—';
    rows.push('<div class="topic"><div><b>'+m.id+' · '+esc(m.section)+'</b><small style="display:block">Guided: '+(g?.shown?.every(Boolean)?'worked through':g?'started':'—')+' · Independent: '+scoreText(e)+' · Retest: '+scoreText(r)+'</small></div>'+button(url(m.id,'exam'),'Open question')+'</div>');
    const missing=e?.indices.filter(i=>e.marks[i]===false && !(r?.marks[i]===true&&r.indices.includes(i)&&r.examAttempt===e.attempt))??[];
    if(missing.length)follow.push('<li>'+button(url(m.id,'retest'),m.id+' · '+m.section)+' <small>Part '+missing.map(i=>String.fromCharCode(97+i)).join(', ')+'</small></li>');
  }
  place('<section class="hero"><h1>My revision</h1><p>Guided practice and self-marked independent answers are recorded separately on this device.</p></section><section class="card"><h2>Practise next</h2>'+(follow.length?'<ul class="compact">'+follow.join('')+'</ul>':'<p>No missed exam points waiting for a retest.</p>')+'</section><section class="card"><h2>My topics</h2>'+(rows.join('')||'<p>Open a topic and write your first answer to start a record.</p>')+button('#topics','Find a topic')+'</section>','My revision');
}
async function teacher(token){
  const data=await Promise.all(units.map(u=>bank(u.id)));if(token!==revision)return;
  const groups=units.map((u,n)=>'<details class="unit"><summary>Unit '+u.id+' · '+esc(u.title)+'</summary><div class="card">'+u.missions.map(m=>{
    const l=data[n][m.id];return '<details class="teacherrow"><summary>'+m.id+' · '+esc(m.section)+'</summary><p><b>Goal</b> · '+esc(l.goal)+'</p><p><b>Watch for</b> · '+esc(l.coach)+'</p><p>Textbook pp. '+m.printed+' / Unit PDF pp. '+m.pdf+'. '+(l.source?'Related assessment skill: Sun Kei S1 first-term paper, '+esc(l.source)+'.':'Textbook-based original practice.')+'</p>'+['guide','exam','retest'].map(k=>'<h3>'+m.id+'-'+k.toUpperCase()+' · '+names[k]+'</h3><p>'+esc(l[k].stem)+'</p>'+graph(m.id,k)+l[k].parts.map(([p,a],i)=>'<p><b>'+String.fromCharCode(97+i)+'. '+esc(p)+'</b><br>'+esc(a)+(k!=='guide'?' [1]':'')+'</p>').join('')).join('')+button(url(m.id,'exam'),'Student question')+'</details>';
  }).join('')+'</div></details>').join('');
  place('<section class="hero"><h1>Teacher marking guide</h1><p>Original questions, model answers and marking points for all 62 sections. Each part of the retest checks the same skill as the matching exam part.</p></section>'+groups,'Teacher marking guide');
}
async function route(){
  const token=++revision;active=null;
  const [id='topics',requested]=location.hash.slice(1).split('/');
  const area=['progress','teacher'].includes(id)?id:'topics';
  document.querySelectorAll('.site-nav [data-area]').forEach(a=>{
    if(a.dataset.area===area)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  try{
    if(id==='teacher'){place('<p>Opening marking guide…</p>','Teacher');await teacher(token);}
    else if(id==='progress')report();
    else if(topics.has(id)){
      const m=topics.get(id),mode=modes.includes(requested)?requested:'learn';
      place('<p>Opening '+esc(m.section)+'…</p>',m.section);
      const l=(await bank(Number(id.split('.')[0])))[id];if(token!==revision)return;
      const rec=mode==='learn'?null:recordFor(id,mode);
      if(id==='2.1'&&mode==='guide'&&(!rec.labPair&&!rec.answers.some(Boolean)))rec.labPair=labPair();
      active={m,lesson:l,mode,record:rec};drawActivity();
    }else directory();
    if(token===revision){window.scrollTo(0,0);root.focus({preventScroll:true});}
  }catch{if(token===revision)place('<section class="card"><h2>Could not open this topic</h2><button data-action="retry">Try again</button> '+button('#topics','All topics')+'</section>','Try again');}
}
function warn(message,index){
  const box=root.querySelector('.alert');if(box)box.textContent=message;
  if(index!==undefined)root.querySelector('#answer'+index)?.focus();
}
root.addEventListener('input',e=>{
  if(!active?.record)return;
  const {m,mode,record}=active;
  if(e.target.hasAttribute('data-answer'))record.answers[Number(e.target.dataset.answer)]=e.target.value;
  else if(e.target.hasAttribute('data-mark'))record.marks[Number(e.target.dataset.mark)]=e.target.value==='true';
  else return;
  save(m.id,mode,record);
});
root.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const action=btn.dataset.action;if(action==='retry'){route();return;}
  if(btn.dataset.noteJump && active?.mode==='learn'){
    const target=document.getElementById(btn.dataset.noteJump);
    const material=root.querySelector('#note-material');
    if(material.hidden && material.contains(target)){
      material.hidden=false;
      const cover=root.querySelector('.cover-notes');
      cover.textContent='Hide notes';
      cover.setAttribute('aria-expanded','true');
    }
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'start'});
    return;
  }
  if(action==='cover-notes' && active?.mode==='learn'){
    const material=root.querySelector('#note-material');
    material.hidden=!material.hidden;
    btn.setAttribute('aria-expanded',String(!material.hidden));
    btn.textContent=material.hidden?'Show notes':'Hide notes';
    if(!material.hidden)material.scrollIntoView({block:'start'});
    return;
  }
  if(!active?.record)return;
  const {m,mode,record:r}=active;
  if(btn.hasAttribute('data-reveal')){
    const i=Number(btn.dataset.reveal);
    if(!r.answers[i].trim()){warn('Write your first idea before comparing.',i);return;}
    r.shown[i]=true;if(r.shown.every(Boolean))r.status='done';
  }else if(action==='submit'){
    const missing=r.indices.find(i=>!r.answers[i].trim()&&!(m.id==='1.4'&&i===0&&r.strokes.length));
    if(missing!==undefined){warn('Add an answer for this part first.',missing);return;}
    r.status='mark';
  }else if(action==='finish'){
    if(r.indices.some(i=>r.marks[i]===null)){warn('Choose Earned or Needs practice for each point.');return;}
    r.status='done';
  }else if(action==='new-retest'){
    const old=read(m.id,'retest'),indices=retestParts(r);
    if(!old||old.status==='done'||old.examAttempt!==r.attempt||old.indices.join()!==indices.join()){
      save(m.id,'retest',{...newAttempt(indices,old),examAttempt:r.attempt});
    }
    location.hash=url(m.id,'retest');return;
  }else if(action==='repeat'){
    active.record={...newAttempt(r.indices,r),examAttempt:r.examAttempt};save(m.id,mode,active.record);drawActivity('#answer'+r.indices[0]);return;
  }else return;
  save(m.id,mode,r); drawActivity(action==='submit'?'.model':action==='finish'?'.feedback':'#model'+btn.dataset.reveal);
});
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted)route();});
route();

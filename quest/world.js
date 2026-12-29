import {calculation,gestures,parts} from './investigation.js';
import {units} from '../assets/fieldbook-data.js';
import {read,save} from '../revision/records.js';
import {names,heroes,stages,progress,sample} from './state.js';
import {plot,diagram} from './diagrams.js?v=2';
const $=id=>document.getElementById(id),app=$('app');
const topics=units.flatMap(u=>u.missions);
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const destination=id=>id==='2.1'?'../lab/melting/':'#'+id;
const rev=(id,mode,label,cl='')=>'<a href="../revision/#'+id+'/'+mode+'" class="'+cl+'">'+label+'</a>';
const btn=(key,name,cl='')=>'<button data-do="'+key+'" class="'+cl+'">'+esc(name)+'</button>';
const sprite=n=>'<span class="sprite" style="background-position:'+((n-1)%4*100/3)+'% '+Math.floor((n-1)/4)*50+'%"></span>';
const saved=read('world','options')||{};
$('jump').innerHTML+=units.map(u=>'<optgroup label="'+esc(u.title)+'">'+u.missions.map(m=>'<option value="'+m.id+'">'+m.id+' · '+esc(m.section)+'</option>').join('')+'</optgroup>').join('');
$('jump').onchange=e=>{if(e.target.value)location.href=destination(e.target.value)};
$('quiet').checked=saved.quiet??matchMedia('(prefers-reduced-motion: reduce)').matches;
$('lite').checked=!!saved.lite;
let version=0,viewer,frame,quest;
for(const key of ['quiet','lite'])$(key).onchange=()=>{
  save('world','options',{quiet:$('quiet').checked,lite:$('lite').checked});
  $('settings').open=false;route(false);
};
const progressOf=u=>u.missions.filter(m=>progress(m.id).skills[4]).length;
function map(){
  app.innerHTML='<div class="hero"><div class="tag">4D interactive revision world</div><h1>Science <span>Quest</span></h1><p>Explore 11 islands. Collect evidence. Solve 62 science mysteries.</p><div class="pills"><a class="btn primary" href="../lab/melting/">❄ &nbsp; Play The Frozen Laboratory</a><a class="btn" href="../revision/">Browse notes & exams</a></div></div><section class="atlas" aria-label="Unit islands">'+units.map(u=>
    '<a class="isle" href="#unit-'+u.id+'">'+sprite(u.id)+'<span class="pin">'+u.id+'</span><span class="plate"><b>'+names[u.id-1]+'</b><small>'+esc(u.title)+'</small><strong>'+progressOf(u)+' / '+u.missions.length+' mastered &nbsp; →</strong></span></a>').join('')+'</section>';
}
function scene(n){
  return '<div class="scene"><div id="stage" class="stage">'+sprite(n)+'</div><div class="tools" hidden><button aria-label="Zoom in" data-do="plus">+</button><button aria-label="Zoom out" data-do="minus">−</button><button aria-label="Reset view" data-do="center">↺</button></div><span class="label" id="label">Island illustration</span><div id="inside" hidden></div></div><div id="fact" role="status" class="muted"></div>';
}
async function load(kind,id,token){
  if($('lite').checked)return;
  const host=$('stage');
  try{
    const {mount}=await import('./exhibit.js?v=2');
    if(token!==version)return;
    const v=await mount(host,kind,!id,id,name=>{
      $('label').textContent=name;
      const fact=parts[name];
      $('fact').textContent=fact&&(name!=='Canopy'||kind==='drop')?name+' · '+fact:'';
    },$('quiet').checked,(delta,part)=>{
      if(id==='8.1'){action('trial'+(1-quest.g.trial));action('end');return}
      pause();quest.g.pos=Math.min(quest.s.max,Math.max(0,quest.g.pos+delta*quest.s.max));refresh();persist();
    });
    if(token!==version){v?.dispose();return}
    viewer=v;host.querySelector('.sprite').hidden=true;
    $('label').textContent='Drag to rotate · Tap a part';
    if(gestures[id])$('fact').textContent=gestures[id][1];
    document.querySelector('.tools').hidden=!!quest?.inside;
    if(quest)refresh();
    else if(!$('quiet').checked){
      const start=performance.now();let last=0;
      function float(now){
        if(token!==version||viewer!==v)return;
        if(now-last>(v.accelerated?65:320)){last=now;const t=((now-start)%9000)/9000;
          v.update({t,trial:0,index:0,value:1});
        }
        frame=requestAnimationFrame(float);
      }
      frame=requestAnimationFrame(float);
    }
  }catch{if(token===version)$('label').textContent='Still view · Activities available'}
}
function island(u){
  app.innerHTML='<div class="route"><a href="#map">← All islands</a><a href="#progress">My evidence</a></div><div class="grid"><div class="card"><div class="tag">Unit '+u.id+' · '+esc(u.title)+'</div><h1>'+names[u.id-1]+'</h1>'+scene(u.id)+'<p class="muted">Inspect the island exhibit or choose any mission. All topics are open.</p><details><summary>How to play · 玩法</summary><p lang="zh-HK">先預測，再切換 A、B 兩個條件，拖動時間軸，記錄最後一項證據。用觀察解釋原因，最後獨立答題及重測。可隨時直接查看筆記或操卷。</p></details></div><div class="card"><h2>Choose a mission</h2>'+
    u.missions.map(m=>{
      const p=progress(m.id);
      return '<article class="topic"><h3>'+m.id+' &nbsp; '+esc(m.section)+'</h3><div class="pills"><a class="btn primary" href="'+destination(m.id)+'">'+(m.id==='2.1'?'❄ Frozen Lab':p.prediction?'Resume':'Play')+' →</a>'+ '<a href="../english/#'+m.id+'">English</a>'+rev(m.id,'learn','Notes')+rev(m.id,'exam','Exam')+rev(m.id,'retest','Retest')+'</div><small>'+(p.skills[4]?'★ Independent mastery':p.guided?'Guided explanation saved':p.prediction?'Prediction saved':'')+'</small></article>';
    }).join('')+'</div></div>';
  load(heroes[u.id-1],null,version);
}
function report(){
  const rows=topics.map(m=>({m,...progress(m.id)}));
  const total=fn=>rows.filter(fn).length;
  const skills=['Concept understanding','Experimental skills','Data interpretation','Exam answering skills','Independent mastery'];
  app.innerHTML='<div class="route"><a href="#map">← Islands</a><a href="../revision/#progress">Full revision records</a></div><div class="grid"><div class="card"><div class="tag">This browser · Self-marked written work</div><h1>My evidence</h1>'+
    skills.map((label,i)=>{const n=rows.reduce((a,r)=>a+Number(r.skills[i]),0),max=i===3?124:62;return '<div class="row"><b>'+label+'</b><span>'+n+' / '+max+'</span></div><progress aria-label="'+label+'" value="'+n+'" max="'+max+'"></progress>'}).join('')+
    '<p class="note">'+total(r=>r.prediction)+' predictions · '+total(r=>r.guided)+' guided explanations · '+total(r=>r.recovered)+' topics corrected</p><details><summary>How do I earn these?</summary><p>Choose a mechanism, log both trials and read the data. Exam skills count marks on your latest completed independent question. Mastery requires 2/2. A retest records corrections separately. For 2.1 the lab challenge counts until you finish the separate exam.</p></details><p class="muted">Saved on this device when browser storage is available. Clearing site data removes these records.</p></div><div class="card"><h2>Review next</h2>'+
    (rows.filter(r=>r.missed).map(r=>'<div class="topic">'+rev(r.m.id,'retest',r.m.id+' · '+esc(r.m.section)+' →')+'<br>'+r.missed+' missing point(s)</div>').join('')||'<p>No missed points waiting for correction.</p>')+
    '<h2>Mission log</h2>'+(rows.filter(r=>r.prediction||r.exam).map(({m,guided,skills,exam,recovered,retest})=>'<div class="topic"><a href="'+destination(m.id)+'">'+m.id+' '+esc(m.section)+'</a><p>'+(guided?'Guided writing ✓':'Investigation')+' · '+(exam?'Exam '+skills[3]+'/2':'Exam pending')+(recovered?' · Corrected ✓':retest?' · Retest ✓':'')+'</p>'+rev(m.id,'exam','Independent question ↗')+'</div>').join('')||'<a href="../lab/melting/">Start with ice →</a>')+'</div></div>';
}
function persist(){const {g,id}=quest; save(id,'quest',g)}
function pause(){cancelAnimationFrame(frame);if(quest){quest.running=false;if($('play'))$('play').textContent='▶ Play';persist()}}
function live(){
  const q=quest;
  if(q.running){pause();return}
  if(q.g.pos>=q.s.max)q.g.pos=0;
  q.running=true;$('play').textContent='Ⅱ Pause';
  let last=performance.now();
  function run(now){
    if(!q.running||quest!==q)return;
    if(now-last>($('quiet').checked?230:65)){
      q.g.pos=Math.min(q.s.max,q.g.pos+Math.min(350,now-last)*Number($('speed').value)/1550);
      last=now;refresh();
      if(q.g.pos>=q.s.max){pause();return}
    }
    frame=requestAnimationFrame(run);
  }
  frame=requestAnimationFrame(run);
}
function notebook(){
  const {g,c}=quest;
  const list=g.logs.flatMap((l,j)=>l.map(i=>({j,i,...sample(c,j,i)})));
  $('notebook').innerHTML=list.length?'<table><caption>Saved evidence · tap to replay</caption><thead><tr><th>Trial</th><th>'+c.axis+'</th><th>'+c.label+'</th></tr></thead><tbody>'+list.map(r=>'<tr><td>'+btn('replay'+r.j+r.i,'AB'[r.j]+' ↺')+'</td><td>'+r.x+'</td><td>'+esc(r.value)+'</td></tr>').join('')+'</tbody></table>':'<p class="muted">Save a result in each trial.</p>';
}
function refresh(){
  const {g,c,inside,id}=quest;
  const s=quest.s=sample(c,g.trial,g.pos);
  $('time').value=g.pos;
  $('readout').innerHTML='<small>'+('AB'[s.trial])+' · '+c.axis+' '+s.x+' / '+sample(c,s.trial,s.max).x+'</small><br>'+c.label+' &nbsp; <b>'+esc(s.value)+'</b>';
  for(let j=0;j<2;j++)$('trial'+j).setAttribute('aria-pressed',j===s.trial);
  $('stage').hidden=$('label').hidden=inside;
  $('inside').hidden=!inside;
  document.querySelector('.tools').hidden=inside||!viewer;
  $('view').textContent=inside?'Return to exhibit':micro(id)?'Particle view':'Diagram';
  if(inside)$('inside').innerHTML=diagram(c,s,id);else viewer?.update(s);
  $('plot').innerHTML=plot(c,s,g.logs);
  $('table').innerHTML='<table><caption>'+c.label+' · checkpoints</caption><thead><tr><th>'+c.axis+'</th><th>Trial A</th><th>Trial B</th></tr></thead><tbody>'+c.trials[0].map((_,i)=>'<tr><th>'+sample(c,0,i).x+'</th>'+[0,1].map(j=>'<td>'+((j===s.trial&&i<=s.index)||i<=Math.max(-1,...g.logs[j])?esc(c.trials[j][i]):'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
function micro(id){return ['6.1','6.2','6.3','6.4','6.5','2.3'].includes(id)}
function hint(l){
  return '<details><summary>Vocabulary · 繁中提示</summary><p>'+esc(l.terms)+'</p><p lang="zh-HK">'+esc(l.notes.study.hintZh)+'</p></details>';
}
function proof(c){
  const desc=c.label+' · '+c.trials.map((arr,i)=>'AB'[i]+' ('+c.options[i]+') '+arr.join(' → ')).join(' · ');
  const calc=quest.calc;
  return desc+(calc?' · '+calc.ask+' '+calc.answer+' '+calc.unit:'');
}
function task(){
  const {m,g,c,l,id,s,calc}=quest,step=g.step;
  const p=progress(id);
  const phase=step===5&&p.exam?6:step;
  const bits=stages.map((n,i)=>'<span class="'+(i<phase||i===6&&p.retest?'done':i===phase?'now':'')+'">'+(i+1)+' '+n+'</span>').join('');
  let body='<h2>'+esc(c.question)+'</h2>';
  if(step===0)body+='<p>Choose a prediction. You can change your mind after the test.</p>'+c.options.map((a,i)=>btn('predict'+i,'AB'[i]+' · '+a)).join('')+hint(l);
  if(step===1)body+='<p>Play or drag to the last checkpoint in both trials. Save each final result.</p><div class="evidence">'+g.logs.map((a,i)=>'AB'[i]+' '+(a.includes(s.max)?'✓ saved':'○ needed')).join(' &nbsp; · &nbsp; ')+'</div><p lang="zh-HK">選 A 和 B，分別記錄最後一格。</p>';
  if(step===2){
    const j=quest.target;
    if(calc){
      const rows=c.trials[0].map((v,i)=>'<tr><th>'+sample(c,0,i).x+'</th><td>'+v+'</td><td>'+c.trials[1][i]+'</td></tr>').join('');
      body+='<table><caption>'+esc(c.label)+'</caption><thead><tr><th>'+esc(c.axis)+'</th><th>A</th><th>B</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<label for="reading"><b>'+esc(calc.ask)+'</b> ('+esc(calc.unit)+')</label><input id="reading" type="text" inputmode="decimal" placeholder="Number only" autocomplete="off">'+btn('read','Check reading','primary')+'<details><summary>One hint</summary><p>'+esc(calc.help)+'</p></details>';
    }else body+='<p class="evidence">'+esc(c.options[j])+' · '+esc(c.trials[j].join(' → '))+'</p><p>Which entry was recorded last for trial '+('AB'[j])+'?</p>'+[...new Set(c.trials[j])].sort().map(v=>btn('choice'+c.trials[j].lastIndexOf(v),v)).join('');
    body+=hint(l);
  }
  if(step===3){
    body+='<p class="evidence">'+esc(proof(c))+'</p>';
    if(!g.conclusion)body+='<p>Look again. Which answer is supported?</p>'+c.options.map((a,i)=>btn('conclude'+i,'AB'[i]+' · '+a)).join('');
    else body+='<p>Which idea best explains the evidence?</p>'+[c.term,c.trap].sort().map(term=>btn(term===c.term?'idea':'trap',term)).join('')+hint(l);
  }
  if(step===4){
    body+='<p class="evidence">Your prediction · '+esc(c.options[g.prediction])+'<br>Supported answer · '+esc(c.options[c.right])+'</p><p>'+esc(proof(c))+'</p><p><b>'+esc(c.term)+'</b> · '+esc(c.why)+'</p><details><summary>Sentence starter · 答題提示</summary><p>I chose … because the records show … . This happens because …</p><p lang="zh-HK">先指出條件和證據，再用科學原理解釋。數值要附單位。</p></details><label for="writing"><b>Explain</b> your choice in two sentences.</label><textarea id="writing" maxlength="1400"></textarea>';
    if(g.shown)body+='<div class="note"><b>Model answer</b><p>'+esc(c.options[c.right])+'. '+esc(proof(c))+'. '+esc(c.why)+'</p>Watch out for “'+esc(c.trap)+'”.</div>'+['I used the relevant evidence and units where needed.','I linked the evidence to '+c.term+'.'].map((t,i)=>'<label class="check"><input type="checkbox" id="mark'+i+'" '+(g.marks[i]?'checked':'')+'>'+esc(t)+' (1)</label>').join('')+btn('finish','Save my self-check','primary');
    else body+=btn('model','Compare with a model answer','primary');
  }
  if(step===5){
    body='<h2>Take it into the exam</h2><p class="evidence">✓ Prediction · ✓ Evidence · ✓ '+esc(c.term)+'</p><p>Guided writing · '+g.marks.filter(Boolean).length+'/2</p>'+(!g.marks[0]?'<p>Review the readings and include units.</p>':'')+(!g.marks[1]?'<p>Explain why using '+esc(c.term)+'.</p>':'')+
      '<p>Answer a new question without hints. Self-mark each point, then retry the points you missed.</p>'+rev(id,'exam','6 · Independent exam'+(p.exam?' · '+p.skills[3]+'/2':'')+' →','btn primary')+rev(id,'retest','7 · '+(p.missed?'Retest '+p.missed+' missed point(s)':p.retest?'Retest passed ✓':'Transfer retest'),'btn')+btn('edit','Improve my explanation')+btn('new','Predict again')+'<a class="btn" href="#progress">See my progress</a>';
  }
  $('grid').classList.toggle('play',step===1);
  $('task').innerHTML='<div class="steps">'+bits+'</div>'+body+'<div role="status" id="feedback" class="alert"></div>';
  if($('writing')){$('writing').value=g.draft;$('writing').oninput=e=>{g.draft=e.target.value;persist()}}
  for(const i of [0,1])if($('mark'+i))$('mark'+i).onchange=e=>{g.marks[i]=e.target.checked;persist()};
  if($('reading'))$('reading').onkeydown=e=>{if(e.key==='Enter')action('read')};
  persist();
}
function mission(m,c,l){
  const id=m.id,n=Number(id.split('.')[0]);
  const g=read(id,'quest')||{step:0,trial:0,pos:0,logs:[[],[]],marks:[false,false],draft:''};
  quest={m,c,g,l,id,calc:calculation(id,c),inside:g.step===3,target:(n+Number(id.split('.')[1]))%2};
  const max=c.trials[0].length-1;
  app.innerHTML='<div class="route"><a href="#unit-'+n+'">← '+names[n-1]+'</a>'+ '<a href="../english/#'+id+'">Science English</a>'+rev(id,'learn','Notes')+rev(id,'guide','Guided practice')+rev(id,'exam','Direct exam')+rev(id,'retest','Retest')+'</div><div class="card" style="margin-bottom:14px"><div class="tag">Mission '+id+' · '+esc(m.section)+'</div><h2>'+esc(l.goal)+'</h2><small>Original practice · Simplified model · '+(['6.3','10.2','11.7','1.1'].includes(id)?'Compare proposed explanations. Some are deliberately incorrect.':'Illustrative records. The exhibit shows the topic. Read exact results at each checkpoint.')+'</small></div>'+
    '<div id="grid" class="grid mission"><div class="stack experiment"><section class="card"><div class="row"><b>Explore the exhibit</b><button id="view" data-do="view">Diagram</button></div><div class="choices">'+c.options.map((a,i)=>'<button id="trial'+i+'" data-do="trial'+i+'">'+'AB'[i]+' · '+esc(a)+'</button>').join('')+'</div>'+scene(n)+'<div class="readout" id="readout"></div><input aria-label="Replay checkpoints" type="range" id="time" step="0.01" value="0" min="0" max="'+max+'"><div class="row">'+btn('back','↤ Start')+'<button data-do="play" id="play" class="primary">▶ Play</button><select id="speed" aria-label="Playback speed"><option value=".5">½×</option><option selected value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select>'+btn('end','End ↦')+'</div><div class="tabs">'+btn('save','＋ Save evidence','gold')+'</div><div id="notice" role="status"></div></section><section class="card log"><h2>Evidence notebook</h2><div id="plot"></div><details><summary>Readings table</summary><div id="table"></div></details><div id="notebook"></div></section></div><section class="card" id="task"></section></div>';
  $('time').oninput=e=>{pause();g.pos=Number(e.target.value);refresh();persist()};
  refresh();notebook();task();load(c.model,id,version);
}
function action(key){
  if(['plus','minus','center'].includes(key)){viewer?.control(0,0,key==='plus'?.15:-.15,key==='center');return}
  if(!quest)return;
  if(key==='review'){$('task').scrollIntoView({block:'start'});return}
  const {g,c,s}=quest;
  const next=i=>{pause();g.step=i;task();refresh()};
  const feedback=t=>$('feedback').textContent=t;
  if(key.startsWith('predict')){g.prediction=+key.at(-1);next(g.logs.every(a=>a.includes(s.max))?2:1);return}
  if(key==='play'){live();return}
  if(key==='view'){$('fact').textContent='';quest.inside=!quest.inside;refresh();return}
  if(key.startsWith('trial')||key.startsWith('replay')||key==='back'||key==='end'){
    pause();
    if(key.startsWith('trial'))g.trial=+key.at(-1);
    if(key.startsWith('replay'))g.trial=+key.at(-2);
    g.pos=key==='end'?s.max:key.startsWith('replay')?+key.at(-1):0;
    $('notice').textContent='';refresh();persist();return;
  }
  if(key==='save'){
    pause();
    const a=g.logs[s.trial];
    if(!a.includes(s.index)){a.push(s.index);a.sort((a,b)=>a-b)}
    notebook();refresh();persist();
    const both=g.logs.every(l=>l.includes(s.max));
    $('notice').textContent='Saved '+('AB'[s.trial])+' · '+s.value+' '+s.unit+'. '+(g.step===0?'Make your prediction.':both?'Both final results saved.':s.index===s.max?'Switch to trial '+('BA'[s.trial])+'.':'Continue to the last checkpoint.');
    if(g.step===1){if(both){next(2);$('notice').innerHTML+='<br><a href="#" data-do="review">Check my readings ↑</a>'}else task()}
    return;
  }
  if(key==='read'||key.startsWith('choice')){
    const expected=quest.calc?.answer??c.trials[quest.target].at(-1),v=$('reading')?.value.trim();
    if(s.numeric?v!==''&&Number(v)===expected:c.trials[quest.target][+key.at(-1)]===expected){g.reading=true;quest.inside=true;next(3)}
    else if(quest.calc)feedback(quest.calc.help+' Enter the number in '+quest.calc.unit+'.');
    else feedback('Follow the order of the clues. Find the last entry for '+('AB'[quest.target])+'.');
  }
  if(key.startsWith('conclude')){
    if(+key.at(-1)===c.right){g.conclusion=true;task()}else feedback('Check the comparison again. '+c.why);
  }
  if(key==='trap'){feedback('Look again at what changes. '+c.why);g.help=true;persist()}
  if(key==='idea'){g.term=true;next(4)}
  if(key==='model'||key==='finish'){
    if(!g.draft.trim()){feedback('Write your own explanation before checking it.');return}
    if(key==='model'){g.shown=true;task()}else{g.written=true;next(5)}
  }
  if(key==='edit')next(4);
  if(key==='new'){
    pause();g.trial=0;g.pos=0;quest.inside=false;g.shown=false;g.conclusion=false;g.draft='';g.marks=[false,false];
    g.pastLogs=g.logs;g.logs=[[],[]];notebook();next(0);
  }
}
app.addEventListener('click',e=>{const k=e.target.closest('[data-do]')?.dataset.do;if(k){e.preventDefault();action(k)}});
async function route(scroll=true){
  const token=++version;
  pause();quest=null;viewer?.dispose();viewer=null;
  document.body.classList.toggle('quiet',$('quiet').checked);
  const id=location.hash.slice(1),m=topics.find(x=>x.id===id),u=units.find(x=>'unit-'+x.id===id);
  $('jump').value=m?id:'';
  if(scroll)window.scrollTo(0,0);
  document.title=(m?m.section:u?names[u.id-1]:id==='progress'?'My evidence':'4D Interactive Revision World')+' · Science Quest';
  if(id==='2.1'){location.replace('../lab/melting/');return}
  if(m){
    app.innerHTML='<div class="card">Opening the experiment…</div>';
    try{
      const [{cases},data]=await Promise.all([import('./cases.js'),fetch('../revision/units/'+id.split('.')[0]+'.json').then(r=>r.json())]);
      if(token===version)mission(m,cases[id],data[id]);
    }catch(e){if(token===version){app.innerHTML='<div class="card">Could not load this topic. <a href="">Try again</a> · '+rev(id,'learn','Open revision notes')+'</div>';console.error(e)}}
  }else if(u)island(u);else if(id==='progress')report();else map();
}
window.addEventListener('hashchange',()=>route());
window.addEventListener('pageshow',e=>{if(e.persisted)route(false)});
window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&quest)pause()});
route();

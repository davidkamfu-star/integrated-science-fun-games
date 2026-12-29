import {unitIcon} from './unit-icons.js';
import {units} from './fieldbook-data.js';

const app = document.querySelector('#app');
const missions = units.flatMap(unit => unit.missions);
const key = 'science-hub-missions-v1';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let saved = readProgress();
let round;

function readProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
function complete(id) {
  saved = {...readProgress(), ...saved, [id]:true};
  try { localStorage.setItem(key, JSON.stringify(saved)); } catch { /* Play continues in this tab. */ }
}
const completed = list => list.filter(m => saved[m.id]).length;
const link = (to, label, cls='') => '<a class="'+cls+'" href="'+to+'">'+esc(label)+'</a>';
const missionLink = (m,label,cls) => link('#mission-'+m.id,label,cls);
const unitLink = (unit,label,cls) => link('#unit-'+unit.id,label,cls);
const progressBar = (count,total) => '<div class="rail" aria-hidden="true"><i style="width:'+Math.round(100*count/total)+'%"></i></div>';
const kindNames = {choice:'Evidence check',order:'Sequence',number:'Calculation',graph:'Graph reading'};
function examPicker() {
  const groups = units.map(u => '<optgroup label="Unit '+u.id+' · '+esc(u.title)+'">'+u.missions.map(m =>
    '<option value="'+m.id+'" '+(m.id==='2.1'?'selected':'')+'>'+m.id+' · '+esc(m.section)+'</option>'
  ).join('')+'</optgroup>').join('');
  return '<form id="exam-picker" class="quick-exam"><label for="exam-topic">Start an exam question</label><select id="exam-topic" name="topic">'+groups+'</select><button class="primary" type="submit">Start question <span aria-hidden="true">→</span></button></form>';
}
function home() {
  const cards=units.map(u=>'<a class="atlas-tile tone-'+((u.id-1)%4)+'" href="#unit-'+u.id+'">'+unitIcon(u.id)+
    '<span class="tile-copy"><small>Unit '+u.id+' · '+u.missions.length+' topics</small><strong>'+esc(u.title)+'</strong>'+
    (completed(u.missions)?'<small>'+completed(u.missions)+' missions complete</small>':'')+'</span><span class="tile-arrow" aria-hidden="true">→</span></a>').join('');
  return `<section class="front">
    <div class="intro"><p class="overline">Junior secondary · Integrated Science</p>
      <h1>Science<br><em>revision.</em></h1><p class="intro-text">Read the notes, try a worked example, then check what you can answer on your own.</p>
      <div class="front-links"><a class="cta" href="./revision/">Find revision notes <span aria-hidden="true">→</span></a><a href="./english/#2.1">Science English · 2.1</a><a href="./english/#topics">English by topic</a><a href="./quest/">Explore the 4D world</a><a href="./arcade/">Chapter games</a></div>
    </div>
    <a class="feature" href="./quest/" style="background:linear-gradient(#7edaff,#e4faff 54%,#6ad8ea 55%,#419beb)">
      <div aria-hidden="true" style="position:absolute;inset:0 0 23%;display:flex;align-items:center;justify-content:center">
        ${[0,6,10].map((i,j)=>'<span style="display:block;flex:none;width:'+(j===1?'47%':'33%')+';aspect-ratio:520/476;background:url(./quest/regions.webp) '+i%4*100/3+'% '+Math.floor(i/4)*50+'%/400% 300%;margin:0 -3%;z-index:'+(j===1?2:1)+'"></span>').join('')}
      </div>
      <div class="feature-caption"><div><small>11 islands · 62 missions</small><strong>Play Science Quest</strong></div><span aria-hidden="true">→</span></div>
    </a>
  </section>`+
    '<section class="atlas"><div class="section-heading"><h2>Revision notes by unit</h2><span>'+units.length+' units · '+missions.length+' topics</span></div><div class="atlas-grid">'+cards+'</div></section>'+
    examPicker()+'<footer class="hub-footer">'+link('./quest/','Science Quest')+link('./revision/#progress','My revision')+link('water.html','Water games')+link('#teacher','Textbook mission map')+'</footer>';
}
function unitView(u) {
  const next=u.missions.find(m=>!saved[m.id]) || u.missions[0];
  const rows=u.missions.map(m=>'<article class="unit-topic"><div><small>Section '+m.id+'</small><h2>'+esc(m.section)+'</h2><p>'+esc(m.title)+' · '+kindNames[m.kind]+(saved[m.id]?' · Mission completed':'')+'</p></div><div class="unit-actions">'+link('./revision/#'+m.id+'/learn','Read notes','btn')+link('./revision/#'+m.id+'/exam','Exam question','quiet')+link('./english/#'+m.id,'Science English','quiet')+link('./quest/#'+m.id,'4D quest','quiet')+missionLink(m,'Play mission','quiet')+'</div></article>').join('');
  return '<div class="course">'+link('#home','← All units','back')+'<section class="unit-cover tone-'+((u.id-1)%4)+'">'+unitIcon(u.id)+'<div><small>Unit '+u.id+'</small><h1>'+esc(u.title)+'</h1><p>'+u.missions.length+' topics · Revision notes and practice</p></div></section><div class="actions">'+link('./revision/#'+u.missions[0].id+'/learn','Read the first topic','btn')+link('./arcade/?unit='+u.id,'Play chapter game','quiet')+missionLink(next,'Open next mission','quiet')+(u.id===2?link('water.html','Water games','quiet'):'')+'</div><div class="unit-rows">'+rows+'</div></div>';
}
function teacherMap() {
  return '<section class="teacher">'+link('#home','← All units','back')+'<h1>Textbook mission map</h1><p>One mission per numbered section across 11 units. Each row identifies the skill practised and the pages supporting it. The activities use original scenarios and illustrative data.</p><div class="links">'+link('./revision/#teacher','Exam marking guide','btn')+link('./textbook-map.csv','Download lesson map (CSV)','quiet')+link('water.html','Original Water games')+'</div><p class="meta">Water already had five quiz questions per section. The new missions add graph reading, model interpretation, calculations and decisions. The other ten units are new to the hub.</p>'+
    units.map(u=>'<details><summary>Unit '+u.id+' · '+esc(u.title)+' ('+u.missions.length+')</summary><div class="tablebox"><table><thead><tr><th>Section</th><th>Existing quiz focus</th><th>New task</th><th>Printed / PDF pages</th></tr></thead><tbody>'+u.missions.map(m=>'<tr><td>'+m.id+' '+esc(m.section)+'</td><td>'+esc(m.prior)+'</td><td>'+missionLink(m,m.title)+'<br>'+esc(m.prompt)+(m.follow?'<br>'+esc(m.follow.prompt):'')+'</td><td>'+m.printed+' / '+m.pdf+'</td></tr>').join('')+'</tbody></table></div></details>').join('')+'</section>';
}
function table(rows) {
  return '<div class="tablebox"><table><thead><tr>'+rows[0].map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const graphSets = {
  'graph:heat': {points:[[0,-10],[1,0],[3,0],[6,30]], min:-10,max:30, ticks:[-10,0,10,20,30], quantity:'Temperature (°C)',time:'Time (min)'},
  'graph:motion': {points:[[0,0],[2,4],[4,4],[6,8]],min:0,max:8,ticks:[0,2,4,6,8],quantity:'Distance travelled (m)',time:'Time (s)'}
};
function graphView(task,locked) {
  const {points,min,max,ticks,quantity,time}=graphSets[task.items[0]];
  const x=v=>75+v*65, y=v=>209-150*(v-min)/(max-min);
  const grid=ticks.map(v=>'<path d="M70 '+y(v)+' H472" stroke="#c1d5da"/><text x="59" y="'+(y(v)+5)+'" text-anchor="end">'+v+'</text>').join('');
  const segments=points.slice(1).map(([tx,ty],i)=>{
    const [sx,sy]=points[i],label='ABC'[i], coords='x1="'+x(sx)+'" y1="'+y(sy)+'" x2="'+x(tx)+'" y2="'+y(ty)+'"';
    return '<g class="seg" '+(locked?'':'role="button" tabindex="0" aria-label="Select segment '+label+'" data-segment="'+label+'"')+'><line class="trace" '+coords+'/><line '+coords+' stroke="transparent" stroke-width="30"/><text x="'+((x(sx)+x(tx))/2)+'" y="'+((y(sy)+y(ty))/2-9)+'" text-anchor="middle" font-weight="700">'+label+'</text></g>';
  }).join('');
  const ticksX=[0,1,2,3,4,5,6].map(t=>'<text x="'+x(t)+'" y="230" text-anchor="middle">'+t+'</text>').join('');
  return '<svg class="graph" viewBox="0 0 500 265" role="group" aria-label="'+quantity+' against '+time+'"><text x="22" y="28" font-weight="700">'+quantity+'</text>'+grid+'<path d="M75 50 V209 H468" fill="none" stroke="#496579"/>'+ticksX+segments+'<text x="270" y="257" text-anchor="middle">'+time+'</text></svg><details class="graph-data"><summary>Read graph values as a table</summary>'+table([['Segment',time,quantity],...points.slice(1).map((p,i)=>['ABC'[i],points[i][0]+' to '+p[0],points[i][1]+' to '+p[1]])])+'</details>';
}
function shuffle(items) {
  const order=[...items];
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  if(items.length>1 && items.every((v,i)=>v===order[i]) && round?.task.kind==='order') order.reverse();
  return order;
}
function start(m,stage=0) {
  const task=stage?m.follow:m;
  round={m,task,stage,order:[],sequence:[],wrong:null,correct:false,number:''};
  round.order=shuffle(task.items);
}
function controls() {
  const r=round,t=r.task,disabled=r.correct?' disabled':'';
  if(t.kind==='number') return '<form class="entry" id="number-answer"><label for="value">Your answer</label><input id="value" type="number" step="any" required value="'+esc(r.number)+'"'+disabled+'><button class="primary"'+disabled+'>Check answer</button></form>';
  if(t.kind==='graph') return graphView(t,r.correct)+'<div class="graph-options">'+['A','B','C'].map(s=>'<button class="choice" data-segment="'+s+'"'+disabled+'>Segment '+s+'</button>').join('')+'</div>';
  const seq=t.kind==='order';
  return (seq?'<div class="meta">Selected order · '+r.sequence.length+' / '+t.items.length+'</div><ol class="ordered">'+r.sequence.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ol>':'')+
    '<div class="options">'+r.order.map((v,i)=>'<button class="choice '+(r.correct && !seq && v===t.items[0]?'chosen':r.wrong===v?'miss':'')+'" data-choice="'+i+'"'+(r.correct || (seq && r.sequence.includes(v))?' disabled':'')+'>'+esc(v)+'</button>').join('')+'</div>'+
    (seq && !r.correct?'<div class="actions"><button class="quiet" data-undo '+(!r.sequence.length?'disabled':'')+'>Undo last</button><button class="primary" data-check-order '+(r.sequence.length!==t.items.length?'disabled':'')+'>Check sequence</button></div>':'');
}
function meltingLabLink() {
  let earned=false;
  try { earned=JSON.parse(localStorage.getItem('integrated-science-lab-2.1-badge-v1'))?.version===1; } catch { /* The link also works without local storage. */ }
  return '<div class="actions"><a class="btn" href="./lab/melting/">Play 3D lab</a>'+(earned?'<span class="tag">✓ Evidence Detective</span>':'')+'</div>';
}
function displayRound() {
  const {m,task,correct,wrong,stage}=round,u=units[Number(m.id.split('.')[0])-1],next=u.missions[u.missions.indexOf(m)+1];
  app.innerHTML='<div class="course">'+unitLink(u,'← Unit '+u.id+' · '+u.title,'back')+'<article class="sheet"><div class="between"><span class="kicker">Section '+m.id+' · '+esc(m.section)+'</span><span class="tag">'+(m.follow?'Step '+(stage+1)+' of 2 · ':'')+kindNames[task.kind]+'</span></div><h1>'+esc(m.title)+'</h1>'+(m.id==='2.1'?meltingLabLink():'')+
    (!stage?'<div class="evidence"><span class="kicker">'+(m.evidence.includes(';;')?'Field data':'Field note')+'</span>'+(m.evidence.includes(';;')?table(m.evidence.split(';;').map(r=>r.split('~'))):'<p>'+esc(m.evidence)+'</p>')+'</div>':'')+
    '<div class="actions">'+link('./revision/#'+m.id+'/learn','Revise the concept','quiet')+link('./revision/#'+m.id+'/exam','Try exam question','quiet')+'</div><h2 class="prompt">'+esc(task.prompt)+'</h2>'+controls()+
    (wrong!==null || correct?'<div class="status '+(correct?'':'try')+'" role="status" tabindex="-1"><strong>'+(correct?(m.follow&&!stage?'Correct · evidence identified':'Mission completed'):'Try again')+'</strong><p>'+esc(correct?task.reason:task.hint)+'</p></div>':'')+
    (correct?'<div class="actions">'+(m.follow&&!stage?'<button class="primary" data-follow>Explain the science</button>':(next?missionLink(next,'Next mission','btn'):unitLink(u,'Back to unit','btn'))+link('#home','All units','quiet'))+'</div>':'')+
    '<p class="refs">Textbook §'+m.id+' · Printed pp. '+m.printed+' · Unit '+u.id+' PDF pp. '+m.pdf+'</p></article></div>';
}
function grade(ok,value) {
  round.correct=ok;round.wrong=ok?null:value;
  if(ok && (!round.m.follow || round.stage)) complete(round.m.id);
  if(!ok && round.task.kind==='order') round.sequence=[];
  displayRound();
  app.querySelector('.status')?.focus({preventScroll:true});
}
function choose(target) {
  if(!round || round.correct) return;
  if(target.hasAttribute('data-segment')) {const s=target.dataset.segment;grade(s==='B',s);return;}
  if(target.hasAttribute('data-undo')) {round.sequence.pop();round.wrong=null;displayRound();return;}
  if(target.hasAttribute('data-check-order')) {grade(round.sequence.every((v,i)=>v===round.task.items[i]) && round.sequence.length===round.task.items.length,'sequence');return;}
  if(!target.hasAttribute('data-choice')) return;
  const v=round.order[Number(target.dataset.choice)];
  if(round.task.kind==='order') {
    if(!round.sequence.includes(v)) round.sequence.push(v);
    round.wrong=null;displayRound();
    (app.querySelector('.options button:not(:disabled)') || app.querySelector('[data-check-order]'))?.focus({preventScroll:true});
  } else grade(v===round.task.items[0],v);
}
app.addEventListener('click', e=>{
  const t=e.target.closest('button,[data-segment]');if(!t||t.disabled)return;
  if(t.hasAttribute('data-follow')) {start(round.m,1);displayRound();app.querySelector('.prompt')?.scrollIntoView({block:'nearest'});return;}
  choose(t);
});
app.addEventListener('keydown',e=>{if(e.target.matches('g[data-segment]') && ['Enter',' '].includes(e.key)){e.preventDefault();choose(e.target);}});
app.addEventListener('submit',e=>{
  if(e.target.id==='exam-picker'){
    e.preventDefault();
    const id=new FormData(e.target).get('topic');
    if(missions.some(m=>m.id===id))location.assign('./revision/#'+id+'/exam');
    return;
  }
  if(e.target.id!=='number-answer')return;e.preventDefault();const v=e.target.querySelector('input').value;if(v.trim()==='')return;round.number=v;grade(Number(v)===Number(round.task.items[0]),v);});
function render() {
  const hash=location.hash.slice(1);round=null;
  if(['worlds','home-water','lab','achievements'].includes(hash)) {location.replace('water.html#'+hash);return;}
  const mission=missions.find(m=>hash==='mission-'+m.id), unit=units.find(u=>hash==='unit-'+u.id);
  if(mission) {start(mission);displayRound();}
  else app.innerHTML=unit?unitView(unit):hash==='teacher'?teacherMap():home();
  document.title=(mission?.title || unit?.title || (hash==='teacher'?'Textbook mission map':'Science revision'))+' · Science Hub';
  window.scrollTo(0,0);app.focus({preventScroll:true});
}
window.addEventListener('hashchange',render);
window.addEventListener('storage',e=>{if(e.key===key){saved=readProgress();if(!round)render();}});
render();

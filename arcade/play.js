import {units} from '../assets/fieldbook-data.js';
import {games} from './catalog.js';
import {fresh,controls,operate,check} from './bench.js';
import {picture} from './diagrams.js';
const root=document.querySelector('#arcade'),params=new URLSearchParams(location.search);
const id=Number(params.get('unit')),unit=units.find(u=>u.id===id),game=games[id-1];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=i=>'science-chapter-arcade-v1-'+i;
function stored(i){try{return JSON.parse(localStorage.getItem(key(i)))||{};}catch{return {};}}
const gameURL=i=>'./?unit='+i;
function directory(){
 document.title='Chapter revision games · Integrated Science';
 root.innerHTML='<section class="games-hero"><p class="kicker">Integrated Science</p><h1>Chapter revision games</h1><p>Choose your chapter. Solve three practical challenges, then try a two-mark exam question on your own.</p><a class="btn" href="../lab/melting/replay/" style="background:white;color:#21458c">2.1 · Catch the melting plateau</a> <a class="btn" href="../lab/motion/" style="background:white;color:#21458c">11.1 · Catch the stopped trolley</a></section><div class="tiles">'+games.map((g,i)=>'<a class="tile" href="'+gameURL(i+1)+'"><span class="tile-icon" aria-hidden="true">'+g.icon+'</span><span class="kicker">Unit '+(i+1)+' · '+esc(units[i].title)+'</span><strong>'+esc(g.title)+'</strong><small>'+esc(g.intro)+'</small><span class="play">'+(stored(i+1).finished?'Replay chapter game':'Play chapter game')+'</span></a>').join('')+'</div>';
}
let session,scene,mode='diagram',loading=false,can3d=true,notice='',tone='',timer=0,startDrop=0,epoch=0;
function initial(attempt=0){return {version:1,attempt,round:0,state:fresh(game.kind),assisted:[false,false,false],passed:false,stage:'play',answer:'',rubric:[false,false],number:'',finished:false};}
function save(){try{localStorage.setItem(key(id),JSON.stringify(session));}catch{/* The current session stays playable. */}}
function score(){return session.assisted.filter(v=>!v).length;}
function subtopics(){return '<div class="unit-foot"><details><summary>Revise all '+unit.missions.length+' textbook sections</summary>'+unit.missions.map(m=>'<a href="../#mission-'+m.id+'">'+m.id+' '+esc(m.section)+'</a>').join('')+'</details></div>';}
function head(){return '<div class="arc-links"><a class="back" href="./">‹ All chapter games</a><a class="back" href="../#unit-'+id+'">Unit revision</a></div><div class="game-title"><span class="kicker">Unit '+id+' · '+esc(unit.title)+'</span><h1>'+esc(game.title)+'</h1><p>'+esc(game.intro)+'</p></div>';}
function shell(){
 root.innerHTML=head()+'<div class="workbench"><section class="board"><div class="board-head"><h2>Game bench</h2><button class="model-toggle" id="mode">Inspect in 3D</button></div><div class="prompt-mobile" id="mobile-goal"></div><div class="stage"><div class="diagram-host"></div><div class="model-host" hidden></div><div class="model-tools" hidden><button class="mini" data-view="in" aria-label="Zoom in">+</button><button class="mini" data-view="out" aria-label="Zoom out">−</button><button class="mini" data-view="reset">Reset view</button></div></div><p class="readout"></p><div class="instruments"></div></section><section class="job"></section></div>'+subtopics();
 mode='diagram';scene=null;loading=false;epoch++;draw();document.title=game.title+' · Integrated Science';
}
function draw(){
 const r=game.rounds[session.round],s=session.state,v=picture(game,r,s,session.round);
 const section=game.sections?.[session.round]||game.section;
 document.querySelector('#mobile-goal').textContent=r.goal;
 document.querySelector('.diagram-host').innerHTML=v.svg;document.querySelector('.readout').textContent=v.info;
 const show=mode==='3d';document.querySelector('.diagram-host').hidden=show;document.querySelector('.model-host').hidden=!show;document.querySelector('.model-tools').hidden=!show;
 const toggle=document.querySelector('#mode');toggle.textContent=loading?'Opening model…':show?'Use diagram':'Inspect in 3D';toggle.hidden=!can3d;toggle.disabled=loading;
 if(show&&scene)scene.update(game,r,s,session.round);
 document.querySelector('.instruments').innerHTML=controls(game,r,s,session.round).map(f=>'<fieldset><legend>'+esc(f.label)+'</legend><div class="chips">'+f.options.map(o=>'<button data-op="'+esc(o.action)+'" aria-pressed="'+!!o.selected+'" '+(session.passed || (o.action==='drop' && s.waiting)?'disabled':'')+'>'+esc(o.label)+'</button>').join('')+'</div></fieldset>').join('');
 const n=game.kind==='density'||game.kind==='reaction'&&session.round!==1;
 document.querySelector('.job').innerHTML='<div class="progress-steps">'+[0,1,2].map(i=>'<i class="'+(i<=session.round?'on':'')+'"></i>').join('')+'</div><span class="kicker">Challenge '+(session.round+1)+' of 3</span><h2>'+esc(r.goal)+'</h2>'+
 (n&&!session.passed?'<label class="number">Your answer ('+(game.kind==='density'?'g/cm³':'cm')+')<input id="number" type="number" inputmode="decimal" step="any" value="'+esc(session.number)+'"></label>':'')+
 (session.passed?'<div class="status-box" role="status"><b>Challenge cleared</b><br>'+esc(r.why)+'</div><button class="btn" data-act="next">'+(session.round===2?'Try the exam question':'Next challenge')+'</button>':'<div class="actionbar"><button class="btn" data-act="check">Check my result</button><button class="mini" data-act="hint">One hint</button></div>')+
 (notice?'<p role="status" class="status-box '+(tone==='help'?'help':'')+'">'+esc(notice)+'</p>':'')+
 '<p class="note">Textbook §'+section+' · '+esc(unit.missions.find(m=>m.id===section)?.section)+'</p>';
}
function runOp(op){
 if(session.stage!=='play'||session.passed)return;
 const s=session.state,r=game.rounds[session.round];
 notice='';
 if(game.kind==='reaction'&&op==='drop'){
  if(s.waiting)return;
  if(s.dropping){s.drop=Math.min(40,Math.max(1,Math.round(490.5*((performance.now()-startDrop)/1000*.45)**2)));s.dropping=false;clearTimeout(timer);}
  else{delete s.drop;s.waiting=true;draw();timer=setTimeout(()=>{s.waiting=false;s.dropping=true;startDrop=performance.now();draw();timer=setTimeout(()=>{if(s.dropping){s.dropping=false;notice='The ruler passed the scale. Try again or use a recorded catch.';tone='help';draw();}},680);},650+Math.random()*600);return;}
 }else{if(op==='recorded')clearTimeout(timer);operate(game,r,s,op,session.round);}
 save();draw();
 const b=root.querySelector('[data-op="'+op+'"]');b?.focus({preventScroll:true});
}
async function toggleMode(){
 if(loading)return;
 if(mode==='3d'){mode='diagram';draw();return;}
 const token=epoch;loading=true;draw();
 try{
  const {mountScene}=await import('./scene.js');
  if(token!==epoch||session.stage!=='play')return;
  const host=document.querySelector('.model-host');host.hidden=false;
  scene??=mountScene(host,runOp,()=>{can3d=false;mode='diagram';notice='The diagram is active. Your challenge continues.';tone='help';if(session.stage==='play')draw();});
  mode='3d';
 }catch{mode='diagram';can3d=false;notice='The diagram is active on this device. All game controls are available.';tone='help';}
 finally{loading=false;if(token===epoch&&session.stage==='play')draw();}
}
function independent(){
 clearTimeout(timer);epoch++;scene?.dispose();scene=null;
 const q=game.exams[session.attempt%game.exams.length];
 const marking=session.stage==='mark',finished=session.stage==='done';
 root.innerHTML=head()+'<section class="exit"><span class="kicker">'+(finished?'Chapter game completed':'Independent exam practice · 2 marks')+'</span><h2>'+(finished?'Your revision record':'Your turn on paper')+'</h2>'+
 (finished?'<p><b>'+score()+' / 3 challenges</b> cleared without a hint or incorrect check.</p><p><b>'+session.rubric.filter(Boolean).length+' / 2 marks</b> on your self-marked written response.</p>':'<p>'+esc(q.question)+'</p>')+
 (marking||finished?'<p class="note">Your submitted answer</p><p class="answer-copy">'+esc(session.answer)+'</p>':'<label>Write your answer before viewing the marking points.<textarea id="answer" maxlength="1800">'+esc(session.answer)+'</textarea></label>')+
 (marking?'<fieldset><legend>Self-mark · tick each point your answer earns</legend>'+q.marks.map((m,i)=>'<label class="mark"><input type="checkbox" data-mark="'+i+'" '+(session.rubric[i]?'checked':'')+'><span>'+esc(m)+' <b>[1]</b></span></label>').join('')+'</fieldset>':'')+
 (finished&&session.rubric.some(v=>!v)?'<div class="status-box help"><b>Practise the missing marking point</b><ul>'+q.marks.filter((_,i)=>!session.rubric[i]).map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul><a href="../#mission-'+game.section+'">Try the related textbook mission</a></div>':'')+
 '<div class="actionbar">'+(finished?'<button class="btn" data-act="replay">Replay with another exam question</button><a class="mini" href="./">Choose another game</a>':marking?'<button class="btn" data-act="finish">Save my result</button>':'<button class="btn" data-act="submit">Submit my answer</button>')+'</div><div id="exam-status" role="status"></div></section>'+subtopics();
}
if(!unit||!game)directory();
else{
 const old=stored(id);session=old.version===1&&Number.isInteger(old.round)&&old.round>=0&&old.round<3&&old.state&&['play','exam','mark','done'].includes(old.stage)?old:initial();
 session.state.waiting=session.state.dropping=false;
 if(session.stage==='play')shell();else independent();
 root.addEventListener('input',e=>{if(e.target.id==='answer'){session.answer=e.target.value;save();}if(e.target.id==='number'){session.number=e.target.value;save();}if(e.target.hasAttribute('data-mark')){session.rubric[Number(e.target.dataset.mark)]=e.target.checked;save();}});
 root.addEventListener('click',e=>{
  const part=e.target.closest('[data-part]');if(part){runOp('part'+part.dataset.part);return;}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.id==='mode'){toggleMode();return;}
  if(b.dataset.view){if(b.dataset.view==='reset')scene.reset();else scene.scale(b.dataset.view==='in'?-.75:.75);return;}
  if(b.dataset.op){runOp(b.dataset.op);return;}
  switch(b.dataset.act){
   case 'check':{const issue=check(game,game.rounds[session.round],session.state,session.round,session.number);
    if(issue){notice=issue;tone='help';session.assisted[session.round]=true;}else{notice='';session.passed=true;clearTimeout(timer);}save();draw();break;}
   case 'hint':notice=game.rounds[session.round].hint;tone='help';session.assisted[session.round]=true;save();draw();break;
   case 'next':notice='';if(session.round<2){session.round++;session.passed=false;session.number='';session.state=fresh(game.kind);save();draw();root.querySelector('.board').scrollIntoView({block:'start'});}else{session.stage='exam';save();independent();window.scrollTo(0,0);}break;
   case 'submit':if(!session.answer.trim()){document.querySelector('#exam-status').textContent='Write your response first. A short sentence or calculation is enough.';break;}session.stage='mark';save();independent();break;
   case 'finish':session.stage='done';session.finished=true;save();independent();break;
   case 'replay':session=initial(session.attempt+1);session.finished=true;save();notice='';shell();window.scrollTo(0,0);break;
  }
 });
 root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='number')root.querySelector('[data-act="check"]').click();});
}

import {observation, powers, heat, meltTime, milestones, duration, tick, findPair} from './frozen-model.js';
import {chart, drawLog, drawParticles, fmt} from './frozen-views.js';

const el=id=>document.getElementById(id);
const storageKey='science-frozen-lab-v1';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const steps=['Make a prediction','Collect evidence','Inspect the particles','Read the graph','Give your verdict','Compare heaters','Exam challenge','Retest'];
const fresh=()=>({step:0,watts:100,energy:0,log:[],pair:null,prediction:'',draft:'',iceDraft:'',iceCheck:false,verdict:false,marked:false,marks:[false,false],retry:[],questions:[],guided:[],solved:[],comparison:false});
let game=fresh(), running=false, view='bench', bench=null, lastTime=0;
let illustrated=false, lastState='', frame=0;
try{
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if(saved && powers.includes(saved.watts) && Number.isFinite(saved.energy) && Array.isArray(saved.log)
     && Number.isInteger(saved.step) && saved.step>=0 && saved.step<=steps.length){
    game={...fresh(),...saved};
    game.log=game.log.filter(r=>powers.includes(r.watts)&&Number.isFinite(r.energy)).map(r=>observation(r.watts,r.energy));
    if(game.step>=2 && !game.pair)game.step=1;
  }
}catch{/* A new run also works without storage. */}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(game));}
  catch{el('notice').textContent='Storage is unavailable. Keep this tab open to retain this run.';}
}
function notice(text){el('notice').textContent=text;}
function feedback(text,warning=false){
  const node=el('feedback');
  node.textContent=text;node.hidden=!text;node.classList.toggle('warn',warning);
}
function focusPanel(id){
  if(matchMedia('(max-width:900px)').matches)el(id).scrollIntoView({block:'start'});
}
function redraw(force=false){
  const r=observation(game.watts,game.energy);
  const signature=[game.energy,game.watts,running,game.comparison,view,game.log.length,illustrated].join('/');
  if(!force && signature===lastState)return;
  lastState=signature;
  el('watts').value=game.watts;
  el('temp').textContent=fmt(r.temp)+' °C';
  el('ice').textContent=fmt(r.ice)+' g';
  el('water').textContent=(50-Number(r.ice.toFixed(1))).toFixed(1)+' g';
  el('icebar').style.width=(1-r.fraction)*100+'%';
  el('time').max=duration(game.watts);
  el('time').value=r.time;
  el('seconds').textContent=fmt(r.time)+' s';
  el('indicator').classList.toggle('on',running);
  el('indicator').textContent=running?game.watts+' W · On':game.energy>=heat.end?'Run complete':'Heater off';
  el('play').textContent=running?'Ⅱ Pause heating':game.energy>=heat.end?'↻ Replay':game.energy>0?'▶ Resume heating':'▶ Start heating';
  const idx=r.fraction===0?0:r.fraction===1?8:Math.min(7,Math.max(1,Math.round(r.fraction*8)));
  el('poster').style.backgroundPosition=(idx%3)*50+'% '+Math.floor(idx/3)*50+'%';
  el('poster').setAttribute('aria-label',r.phase+' in the beaker, '+fmt(r.ice)+' grams of ice remaining.');
  if(view==='bench' && !illustrated)bench?.draw(r,running);
  if(view==='particles'){
    drawParticles(el('dots'),r,reduced.matches);
    el('microtext').textContent=r.fraction===0?'Ice · Particles vibrate about fixed positions.':r.fraction===1?'Water · Particles stay close and move past each other.':'Blue particles vibrate in ice. Green particles move through liquid water. Each dot represents part of the same sample.';
  }
  el('mini').innerHTML=chart(r,game.log,game.comparison,false);
  if(view==='graph'){
    el('plot').innerHTML=chart(r,game.log,game.comparison,true);
    el('curve-label').textContent=game.comparison?'Dashed lines show predicted runs. The solid line follows your heater.':'Drag the time slider to trace the curve. Gold dots mark your readings.';
  }
  el('overlay').setAttribute('aria-pressed',String(game.comparison));
  el('overlay').textContent=game.comparison?'Hide comparison curves':'Compare power settings';
}
function setView(next){
  view=next;
  for(const btn of document.querySelectorAll('[data-view]')){
    const selected=btn.dataset.view===next;
    btn.setAttribute('aria-pressed',String(selected));
    el(btn.dataset.view).hidden=!selected;
  }
  redraw(true);
}
function displayLog(){
  el('log').innerHTML=drawLog(game.log);
  el('count').textContent=game.log.length+' reading'+(game.log.length===1?'':'s');
}
function stop(){
  running=false;
  cancelAnimationFrame(frame);
  redraw();save();
}
function animate(now){
  if(!running)return;
  const elapsed=Math.min(.15,(now-lastTime)/1000);
  if(elapsed>=1/30){
    lastTime=now;
    const stops=el('auto').checked ? milestones.filter(j=>!game.log.some(r=>r.watts===game.watts&&Math.abs(r.energy-j)<.01)) : [];
    const next=tick(game.energy,elapsed*Number(el('speed').value),game.watts,stops);
    game.energy=next.energy;
    if(next.paused){
      stop();
      notice(game.energy===heat.end?'All the ice has melted. Rewind to review any reading.':'Auto-paused during melting. Record this reading, then resume heating.');
      return;
    }
    redraw();
  }
  frame=requestAnimationFrame(animate);
}
function toggleRun(){
  if(running){stop();notice('Heating paused. Inspect the sample or drag the slider.');return;}
  if(game.energy>=heat.end)game.energy=0;
  running=true;lastTime=performance.now();
  notice(el('auto').checked?'Heating. The clock pauses at unsaved observation points.':'Heating. Pause at any time to examine the sample.');
  redraw();frame=requestAnimationFrame(animate);
}
function seek(energy,watts=game.watts){
  game.energy=Math.min(heat.end,Math.max(0,energy));
  game.watts=watts;
  stop();
}
function record(){
  stop();
  const r=observation(game.watts,game.energy);
  if(game.log.some(a=>a.watts===r.watts && fmt(a.time)===fmt(r.time))){
    notice('Already saved. Move to a different time before recording again.');return;
  }
  game.log.unshift(r);
  if(game.log.length>30)game.log.pop();
  displayLog();
  const pair=findPair(game.log,game.watts);
  if(game.step===1 && pair){acceptPair(pair);return;}
  if(game.step===1)renderTask();
  if(game.step===0)notice('Saved. Make your prediction in the mission panel to continue.');
  else if(r.phase!=='Ice + water')notice('Reading saved. Capture a moment when ice and water are both present.');
  else if(!pair)notice('Reading saved. Resume heating and record again after about 10 g more ice melts.');
  else notice('Reading saved. Select its time in the evidence log to review it.');
  save();
}
function acceptPair(pair){
  game.pair=pair;
  try{localStorage.setItem('science-melting-replay-evidence-v1',JSON.stringify({version:1,evidence:pair}));}catch{/* Session only. */}
  seek(pair[1].energy,pair[1].watts);
  setView('particles');
  advance(2);
  notice('Two readings secured. Compare the blue and green particles.');
}
function option(action,label,primary=false){
  return '<button data-answer="'+action+'" class="'+(primary?'primary':'')+'">'+label+'</button>';
}
const hint=zh=>'<details><summary>Hint · 繁中提示</summary><p lang="zh-HK">'+zh+'</p></details>';
const pairText=()=>{
  const [a,b]=game.pair;
  return '<p class="callout">'+a.watts+' W · '+fmt(a.time)+' s → '+fmt(b.time)+' s<br>Ice '+fmt(a.ice)+' g → '+fmt(b.ice)+' g<br>Temperature 0.0 °C → 0.0 °C</p>';
};
const powerTable=()=>'<table><thead><tr><th>Power</th><th>Melting point</th><th>Time melting</th></tr></thead><tbody>'+
  powers.map(w=>'<tr><td>'+w+' W</td><td>0 °C</td><td>'+fmt(meltTime(w))+' s</td></tr>').join('')+'</tbody></table>';
const quizzes={
  2:{right:'slide',options:[['grow','The particles grow larger.'],['slide','Some particles leave fixed positions and move past one another.'],['vanish','Particles disappear as the ice melts.']],
    misses:{grow:'Look at the size of the dots. Does a dot grow when its colour changes?',vanish:'Add the ice and water masses. Is any of the 50 g sample missing?'}},
  3:{right:'flat',options:[['rising','The first rising section'],['flat','The flat section at 0 °C'],['last','The final rising section']],
    misses:{rising:'The ice is warming from −10 °C on this section. Look for two different times with the same temperature.',last:'The last section shows liquid water warming. Find where solid and liquid coexist.'}},
  4:{right:'melts',options:[['broken','It is broken because the temperature stops rising.'],['melts','It is working. Energy melts the ice while the temperature stays constant.'],['none','No energy enters the ice while it melts.']],
    misses:{broken:'Check the first and last slopes. The probe responds before and after melting.',none:'The heater was on during both readings. What change required energy?'}},
  5:{right:'half',options:[['hotter','The melting point rises.'],['double','Melting takes twice as long.'],['half','Melting takes half as long at the same temperature.']],
    misses:{hotter:'Compare the heights of the two flat sections. What changes along the time axis?',double:'The same ice needs the same energy. At twice the power, does it take more or fewer seconds?'}}
};
function quiz(i){return quizzes[i].options.map(([key,label])=>option(key,label)).join('');}
const checks=[
  {question:'A heater is on. At 30 s and 70 s the sample contains ice and water. Which observation directly supports a plateau?',
   answers:['The temperature is 0 °C at both times.','The experiment lasted 70 s.','There is less ice at 70 s.'],correct:0,why:'A plateau needs two different times and the same temperature. The ice mass describes the change of state.'},
  {question:'A pure solid melts at 42 °C. What happens to the energy supplied during the plateau?',
   answers:['It stops entering the sample.','It only increases the particles’ average speed.','It allows particles to leave the fixed arrangement as the solid melts.'],correct:2,why:'Energy enters the sample and changes its state. The temperature stays at the melting point until the solid has melted.'},
  {question:'The same mass of pure ice is heated at 50 W instead of 100 W. What happens in this ideal model?',
   answers:['It melts at −5 °C.','It melts at 0 °C and takes twice as long to melt.','It melts at 0 °C in half the time.'],correct:1,why:'The mass is unchanged. Half the power supplies the same melting energy in twice the time.'}
];
function examPanel(){
  let html='<p>A student heats a pure solid. At 2 min the first liquid appears at 36 °C. At 6 min the last solid melts at 36 °C.</p>'+
    '<label for="draft"><b>Describe and explain</b> the temperature from 2 to 6 min. (2 marks)</label>'+
    '<textarea id="draft" maxlength="1600" placeholder="Write your answer in English…" '+(game.marked?'readonly':'')+'></textarea>';
  if(!game.marked)return html+option('mark','Check my answer',true);
  return html+'<div class="model"><b>Model answer</b><p>From 2 to 6 min, the temperature stays at 36 °C. The solid absorbs energy to melt as particles leave their fixed positions.</p></div>'+
    '<p>Self-mark your answer. Tick only the points you wrote.</p>'+
    ['I gave the interval and the constant temperature with its unit.','I explained that the supplied energy changes the solid into liquid.'].map((label,i)=>
    '<label class="check"><input type="checkbox" data-mark="'+i+'" '+(game.marks[i]?'checked':'')+'>'+label+' (1)</label>').join('')+
    option('score','Save marks and start retest',true);
}
function renderTask(){
  const s=game.step;
  let title=steps[s]||'Case solved';
  el('shortcut').textContent=title+' ↓';
  el('progress').innerHTML=steps.map((_,i)=>'<span class="'+(i<s?'done':i===s?'current':'')+'"></span>').join('')+
      '<b>'+(s===8?'Complete':(s+1)+' / 8')+'</b>';
  let body='';
  if(s===0){
    body='<p>Heat 50 g of ice from −10 °C. What do you think the probe will show while the ice is melting?</p>'+
      option('rise','The temperature keeps rising.')+option('same','It stays at 0 °C for a while.')+option('fall','It drops below 0 °C.')+
      hint('先猜想冰和水同時存在時，溫度計會顯示甚麼。你可以用實驗驗證。');
  }else if(s===1){
    const n=game.log.filter(r=>r.phase==='Ice + water'&&r.watts===game.watts).length;
    body='<p>Use one power setting. Save two readings at 0 °C with different amounts of ice.</p>'+
      '<div class="callout">'+(n?'First mixture saved. Let about 10 g more ice melt.':'Start heating. At the first automatic pause, press Record reading.')+'</div>'+
      option('locate',n?'Find the next observation':'Find the first observation',true)+hint('第一次暫停時記錄讀數，然後繼續加熱。第二次暫停時再記錄，對比剩餘冰量。');
  }else if(s===2){
    body='<p>Look at the particle view. What changes as ice becomes liquid water?</p>'+quiz(2)+hint('比較粒子的位置和移動方式，再把兩種狀態的質量相加。');
  }else if(s===3){
    body='<p>Which part of the heating curve shows melting?</p>'+pairText()+quiz(3);
  }else if(s===4){
    if(game.verdict){
      title='Explain the plateau';
      body=pairText()+'<label for="iceDraft"><b>Explain</b> why the temperature of the ice-water mixture remains constant even though the heater continues to supply energy. (2 marks)</label>'+
        '<textarea id="iceDraft" maxlength="1600" placeholder="Use your readings to explain what changes."></textarea>'+
        '<details><summary>Sentence starter</summary>The temperature stays at … while the mass of ice … . The supplied energy is used to …</details>'+
        hint('用兩個讀數指出冰量和溫度的變化。粒子離開原來的固定位置時，吸收了能量。平均動能有沒有增加？')+
        (game.iceCheck?'<div class="model"><b>Compare your answer</b><p>① The ice absorbs energy to melt. Particles overcome some attractions and leave their fixed positions. (1)</p><p>② Their average kinetic energy does not increase, so the mixture stays at 0 °C until all the ice has melted. (1)</p></div><p>Common mistake — “No energy enters.” Your falling ice mass shows a change even at constant temperature.</p>'+option('compare','Compare heaters →',true):option('icecheck','Show marking points',true));
    }else body='<p>You predicted the temperature would '+({rise:'rise',same:'stay at 0 °C',fall:'fall'})[game.prediction]+'. What does your evidence show?</p>'+pairText()+quiz(4);
  }else if(s===5){
    body='<p>Compare the predicted curves for 100 W and 200 W. What changes when the power doubles for the same 50 g sample?</p>'+powerTable()+quiz(5);
  }else if(s===6){
    body='<div class="eyebrow">Original question</div>'+examPanel();
  }else if(s===7){
    const q=checks[game.questions[0]];
    body='<p>Self-marked score · '+game.marks.filter(Boolean).length+'/2</p><p>'+q.question+'</p>'+
      q.answers.map((answer,i)=>option('retry'+i,answer)).join('');
  }else{
    body='<p>The thermometer was working. Your two readings show that ice melted at a constant temperature.</p>'+pairText()+
      '<p>Written answer · '+game.marks.filter(Boolean).length+'/2 (self-marked)<br>Retest · '+game.solved.length+' correct'+(game.retry.length?' after feedback':' on the first try')+'</p>'+
      '<a class="primary action" href="../../revision/#2.1/guide">Write with my readings →</a><a class="action" href="../../revision/#2.1/exam">Try an independent question →</a>'+option('again','Try the written challenge again');
  }
  el('task').innerHTML='<div class="eyebrow">'+(s===8?'Evidence detective':'Mission '+(s+1)+' of 8')+'</div><h2 tabindex="-1">'+title+'</h2>'+body;
  if(el('iceDraft'))el('iceDraft').value=game.iceDraft;
  if(el('draft'))el('draft').value=game.draft;
  feedback('');
}
function advance(s){
  game.step=s;
  if(s===3)notice('The curve now shows the full run. Look for your two gold dots.');
  if(s===5)notice('Compare the flat sections. The dashed lines show all three power settings.');
  if(s===6)notice('Your ice experiment is saved. Apply the same reasoning to a new solid.');
  renderTask();save();
  if(s!==1){
    if(!matchMedia('(max-width:900px)').matches){
      el('mission').scrollIntoView({block:'nearest'});
    }else if(s===2||s===3||s===5){
      focusPanel('stage');
    }else focusPanel('mission');
  }
}
el('task').addEventListener('click',e=>{
  const key=e.target.closest('[data-answer]')?.dataset.answer;
  if(!key)return;
  const s=game.step;
  if(s===0){
    game.prediction=key;
    const pair=findPair(game.log,game.watts);
    if(pair){acceptPair(pair);return;}
    advance(1);
    if(game.energy>=milestones[1])seek(0);
    if(!running)toggleRun();
    focusPanel('stage');
  }else if(s===1){
    const r=game.log.find(r=>r.watts===game.watts&&r.phase==='Ice + water');
    seek(!r||r.fraction>.5?milestones[0]:milestones[1]);
    notice('Paused at an observation point. Press Record reading.');
    focusPanel('stage');
  }else if(s===4 && game.verdict){
    if(key==='icecheck'){
      if(!game.iceDraft.trim()){feedback('Try writing one sentence first.',true);return;}
      game.iceCheck=true;renderTask();save();
    }else if(key==='compare'&&game.iceCheck){seek(heat.end,100);game.comparison=true;setView('graph');advance(5);}
  }else if(quizzes[s]){
    if(key!==quizzes[s].right){
      if(!game.guided.includes(s))game.guided.push(s);
      feedback(quizzes[s].misses[key],true);save();return;
    }
    stop();
    if(s===2){
      seek(heat.end,game.pair[0].watts);
      game.comparison=false;
      setView('graph');
    }
    if(s===4){game.verdict=true;renderTask();save();return;}
    advance(s+1);
    if(s===2)feedback('The same water particles remain. Use the graph to find the interval when they change arrangement.');
    if(s===5)feedback('At 200 W, melting takes 83.5 s instead of 167 s. Now apply the idea to another substance.');
  }else if(key==='mark'){
    if(!game.draft.trim()){feedback('Write your own explanation first.',true);el('draft').focus();return;}
    game.marked=true;renderTask();save();
  }else if(key==='score'){
    game.questions=[0,1].filter(i=>!game.marks[i]);
    if(!game.questions.length)game.questions=[2];
    advance(7);
    feedback(['Look for the time interval, number and temperature unit.','Link the absorbed energy to the change of state.','Both points selected. Try applying the idea to a new heater.'][game.questions[0]]);
  }else if(s===7){
    const i=game.questions[0],q=checks[i];
    if(key!=='retry'+q.correct){
      if(!game.retry.includes(i))game.retry.push(i);
      feedback(q.why+' Try again.',true);save();return;
    }
    game.solved.push(i);game.questions.shift();
    advance(game.questions.length?7:8);
    feedback('Correct. '+q.why);
  }else if(key==='again'){
    Object.assign(game,{draft:'',marks:[false,false],marked:false,solved:[],retry:[],questions:[]});
    advance(6);
  }
});
el('task').addEventListener('input',e=>{
  if(e.target.id==='iceDraft')game.iceDraft=e.target.value;
  if(e.target.id==='draft')game.draft=e.target.value;
  if(e.target.hasAttribute('data-mark'))game.marks[Number(e.target.dataset.mark)]=e.target.checked;
  save();
});
el('log').onclick=e=>{
  const row=e.target.closest('[data-read]');
  if(!row)return;
  const r=game.log[Number(row.dataset.read)];
  seek(r.energy,r.watts);notice('Reviewing a saved reading at '+r.watts+' W.');focusPanel('stage');
};
el('time').oninput=()=>{seek(Number(el('time').value)*game.watts);notice('Reviewing a moment in the run. Press Resume to continue.');};
el('watts').onchange=e=>{
  seek(0,Number(e.target.value));if(game.step===1)renderTask();
  notice('New run at '+game.watts+' W. Earlier readings are still in your log.');
};
el('play').onclick=toggleRun;
el('rewind').onclick=()=>{seek(0);notice('Rewound to −10 °C. Your saved readings are still available.');};
el('record').onclick=record;
el('expand').onclick=()=>{setView('graph');focusPanel('stage');};
el('overlay').onclick=()=>{game.comparison=!game.comparison;setView('graph');save();focusPanel('stage');};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>setView(b.dataset.view);
el('restart').onclick=()=>{
  if(!confirm('Clear this mission, its draft and its readings on this device?'))return;
  try{
    const key='science-melting-replay-evidence-v1';
    const previous=JSON.parse(localStorage.getItem(key));
    if(game.pair && JSON.stringify(previous?.evidence)===JSON.stringify(game.pair))localStorage.removeItem(key);
  }catch{/* Storage is optional. */}
  stop();game=fresh();setView('bench');displayLog();renderTask();save();
  notice('New investigation. Make your prediction.');window.scrollTo(0,0);
};
el('plus').onclick=()=>bench?.zoom(1);
el('minus').onclick=()=>bench?.zoom(-1);
el('recenter').onclick=()=>bench?.reset();
function showIllustration(value){
  illustrated=value;
  el('poster').hidden=!value;el('scene').hidden=value;
  document.querySelector('.orbit').hidden=value;
  el('viewhelp').textContent=value?'Illustrated view':'Drag to rotate';
  el('lite').textContent=value?'Use 3D view':'Use illustrated view';
  redraw(true);
}
function fallback(){
  bench=null;showIllustration(true);el('lite').hidden=true;
}
window.addEventListener('resize',()=>redraw(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
window.addEventListener('pagehide',stop);
el('lite').onclick=()=>showIllustration(!illustrated);
el('lite').disabled=true;
renderTask();displayLog();
setView(game.step===2?'particles':[3,5].includes(game.step)?'graph':'bench');
import('./frozen-bench.js?v=2').then(async ({createBench})=>{
  bench=await createBench(el('scene'),fallback);
  el('lite').disabled=false;
  showIllustration(false);
}).catch(fallback);

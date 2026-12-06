import {POWER,FIRST_MASS,RETEST_MASS,sample,newRun,advance,reading,evidencePair,plateauSeconds} from './model.js';
import {drawGraph,drawLog,fmtTime,fmtT,pairView,diagram} from './observations.js';

const $=selector=>document.querySelector(selector);
const badgeKey='integrated-science-lab-2.1-badge-v1';
let award=null;
try {const value=JSON.parse(localStorage.getItem(badgeKey)); if(value?.version===1)award=value;} catch { /* Storage is optional. */ }
let phase=award?'complete':'predict',run=newRun(FIRST_MASS),first=null,chosenPair=null,prediction='',retestPrediction='';
let view=null,mode='2d',viewAllowed=true,diagramZoom=1,lastDiagram='',clockRate=12,lastFrame=performance.now(),lastPaint=0;
if(award?.run && award?.baseline){run=award.run;first=award.baseline;chosenPair=award.evidence;}
let lastGraphPaint=0;
const correctVerdict='energy',correctRetest='longer';
const btn=(action,label,style='choice')=>'<button class="'+style+'" data-action="'+action+'">'+label+'</button>';
const choices=options=>'<div class="choices">'+options.map(([id,label])=>btn(id,label)).join('')+'</div>';
const stageNames=['Predict','Investigate','Explain','Retest'];
const stageIndex=()=>phase==='predict'?0:phase==='investigate'?1:['segment','verdict'].includes(phase)?2:3;
function tell(message,highlight=false) {
  const el=$('#message');el.textContent=message;el.hidden=!message;
  $('#heater-led').classList.toggle('highlight',highlight);
}
function setPhase(next){phase=next;tell('');updatePanel();updatePlots();}
function updatePlots(){
  const ref=first && run!==first && ['retestRun','compare','complete'].includes(phase)?first:null;
  drawGraph(run,phase==='segment',ref);drawLog(run.readings);
}
function mobileLink(){
  const a=$('.mobile-start');
  a.textContent=phase==='predict'?'Make a prediction':phase==='complete'?'View your badge':'View mission instructions';
}
const retestOptions=[['same','Both stay the same'],['higher','Only the melting temperature rises'],['longer','Only the melting time increases'],['both','Both temperature and time increase']];
function compareView(a,b) {
  return '<table class="compare"><thead><tr><th>Ice at start</th><th>Melting temp.</th><th>Heater-on time melting</th></tr></thead><tbody><tr><td>50 g</td><td>0 °C</td><td>'+fmtTime(a)+'</td></tr><tr><td>100 g</td><td>0 °C</td><td>'+fmtTime(b)+'</td></tr></tbody></table>';
}
function updatePanel(){
  const i=stageIndex(),titles={predict:'Make a prediction',investigate:'Collect the evidence',segment:'Find your plateau',verdict:'Give your verdict',retestPredict:'Double the ice',retestRun:'Watch the larger sample',compare:'Check your prediction',complete:'Evidence Detective'};
  $('#step-count').textContent=phase==='complete'?'Mission badge earned':'Step '+(i+1)+' of 4 · '+stageNames[i];
  $('#mission-title').textContent=titles[phase];
  $('#stage-rail').innerHTML=stageNames.map((_,idx)=>'<i class="'+(idx<=i?'active':'')+'"></i>').join('');
  $('#badge-label').hidden=!award;
  const actions=(...buttons)=>'<div class="stage-actions">'+buttons.join('')+'</div>';
  let html='';
  if(phase==='predict') html='<p>You have 50 g of pure ice at −10 °C. While ice and liquid water are together and the heater is on, what will the thermometer show?</p>'+choices([['predict-rise','The temperature keeps rising.'],['predict-flat','It stays at 0 °C.'],['predict-fall','It falls below 0 °C.']]);
  if(phase==='investigate'){
    const pair=evidencePair(run.readings);
    if(!run.readings.length)html='<p>First, capture the starting sample. Then switch on the heater.</p>'+actions(btn('read','Take starting reading','primary'));
    else if(run.visited.includes('end') && pair && run.readings.at(-1).temp>0)
      html='<p>You have recorded a warming sample and two different mixtures at 0 °C. Now inspect your graph.</p>'+actions(btn('explain','Inspect my graph','primary'));
    else if(run.visited.includes('end'))
      html='<p>The ice has melted and the liquid has warmed. Record this last point to complete your graph.</p>'+actions(btn('read','Take final reading','primary'));
    else if(!run.heater)html='<p>Your starting point is on the graph. Switch on the '+POWER+' W heater and watch the ice.</p>'+actions(btn('heat','Switch on heater','primary'));
    else if(run.paused && !run.readings.some(r=>Math.abs(r.time-run.time)<.001) && sample(run.mass,run.energy).phase==='Ice + water')
      html='<p>The clock is paused. Compare the amount of ice with your earlier reading, then record this observation.</p>'+actions(btn('read','Capture this mixture','primary'));
    else if(run.paused)html='<p>Your reading is saved. Resume the clock to see how the sample changes.</p>'+actions(btn('pause','Resume clock','primary'));
    else html='<p>Watch the contents and thermometer together. The clock pauses at two different mixtures so you can take a reading at each.</p>';
    html+='<p class="meta">Starting state · '+(run.readings.length?'✓':'Pending')+'<br>Two different melting observations · '+(pair?'✓':'Pending')+'</p>';
  }
  if(phase==='segment')html='<p>Select a line between two of your readings where the heater supplied energy, the temperature stayed constant and the amount of ice fell.</p>'+actions('<a class="primary" href="#graph-card">Select on my graph</a>')+pairView(evidencePair(run.readings));
  if(phase==='verdict')html=pairView(chosenPair)+'<p>Both readings show the heater on. What explains the thermometer reading?</p>'+choices([['stopped','The heater stopped supplying energy.'],['energy','The energy melted ice at a constant temperature.'],['fault','The thermometer was faulty and missed a rise.']]);
  if(phase==='retestPredict')html='<p>Your evidence supports a working thermometer. The supplied energy changed the state of the ice.</p><p>Now start with <b>100 g of ice at −10 °C</b>, with the same 100 W heater. What will change?</p>'+choices(retestOptions);
  if(phase==='retestRun')html='<p>Compare the time spent melting with the first run. Both samples start at −10 °C and receive the same heater power when it is on.</p>'+
    (run.heater&&!run.paused?'<p>Watch the amber trace. The run stops when the liquid reaches 8 °C.</p>':actions(btn(run.heater?'pause':'heat',run.heater?'Resume retest':'Run the retest','primary')))+
    '<p class="meta">First run · '+fmtTime(plateauSeconds(first))+' of heating during melting</p>';
  if(phase==='compare')html=compareView(plateauSeconds(first),plateauSeconds(run))+'<p>You predicted “'+retestOptions.find(o=>o[0]===retestPrediction)[1]+'”. Which conclusion do the two runs support?</p>'+choices(retestOptions);
  if(phase==='complete')html='<div class="award" aria-hidden="true">✦</div><p><b>The thermometer was working.</b> While both states were present, the heater melted ice at 0 °C. Doubling the mass doubled the heating time needed for melting.</p>'+compareView(award.first,award.second)+actions('<a class="primary" href="../../revision/#2.1/guide">Write an answer with my readings</a>',btn('restart','Play again','quiet'),'<a class="quiet" href="../../#mission-2.1">Back to Unit 2.1</a>');
  $('#task').innerHTML=html;
  mobileLink();paint();
}
function paint(){
  const s=sample(run.mass,run.energy);
  $('#temperature').textContent=fmtT(s.temp);$('#clock').textContent=fmtTime(run.time);
  $('#mass').textContent=s.mass+' g';$('#ice').textContent=s.ice.toFixed(1)+' g';$('#liquid').textContent=s.liquid.toFixed(1)+' g';
  const operating=['investigate','retestRun'].includes(phase),ended=run.visited.includes('end'),baseline=phase==='investigate'&&!run.readings.length;
  $('#heater').disabled=!operating||ended||baseline;
  $('#heater').textContent=run.heater?'Switch heater off':'Switch heater on';$('#heater').setAttribute('aria-pressed',String(run.heater));
  $('#pause').disabled=!operating||ended||baseline;$('#pause').textContent=run.paused?'Resume clock':'Pause clock';
  $('#record').disabled=!operating||run.readings.some(r=>Math.abs(r.time-run.time)<.001);
  $('#heater-led').classList.toggle('on',run.heater);$('#heater-led span').textContent=run.heater?'Heater ON · 100 W':'Heater off';
  if(view && mode==='3d')view.draw(s,run.heater);
  if(mode==='2d'){
    const hash=[s.mass,s.fraction.toFixed(3),run.heater,diagramZoom].join(':');
    if(hash!==lastDiagram){$('#fallback').innerHTML=diagram(s,run.heater,diagramZoom);lastDiagram=hash;}
  }
}
function saveReading(){
  if(!['investigate','retestRun'].includes(phase))return;
  if(run.readings.some(r=>Math.abs(r.time-run.time)<.001)){tell('This moment is already recorded. Resume the clock before taking another reading.');return;}
  const r=reading(run);run.readings.push(r);updatePanel();updatePlots();
  tell('Saved at '+fmtTime(r.time)+': '+fmtT(r.temp)+', '+r.phase.toLowerCase()+', '+r.ice.toFixed(1)+' g ice.');
}
function needsCheckpoint(){
  const last=run.visited.at(-1);
  if(phase!=='investigate'||!['early','late'].includes(last))return false;
  // The first two stops are observation opportunities. Students may also record freely.
  const f=sample(run.mass,run.energy).fraction;
  return Math.abs(f-(last==='early'?.23:.72))<1e-7 && !run.readings.some(r=>Math.abs(r.time-run.time)<.001 && r.heater);
}
function toggleHeat(){
  if($('#heater').disabled)return;
  if(needsCheckpoint() && run.heater){tell('Capture this heater-on reading before changing the heater.');return;}
  run.trace.push([run.time,sample(run.mass,run.energy).temp]);run.heater=!run.heater;
  if(run.heater && !needsCheckpoint()){run.paused=false; lastFrame=performance.now();}
  updatePanel();updatePlots();tell(run.heater?'The heater is supplying energy.':'The heater is off. The sample holds its state in this insulated model.');
}
function togglePause(){
  if($('#pause').disabled)return;
  if(run.paused && needsCheckpoint()){tell('Take a reading of this mixture before resuming.');return;}
  run.paused=!run.paused;lastFrame=performance.now();updatePanel();tell(run.paused?'Lab time is paused. You can still examine the beaker.':'Lab time is running.');
}
function selectSegment(i) {
  if(phase!=='segment')return;
  const a=run.readings[i],b=run.readings[i+1];if(!a||!b)return;
  if(a.phase==='Ice + water' && b.phase==='Ice + water' && b.fraction>a.fraction){
    chosenPair=a.heater && b.heater && b.fraction-a.fraction>=.19?[a,b]:evidencePair(run.readings);setPhase('verdict');$('#mission-title').scrollIntoView({block:'nearest'});return;
  }
  const message=b.temp>a.temp?'The temperature rose from '+fmtT(a.temp)+' to '+fmtT(b.temp)+'. Choose a level section where ice was melting.':'The temperatures are '+fmtT(a.temp)+' and '+fmtT(b.temp)+'. Find two different ice–water mixtures with the heater on.';
  tell(message);$('#message').scrollIntoView({block:'nearest'});
}
function action(id){
  if(id.startsWith('predict-') && phase==='predict'){
    prediction=id;setPhase('investigate');tell('Prediction recorded. Test it against your own readings.');return;
  }
  if(id==='read'){saveReading();return;}if(id==='heat'){toggleHeat();return;}if(id==='pause'){togglePause();return;}
  if(phase==='investigate' && id==='explain'){first=run;setPhase('segment');$('#graph-card').scrollIntoView({block:'nearest'});return;}
  if(phase==='verdict'){
    if(id===correctVerdict){setPhase('retestPredict');return;}
    if(id==='stopped'){
      tell('Replay the two saved readings. The heater was ON at both times. Compare the ice masses before choosing your verdict.',true);
      const pair=$('#task .pair');pair.classList.remove('replaying');void pair.offsetWidth;pair.classList.add('replaying');
    }
    else tell('Look at your rising segment before melting and the warmer liquid afterwards. The thermometer responded in both states.');
    return;
  }
  if(phase==='retestPredict'){
    retestPrediction=id;run=newRun(RETEST_MASS);run.readings.push(reading(run));setPhase('retestRun');tell('Prediction recorded. Start the larger sample and compare the two runs.');return;
  }
  if(phase==='compare'){
    if(id!==correctRetest){tell('Read both temperature entries, then compare the heater-on seconds in the last column.');return;}
    award={version:1,first:plateauSeconds(first),second:plateauSeconds(run),prediction,retestPrediction,evidence:chosenPair,run,baseline:first};
    try{localStorage.setItem(badgeKey,JSON.stringify(award));}catch{ /* Award remains visible for this session. */ }
    setPhase('complete');return;
  }
  if(phase==='complete'&&id==='restart'){run=newRun(FIRST_MASS);first=null;chosenPair=null;prediction='';retestPrediction='';setPhase('predict');}
}
$('#task').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b)action(b.dataset.action);});
$('#record').onclick=saveReading;$('#heater').onclick=toggleHeat;$('#pause').onclick=togglePause;
$('#graph-card').onclick=e=>{const el=e.target.closest('[data-index]');if(el)selectSegment(Number(el.dataset.index));};
$('#graph').onkeydown=e=>{const el=e.target.closest('[data-index]');if(el&&['Enter',' '].includes(e.key)){e.preventDefault();selectSegment(Number(el.dataset.index));}};
const speedButton=document.createElement('button');speedButton.className='text-btn';speedButton.id='speed';speedButton.textContent='Speed: 12×';speedButton.setAttribute('aria-label','Change simulation speed');$('#mode').before(speedButton);
speedButton.onclick=()=>{clockRate=clockRate===12?36:12;speedButton.textContent='Speed: '+clockRate+'×';};
function setMode(next){
  mode=next;if(view)view.canvas.hidden=mode!=='3d';
  $('#fallback').hidden=mode!=='2d';$('#view-tag').textContent=mode==='3d'?'3D view':'2D side view';
  $('#gesture').textContent=mode==='3d'?'Drag to rotate · tap probe to record':'Side view · use + / − to zoom';
  $('#mode').textContent=mode==='3d'?'Use 2D':'Use 3D';$('#mode').hidden=!viewAllowed;
  paint();
}
async function loadBench(){
  try{
    const {createBench}=await import('./bench-three.js');
    view=createBench($('#viewport'),{read:saveReading,heat:toggleHeat,lost:()=>{viewAllowed=false;setMode('2d');tell('The 2D bench is active. Your experiment continues.');}});
    setMode('3d');
  }catch{viewAllowed=false;setMode('2d');}
}
$('#mode').onclick=()=>{if(viewAllowed && view)setMode(mode==='3d'?'2d':'3d');};
function zoom(dir){if(mode==='3d'&&view)view.zoom(dir);else diagramZoom=Math.max(.75,Math.min(1.6,diagramZoom+dir*.12));paint();}
$('#zoom-in').onclick=()=>zoom(1);$('#zoom-out').onclick=()=>zoom(-1);
$('#reset-view').onclick=()=>{diagramZoom=1;if(view)view.reset();paint();};
function frame(now){
  const elapsed=Math.min(.25,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
  if(['investigate','retestRun'].includes(phase)&&!run.paused && !document.hidden){
    const stop=advance(run,elapsed*clockRate,phase==='investigate');
    if(stop){
      if(stop==='end' && phase==='retestRun'){
        run.readings.push(reading(run));setPhase('compare');
      }else{updatePanel();updatePlots();tell(stop==='end'?'The liquid has warmed. Take a final reading.':'Observation stop. Take a reading before resuming the clock.');}
    }else if(phase==='retestRun' && now-lastGraphPaint>160){
      lastGraphPaint=now;const current=[run.time,sample(run.mass,run.energy).temp];run.trace.push(current);drawGraph(run,false,first);run.trace.pop();
    }
  }
  if(now-lastPaint>50){paint();lastPaint=now;}else if(mode==='3d' && view)view.draw(sample(run.mass,run.energy),run.heater);
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();});
setMode('2d');updatePanel();updatePlots();loadBench();requestAnimationFrame(frame);

import {observation,heat,milestones} from '../lab/melting/frozen-model.js';
import {chart,fmt,drawParticles} from '../lab/melting/frozen-views.js';
import {get,put} from './records.js';
import {esc} from './language.js';
const $=id=>document.getElementById(id);
export const isIce=l=>l.id==='2.1';
export function readings(power){return milestones.map(e=>observation(power,e))}
export function iceText(w){
 const [a,b]=readings(w);
 return 'At '+a.time+' s and '+b.time+' s the temperature was 0 °C. The ice mass fell from '+a.ice+' g to '+b.ice+' g.';
}
export function evidence(l){
 const r=get(l.id);
 if(!r.log?.every(Boolean)||r.log.length!==2)return '';
 if(isIce(l))return iceText(r.watts);
 return r.log.join(' • ');
}
export function enterLab(l,pass){
 const ice=isIce(l),r=get(l.id);
 const host=$('model'),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let watts=r.watts||100,log=r.log?.slice()||[null,null],pos=0,trial=0,mode=false,viewer,frame,running=false,closed=false,prev=0;
 const max=ice?heat.end:l.c.trials[0].length-1;
 let dep;
 const say=t=>$('signal').textContent=t;
 function store(){
   const next=get(l.id);next.watts=watts;next.log=log.slice();put(l.id,next);
 }
 function draw(){
   if(closed)return;
   $('scrub').value=pos/max*1000;
   host.hidden=mode;$('zoom').hidden=mode||!viewer;$('detail').hidden=!mode;
   $('play').textContent=running?'Ⅱ Pause':pos>=max?'↺ Replay':ice?'▶ Heat':'▶ Play';
   $('view').textContent=mode?'3D view':ice?'Particles':'Diagram';
   if(ice){
     const a=observation(watts,pos);
     $('probe').textContent=fmt(a.temp)+' °C';
     $('values').textContent=Number(a.time.toFixed(3))+' s  ·  Ice '+fmt(a.ice)+' g  ·  Water '+fmt(a.liquid)+' g';
     if(mode)drawParticles($('micro'),a,quiet);else viewer?.draw(a,running);
     $('chart').innerHTML=chart(a,readings(watts).filter((_,i)=>log[i]),false,false);
     $('chart').querySelector?.('svg')?.setAttribute('aria-label',fmt(a.temp)+' °C after '+Number(a.time.toFixed(3))+' s at '+watts+' W.');
     if(!viewer){
       const i=Math.round(a.fraction*8);host.style.backgroundPosition=i%3*50+'% '+Math.floor(i/3)*50+'%';
     }
   }else if(dep){
     const s=dep.sample(l.c,trial,pos);
     $('probe').textContent='AB'[trial]+' · '+l.c.axis+' '+s.x;
     $('values').textContent=l.c.label+' · '+s.value;
     if(mode)$('detail').innerHTML=dep.diagram(l.c,s,l.id);else viewer?.update(s);
     $('chart').innerHTML=dep.plot(l.c,s,log.map(k=>k?[max]:[]));
   }
 }
 function ledger(){
   $('ledger').innerHTML=log.map((x,i)=>'<p><b>'+(x?'✓ ':'○ ')+(ice?'Reading '+(i+1):'AB'[i])+'</b> '+esc(x||'Waiting')+'</p>').join('');
   $('labnext').hidden=!log.every(Boolean);
 }
 function pause(){running=false;cancelAnimationFrame(frame);draw()}
 function run(t){
   if(!running||closed)return;
   if(t-prev>(quiet?150:65)){
     const dt=Math.min(300,t-prev)/1000*Number($('speed').value);prev=t;
     const dest=ice?(milestones.find(e=>e>pos+.0001)??max):max;
     pos=Math.min(dest,pos+dt*(ice?watts*10:1));
     if(pos>=dest){pause();say(ice&&dest<max?'Paused at 0 °C. Save this reading.':'End of run. Check your evidence.');return}
     draw();
   }
   frame=requestAnimationFrame(run);
 }
 $('play').onclick=()=>{
   if(running){pause();return}
   if(pos>=max)pos=0;
   running=true;prev=performance.now();say(ice?'Heating · automatic stops during melting.':'Watch the changing record.');draw();frame=requestAnimationFrame(run);
 };
 $('view').onclick=()=>{mode=!mode;draw();say(mode&&ice?'Blue particles vibrate in ice. Green particles move through liquid water.':'')};
 $('scrub').oninput=e=>{pos=Number(e.target.value)*max/1000;pause()};
 $('reset').onclick=()=>{pos=0;pause();say('Rewound. Your recorded evidence is kept.')};
 $('condition').onchange=e=>{
   pos=0;if(ice){watts=+e.target.value;log=[null,null];store();say('New power. Collect two readings at this setting.')}else trial=+e.target.value;
   pause();ledger();
 };
 $('nextStop').onclick=()=>{pos=ice?milestones[log[0]?1:0]:max;pause();say('Ready. Save the reading.')};
 $('save').onclick=()=>{
   pause();let i=trial;
   if(ice){
     i=milestones.findIndex(e=>Math.abs(e-pos)<.01);
     if(i<0){say('Use “Next stop” or heat until the automatic pause.');return}
     const a=observation(watts,pos);
     log[i]=a.time+' s · 0 °C · '+a.ice+' g ice · '+a.liquid+' g water';
   }else{
     if(pos<max){say('Play to the end, or choose “Last step”.');return}
     log[i]=l.c.options[i]+' → '+l.c.trials[i].join(' → ')+' ('+l.c.label+')';
   }
   store();ledger();draw();
   say(log.every(Boolean)?'Both observations saved. Check your conclusion below.':ice?'Resume heating to the next stop.':'Switch to trial '+(i?'A':'B')+' and record it too.');
 };
 $('labnext').onclick=()=>{if(log.every(Boolean)){pause();pass()}};
 $('in').onclick=()=>ice?viewer?.zoom(1):viewer?.control(0,0,.15);
 $('out').onclick=()=>ice?viewer?.zoom(-1):viewer?.control(0,0,-.15);
 async function load(){
   if(ice){
     const {createBench}=await import('../lab/melting/frozen-bench.js?v=eng1');if(closed)return;
     viewer=await createBench(host,()=>{if(!closed){viewer=null;host.classList.add('ice');draw()}});
   }else{
     const [state,diagrams]=await Promise.all([import('../quest/state.js'),import('../quest/diagrams.js?v=2')]);dep={...state,...diagrams};if(closed)return;draw();
     const {mount}=await import('../quest/exhibit.js?v=2');if(closed)return;
     viewer=await mount(host,l.c.model,false,l.id,t=>{if(!closed)say(t)},quiet,(delta)=>{
       if(l.id==='8.1'){$('condition').value=String(trial=1-trial);pos=max}else pos=Math.min(max,Math.max(0,pos+delta*max));pause();
     });
   }
   if(closed){viewer?.dispose();return}
   host.classList.remove('ice');draw();
 }
 draw();ledger();load().catch(()=>{if(!closed){say('Illustrated mode. Readings and diagrams still work.');if(!ice){mode=true;draw()}}});
 return ()=>{closed=true;cancelAnimationFrame(frame);viewer?.dispose()};
}
export function labHTML(l){
 const ice=isIce(l),r=get(l.id);
 return `<h2>${ice?'What changes at 0 °C?':esc(l.c.question)}</h2><p>${ice?'Heat 50 g of pure ice at normal pressure. Save a reading at each automatic pause.':'Choose A and B in turn. Play each to its last step and save both records.'}</p>
 <div class="instruments"><select aria-label="${ice?'Heater power':'Trial'}" id="condition">${ice?[50,100,200].map(w=>'<option value="'+w+'" '+(w===(r.watts||100)?'selected':'')+'>'+w+' W</option>').join(''):l.c.options.map((v,i)=>'<option value="'+i+'">'+'AB'[i]+' · '+esc(v)+'</option>').join('')}</select><button id="view">Diagram</button></div>
 <div class="scene"><div id="model" class="${ice?'ice':''}"></div><div id="detail" hidden><canvas id="micro" role="img"></canvas></div><span id="probe"></span><div id="zoom" hidden><button id="in" aria-label="Zoom in">+</button><button id="out" aria-label="Zoom out">−</button></div></div>
 <b id="values"></b><input id="scrub" type="range" aria-label="Timeline" min="0" max="1000" value="0">
 <div class="instruments"><button class="main" id="play">Play</button><button id="reset" aria-label="Rewind">↤</button><select id="speed" aria-label="Playback rate"><option value=".5">½×</option><option selected value="1">1×</option><option value="2">2×</option></select><button id="nextStop">${ice?'Next stop':'Last step'}</button><button class="sun" id="save">Save reading</button></div>
 <p id="signal" role="status">Drag to rotate. Tap the timeline to rewind.</p><div id="ledger"></div><button class="main" id="labnext" hidden>Check my evidence →</button><div id="chart"></div><small>${ice?'Ideal model with no heat loss. Playback at 1× shows 10 heating seconds per real second. Changing power starts a new evidence pair.':'Illustrative records in a simplified model. Proposed explanations may be wrong. Check them against the evidence.'}</small>`;
}

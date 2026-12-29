import {read,result,score} from '../revision/records.js';
export const heroes='scope flask tree cell turbine atom lungs bulb tubes eye rocket'.split(' ');
export const names=['Discovery Point','Waterworks','Wildwood','Cell City','Energy Bay','Particle Peak','Air Gardens','Circuit Cove','Indicator Isle','Signal Station','Orbit Base'];
export const stages=['Predict','Explore','Observe','Investigate','Explain','Exam','Retest'];
export function sample(c,trial,frame){
  const a=c.trials[trial], max=a.length-1;
  const pos=Math.max(0,Math.min(max,frame)),index=Math.floor(pos),value=a[index];
  const numeric=typeof value==='number';
  const zero=numeric&&c.trials.every(t=>t[0]===0)||c.axis.startsWith('Time')||c.axis==='Addition'||c.axis==='Load step';
  return {pos,max,index,trial,numeric,value,x:index+(zero?0:1),t:pos/max,unit:c.label.match(/\(([^)]+)\)$/)?.[1]||''};
}
export function progress(id){
  const e=result(read(id,'exam')),r=result(read(id,'retest'));
  const g=read(id,'quest')||{};
  let ice;
  if(id==='2.1')try{ice=JSON.parse(localStorage.getItem('science-frozen-lab-v1'))}catch{}
  const lab=!!ice?.marked;
  const earned=e?score(e):lab?ice.marks.filter(Boolean).length:0;
  const pending=e?.indices.filter(i=>!e.marks[i]&&!(r?.examAttempt===e.attempt&&r.indices.includes(i)&&r.marks[i]))||[];
  return {skills:[!!(g.term||ice?.step>=3),!!(g.logs?.every(l=>l.length)&&g.logs.length===2||g.pastLogs?.every(l=>l.length)||ice?.pair),!!(g.reading||ice?.step>=4),earned,earned===2],
    prediction:!!(g.prediction!=null||ice?.prediction),guided:!!(g.written||ice?.iceCheck),exam:!!e||lab,
    recovered:e?!!(score(e)<2&&!pending.length):!!(lab&&earned<2&&ice.step===8),
    retest:e?r?.examAttempt===e.attempt&&score(r)===r.indices.length:ice?.step===8,
    missed:e?pending.length:lab&&ice.step!==8?2-earned:0};
}

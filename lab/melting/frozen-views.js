import {heat, curve, duration} from './frozen-model.js';

export const fmt = n => n.toFixed(1).replace('-','−');
const colors = {50:'#a44c04',100:'#244ccc',200:'#087566'};

export function chart(state,log,comparison,large) {
  const width=410, height=large?212:166;
  const left=45, right=388, bottom=height-36, top=22;
  const maxTime=comparison ? 400 : Math.ceil(duration(state.watts)/10)*10;
  const x=t=>left+(right-left)*t/maxTime;
  const y=t=>top+(bottom-top)*(10-t)/20;
  const line=(x1,y1,x2,y2,stroke='#d5e1ee')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'"/>';
  const label=(a,b,v,anchor='middle',fill='#435d7c')=>'<text x="'+a+'" y="'+b+'" fill="'+fill+'" text-anchor="'+anchor+'">'+v+'</text>';
  let svg=label(left,13,'Temperature (°C)','start');
  for(const temp of [-10,-5,0,5,10]){
    svg+=line(left,y(temp),right,y(temp),temp===0?'#98aecb':'#d8e5f3');
    svg+=label(left-7,y(temp)+4,temp,'end');
  }
  for(let i=0;i<=4;i++){
    const t=maxTime*i/4;
    svg+=label(x(t),bottom+16,t);
  }
  svg+=line(left,top,left,bottom,'#8297b0')+line(left,bottom,right,bottom,'#8297b0');
  svg+=label(215,height-2,'Heating time (s)');
  function trace(watts,energy,dashed){
    const pts=curve(watts,energy).map(r=>x(r.time)+','+y(r.temp)).join(' ');
    return '<polyline fill="none" stroke="'+colors[watts]+'" stroke-width="3.1" stroke-linejoin="round" '+(dashed?'stroke-dasharray="5 4"':'')+' points="'+pts+'"/>';
  }
  if(comparison){
    [50,100,200].forEach((w,i)=>{
      svg+=trace(w,heat.end,true);
      svg+=label(237+61*i,13,w+' W','middle',colors[w]);
    });
  }
  svg+=trace(state.watts,state.energy,false);
  for(const r of log.filter(r=>r.watts===state.watts && r.time<=state.time)){
    svg+='<circle cx="'+x(r.time)+'" cy="'+y(r.temp)+'" r="4.3" fill="#ffd476" stroke="#724213" stroke-width="1.4"/>';
  }
  svg+=line(x(state.time),y(state.temp),x(state.time),bottom,'#1b4b8e');
  svg+='<circle cx="'+x(state.time)+'" cy="'+y(state.temp)+'" r="5" fill="#102f56" stroke="white" stroke-width="1.7"/>';
  const title=fmt(state.temp)+' °C after '+fmt(state.time)+' s at '+state.watts+' W.';
  return '<svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+title+'" font-family="Arial,sans-serif" font-size="13">'+svg+'</svg>';
}

export function drawParticles(canvas,state,reduced) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(window.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  const gap=Math.min((w-46)/10,(h-15)/6.3,36);
  const time=reduced?0:state.time;
  const liquid=Math.round(state.fraction*60);
  const solid=60-liquid;
  for(let i=0;i<60;i++){
    const frozen=i<solid;
    const row=Math.floor(i/10), col=i%10;
    const jitter=.023+.019*(state.temp+10)/10;
    let dx=jitter*Math.sin(time*4+i*7),dy=jitter*Math.cos(time*5+i*4);
    if(!frozen){
      // Adjacent rows slide in opposite directions. The same 60 symbols
      // remain visible, with a moving, irregular boundary as the ice melts.
      const first=Math.max(0,solid-row*10);
      const span=10-first;
      const drift=(row%2?1:-1)*time*.14;
      dx=((col-first+.5+drift)%span+span)%span-.5-(col-first);
      dx+=.09*Math.sin(i*31+time);
      dy=.17*Math.sin(i*2.8+time*.71)+.08*Math.cos(i*7-time*.51);
    }
    const x=w/2+gap*(col-4.5+dx),y=h/2+gap*(row-2.5+dy);
    const radius=gap*.354;
    const shade=ctx.createRadialGradient(x-radius*.36,y-radius*.38,0,x,y,radius);
    shade.addColorStop(0,'#ffffff');
    shade.addColorStop(.38,frozen?'#bbedff':'#67ecda');
    shade.addColorStop(1,frozen?'#3378c4':'#018779');
    ctx.fillStyle=shade;
    ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.fill();
  }
  canvas.setAttribute('aria-label',solid+' blue symbols in ice, '+liquid+' green symbols in liquid water. Each represents part of the same sample.');
}

export function drawLog(log) {
  if(!log.length)return '<p>Record two moments during melting. Select a saved time to inspect it again.</p>';
  return '<table><thead><tr><th>Time (s)</th><th>Power</th><th>°C</th><th>Ice (g)</th><th>Water (g)</th></tr></thead><tbody>'+
    log.map((r,i)=>'<tr><td><button data-read="'+i+'" aria-label="Review '+fmt(r.time)+' seconds at '+r.watts+' watts">'+fmt(r.time)+'</button></td><td>'+r.watts+' W</td><td>'+fmt(r.temp)+'</td><td>'+fmt(r.ice)+'</td><td>'+fmt(r.liquid)+'</td></tr>').join('')+'</tbody></table>';
}

export const fmtT = t => (Math.abs(t)<.05?0:t).toFixed(1).replace('-','−')+' °C';
export const fmtTime = t => Number(t.toFixed(1))+' s';
export function pairView(pair) {
  if(!pair)return '';
  return '<div class="pair">'+pair.map((r,i)=>'<div class="observation"><b>Reading '+(i+1)+' · '+fmtTime(r.time)+'</b><span>'+fmtT(r.temp)+' · Heater '+(r.heater?'ON':'OFF')+'</span><div class="bar-ice" aria-hidden="true"><i style="width:'+(100*(1-r.fraction))+'%"></i></div><span>'+r.ice.toFixed(1)+' g ice remaining</span></div>').join('')+'</div>';
}
export function drawLog(rows) {
  document.querySelector('#log-count').textContent=rows.length+' reading'+(rows.length===1?'':'s');
  document.querySelector('#log').innerHTML=rows.length?'<div class="log-wrap"><table><thead><tr><th>Time</th><th>Temp.</th><th>State / ice mass</th><th>Heater</th></tr></thead><tbody>'+rows.slice().reverse().map(r=>'<tr><td>'+fmtTime(r.time)+'</td><td>'+fmtT(r.temp)+'</td><td>'+r.phase+' · '+r.ice.toFixed(1)+' g</td><td>'+(r.heater?'On':'Off')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="empty">Take a reading to save the time, temperature and state.</p>';
}
export function drawGraph(run, selectable, reference) {
  const rows=run.readings;
  const trace=reference?run.trace:[];
  const maxS=Math.max(200,...rows.map(r=>r.time),...trace.map(p=>p[0]),...(reference?.readings.map(r=>r.time)||[]));
  const top=Math.ceil(maxS/100)*100,x=t=>64+450*t/top,y=t=>181-(t+10)*6.65;
  const grid=[-10,-5,0,5,10].map(t=>'<path d="M60 '+y(t)+'H521" stroke="#d6e3dc" '+(t===0?'stroke-dasharray="4 3"':'')+'/><text x="51" y="'+(y(t)+4)+'" text-anchor="end">'+t+'</text>').join('');
  const tickX=[0,1,2,3,4].map(i=>'<text x="'+x(top*i/4)+'" y="203" text-anchor="middle">'+top*i/4+'</text>').join('');
  const ref=reference?'<polyline fill="none" stroke="#88999b" stroke-width="2.5" stroke-dasharray="5 4" points="'+reference.readings.map(r=>x(r.time)+','+y(r.temp)).join(' ')+'"/><polyline fill="none" stroke="#ac6713" stroke-width="3" points="'+trace.map(p=>x(p[0])+','+y(p[1])).join(' ')+'"/>':'';
  const segments=rows.slice(1).map((r,i)=>{
    const a=rows[i],path='M'+x(a.time)+' '+y(a.temp)+'L'+x(r.time)+' '+y(r.temp);
    return '<g '+(selectable?'class="svg-seg" data-index="'+i+'" role="button" tabindex="0" aria-label="Select segment '+(i+1)+'"':'')+'><path class="line" d="'+path+'" fill="none" stroke="#00756e" stroke-width="3"/>'+(selectable?'<path d="'+path+'" stroke="transparent" stroke-width="22"/><text x="'+((x(a.time)+x(r.time))/2)+'" y="'+((y(a.temp)+y(r.temp))/2-9)+'" text-anchor="middle">'+(i+1)+'</text>':'')+'</g>';
  }).join('');
  document.querySelector('#graph').innerHTML='<g font-family="system-ui,sans-serif" font-size="13" fill="#3a565b"><text x="16" y="24" font-weight="650">Temperature (°C)</text>'+grid+'<path d="M64 42V181H521" fill="none" stroke="#607b79"/>'+tickX+ref+segments+rows.map(r=>'<circle cx="'+x(r.time)+'" cy="'+y(r.temp)+'" r="4" fill="#0b6a64" stroke="white" stroke-width="1" pointer-events="none"/>').join('')+'<text x="282" y="230" text-anchor="middle">Lab time (s)</text></g>';
  document.querySelector('#segment-list').innerHTML=selectable?rows.slice(1).map((r,i)=>'<button class="seg-btn" data-index="'+i+'">'+fmtTime(rows[i].time)+' – '+fmtTime(r.time)+'</button>').join(''):'';
  document.querySelector('#graph-legend').textContent=reference?'Dashed: first run · Amber: retest trace':'Your readings';
}
export function diagram(s,on,zoom) {
  const liquidHeight=63*(s.liquid/100),side=Math.cbrt(s.ice/100)*24;
  let cubes='';
  for(let i=0;i<12 && side>.05;i++){
    const col=i%4,row=Math.floor(i/4),x=171+col*30-side/2,y=195-liquidHeight-(row+.94)*side;
    cubes+='<rect x="'+x+'" y="'+y+'" width="'+side+'" height="'+side+'" rx="3" fill="#d7f5ff" stroke="#69acbb" stroke-width="1.7"/>';
  }
  return '<svg viewBox="0 0 440 264" role="img" aria-label="Side view: '+s.phase+', '+s.ice.toFixed(1)+' grams of ice"><defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#c8dcd3"/></pattern></defs><rect width="440" height="264" fill="#e4f0e9"/><rect width="440" height="264" fill="url(#grid)"/><g transform="translate(220,141) scale('+zoom+') translate(-220,-141)"><rect x="122" y="206" width="196" height="32" rx="8" fill="#f7fbef" stroke="#7e9e9b"/><rect x="134" y="202" width="168" height="6" rx="3" fill="'+(on?'#e7782e':'#465b60')+'"/><path d="M143 64L151 71V195Q151 202 160 202H276Q285 202 285 194V65" fill="#d4ebed" fill-opacity=".28" stroke="#6a9b9d" stroke-width="3"/><rect x="154" y="'+(197-liquidHeight)+'" width="128" height="'+liquidHeight+'" fill="#60c7d7"/>'+cubes+'<path d="M140 63Q212 67 286 63" fill="none" stroke="#769d9d" stroke-width="3"/><rect x="258" y="40" width="5" height="146" rx="2" fill="#526c71"/><rect x="251" y="31" width="19" height="20" rx="3" fill="#17695f"/><circle cx="260.5" cy="184" r="4" fill="#e87547"/></g></svg>';
}

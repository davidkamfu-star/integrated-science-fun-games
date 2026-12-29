import {sample} from './state.js';
const svg=(body,label,h=178)=>'<svg viewBox="0 0 350 '+h+'" role="img" aria-label="'+label+'">'+body+'</svg>';
export function plot(c,s,logs){
  if(!s.numeric)return '<p class="muted">Follow the sequence. These observations have no numerical scale.</p>';
  const values=c.trials.flat(), hi=Math.max(...values),lo=Math.min(...values),low=lo===hi?lo-1:lo;
  const x=i=>49+282*i/s.max,y=v=>137-108*(v-low)/(hi-low);
  let body='<g fill="#234575" font-size="13">';
  for(const v of [hi,(hi+low)/2,low])body+='<path d="M49 '+y(v)+'h282" stroke="#c7dfef"/><text x="43" y="'+(y(v)+4)+'" text-anchor="end">'+Number(v.toFixed(2))+'</text>';
  for(let i=0;i<=s.max;i++)body+='<text x="'+x(i)+'" y="154" text-anchor="middle">'+sample(c,0,i).x+'</text>';
  body+='<text x="49" y="16" font-weight="bold">'+c.label+'</text><text x="185" y="175" text-anchor="middle">'+c.axis+'</text></g>';
  c.trials.forEach((a,j)=>{
    const end=j===s.trial?s.index:Math.max(-1,...logs[j]);
    if(end<0)return;
    const pts=a.slice(0,end+1).map((v,i)=>[x(i),y(v)]);
    const colour=j?'#00796b':'#1d52e4';
    if(c.axis!=='Trial'&&c.axis!=='Sample'&&c.axis!=='Addition')body+='<polyline fill="none" stroke="'+colour+'" stroke-width="3" stroke-dasharray="'+(j?'6 5':'none')+'" points="'+pts.join(' ')+'"/>';
    pts.forEach(([cx,cy],i)=>body+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(j?3:5)+'" fill="'+colour+'" stroke="'+(logs[j].includes(i)?'#ffb000':'white')+'" stroke-width="1.5"/>');
  });
  return svg(body,c.label+' against '+c.axis+'. See the readings table for exact values.')+'<small>A · Blue &nbsp; B · Teal &nbsp; Gold rings · Saved</small>';
}
export function diagram(c,s,id){
  const {t,trial:b,index,value}=s;
  let body='',label='';
  if(['6.1','6.2','6.3','6.4','6.5','2.3'].includes(id)){
    const heat=id==='6.5'&&b||id==='6.1'&&b||id==='6.4'&&!b;
    const cap=id==='6.2'?value/40:id==='6.4'?value/26:1;
    const spread=id==='2.3'?value/6:id==='6.1'?value/12:t;
    body='<rect x="26" y="'+(151-135*cap)+'" width="298" height="'+(135*cap)+'" rx="7" fill="#dcf7ff" stroke="#245881" stroke-width="3"/>';
    const gas=id==='6.5'||id==='6.2'&&!b;
    for(let i=0;i<48;i++){
      const mix=['6.1','6.3','2.3'].includes(id),solute=mix&&i<12;
      const clock=(heat?14:8)*t;
      let x=50+(i%8)*35+10*Math.sin(i*51+clock),y=31+Math.floor(i/8)*21+6*Math.sin(i*3+clock);
      if(gas){x=35+280*Math.abs(((i*.791+clock*.13*(i%3+1))%2)-1);y=25+116*Math.abs(((i*.517+clock*.16)%2)-1)}
      if(solute&&id==='6.1'){x=175+(x-175)*spread;y=85+(y-85)*spread}
      else if(solute){const moving=i<Math.round(spread*12);x=moving?45+i*23:99+i*13;y=moving?87+49*Math.sin(i*5+clock):143}
      body+='<circle cx="'+x+'" cy="'+(151-(151-y)*cap)+'" r="'+(gas?3.8:5.2)+'" fill="'+(solute?'#ae4e06':'#1560ce')+'"/>';
    }
    label=gas?'Gas particles · Watch the gaps and wall impacts.':id==='6.4'||id==='6.2'?'Liquid particles · Compare spacing and particle size.':'Gold = solute · Blue = water';
  }else if(id==='8.1'||id==='8.5'||id==='8.6'){
    const two=id==='8.5',parallel=two&&!b,open=two?index>0:id==='8.1'?!!b:b&&index===2;
    const lamp=(x,y,on)=>'<circle cx="'+x+'" cy="'+y+'" r="14" fill="'+(on?'#ffd04e':'#dfe8f1')+'"/><path d="M'+(x-10)+' '+(y-10)+'l20 20m0 -20l-20 20"/>';
    body='<g fill="none" stroke="#12356c" stroke-width="3"><path d="M150 25H49V147H126M177 25H300V147H182M150 6V44M177 14V36"/>'+
    '<path d="M126 147L182 '+(open?'119':'147')+'"/><circle cx="182" cy="147" r="3"/>'+
    (parallel?'<path d="M49 74H300"/>'+lamp(192,74,true):'')+
    lamp(237,147,!open)+(two&&!parallel?lamp(84,147,!open):'')+'</g>'+
    '<g font-size="13" fill="#12356c"><text x="201" y="19">Cell</text><text x="130" y="170">'+(id==='8.6'&&b?'Fuse':'Link')+'</text>'+
    (two?'<text x="224" y="123">L1</text><text x="'+(parallel?181:75)+'" y="'+(parallel?55:123)+'">L2</text>':'')+'</g>';
    label=id==='8.5'?(parallel?'Parallel branches':'Series loop'):open?'Broken path':'Complete path';
  }else if(id==='4.3'||id==='4.4'){
    const fusion=id==='4.3',joined=fusion&&!b&&index===2;
    const cell=(x,y,r,txt)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#90ebd8" stroke="#085aa5" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="'+r*.47+'" fill="#534eb4"/><text text-anchor="middle" x="'+x+'" y="'+(y+5)+'" fill="white" font-size="16">'+txt+'</text>';
    body=fusion?(joined?cell(175,86,63,'46'):cell(145,86,56,'23')+(!b&&index===1?cell(235,86,30,'23'):'')):
       '<path d="M82 65Q94 13 173 52Q249 12 270 65M111 50Q112 109 175 152Q238 109 239 50" fill="none" stroke="#e78690" stroke-linecap="round" stroke-width="15"/>'+
       cell(b?177+index*20:80+index*19,b?70+index*9:64-index*12,11,'')+
       '<text x="12" y="24">Oviduct</text><text x="245" y="129">Uterus</text>';
    label=(fusion?'Chromosome count · ':'Simplified pathway · ')+value;
  }else if(id==='7.2'){
    const tested=index===2;
    body='<ellipse cx="175" cy="84" rx="89" ry="63" fill="'+(tested?(b?'#db9d32':'#19235a'):'#38b882')+'"/><path d="M54 147L238 51" stroke="#0d645c" stroke-width="5"/>'+
      (index===0&&b?'<rect x="98" y="16" width="154" height="135" rx="11" fill="#123051"/>':'')+
      (index===1?'<path d="M175 20q28 45 0 45q-28 0 0-45" fill="#d68716"/>':'');
    label='Test area · '+value;
  }else if(id==='10.2'){
    body='<circle cx="182" cy="90" r="74" stroke="#3073af" stroke-width="4" fill="white"/><ellipse cx="131" cy="90" rx="12" ry="42" fill="#72ccf6"/><path d="M236 40Q277 90 236 140" stroke="#9b4783" fill="none" stroke-width="8"/><path d="M20 51H131L255 90L131 129H20" fill="none" stroke="#e78109" stroke-width="3"/>'+
      (index===2?'<path d="M258 90L271 78L283 105L297 75L310 90H338" stroke="'+(b?'#e78109':'#164dd8')+'" fill="none" stroke-width="4"/>':'')+
      '<text x="58" y="41">Lens</text><text x="243" y="30">Retina</text>';
    label='Proposed path · '+value;
  }else if(id==='10.3'){
    const wave=Array.from({length:241},(_,i)=>[22+i*1.27,88-48*Math.sin(i/240*8*Math.PI*(b?2:1)-8*Math.PI*t*(b?2:1))]);
    body='<path d="M20 88h310" stroke="#21446d"/><polyline fill="none" stroke="#164bd5" stroke-width="4" points="'+wave.join(' ')+'"/>';label='Four milliseconds · Equal amplitude';
  }else if(id==='11.2'||id==='11.3'||id==='11.6'){
    const arrow=(x,y,u,v,n)=>'<g transform="translate('+x+' '+y+') rotate('+Math.atan2(v,u)*180/Math.PI+')"><path stroke="#144ad8" stroke-width="6" d="M0 0H'+Math.hypot(u,v)+'"/><path fill="#144ad8" d="M'+Math.hypot(u,v)+' 0l-12 8v-16Z"/></g><text x="'+(x+u/2+12)+'" y="'+(y+v/2-13)+'" text-anchor="middle" fill="#0b2854" font-weight="bold">'+n+'</text>';
    body='<rect x="154" y="72" width="42" height="38" fill="#fac147" rx="8"/>';
    if(id==='11.2'){body+=arrow(175,91,b?-144:72,0,b?'12 N':'6 N');label='Scale drawing · 2 N for each diagram centimetre'}
    if(id==='11.3'){body+=arrow(175,91,b?88:132,0,b?'4 N':'6 N')+arrow(175,91,b?-88:-44,0,b?'4 N':'2 N');label='Two horizontal forces on one trolley'}
    if(id==='11.6'){body=arrow(115,84,0,-59,'')+arrow(235,97,0,59,'')+'<text x="48" y="104">Gas on rocket</text><text x="185" y="83">Rocket on gas</text>';label='Matched forces on different objects'}
  }else if(id==='11.7'){
    const angle=t*1.55;
    body='<circle cx="145" cy="110" r="42" fill="#187de7"/><path d="M145 27A83 83 0 0 1 228 110" fill="none" stroke="#00a69f" stroke-dasharray="5 4"/><circle fill="#e78005" cx="'+(145+(b?83*Math.sin(angle):83*angle))+'" cy="'+(110-(b?83*Math.cos(angle):83))+'" r="10"/>';label=b?'Inward acceleration · curved path':'Prediction without gravity · tangent path';
  }else if(!s.numeric){
    return '<b>'+c.label+'</b>'+c.trials[b].map((v,i)=>'<span class="'+(index===i?'on':'')+'">'+(i+1)+' · '+(i<=index?v:'…')+'</span>').join('');
  }else{
    const high=Math.max(...c.trials.flat());
    body=[0,1].map(j=>'<text x="20" y="'+(48+j*74)+'">'+(j?'B':'A')+'</text><rect x="44" y="'+(26+j*74)+'" width="'+236*c.trials[j][index]/high+'" height="30" rx="7" fill="'+(j?'#00796b':'#144ad8')+'"/><text x="288" y="'+(48+j*74)+'">'+c.trials[j][index]+'</text>').join('');
    label=c.label+' · '+c.axis+' '+s.x;
  }
  return svg(body,label)+'<b>'+label+'</b>';
}

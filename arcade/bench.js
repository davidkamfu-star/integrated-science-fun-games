// Each bench owns its instrument state, visible readings and success condition.
export const acidColours={red:'#b63851',blue:'#345fad'};
export const gasEnd={'Dark':660,'Balanced light':600,'Bright':480};
export const opt=(label,action,selected=false)=>({label,action,selected});
const modes=(list,key,current)=>list.map((v,i)=>opt(v,key+i,current===v));
export const field=(label,options)=>({label,options});
const tool=(label,action)=>opt(label,action);
export function fresh(kind) {
  const base={used:[],tiles:[],tested:false};
  switch(kind){
    case 'ramp':return {...base,height:10,surface:'Smooth'};
    case 'circuit':return {...base,layout:'Series',a:false,b:false};
    case 'force':return {...base,left:0,right:0};
    case 'air':return {...base,light:'Dark'};
    case 'density':return {...base,position:'sample'};
    default:return base;
  }
}
function mark(s,v){if(!s.used.includes(v))s.used.push(v);}
export const lamps=s=>s.layout==='Series'?[s.a&&s.b,s.a&&s.b]:[s.a,s.b];
export function tileRack(kind,r){
  let tiles;
  if(kind==='leaf')tiles=['Smooth','Toothed','Single blade','Several leaflets','K','L','M','N'];
  else tiles=[...r.target,kind==='chain' && r.target[0]==='Evaporation'?'Filtration':r.target.some(t=>t.includes('energy'))?'Nuclear energy':'Freeze the sample'];
  // Stable alphabetical layout keeps the correct order hidden and the controls stationary.
  return tiles.sort((a,b)=>a.localeCompare(b));
}
export function controls(g,r,s,idx){
  switch(g.kind){
    case 'ramp':return [field('Ramp height',[10,20].map((v,i)=>opt(v+' cm','height'+i,s.height===v))),field('Surface',modes(['Smooth','Rough'],'surface',s.surface)),field('Test your setup',[tool('Release trolley','run')])];
    case 'leaf':case 'chain':return [field(g.kind==='leaf'?'Select edge, blade type, then label':'Tap the stages in order',tileRack(g.kind,r).map((v,i)=>opt(v,'tile'+i,s.tiles.includes(v)))),field('Edit your path',[tool('Undo last','undo'),tool('Clear','clear')])];
    case 'cell':return [field('Tag a structure',modes(['Nucleus','Chloroplast','Cell wall','Cell membrane'],'part',s.part))];
    case 'density':return [field('Operate the bench',[tool('Read starting water level','start'),tool('Weigh dry solid','weigh'),tool('Immerse solid fully','immerse')])];
    case 'air':return [field('Lamp setting',modes(['Dark','Balanced light','Bright'],'light',s.light)),field('Measure after 5 min',[tool('Run chamber trial','run')])];
    case 'circuit':return [field('Connect the lamps',modes(['Series','Parallel'],'layout',s.layout)),field('Operate switches',[opt('A · '+(s.a?'closed':'open'),'switchA',s.a),opt('B · '+(s.b?'closed':'open'),'switchB',s.b)])];
    case 'indicator':return [field('Run both tests',[opt('Apply red litmus','red',s.used.includes('red')),opt('Apply blue litmus','blue',s.used.includes('blue'))]),field('Classify the liquid',modes(['Acidic','Alkaline','Neutral'],'class',s.classification))];
    case 'reaction':return [field('Ruler drop',[tool(s.waiting?'Get ready…':s.dropping?'Catch now':s.drop!==undefined?'Try another drop':'Release ruler','drop'),tool('Use recorded catch','recorded')]),...(idx===1?[field('Quicker response',modes(['First drop','Second drop'],'quick',s.quick))]:[])];
    case 'force':return [field('Leftward pull',[0,1,2,3,4,5].map(v=>opt(v+' N','left'+v,s.left===v))),field('Rightward pull',[0,1,2,3,4,5].map(v=>opt(v+' N','right'+v,s.right===v))),field('Test the trolley',[tool('Run motion trial','run')])];
  }
}
export function operate(g,r,s,id,idx){
  const key=id.replace(/\d+$/,''), i=Number(id.slice(key.length));
  switch(key){
    case 'tile':{const v=tileRack(g.kind,r)[i];if(s.tiles.length<3 && !s.tiles.includes(v))s.tiles.push(v);break;}
    case 'undo':s.tiles.pop();break;
    case 'clear':s.tiles=[];break;
    case 'height':s.height=[10,20][i];s.tested=false;break;
    case 'surface':s.surface=['Smooth','Rough'][i];s.tested=false;break;
    case 'run':s.tested=true;break;
    case 'part':s.part=['Nucleus','Chloroplast','Cell wall','Cell membrane'][i];break;
    case 'start':s.position='sample';mark(s,'start');break;
    case 'weigh':s.position='scale';mark(s,'weigh');break;
    case 'immerse':s.position='water';mark(s,'immerse');break;
    case 'light':s.light=['Dark','Balanced light','Bright'][i];s.tested=false;break;
    case 'layout':s.layout=['Series','Parallel'][i];break;
    case 'switchA':s.a=!s.a;break;
    case 'switchB':s.b=!s.b;break;
    case 'red':case 'blue':mark(s,key);break;
    case 'class':s.classification=['Acidic','Alkaline','Neutral'][i];break;
    case 'quick':s.quick=['First drop','Second drop'][i];break;
    case 'recorded':s.drop=[14,17,20][idx];s.waiting=s.dropping=false;break;
    case 'left':case 'right':s[key]=i;s.tested=false;break;
  }
}
export function check(g,r,s,idx,num) {
  const t=r.target;
  switch(g.kind){
    case 'ramp':return !s.tested?'Release the trolley to test your setup.':(s.height===t[0]&&s.surface===t[1])?null:r.hint;
    case 'chain':case 'leaf':return s.tiles.length!==3?'Fill all three positions first.':s.tiles.every((v,i)=>v===t[i])?null:r.hint;
    case 'cell':return !s.part?'Tap a structure or choose its name.':s.part===t?null:r.hint;
    case 'density':return s.used.length<3?'Collect the mass and both water levels first.':num!==''&&Math.abs(Number(num)-t.mass/t.volume)<.001?null:r.hint;
    case 'air':return !s.tested?'Run a five-minute trial at your chosen setting.':s.light===t?null:r.hint;
    case 'circuit':return s.layout===t[0]&&s.a===t[1]&&s.b===t[2]?null:r.hint;
    case 'indicator':return s.used.length<2?'Test both papers before classifying the sample.':s.classification===t?null:r.hint;
    case 'reaction':return s.drop===undefined?'Catch the ruler or use a recorded catch first.':(idx===1?s.quick==='First drop':num!==''&&Number(num)===(idx===0?s.drop:s.drop+2))?null:r.hint;
    case 'force':return !s.tested?'Run a motion trial to check the resultant.':(s.right-s.left===t&&(t!==0||s.right>0))?null:r.hint;
  }
}

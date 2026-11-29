import {acidColours,gasEnd,lamps} from './bench.js';
const navy='#183d4c',teal='#007c70',gold='#f0ae40',blue='#4282ab',slate='#56727c';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=(x,y,t,size=15,anchor='middle',weight=600)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+navy+'">'+esc(t)+'</text>';
const rect=(x,y,w,h,fill,rx=5,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const path=(d,fill='none',stroke=navy,sw=3,extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const circle=(x,y,r,fill,stroke='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
const line=(a,b,c,d,color=slate,w=3)=>path('M'+a+' '+b+'L'+c+' '+d,'none',color,w);
const trolley=(x,y)=>rect(x-20,y-13,40,16,gold,5,navy)+circle(x-12,y+7,5,navy)+circle(x+12,y+7,5,navy);
const frame=body=>'<svg viewBox="0 0 460 224" aria-hidden="true" class="diagram"><defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#bdd5cc"/></pattern></defs><rect width="460" height="224" fill="url(#dots)"/>'+body+'</svg>';
function tileImage(s,icon){
 const blocks=s.tiles.map((v,i)=>{const x=16+i*148;const words=v.split(' '),cut=words.length>2?Math.ceil(words.length/2):1;return rect(x,90,131,65,'#fff',10,'#92bcb3')+text(x+65,117,words.slice(0,cut).join(' '),14)+text(x+65,137,words.slice(cut).join(' '),14);}).join('');
 return text(230,51,icon,35)+[0,1,2].map(i=>rect(16+i*148,90,131,65,'#dcece5',10,'#a5c7bc')+text(81+i*148,129,String(i+1),23)).join('')+blocks+text(230,192,'Follow the process from left to right',15);
}
function leafShape(cx,cy,scale,toothed){
 const d=toothed?'M0 -47 L8 -35 10 -38 13 -27 18 -28 19 -17 24 -18 23 -7 27 -6 23 4 26 5 20 14 23 15 15 24 17 26 0 43 -14 27 -17 27 -14 24 -22 16 -19 14 -26 6 -23 4 -27 -6 -23 -7 -24 -18 -19 -17 -18 -28 -13 -27 -10 -38 -8 -35 Z':'M0 -47 Q53 -8 0 43 Q-53 -8 0 -47Z';
 return '<g transform="translate('+cx+' '+cy+') scale('+scale+')">'+path(d,'#69b876','#286d54',1.8)+line(0,-38,0,44,'#378359',2)+[-16,0,16].map(y=>line(0,y+5,13,y-4,'#378359',1.5)+line(0,y+5,-13,y-4,'#378359',1.5)).join('')+'</g>';
}
function cylinder(t,wet,color){
 const level=wet?t.start+t.volume:t.start;
 let result=path('M247 32V178Q247 185 257 185H317Q327 185 327 178V32','none','#43818e',4)+rect(250,183-level*1.8,74,level*1.8,'#79cfda',0);
 for(let i=0;i<=80;i+=5){let y=183-i*1.8;result+=line(315,y,325,y,slate,1.5)+(i%20===0?text(336,y+4,i,11,'start'):'');}
 if(wet)result+=path('M262 171l8 -24 24 -8 13 22 -13 16Z',color,navy,2);
 return result+text(287,211,'Cylinder · mL');
}
function circuit(s){
 const [a,b]=lamps(s);
 const lamp=(x,y,on,label)=>circle(x,y,15,on?'#ffcd53':'#f8fffb',navy)+line(x-8,y-8,x+8,y+8,navy,2)+line(x+8,y-8,x-8,y+8,navy,2)+text(x,y-23,label,14);
 const sw=(x,y,closed)=>circle(x,y,3,navy)+circle(x+35,y,3,navy)+line(x,y,x+35,closed?y:y-15,teal,3);
 const supply=path('M56 105V42H400V181H56V133')+line(44,106,69,106,navy,3)+line(49,132,64,132,navy,3)+text(25,114,'+',14)+text(25,141,'−',14);
 if(s.layout==='Series')return supply+rect(93,34,41,16,'#eaf4ef',0)+sw(96,42,s.a)+rect(244,34,43,16,'#eaf4ef',0)+sw(248,42,s.b)+lamp(168,42,a,'A')+lamp(332,42,b,'B')+text(230,208,'One loop through both lamps');
 return line(56,42,56,104)+line(56,134,56,181)+line(43,105,69,105)+line(49,134,63,134)+path('M56 42H130V160 M130 76H170 M205 76H359 M130 160H170 M205 160H359 M359 76V181H56')+sw(170,76,s.a)+sw(170,160,s.b)+lamp(280,76,a,'A')+lamp(280,160,b,'B')+text(230,207,'Two separate branches');
}
export function picture(g,r,s,idx){
 let b='',t=r.target,info='';
 switch(g.kind){
  case 'ramp':{const h=s.height===20?97:60;
   b=path('M48 165V'+(165-h)+'L235 165Z','#b6cfc0',navy,2)+line(235,165,430,165,s.surface==='Smooth'?teal:'#a67c60',5)+trolley(s.tested?(s.surface==='Smooth'?(s.height===20?402:337):299):74,s.tested?153:165-h+1)+text(87,202,s.height+' cm high')+text(327,202,s.surface+' run-out');
   info='Reference: 10 cm, smooth surface. Current: '+s.height+' cm, '+s.surface.toLowerCase()+'.'+(s.tested?' Trial complete.':'');break;}
  case 'chain':b=tileImage(s,g.icon);info=s.tiles.length?'Sequence: '+s.tiles.join(' → '):'Build a sequence of three stages.';break;
  case 'leaf':{const split=t[1]==='Several leaflets';b=line(230,172,230,71,'#44795a',5)+(split?leafShape(198,125,.65,false)+leafShape(262,125,.65,false)+leafShape(230,78,.72,false):leafShape(230,100,1.45,t[0]==='Toothed'))+text(230,200,'Specimen '+(idx+1));info='Field key: smooth + single → K; smooth + several → L; toothed + single → M; toothed + several → N.';break;}
  case 'cell':{const pick=(n,body)=>'<g data-part="'+n+'" pointer-events="all">'+body+'</g>';b=pick(2,rect(82,29,296,158,'#78b98b',32,navy))+rect(91,38,278,140,'#f4dc9a',26,teal)+'<rect data-part="3" x="91" y="38" width="278" height="140" rx="26" fill="none" stroke="#008a76" stroke-width="4" pointer-events="stroke"/>'+rect(154,66,139,83,'#c7e7eb',24)+pick(0,circle(129,111,23,'#9b78bc','#65477e')+circle(125,108,7,'#705084'))+[116,204,295,336].map((x,i)=>pick(1,'<ellipse cx="'+x+'" cy="'+(i%2?155:58)+'" rx="14" ry="7" fill="#438954" stroke="#255d3d" stroke-width="2"/>')).join('')+text(230,211,s.part?'Tagged: '+s.part:'Leaf cell · simplified section');info='Thick green outer wall; thin inner membrane; purple nucleus; green oval chloroplasts.';break;}
  case 'density':b=rect(60,135,116,37,'#e4eee6',7,navy)+rect(68,126,99,10,slate,4)+rect(77,144,82,18,navy)+text(116,205,'Balance')+cylinder(t,s.position==='water',[blue,gold,'#629b73'][idx])+(s.position==='water'?'':path(s.position==='scale'?'M92 122l6 -23 27 -6 14 24 -11 9Z':'M166 88l6 -23 27 -6 14 24 -11 9Z',[blue,gold,'#629b73'][idx],navy,2))+'<text x="117" y="158" text-anchor="middle" font-size="13" fill="#fff">'+(s.position==='scale'?t.mass:0)+' g</text>';info=['Dry mass: '+(s.used.includes('weigh')?t.mass+' g':'—'),'Start: '+(s.used.includes('start')?t.start+' mL':'—'),'Immersed: '+(s.used.includes('immerse')?(t.start+t.volume)+' mL':'—')].join(' · ');break;
  case 'air':b=rect(114,45,210,135,s.light==='Dark'?'#c2cfca':'#e1f1d8',18,slate)+line(204,172,204,100,teal,5)+leafShape(185,115,.57,false)+leafShape(219,90,.61,false)+rect(172,157,67,27,'#cda275',3)+circle(53,65,19,s.light==='Dark'?'#9aa9a5':gold)+text(230,209,s.light+' · sealed chamber');info='CO₂ at start: 600 ppm. '+(s.tested?'After 5 minutes: '+gasEnd[s.light]+' ppm.':'Run the trial for an end reading.');break;
  case 'circuit':b=circuit(s);info='Lamp A '+(lamps(s)[0]?'lit':'off')+' · Lamp B '+(lamps(s)[1]?'lit':'off');break;
  case 'indicator':{const colours=['red','blue'].map(c=>s.used.includes(c)?(t==='Acidic'?'red':t==='Alkaline'?'blue':c):c);
   b=path('M174 54V159Q174 170 186 170H258Q272 170 272 159V54','none',slate,4)+rect(178,105,90,60,'#9cdae1',4)+text(223,142,['P','Q','R'][idx],26)+[0,1].map((i)=>rect(i?325:89,60,19,92,acidColours[i?'blue':'red'],4)+rect(i?325:89,114,19,38,acidColours[colours[i]],2)+text(i?335:99,196,i?'Blue paper':'Red paper',14)).join('');
   info=['red','blue'].map((c,i)=>s.used.includes(c)?c+' paper → '+colours[i]:c+' paper: untested').join(' · ');break;}
  case 'reaction':{const value=s.drop??0;b=rect(168,24,97,160,'#f1d09a',3,navy);
    for(let v=0;v<=40;v++){const y=36+3.35*v;b+=line(169,y,v%2?176:v%10?182:192,y,navy,1.5)+(v%10?'':text(215,y+4,v,12));}
    if(s.dropping)b='<g class="ruler-falling">'+b+'</g>'+line(119,170,279,170,teal,3);if(s.drop!==undefined)b+=line(119,36+s.drop*3.35,279,36+s.drop*3.35,teal,4);b+=text(230,208,s.waiting?'Wait for the drop':s.dropping?'Catch now!':'Ruler scale · cm');info=s.drop===undefined?'No catch recorded.':idx===2?'Catch log: '+[value,value+2,value+4].join(', ')+' cm.':idx===1?'First: '+value+' cm · Second: '+(value+5)+' cm.':'The line shows where the ruler was caught.';break;}
  case 'force':{const dx=s.tested?35+(s.right-s.left)*8:0,x=227+dx;b=line(32,159,430,159,slate,3)+trolley(x,145);
    if(s.left)b+=line(x-22,131,x-34-s.left*15,131,blue,5)+path('M'+(x-34-s.left*15)+' 131l10 -6v12Z',blue,blue,1);
    if(s.right)b+=line(x+22,131,x+34+s.right*15,131,teal,5)+path('M'+(x+34+s.right*15)+' 131l-10 -6v12Z',teal,teal,1);
    b+=text(100,85,'Left: '+s.left+' N')+text(350,85,'Right: '+s.right+' N')+text(230,199,'Initial motion: to the right');const diff=s.right-s.left;
    info=s.tested?'Resultant: '+Math.abs(diff)+' N'+(diff===0?' · constant velocity':diff>0?' right · speeds up initially':' left · slows initially')+'.':'Set the two pulls and run the trial.';break;}
 }
 return {svg:frame(b),info};
}

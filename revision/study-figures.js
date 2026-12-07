function panel(title, description, drawing, height = 125) {
  return '<figure class="study-figure"><figcaption>'+title+'</figcaption><svg viewBox="0 0 360 '+height+'" role="img" aria-label="'+description+'">'+drawing+'</svg><p>'+description+'</p></figure>';
}

const label = (x,y,t) => '<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>';
const path = d => '<path class="study-line" d="'+d+'"/>';

function particles() {
  const groups = [
    [[27,72],[38,72],[49,72],[27,83],[38,83],[49,83],[27,94],[38,94],[49,94]],
    [[19,94],[30,92],[41,94],[52,91],[63,94],[25,82],[36,81],[47,81],[57,79]],
    [[13,42],[52,33],[86,47],[30,60],[66,65],[12,89],[47,93],[83,91],[82,24]]
  ];
  let drawing = '';
  groups.forEach((points,i)=>{
    const offset=7+117*i;
    drawing+='<g transform="translate('+offset+' 0)"><rect x="0" y="14" width="108" height="86" rx="4" class="chamber"/>'+
      points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5" class="particle"/>').join('')+
      label(54,119,['Solid','Liquid','Gas'][i])+'</g>';
  });
  return panel('Read the spaces between particles','Each box shows nine particles. Compare the regular solid, the close but irregular liquid, and the large gaps in the gas.',drawing,130);
}

function circuit() {
  const bulb=(x,y)=>'<g transform="translate('+x+' '+y+')"><circle r="10" class="bulb"/>'+path('M-7 -7L7 7M-7 7L7 -7')+'</g>';
  const cell=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path('M-4 -11V11M4 -6V6')+'</g>';
  const drawing=label(82,21,'Series')+label(269,21,'Parallel')+
    path('M24 52H142V105H86M78 105H24V52')+cell(82,105)+bulb(61,52)+bulb(105,52)+
    path('M209 45H330V112H273M265 112H209V45M209 76H330')+cell(269,112)+bulb(269,45)+bulb(269,76)+
    '<circle cx="209" cy="76" r="3"/><circle cx="330" cy="76" r="3"/>';
  return panel('Trace the possible paths','Left: one route passes through both lamps. Right: each lamp has its own route between the same two junctions.',drawing,137);
}

function displacement(){
  function cylinder(x,level,name){
    const top = 102-level;
    return '<g transform="translate('+x+' 0)"><rect x="13" y="'+top+'" width="44" height="'+level+'" fill="#b8e4f3"/>'+
      (level===52 ? '<path d="M20 99Q16 87 28 76Q41 67 45 85Q53 99 40 100Z" fill="#717e8d"/>' : '')+
      path('M12 20V103H58V20')+path('M13 '+top+'H57')+label(35,122,name)+
      '<text x="65" y="'+(top+4)+'">'+level+' mL</text></g>';
  }
  return panel('Use the change in level', 'The water rises from 32 mL to 52 mL when the stone is fully submerged. The difference is the volume of the stone.',cylinder(17,32,'Before')+cylinder(202,52,'After'),136);
}

function forces(){
  const drawing='<rect x="125" y="50" width="100" height="42" rx="5" class="chamber"/>'+label(175,77,'Trolley')+
    path('M125 71H27m9 -6 -9 6 9 6M225 71H281m-8 -6 8 6 -8 6')+
    label(74,52,'Friction 7 N')+label(279,52,'Pull 4 N')+label(182,113,'Motion at this instant: right');
  return panel('Read the horizontal forces','The longer force arrow points left. The trolley is moving right, so the resultant acts against its motion.',drawing,125);
}

export function studyFigure(id) {
  const figures={'6.2':particles,'6.6':displacement,'8.5':circuit,'11.3':forces};
  return figures[id]?.() || '';
}

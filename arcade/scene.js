import * as T from '../lab/melting/three-runtime.js';
import {lamps,gasEnd} from './bench.js';

// The same instrument state drives the diagram, the model and the evidence log.
export function mountScene(host,onAction,onLoss) {
 const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
 const canvas=renderer.domElement;host.prepend(canvas);canvas.tabIndex=0;
 canvas.setAttribute('aria-label','3D model. Drag or use arrow keys to rotate. Plus and minus to zoom, Home to reset.');
 const scene=new T.Scene();scene.background=new T.Color(0xe2eee8);
 scene.add(new T.HemisphereLight(0xffffff,0xa7b9a2,2.5));
 const key=new T.DirectionalLight(0xfff0d6,2.8);key.position.set(-4,7,5);scene.add(key);
 const camera=new T.PerspectiveCamera(32,1,.1,55);
 let yaw=.24,pitch=.48,zoom=7.9,objects=[],picks=[],labels=[],kind,dirty=true;
 function label(value,x,y,z){const tag=document.createElement('span');tag.className='model-label';tag.textContent=value;host.append(tag);labels.push({tag,point:new T.Vector3(x,y,z)});}
 const meshes=new Map(),materials=new Map();
 const material=(c,alpha=1)=>{const id=c+'-'+alpha;if(!materials.has(id))materials.set(id,new T.MeshStandardMaterial({color:c,roughness:.5,transparent:alpha<1,opacity:alpha,depthWrite:alpha>=1}));return materials.get(id);};
 function add(shape,x,y,z,w,h,d,c,action,alpha=1){
  if(!meshes.has(shape)){
   meshes.set(shape,shape==='box'?new T.RoundedBoxGeometry(1,1,1,2,.10):shape==='ring'?new T.TorusGeometry(.5,.035,8,52):new T.CylinderGeometry(.5,.5,1,36,1,shape==='glass'));
  }
  const m=new T.Mesh(meshes.get(shape),material(c,alpha));m.position.set(x,y,z);m.scale.set(w,h,d);scene.add(m);objects.push(m);
  if(action){m.userData.action=action;picks.push(m);}return m;
 }
 const box=(...args)=>add('box',...args),cyl=(...args)=>add('cylinder',...args);
 const leaf=(x,y,z,w,h,angle=0,action)=>{const m=cyl(x,y,z,w,.10,h,0x59a66e,action);m.rotation.x=1.22;m.rotation.z=angle;return m;};
 const ink=0x234a52,teal=0x218c83,amber=0xedb454,cream=0xfff6dc,water=0x64c8d4;
 function cup(x,liquid,action){
  add('glass',x,1.05,0,1.18,1.85,1.18,0x86d7e1,action,.19);
  const ring=add('ring',x,1.98,0,1.18,1.18,1,0x75a3a6);ring.rotation.x=Math.PI/2;
  cyl(x,.14+liquid/2,0,1.10,liquid,1.1,water,null,.58);
  for(let j=1;j<=7;j++)box(x+.07,.18+j*.23,.565,j%2?.12:.22,.019,.018,ink);
 }
 function wheelCar(x,y){
  box(x,y,0,1.05,.31,.62,amber);
  for(const a of [-.33,.33])for(const z of [-.31,.31]){const w=cyl(x+a,y-.18,z,.29,.095,.29,ink);w.rotation.x=Math.PI/2;}
 }
 function layout(g,r,s,idx){
  for(const o of objects)scene.remove(o);objects=[];picks=[];for(const l of labels)l.tag.remove();labels=[];
  if(kind!==g.kind){kind=g.kind;reset();}
  box(0,-.2,0,5.8,.28,3,0xc1d6cb);
  switch(g.kind){
   case 'ramp':{
    const h=s.height===20?1.27:.7,angle=-Math.atan(h/2.45),m=box(-1,h/2+.10,0,Math.hypot(2.45,h),.13,.95,0x83a79a);m.rotation.z=angle;
    box(-2.2,h/2,0,.12,h,1,ink);box(1.32,.05,0,2.38,.14,1,s.surface==='Smooth'?teal:0xaa8664);
    wheelCar(s.tested?(s.surface==='Rough'?.9:s.height===20?2:1.45):-1.9,s.tested?.35:h+.25);break;}
   case 'density':{
    cup(1.02,(s.position==='water'?r.target.start+r.target.volume:r.target.start)*.021,'immerse');
    box(-1.23,.22,0,1.8,.42,1.35,cream,'weigh');cyl(-1.23,.47,0,1.53,.10,1.04,ink,'weigh');
    const p=s.position==='water'?[1.02,.45]:s.position==='scale'?[-1.23,.86]:[-.18,.35];
    label(s.position==='scale'?r.target.mass+' g':'Balance',-1.25,.56,.65);label((s.position==='water'?r.target.start+r.target.volume:r.target.start)+' mL',1.05,2.12,0);
    const v=box(p[0],p[1],.08,.66,.61,.59,[0x499eb8,amber,0x79ae82][idx]);v.rotation.y=.46;break;}
   case 'cell':{
    box(0,.47,0,4.35,.85,2.48,0x5d9b72,'part2');box(0,.87,0,4.1,.16,2.21,teal,'part3');
    box(0,.96,0,3.93,.12,2.04,0xf0d693);box(.4,1.04,0,1.7,.10,1.03,0xaedee0);
    cyl(-1.07,1.13,.08,.71,.28,.67,0x9974b1,'part0');
    for(const [x,z] of [[-1.40,-.61],[-.48,.66],[.55,-.69],[1.4,.60]])cyl(x,1.065,z,.47,.15,.25,0x398352,'part1');break;}
   case 'leaf':{
    const many=r.target[1]==='Several leaflets',toothed=r.target[0]==='Toothed';
    box(0,1.02,0,.06,2.1,.07,teal);
    if(many){for(const [x,y,a] of [[-.37,1.05,.55],[.37,1.05,-.55],[0,1.75,0]])leaf(x,y,.05,.7,1.15,a);}
    else{leaf(0,1.30,0,1.4,2.1);if(toothed)for(const side of [-1,1])for(let j=0;j<6;j++){const y=.67+j*.23,dx=.65*Math.sqrt(Math.max(.1,1-((y-1.3)/1.07)**2));box(side*dx,y,.04,.16,.11,.09,0x59a66e).rotation.z=side*.5;}}
    break;}
   case 'air':{
    add('glass',0,1.25,0,2.5,2.6,2.5,0x92cacf,null,.12);
    cyl(0,.26,0,.85,.45,.85,0xc79870);box(0,.8,0,.065,1.16,.065,teal);leaf(-.27,.95,.1,.62,.89,.55);leaf(.22,1.33,0,.60,.91,-.4);
    box(-1.96,.95,0,.09,1.95,.09,ink);box(-1.59,1.98,0,.85,.15,.6,s.light==='Dark'?ink:amber);
    if(s.tested){const h=gasEnd[s.light]/400;cyl(1.89,h/2,0,.32,h,.32,teal);}break;}
   case 'circuit':{
    const active=lamps(s);
    const wire=(x,z,endX,endZ)=>{const dx=endX-x,dz=endZ-z;const m=box((x+endX)/2,.12,(z+endZ)/2,Math.hypot(dx,dz),.07,.07,teal);m.rotation.y=-Math.atan2(dz,dx);};
    function branch(x,z,endX,j){
     const on=j?s.b:s.a,sw=x+.34,lamp=endX-.43;
     wire(x,z,sw,z);wire(sw+.37,z,lamp-.18,z);wire(lamp+.18,z,endX,z);
     const lever=box(sw+(on?.185:.14),on?.15:.27,z,.38,.11,.17,j?0x699ec7:teal,j?'switchB':'switchA');lever.rotation.z=on?0:.7;
     label(j?'B':'A',lamp,.84,z);cyl(lamp,.20,z,.46,.25,.46,ink);cyl(lamp,.51,z,.43,.38,.43,active[j]?0xffc345:0xa5bdc0);
    }
    wire(-2,1,-.50,1);box(0,.30,1,1.02,.43,.52,ink);cyl(.46,.55,1,.18,.12,.18,amber);wire(.50,1,2,1);
    wire(-2,1,-2,-1);wire(2,1,2,-1);
    if(s.layout==='Series'){branch(-2,-1,0,0);branch(0,-1,2,1);}
    else {branch(-2,-1,2,0);branch(-2,0,2,1);}
    break;}
   case 'indicator':{
    cup(0,1);for(const [j,col] of ['red','blue'].entries()){
     const x=j?1.49:-1.49,colour=col==='red'?0xc55767:0x4b84b5;
     box(x,1.19,0,.34,1.65,.08,colour,col);
     const after=s.used.includes(col)?(r.target==='Neutral'?colour:r.target==='Acidic'?0xb63851:0x345fad):colour;
     box(x,.61,.051,.33,.48,.028,after,col);}
    break;}
   case 'reaction':{
    box(0,1.35,0,.75,2.76,.16,0xf0c689);for(let n=0;n<=20;n++)box(-.23,2.55-n*.116,.10,n%5?.12:.27,.019,.02,ink);
    if(s.drop!==undefined){box(0,2.55-s.drop*.058,.19,1.12,.055,.06,teal);label(s.drop+' cm',.71,2.65-s.drop*.058,.21);}break;}
   case 'force':{
    box(0,.09,0,5.10,.14,.9,cream);const x=s.tested?.35+(s.right-s.left)*.12:0;wheelCar(x,.49);
    for(const [sign,f] of [[-1,s.left],[1,s.right]])if(f){const len=.18+f*.21;box(x+sign*(.57+len/2),.59,0,len,.09,.09,sign===1?teal:0x467baa);const arrow=cyl(x+sign*(.57+len),.59,0,.20,.15,.2,sign===1?teal:0x467baa);arrow.rotation.z=Math.PI/2;}break;}
   case 'chain':{
    for(let j=0;j<3;j++){const x=(j-1)*1.53,filled=j<s.tiles.length;
     box(x,.09,0,1.30,.18,1.12,filled?teal:0xb9cec4);
     if(!filled)continue;label(s.tiles[j],x,2.19,0);
     if(g.section==='2.4'){if(s.tiles[j].startsWith('Filter')){for(let k=0;k<3;k++)cyl(x,.32+k*.27,0,.87,.24,.87,[0xb19573,0xe0c383,0x799fa1][k]);}else cup(x,.66+j*.15);}
     else{const token=s.tiles[j];if(token.startsWith('Electrical')){box(x,.64,0,.69,.95,.5,ink);cyl(x,1.20,0,.22,.15,.22,amber);}else if(token.startsWith('Light')){cyl(x,.53,0,.32,.53,.32,slateColor);cyl(x,1.02,0,.70,.5,.70,amber);}else if(token.includes('Kinetic')){wheelCar(x,.53);}else box(x,.62,0,.74,.77,.70,0x9297b6);}
    }break;}
  }
  dirty=true;
 }
 const slateColor=0x506d73;
 function pose(){const cp=Math.cos(pitch);camera.position.set(Math.sin(yaw)*cp*zoom,1.0+Math.sin(pitch)*zoom,Math.cos(yaw)*cp*zoom);camera.lookAt(0,1.0,0);dirty=true;draw();}
 function draw(){if(!dirty||!host.clientWidth)return;renderer.render(scene,camera);for(const {tag,point} of labels){const p=point.clone().project(camera);tag.style.left=((p.x+1)*50)+'%';tag.style.top=((1-p.y)*50)+'%';}dirty=false;}
 function rotate(dx,dy){yaw-=dx*.01;pitch=Math.min(1.12,Math.max(.08,pitch+dy*.008));pose();}
 function scale(n){zoom=Math.min(13,Math.max(6.3,zoom+n));pose();}
 function reset(){pitch=kind==='circuit'||kind==='cell'?.84:.48;yaw=.20;zoom=7.9;pose();}
 let drag;
 canvas.onpointerdown=e=>{if(!e.isPrimary)return;drag={x:e.clientX,y:e.clientY,sum:0};canvas.setPointerCapture(e.pointerId);};
 canvas.onpointermove=e=>{if(!drag||!e.isPrimary)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.sum+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;rotate(dx,dy);};
 canvas.onpointerup=e=>{if(!drag)return;const tap=drag.sum<5;drag=null;if(tap){const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),camera);const hit=ray.intersectObjects(picks)[0];if(hit)onAction(hit.object.userData.action);}};
 canvas.onpointercancel=()=>drag=null;
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')reset();else if(['+','=','-'].includes(e.key))scale(e.key==='-'?.7:-.7);else rotate(e.key==='ArrowLeft'?12:e.key==='ArrowRight'?-12:0,e.key==='ArrowUp'?10:e.key==='ArrowDown'?-10:0);}};
 const ro=new ResizeObserver(()=>{if(!host.clientWidth)return;camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight,false);dirty=true;draw();});ro.observe(host);pose();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();onLoss();});
 return {update(...args){layout(...args);draw();},reset,scale,dispose(){ro.disconnect();for(const geometry of meshes.values())geometry.dispose();for(const mat of materials.values())mat.dispose();renderer.dispose();canvas.remove();}};
}

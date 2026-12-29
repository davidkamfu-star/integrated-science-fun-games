import {gestures} from './investigation.js';
import * as T from '../lab/melting/three-runtime.js';
import {readBench} from '../lab/melting/frozen-bench.js';
let model;
export function group(meshes,kind,island){
  return meshes.filter(p=>p.name.startsWith(kind+':')||(island&&p.name.startsWith('island:'))).map(p=>{
    const m=p.clone();m.material=p.material.clone();
    m.userData={base:p,part:p.name.split(':')[1].split('.')[0]};return m;
  });
}
const zAxis=new T.Vector3(0,0,1);
export function animate(parts,id,{t,index,trial,value}){
  const b=trial===1;
  for(const [i,m] of parts.entries()){
    const {base,part}=m.userData,k=m.name.split(':')[0];
    m.position.copy(base.position);m.scale.copy(base.scale);m.quaternion.copy(base.quaternion);
    if(k==='island'){
      if(part==='Spray')m.position.y+=.08*Math.sin(12*t+i);
      if(part==='Waterfall')m.scale.y*=1+.04*Math.sin(18*t+i);
      continue;
    }
    if(k==='turbine'&&part==='Blade'){
      const angle=id?6*Math.min(t,.67):t*2*Math.PI;
      m.position.y-=2.32;m.position.applyAxisAngle(zAxis,angle);m.position.y+=2.32;
      m.rotateOnWorldAxis(zAxis,angle);
    }
    if(k==='globe'||k==='atom'){m.position.applyAxisAngle(new T.Vector3(0,1,0),t*2*Math.PI);m.rotateOnWorldAxis(new T.Vector3(0,1,0),t*2*Math.PI);}
    if(k==='lungs'&&(id==='7.5'||!id)){
      const dy=id?(b?-1:1)*(t-.5):.5*Math.sin(4*Math.PI*t);
      if(part==='Lung')m.scale.multiplyScalar(1+.16*dy);
      if(part==='Diaphragm')m.position.y-=.22*dy;
    }
    if(k==='car'){
      const run=id==='11.1'?(b?Math.min(4*t,2)+3*Math.max(0,4*t-2):3*Math.min(4*t,2)+Math.max(0,4*t-2))/8:id==='11.3'?(b?8*t:8*t+16*t*t)/24:t;
      m.position.x+=1.6*(run-.5);
    }
    if(k==='drop'){
      m.position.y+=.55-value/10;
      if(b&&part==='Canopy'){m.scale.x*=1.15;m.scale.z*=1.15}
    }
    if(id==='11.6')m.position.y+=.34*t*t-.28;
    if(k==='plant'&&['Stem','Leaf'].includes(part)){
      const scale=id==='3.1'&&!b?.5+value/38:1;
      m.position.y=.88+(m.position.y-.88)*scale;m.scale.y*=scale;
    }
    if(k==='meter'){
      if(part==='Stone'){
        m.visible=id==='1.4';
        const factor=(b?1.26:1);
        m.scale.multiplyScalar(factor);
        m.position.y=[2.37,b?1.517:1.646,1.05][index]??1.05;
      }
      if(part==='Water'){
        m.visible=id!=='10.6';
        const level=id==='1.4'?value/50:id==='6.4'?value/25:1;
        m.position.y=.485+.645*level;m.scale.y*=level;
      }
    }
    if(k==='filter'&&part==='Filtrate'&&id==='2.4'){m.scale.y*=.12+.88*t;m.position.y-=.242*(1-t)}
    if(k==='beaker'){
      if(part==='Solute'){
        m.visible=['2.3','6.1','6.3','6.2'].includes(id);
        const mix=id==='2.3'?value/6:id==='6.1'?value/12:t;
        if(id==='6.2')m.position.y=.5+(base.position.y-.5)*value/40;
        else{m.position.y=.54+(base.position.y-.54)*mix;m.position.x*=.22+.78*mix;m.position.z*=.22+.78*mix}
      }
      if(part==='Liquid'&&id==='6.2')m.visible=b;
    }
    if(k==='wave'&&part==='Wave'){
      m.position.x=.04+(base.position.x-.04)*(b?.5:1)+.18*Math.sin(2*Math.PI*t);
    }
    if(k==='eye'&&['Iris','Pupil','Reflection'].includes(part))m.position.z+=.06*t;
    if(k==='flask'){
      if(part==='Bubble'){
        if(id==='1.1'){
          m.visible=index===2||index===1&&i%6===0;
          const a=i*1.7,y=.72+(i%6)*.12,r=1.16-(y-.72)*.38;
          m.position.set(r*Math.sin(a),y,Math.abs(r*Math.cos(a)));
        }else m.visible=id==='9.4'&&t>(i%6)/7;
      }
      if(part==='Liquid'&&id==='2.6'){m.scale.y*=.08+.92*value/12;m.position.y-=.405*(1-value/12)}
    }
    if(k==='tubes'&&part==='Solution'&&['9.1','9.2','9.3'].includes(id)){
      const ph=id==='9.3'?value:id==='9.2'?7:b?3:10;
      m.material.color.setHex(ph===7?0x18bf72:ph<7?0xef4155:0x354eff);
      if(id==='9.2'&&(b||index===0))m.material.color.setHex(0xe45159);
      if(id==='9.1'&&index===0)m.material.color.setHex(b?0x354eff:0xe45159);
    }
    if(k==='bulb'&&part==='Ray')m.visible=!id||(id==='8.5'?!(b&&index>0):t>0&&(!b||i%3===0));
    if(k==='circuit'){
      const open=id==='8.1'?b:id==='8.6'?b&&index===2:false;
      if(open&&part==='Switch'){m.rotateOnWorldAxis(zAxis,.7);m.position.y+=.18;m.position.x-=.06}
      if(part==='Lamp')m.material.color.setHex(open||!value?0x6388a1:0xffc333);
    }
  }
}
export async function mount(host,kind,island,id,report,quiet,move){
  model??=fetch(new URL('./exhibits.glb',import.meta.url)).then(r=>r.arrayBuffer()).then(readBench).catch(e=>{model=null;throw e});
  const parts=group(await model,kind,island);
  if(!parts.length||!host.isConnected)return;
  const scene=new T.Scene();scene.add(...parts);
  const initial=island?.44:kind==='circuit'?.66:.24, target=island?.82:kind==='circuit'?1:1.62;
  const camera=new T.PerspectiveCamera(32,1,.1,80);
  const sun=new T.DirectionalLight(0xfff5e2,2);sun.position.set(-3,6,4);
  const rim=new T.DirectionalLight(0xbfeaff,2);rim.position.set(2,5,-4);
  scene.add(sun,rim,new T.HemisphereLight(0xffffff,0x9bc7ff,1.9));
  const gl=document.createElement('canvas'),ctx=gl.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  const renderer=ctx?new T.WebGLRenderer({canvas:gl,context:ctx,alpha:true,antialias:true}):(await import('../lab/melting/software-view.js')).softwareRenderer(parts);
  renderer.setPixelRatio?.(Math.min(devicePixelRatio,1.65));
  const canvas=renderer.domElement;
  canvas.tabIndex=0;canvas.setAttribute('aria-label','3D exhibit. Drag or use arrows to orbit, plus and minus to zoom. Tap a part to identify it.');
  let yaw=.32,pitch=initial,zoom=1,drag,flight=0;
  function draw(){
    const d=(island?11.2:7.4)*Math.max(1,1.04/camera.aspect)/zoom;
    camera.position.set(d*Math.sin(yaw)*Math.cos(pitch),target+d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch));
    camera.lookAt(0,target,0);renderer.render(scene,camera);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
  }
  const observer=new ResizeObserver(resize);
  function control(x=0,y=0,z=0,home=false){
    cancelAnimationFrame(flight);
    yaw=home?.32:yaw+x;pitch=home?initial:T.MathUtils.clamp(pitch+y,-.25,1.38);
    zoom=home?1:T.MathUtils.clamp(zoom+z,.68,2);draw();
  }
  const gesture=gestures[id];
  function pick(e){
    const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera);
    const hits=ray.intersectObjects(parts.filter(p=>p.visible));
    return (hits.find(x=>!x.object.material.transparent)||hits[0])?.object.userData.part;
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    const part=pick(e);
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,travel:0,part,active:gesture?.[0].split(' ').includes(part)};
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.x=e.clientX;drag.y=e.clientY;drag.travel+=Math.abs(dx)+Math.abs(dy);
    if(drag.active&&id!=='8.1'){
      move((dx*gesture[2]+dy*gesture[3])/(canvas.clientHeight*.32),drag.part);
      report(drag.part+' · '+(gesture[2]?'drag left or right':'drag up or down'));
    }else control(-dx*.01,dy*.007);
  };
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary||drag.travel>9)return;
    if(drag.active&&id==='8.1')move(0,drag.part);
    report(drag.part||'Tap a part to inspect');
  };
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onkeydown=e=>{
    const key={ArrowLeft:[.2],ArrowRight:[-.2],ArrowUp:[0,.14],ArrowDown:[0,-.14],'+':[0,0,.15],'=':[0,0,.15],'-':[0,0,-.15],Home:[0,0,0,true]}[e.key];
    if(key){e.preventDefault();control(...key)}
  };
  canvas.addEventListener('webglcontextlost',()=>{if(host.isConnected){canvas.hidden=true;host.querySelector('.sprite').hidden=false;report('Still view · 3D unavailable')}});
  host.append(canvas);resize();observer.observe(host);
  if(!quiet&&ctx){
    const start=performance.now();
    function fly(now){const p=Math.min(1,(now-start)/620);yaw=.32+.8*(1-p)**3;zoom=1-.28*(1-p)**3;draw();if(p<1)flight=requestAnimationFrame(fly)}
    flight=requestAnimationFrame(fly);
  }
  return {accelerated:!!ctx,control,update(s){animate(parts,id,s);draw()},dispose(){
    observer.disconnect();cancelAnimationFrame(flight);canvas.remove();
    parts.forEach(m=>{m.material.dispose();m.geometry.dispose()});renderer.dispose?.();renderer.forceContextLoss?.();
  }};
}

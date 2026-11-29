import * as T from './three-runtime.js';
const {RoundedBoxGeometry}=T;

export function createBench(host, actions) {
  const renderer = new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1,1.65));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  const canvas=renderer.domElement;
  canvas.tabIndex=0;canvas.setAttribute('aria-label','3D beaker. Drag or use arrow keys to rotate. Select the heater or thermometer to use it.');
  host.prepend(canvas);
  const scene=new T.Scene();scene.background=new T.Color(0xd6e9e6);scene.fog=new T.FogExp2(0xd9eae7,.044);
  const camera=new T.PerspectiveCamera(33,1,.1,70);
  const material=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.48,...props});
  const add=(geometry,mat,x,y,z,parent=scene)=>{
    const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);parent.add(o);return o;
  };
  const box=(w,h,d,mat,x,y,z,r=.06)=>add(new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z);
  const cyl=(r1,r2,h,mat,x,y,z)=>add(new T.CylinderGeometry(r1,r2,h,48),mat,x,y,z);
  const metal=material(0xaac0bd,{metalness:.4}),navy=material(0x16414b),white=material(0xf6faf3),teal=material(0x15897d);
  scene.add(new T.HemisphereLight(0xfcffff,0xb9ccb9,2.65));
  const sun=new T.DirectionalLight(0xfff5de,3.1);sun.position.set(-4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.027;sun.shadow.camera.left=-5;sun.shadow.camera.right=5;scene.add(sun);
  const fill=new T.DirectionalLight(0x9bdfff,1.2);fill.position.set(4,4,-3);scene.add(fill);
  const worktop=box(28,.28,22,material(0xc5d7cb),0,-.2,0);worktop.receiveShadow=true;
  // Bench inlay provides a fixed reference while orbiting the apparatus.
  const grid=new T.GridHelper(21,42,0xb7ccc2,0xb7ccc2);grid.position.y=-.052;scene.add(grid);
  const hotplate=box(3.3,.55,2.85,white,0,.24,.03,.16);hotplate.castShadow=true;hotplate.receiveShadow=true;
  const front=box(2.9,.3,.075,navy,0,.245,1.445);
  const ring=cyl(1.34,1.38,.14,metal,0,.585,0);
  const coilMat=material(0x52616a,{emissive:0xff5b1a,emissiveIntensity:0});
  const disc=cyl(1.21,1.23,.085,coilMat,0,.68,0);disc.receiveShadow=true;
  for(const rad of [.42,.74,1.04]){
    const torus=add(new T.TorusGeometry(rad,.023,8,64),coilMat,0,.73,0);torus.rotation.x=Math.PI/2;
  }
  const knob=cyl(.13,.13,.10,teal,.88,.25,1.53);knob.rotation.x=Math.PI/2;
  const lightMat=material(0x778b86,{emissive:0xff871d,emissiveIntensity:0});
  box(.35,.08,.055,lightMat,-.83,.25,1.51,.025);
  const pickHeater=[hotplate,front,knob,disc,ring];
  const base=.765,R=1.12,H=2.35;
  // Transparent wall and a shaped pouring lip, open at the top.
  const glass=new T.MeshPhysicalMaterial({color:0xa7e8f3,transparent:true,opacity:.115,roughness:.12,side:T.DoubleSide,depthWrite:false});
  const wallGeo=new T.CylinderGeometry(R,R-.045,H,80,1,true);
  const vertices=wallGeo.attributes.position;
  for(let i=0;i<vertices.count;i++){const x=vertices.getX(i),z=vertices.getZ(i);if(vertices.getY(i)>0 && x<-.86 && Math.abs(z)<.34)vertices.setX(i,x-.16*(1-Math.abs(z)/.34));}
  wallGeo.computeVertexNormals();const glassWall=add(wallGeo,glass,0,base+H/2,0);glassWall.renderOrder=4;
  const rimMat=material(0xb6e4ea,{metalness:.25,roughness:.14,transparent:true,opacity:.83});
  const ringPts=[];
  for(let i=0;i<=96;i++){const a=2*Math.PI*i/96,z=Math.sin(a)*R;let x=Math.cos(a)*R;if(x<-.86&&Math.abs(z)<.34)x-=.16*(1-Math.abs(z)/.34);ringPts.push(new T.Vector3(x,base+H,z));}
  add(new T.TubeGeometry(new T.CatmullRomCurve3(ringPts,false),96,.025,6,false),rimMat,0,0,0);
  const bottomRim=add(new T.TorusGeometry(R-.04,.034,8,80),rimMat,0,base+.035,0);bottomRim.rotation.x=Math.PI/2;
  for(let i=1;i<=9;i++){
    const tick=box(i%2?.16:.28,.018,.015,navy,.23,base+.22*i,1.077,.004);tick.rotation.y=.21;
  }
  const waterMat=material(0x38c6d7,{transparent:true,opacity:.53,depthWrite:false,roughness:.13});
  const water=cyl(R-.07,R-.08,1,waterMat,0,base,0);water.renderOrder=2;
  const surface=cyl(R-.07,R-.07,.018,material(0x56d6e1,{transparent:true,opacity:.6,depthWrite:false}),0,base,0);surface.renderOrder=3;
  const iceGeo=new RoundedBoxGeometry(1,1,1,3,.13);
  const iceColors=[0xe9ffff,0xb5e3f0,0xd9f5fa,0xc5ebf1].map(c=>material(c,{roughness:.18,metalness:.07}));
  const cubes=[];
  for(let i=0;i<21;i++){
    const layer=Math.floor(i/7),j=i%7,angle=(j-1)*Math.PI/3+layer*.2;
    const cube=add(iceGeo,iceColors[(i*7)%4],j?Math.cos(angle)*.63:0,0,j?Math.sin(angle)*.63:0);
    cube.rotation.set(.08*Math.sin(i),angle/2,.07*Math.cos(i));cube.castShadow=true;cube.receiveShadow=true;cubes.push(cube);
  }
  // A fixed probe on a stand leaves the bulb clear of the beaker floor.
  cyl(.48,.52,.10,navy,-1.57,.04,-.7);cyl(.045,.045,3.85,metal,-1.57,1.98,-.7);
  const clamp=box(1.38,.08,.11,metal,-.91,3.51,-.7);
  const probe=cyl(.048,.048,2.48,white,-.27,2.40,-.70);
  const bulb=cyl(.069,.066,.22,material(0xef7651),-.27,1.13,-.70);
  const probeHead=box(.32,.36,.18,teal,-.27,3.64,-.70);
  const pickProbe=[probe,probeHead,bulb,clamp];
  let yaw=.38,pitch=.28,distance=8.7,dirty=true,lastKey='';
  function position(){camera.position.set(Math.sin(yaw)*Math.cos(pitch)*distance,1.8+Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(0,1.8,0);dirty=true;}
  function rotate(dx,dy){yaw-=dx*.009;pitch=T.MathUtils.clamp(pitch+dy*.006,.08,.85);position();}
  function zoom(sign){distance=T.MathUtils.clamp(distance-sign*.65,5.8,11);position();}
  function reset(){yaw=.38;pitch=.28;distance=8.7;position();}
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Home')reset();else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?-1:1);
    else rotate(e.key==='ArrowLeft'?18:e.key==='ArrowRight'?-18:0,e.key==='ArrowUp'?12:e.key==='ArrowDown'?-12:0);
  });
  let drag=null;
  canvas.onpointerdown=e=>{if(!e.isPrimary)return;drag={x:e.clientX,y:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(!drag||!e.isPrimary)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;rotate(dx,dy);};
  canvas.onpointercancel=()=>{drag=null;};
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;const isTap=drag.moved<6;drag=null;if(!isTap)return;
    const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);
    const hit=ray.intersectObjects([...pickProbe,...pickHeater])[0];
    if(hit)(pickProbe.includes(hit.object)?actions.read:actions.heat)();
  };
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.sign(-e.deltaY));},{passive:false});
  const resize=new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true;
  });resize.observe(host);reset();
  function draw(s,on) {
    const state=s.mass+':'+s.fraction.toFixed(3)+':'+on;
    if(state!==lastKey){
      lastKey=state;dirty=true;
      const side=Math.cbrt(Math.max(0,s.ice)*.052/(.917*21));
      const floor=base+.06,area=Math.PI*(R-.07)**2;
      const liquidHeight=s.liquid*.052/area;
      // Correct liquid level for the portion of ice immersed in the liquid.
      const countHeight=3*side;
      const iceArea=7*side*side;
      let fillHeight=liquidHeight/(1-iceArea/area);
      fillHeight=Math.min(fillHeight,(s.liquid+s.ice)*.052/area);
      const iceBase=Math.max(0,fillHeight-.917*countHeight);
      water.visible=surface.visible=s.liquid>.001;water.scale.y=Math.max(.001,fillHeight);water.position.y=floor+fillHeight/2;surface.position.y=floor+fillHeight;
      cubes.forEach((c,i)=>{c.visible=s.ice>.001;c.scale.setScalar(side);c.position.y=floor+iceBase+(Math.floor(i/7)+.5)*side;});
      coilMat.color.set(on?0xff7842:0x56666c);coilMat.emissiveIntensity=on?.52:0;lightMat.emissiveIntensity=on?1.6:0;
    }
    if(dirty){renderer.render(scene,camera);dirty=false;}
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();actions.lost();});
  return {draw,zoom,reset,canvas,stop(){resize.disconnect();}};
}

import * as T from './three-runtime.js';

// Read the packed triangle meshes produced by the Blender export. No textures,
// skins or nested transforms are needed for this apparatus.
export function readBench(buffer) {
  const view = new DataView(buffer);
  if (view.getUint32(0,true)!==0x46546c67 || view.getUint32(4,true)!==2) throw Error('Expected glTF 2');
  const length = view.getUint32(12,true);
  const model = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length)));
  function values(index, Type, size) {
    const a=model.accessors[index], v=model.bufferViews[a.bufferView];
    if(v.byteStride || a.sparse) throw Error('Expected packed mesh data');
    return new Type(buffer,28+length+(v.byteOffset||0)+(a.byteOffset||0),a.count*size);
  }
  // Reuse the core geometry classes from the hub's bundled Three.js runtime.
  const BufferGeometry=Object.getPrototypeOf(T.CylinderGeometry);
  const template=new T.CylinderGeometry();
  const FloatAttribute=template.getAttribute('position').constructor;
  template.dispose();
  const materials=model.materials.map(m=>{
    const p=m.pbrMetallicRoughness;
    const [r,g,b,a]=p.baseColorFactor;
    const alpha=m.name==='Glacier'?1:a;
    return new T.MeshStandardMaterial({
      color:new T.Color(r,g,b),metalness:Math.min(.38,p.metallicFactor??0),
      roughness:Math.max(.19,p.roughnessFactor??.4),transparent:alpha<1,
      opacity:alpha,depthWrite:alpha===1,side:T.DoubleSide
    });
  });
  const geometry=new Map();
  return model.nodes.filter(node=>node.mesh!==undefined).map(node=>{
    const p=model.meshes[node.mesh].primitives[0];
    const {POSITION,NORMAL}=p.attributes;
    if(!geometry.has(POSITION)){
      const mesh=new BufferGeometry();
      mesh.setAttribute('position',new FloatAttribute(values(POSITION,Float32Array,3),3));
      mesh.setAttribute('normal',new FloatAttribute(values(NORMAL,Float32Array,3),3));
      mesh.setIndex(Array.from(values(p.indices,Uint16Array,1)));
      geometry.set(POSITION,mesh);
    }
    const part=new T.Mesh(geometry.get(POSITION),materials[p.material]);
    part.name=node.name;
    if(node.name==="Element")part.material=part.material.clone();
    if(node.translation)part.position.fromArray(node.translation);
    if(node.rotation)part.quaternion.fromArray(node.rotation);
    if(node.scale)part.scale.fromArray(node.scale);
    part.renderOrder=({Water:1,Surface:2,Beaker:3,Lip:4,Foot:4})[node.name]||0;
    if(node.name.startsWith('Glint'))part.renderOrder=5;
    return part;
  });
}

export function updateSample(parts, fraction, heating, power) {
  const side=.514*Math.cbrt(1-fraction);
  const level=Math.min(.82,.82*fraction/(1-6*side*side/(Math.PI*1.041**2)));
  const bottom=.907+Math.max(0,level-.917*3*side);
  for(const part of parts){
    const name=part.name;
    if(name.startsWith('Ice')){
      part.visible=fraction<1;
      part.scale.setScalar(side/.514);
      part.position.y=bottom+(.5+Math.floor(Number(name.slice(3))/6))*side;
    }else if(name==='Water'||name==='Surface'){
      part.visible=fraction>0;
      const water=name==='Water';
      part.scale.set(1,water?Math.max(.0001,level):1,1);
      part.position.y=.907+(water?level/2:level);
    }else if(name==='Element'){
      part.material.color.set(heating?0xff7230:0x758997);
      part.material.emissive.set(heating?0xe64a12:0x000000);
    }else if(name==='Index'){
      const angle=Math.log2(power/100)*.88;
      part.position.x=.98+.062*Math.sin(angle);
      part.position.y=.30+.062*Math.cos(angle);
      part.rotation.z=-angle;
    }
  }
}

export async function createBench(host,onLoss) {
  const response=await fetch(new URL('./apparatus.glb',import.meta.url));
  if(!response.ok)throw Error('Bench model unavailable');
  const parts=readBench(await response.arrayBuffer());
  const scene=new T.Scene();
  scene.add(...parts);
  let renderer;
  const canvas3D=document.createElement('canvas');
  const context=canvas3D.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(context){
    renderer=new T.WebGLRenderer({canvas:canvas3D,context,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));
    renderer.outputColorSpace=T.SRGBColorSpace;
  }else{
    const {softwareRenderer}=await import('./software-view.js');
    renderer=softwareRenderer(parts);
  }
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','3D beaker. Drag or use arrow keys to rotate. Use plus and minus to zoom. Press Home to reset.');
  const camera=new T.PerspectiveCamera(32,1,.1,70);
  const key=new T.DirectionalLight(0xfffcf5,2.13);
  key.position.set(-4,6,5);
  const rim=new T.DirectionalLight(0xafe7ff,2.5);
  rim.position.set(1,4,-5);
  scene.add(key,rim,new T.HemisphereLight(0xffffff,0xb0cbe9,1.93));
  let yaw=.265, pitch=.30, zoomLevel=1;
  function render(){
    const d=9.95/zoomLevel*Math.max(1,1.06/camera.aspect);
    camera.position.set(d*Math.sin(yaw)*Math.cos(pitch),1.88+d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch));
    camera.lookAt(0,1.88,0);
    renderer.render(scene,camera);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    render();
  }
  function turn(x,y){
    yaw-=x*.009;
    pitch=T.MathUtils.clamp(pitch+y*.006,.04,1.28);
    render();
  }
  function zoom(step){
    zoomLevel=T.MathUtils.clamp(zoomLevel+step*.14,.72,1.84);
    render();
  }
  function reset(){yaw=.265;pitch=.30;zoomLevel=1;render();}
  let drag;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY];
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    turn(e.clientX-drag[0],e.clientY-drag[1]);
    drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onkeydown=e=>{
    const keys={ArrowLeft:()=>turn(24,0),ArrowRight:()=>turn(-24,0),ArrowUp:()=>turn(0,20),ArrowDown:()=>turn(0,-20),Home:reset,'+':()=>zoom(1),'=':()=>zoom(1),'-':()=>zoom(-1)};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();keys[e.key]();}
  };
  const observer=new ResizeObserver(resize);
  canvas.addEventListener('webglcontextlost',()=>{observer.disconnect();canvas.remove();onLoss();});
  resize();
  host.append(canvas);
  observer.observe(host);
  let last='';
  return {reset,zoom,dispose(){observer.disconnect();canvas.remove();parts.forEach(p=>{p.geometry.dispose();p.material.dispose()});renderer.dispose?.();},draw(state,heating){
    const id=[state.fraction.toFixed(4),heating,state.watts].join('/');
    if(id===last)return;
    last=id;
    updateSample(parts,state.fraction,heating,state.watts);
    render();
  }};
}

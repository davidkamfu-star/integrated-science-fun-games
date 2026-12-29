// A small depth-buffer renderer for the same Blender meshes on devices without
// WebGL. Work in camera space, then interpolate depth and light per triangle.
function rasterTriangle(v,a,b,c,rgb,opacity,target) {
  const ax=v[a], ay=v[a+1], bx=v[b], by=v[b+1], cx=v[c], cy=v[c+1];
  const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(det>=-0.001)return;
  const {width,height,pixels,depth}=target;
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));
  const x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)));
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)));
  const y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy)));
  if(x1<x0||y1<y0)return;
  const ux=(by-cy)/det,uy=(cx-bx)/det,vx=(cy-ay)/det,vy=(ax-cx)/det;
  for(let y=y0;y<=y1;y++){
    let u=(x0-cx)*ux+(y-cy)*uy, w=(x0-cx)*vx+(y-cy)*vy;
    for(let x=x0;x<=x1;x++,u+=ux,w+=vx){
      const t=1-u-w;
      if(u<0||w<0||t<0)continue;
      const index=y*width+x;
      const z=u*v[a+2]+w*v[b+2]+t*v[c+2];
      if(z<=depth[index])continue;
      depth[index]=z;
      const light=u*v[a+3]+w*v[b+3]+t*v[c+3];
      const gloss=u*v[a+4]+w*v[b+4]+t*v[c+4];
      const offset=4*index;
      const remain=(1-opacity)*pixels[offset+3]/255;
      const alpha=opacity+remain;
      for(let channel=0;channel<3;channel++){
        const next=Math.min(255,rgb[channel]*light+gloss);
        pixels[offset+channel]=(next*opacity+pixels[offset+channel]*remain)/alpha;
      }
      pixels[offset+3]=alpha*255;
    }
  }
}

export function softwareFrame(parts,camera,width,height) {
  const pixels=new Uint8ClampedArray(width*height*4);
  const target={pixels,width,height,depth:new Float32Array(width*height)};
  const focal=height*camera.projectionMatrix.elements[5]/2;
  camera.updateMatrixWorld();
  const ordered=parts.slice().sort((a,b)=>Number(a.material.transparent)-Number(b.material.transparent)||a.renderOrder-b.renderOrder);
  for(const part of ordered){
    if(!part.visible)continue;
    part.updateMatrixWorld();
    const m=part.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,part.matrixWorld);
    const n=part.normalMatrix.getNormalMatrix(m).elements;
    const p=m.elements;
    const {position,normal}=part.geometry.attributes;
    const v=new Float32Array(position.count*5);
    for(let i=0;i<position.count;i++){
      const j=5*i;
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      const inverseDepth=-1/(p[2]*x+p[6]*y+p[10]*z+p[14]);
      v[j]=width/2+(p[0]*x+p[4]*y+p[8]*z+p[12])*focal*inverseDepth;
      v[j+1]=height/2-(p[1]*x+p[5]*y+p[9]*z+p[13])*focal*inverseDepth;
      v[j+2]=inverseDepth;
      const a=normal.getX(i),b=normal.getY(i),c=normal.getZ(i);
      const nx=n[0]*a+n[3]*b+n[6]*c,ny=n[1]*a+n[4]*b+n[7]*c,nz=n[2]*a+n[5]*b+n[8]*c;
      const length=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
      const key=(-nx*.54+ny*.73+nz*.42)/length;
      const specular=(-nx*.34+ny*.44+nz*.83)/length;
      v[j+3]=.72+.38*Math.max(0,key)+.10*ny/length;
      v[j+4]=Math.pow(Math.min(1,Math.max(0,specular)),18)*87+Math.max(0,nx/length)*13;
    }
    const color=part.material.color.getHex();
    const rgb=[color>>16,(color>>8)&255,color&255];
    const indices=part.geometry.index.array;
    for(let j=0;j<indices.length;j+=3){
      rasterTriangle(v,indices[j]*5,indices[j+1]*5,indices[j+2]*5,rgb,part.material.opacity,target);
    }
  }
  return pixels;
}

export function softwareRenderer(parts){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  return {
    domElement:canvas,
    setSize(w,h){
      const scale=Math.min(1.5,820/w,600/h);
      canvas.width=Math.round(w*scale);
      canvas.height=Math.round(h*scale);
    },
    render(scene,camera){
      const {width,height}=canvas;
      const pixels=softwareFrame(parts,camera,width,height);
      ctx.putImageData(new ImageData(pixels,width,height),0,0);
    }
  };
}

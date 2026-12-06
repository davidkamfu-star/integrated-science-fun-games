// Keep strokes in viewBox coordinates so drawn answers survive resizing and reloading.
function points(stroke) {
  return stroke.filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).map(p=>p.join(',')).join(' ');
}
export function lines(strokes) {
  return (strokes||[]).map(s=>'<polyline points="'+points(s)+'" fill="none" stroke="#183c50" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>').join('');
}
export function sketch(strokes, editable) {
  return '<div class="drawing"><svg class="pad" id="sketch" viewBox="0 0 500 250" role="img" aria-label="Your apparatus sketch. You may describe it in the answer box instead.">'+lines(strokes)+'</svg>'+(editable?'<button type="button" class="mini" id="undo">Undo last stroke</button>':'')+'</div>';
}
export function bindSketch(record, persist) {
  const pad=document.querySelector('#sketch'), undo=document.querySelector('#undo');
  if(!pad || !undo) return;
  let stroke=null, pointer=null;
  function point(event) {
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(pad.getScreenCTM().inverse());
    return [Math.max(0,Math.min(500,Math.round(p.x))),Math.max(0,Math.min(250,Math.round(p.y)))];
  }
  pad.onpointerdown=e=>{
    if(pointer!==null || e.button!==0)return;
    pointer=e.pointerId;pad.setPointerCapture(pointer);
    stroke=[point(e)];record.strokes.push(stroke);
  };
  pad.onpointermove=e=>{
    if(e.pointerId!==pointer)return;
    stroke.push(point(e));pad.innerHTML=lines(record.strokes);
  };
  function finish(e){
    if(e.pointerId!==pointer)return;
    if(stroke.length===1)stroke.push([...stroke[0]]);
    pointer=null;stroke=null;pad.innerHTML=lines(record.strokes);persist();
  }
  pad.onpointerup=finish;pad.onpointercancel=finish;pad.onlostpointercapture=finish;
  undo.onclick=()=>{record.strokes.pop();pad.innerHTML=lines(record.strokes);persist();};
}

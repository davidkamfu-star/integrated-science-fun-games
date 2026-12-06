// One record per topic and activity keeps other topics and the legacy mission scores independent.
const prefix = 'science-exam-revision-v1/';
const memory = new Map();
const unsaved = new Set();
export function read(id, mode) {
  const key = prefix+id+'/'+mode;
  if(unsaved.has(key))return memory.get(key);
  try { return JSON.parse(localStorage.getItem(key)) ?? null; }
  catch { return memory.get(key) ?? null; }
}
export function save(id, mode, value) {
  const key = prefix+id+'/'+mode;
  memory.set(key,value);
  try { localStorage.setItem(key,JSON.stringify(value)); unsaved.delete(key); }
  catch { unsaved.add(key); }
}
export function newAttempt(indices=[0,1], previous=null) {
  return {indices, answers:['',''], marks:[null,null], shown:[false,false], status:'draft', strokes:[],
    lastResult:previous?.status==='done'?{indices:previous.indices,marks:previous.marks,attempt:previous.attempt,examAttempt:previous.examAttempt}:previous?.lastResult??null,
    attempt:(previous?.attempt??0)+1};
}
export function result(record) {
  return record?.status==='done' ? record : record?.lastResult ?? null;
}
export function retestParts(exam) {
  const marked=result(exam);
  const missed=marked?.indices.filter(i=>marked.marks[i]===false);
  return missed?.length ? missed : [0,1];
}
export function score(record) {
  return record.indices.filter(i=>record.marks[i]===true).length;
}

import {read,save,result,score} from '../revision/records.js';
import {forReview} from './lessons.js';
import {dictionary,esc,speak} from './language.js';
const day=86400000;
export function today(){return Math.floor((Date.now()+8*3600000)/day)}
export function schedule(old,ok,now=today()){
 if(ok&&old?.ok&&old.due>now)return old;
 const stage=ok?Math.min(3,(old?.stage??-1)+1):-1;
 return {stage,ok,due:now+[1,3,7,14][Math.max(stage,0)]};
}
export const get=id=>read(id,'english')||{known:{},saved:[],done:[],miss:[],draft:'',marks:[],stage:0};
export const put=(id,r)=>save(id,'english',r);
export function wordCheck(id,word,ok){
 const r=get(id);r.known[word]=schedule(r.known[word],ok);
 if(!ok&&!r.saved.includes(word))r.saved.push(word);
 put(id,r);
}
export function stats(id){
 const r=get(id),e=result(read(id,'exam')),t=result(read(id,'retest'));
 const missed=e?.indices.filter(i=>!e.marks[i]&&!(t?.examAttempt===e.attempt&&t.indices.includes(i)&&t.marks[i]))||[];
 return {id,done:r.done,words:r.saved,due:Object.keys(r.known).filter(k=>r.known[k].due<=today()),review:r.review?.due,exam:e?score(e):null,missed,flags:r.miss,stuck:r.stuck,marks:r.marks.filter(Boolean).length};
}
export function wordDialog(l,key){
 const item=dictionary(l).words[key];if(!item)return;
 let d=document.querySelector('#engDialog');
 if(!d){d=document.createElement('dialog');d.id='engDialog';document.body.append(d)}
 function show(){
   const r=get(l.id),saved=r.saved.includes(item.word);
   d.innerHTML=`<form method="dialog"><button aria-label="Close word help">×</button></form><small>${item.kind} · ${l.id}</small><h2>${esc(item.word)}</h2><b lang="zh-HK">${esc(item.zh)}</b><p>${esc(item.meaning)}</p><blockquote>${esc(item.example)}</blockquote><div><button data-en>▶ English</button> <button data-zh>▶ 粵語</button></div><button data-save>${saved?'✓ Saved · Remove from difficult words':'+ My difficult words'}</button><p role="status"></p>`;
   d.querySelector('[data-save]').onclick=()=>{
     const next=get(l.id);
     next.saved=saved?next.saved.filter(x=>x!==item.word):[...next.saved,item.word];
     if(!saved&&!next.known[item.word])next.known[item.word]={stage:-1,due:today(),ok:false};
     if(saved&&!next.known[item.word]?.ok)delete next.known[item.word];
     put(l.id,next);show();
   };
   for(const zh of [true,false])d.querySelector(zh?'[data-zh]':'[data-en]').onclick=()=>{
      d.querySelector('[role=status]').textContent=speak(zh?item.zh:item.word+'. '+item.example,zh)?'':'This voice is unavailable on this device.';
   };
 }
 show();d.onclose=()=>window.speechSynthesis?.cancel();if(!d.open)d.showModal();
}
export function assist(root,lesson){
 const dict=dictionary(lesson);
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode()){
   const n=walker.currentNode;
   if(n.parentElement.closest('button,a,label,textarea,summary,svg,script,style,select,.response,[contenteditable]')||!n.parentElement.closest('p,li,td,blockquote,dd'))continue;
   if(dict.tokens(n.data).some(x=>x[1]))nodes.push(n);
 }
 for(const n of nodes){const t=document.createElement('template');t.innerHTML=dict.mark(n.data);n.replaceWith(t.content)}
 root.onclick=e=>{const w=e.target.closest('[data-word]');if(w)wordDialog(lesson,w.dataset.word)};
}
export function backup(ids){
 return {format:'Science English 1',date:today(),records:ids.filter(id=>read(id,'english')).map(id=>({id,learning:get(id),summary:stats(id)}))};
}
// Import only recognised language fields. Leave existing independent scripts and exam scores intact.
export function restore(data,lessons){
 if(data?.format!=='Science English 1'||!Array.isArray(data.records)||data.records.length>62)throw Error();
 const tasks=data.records.map(({id,learning:r})=>{
   const l=lessons.find(x=>x.id===id);if(!l||!r||!r.known)throw Error();
   const words=dictionary(forReview(l,Object.keys(r.known))).words,out=get(id);
   const valid=v=>v&&Number.isInteger(v.stage)&&v.stage>=-1&&v.stage<=3&&Number.isSafeInteger(v.due)&&Math.abs(v.due-today())<5000&&typeof v.ok==='boolean';
   for(const [k,v] of Object.entries(r.known))if(words[k]&&valid(v)&&!out.known[k])out.known[k]={stage:v.stage,due:v.due,ok:v.ok};
   for(const key of ['done','saved','miss']){
     if(!Array.isArray(r[key]))throw Error();
     const f=x=>key==='done'?Number.isInteger(x)&&x>=0&&x<6:typeof x==='string'&&(key==='saved'?!!words[x]:x.length<=80);
     out[key]=[...new Set([...out[key],...r[key].filter(f)])];
   }
   if(!out.draft&&typeof r.draft==='string'&&r.draft.trim()){out.draft=r.draft.slice(0,2000);out.marks=[0,1].map(i=>r.marks?.[i]===true)}
   if(!out.review&&valid(r.review))out.review={stage:r.review.stage,ok:r.review.ok,due:r.review.due};
   if(r.stuck===true)out.stuck=true;
   if(!out.stage&&Number.isInteger(r.stage)&&r.stage>=0&&r.stage<=5)out.stage=r.stage;
   return [id,out];
 });
 for(const [id,out] of tasks)put(id,out);
 return tasks.length;
}

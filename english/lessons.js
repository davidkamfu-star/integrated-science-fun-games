import {extra} from './extra.js';
import {ice,vocabulary as V,dictionary} from './language.js';
import {topics} from './topics.js';
import {cases} from '../quest/cases.js';
import {units} from '../assets/fieldbook-data.js';
const forms={flavour:['flavours'],amplitude:['amplitudes'],taste:['tastes'],mass:['masses'],photosynthesis:[],density:['densities'],gamete:['gametes'],chromosome:['chromosomes'],organ:['organs'],tissue:['tissues'],system:['systems'],collision:['collisions'],mammal:['mammals'],precaution:['precautions'],reading:['readings'],pollutant:['pollutants'],branch:['branches'],mass:['masses'],observation:['observations'],force:['forces'],control:['controls'],predator:['predators'],evaporation:['evaporates','evaporating'],condensation:['condenses','condensing'],neutralisation:['neutralization'],disinfection:['disinfect'],conduction:['conducts','conducting'],diffusion:['diffuses'],growth:['growing','grows'],respiration:['respires'],corrosion:['corrodes'],heredity:['inheritance']};
const starters={explain:'This happens because … . As a result, …',compare:'In the first case … , whereas in the second … . The difference is …',calculate:'I used … . Substituting the values gives … (unit).',deduce:'The evidence shows … . Therefore I conclude …',identify:'I chose … . The clue is …',describe:'First … . Then …',distinguish:'The first is … , whereas the second is …',justify:'My choice is … . This is supported by …',predict:'I expect … because …',suggest:'I suggest … because …',determine:'I used … to find … . My result is …'};
function make(m){
 const id=m.id;if(id==='2.1')return ice;
 const t=topics[id],c=cases[id],cmd=t.chunks[0].toLowerCase();
 const words=t.terms.map(([word,zh,meaning,example])=>({word,zh,meaning,example,kind:'Science',forms:[word,...forms[word]||[]]}));
 const extra=dictionary({words}).tokens(t.chunks.join(' ')).map(t=>t[1]?.word).filter(Boolean);
 const key=[...new Set([words[0].word,words[1].word,cmd,...words.map(w=>w.word),...extra,'evidence','compare','under the same conditions'])];
 const numeric=/\d/.test(t.chunks[2]);
 const focus=['identify','compare','explain','distinguish'].includes(cmd)?1:2;
 const notes=[V[cmd].meaning,'This is the part your answer must address. Look for '+words[0].word+' in the investigation.',numeric?'Keep the values and units with the quantities they describe.':'Keep this condition in mind when you use the evidence.'];
 const error=[t.pieces[0],t.trap,t.pieces[2]].join(' ');
 return {...t,id,title:m.section,c,words,key,focus,notes,error,
   clue:focus===1?'Which part names what you have to '+cmd+'?':'Which part sets the conditions or gives the data?',
   roles:['Command','Science',numeric?'Evidence':'Condition'],
   model:[t.pieces.join(' '),t.more,c.why].filter(Boolean).join(' '),starter:starters[cmd],marks:t.marks};
}
export const lessons=units.flatMap(u=>u.missions.map(make));
const gloss=new Map(extra.map(w=>[w.word,w]));
for(const lesson of lessons)for(const w of lesson.words)gloss.set(w.word,w);
export function enrich(lesson,text){
 const terms=new Set(lesson.words.map(w=>w.word)),words=lesson.words.slice();
 const parts=text.split(/(?<=[.?!])\s+/);
 for(const w of gloss.values()){
   if(terms.has(w.word)||V[w.word]||lesson.id==='4.3'&&w.word==='fuse')continue;
   const re=new RegExp('\\b('+w.forms.join('|')+')\\b','i');
   const example=parts.find(s=>re.test(s));
   if(example)words.push({...w,example:w.example||example});
 }
 return {...lesson,words};
}
export function forReview(lesson,words){
 const local=new Set(lesson.words.map(w=>w.word)),more=[];
 for(const key of words){
   const w=gloss.get(key);
   if(w&&!local.has(key)&&!V[key])more.push({...w,example:w.example||'Find “'+key+'” in the revision notes and read the whole sentence.'});
 }
 return {...lesson,words:[...lesson.words,...more]};
}
for(const lesson of lessons){
 if(lesson.id==='4.3')lesson.words.push({word:'fuse',forms:['fuse'],kind:'Science',zh:'融合',meaning:'Join together.',example:'The nuclei of two gametes fuse.'});
 const text=[lesson.chunks.join(' '),lesson.model,lesson.c?.question||'',lesson.pieces.join(' ')].join(' ');
 lesson.words=enrich(lesson,text).words;
 for(const w of lesson.words)if(!lesson.key.includes(w.word))lesson.key.push(w.word);
}

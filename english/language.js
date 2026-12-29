export const vocabulary=Object.create(null);
function add(kind,rows){
 for(const row of rows.trim().split('\n')){
   const [word,zh,meaning,example,alias='']=row.split('|');
   vocabulary[word]={word,zh,meaning,example,kind,forms:[word,...alias.split(',').filter(Boolean)]};
 }
}
add('Command',`
explain|解釋|Link an observation to a scientific reason.|Explain why the ice gets smaller.|explains,explanation
state|指出|Give a short, precise fact.|State the temperature.
name|寫出名稱|Give the scientific name.|Name the instrument.
identify|辨認|Pick an item using clues.|Identify the flat section.
describe|描述|Say what you see or how it changes.|Describe the change in ice mass.
compare|比較|Link both cases using the same feature.|Compare two melting times.|comparison
suggest|提出合理建議|Offer a possible answer using the clues.|Suggest a way to keep the test fair.
calculate|計算|Show working and include a unit if needed.|Calculate the mass in grams.
deduce|推斷|Use evidence to reach a logical conclusion.|Deduce whether all the ice has melted.
determine|求出|Find a result from the given information.|Determine the melting point.
justify|提出理據|Support a choice with evidence.|Justify your choice using readings.
predict|預測|Say what you expect to happen.|Predict the next reading.
distinguish|區分|Give a difference separating two things.|Distinguish melting from dissolving.
`);
add('Everyday',`
increase|上升、增加|Become greater.|The temperature increases from 5 °C to 8 °C.|increases,increased,rises,rise,rising
decrease|下降、減少|Become smaller.|The mass of ice decreases.|decreases,decreased,falls,fall,drops
remain|維持、仍然|Stay in a state or be left over.|Some ice remains.|remains,remaining
constant|不變的|Having the same value over an interval.|The power is constant.|steady,unchanged
change|改變|Become different.|Does the reading change?|changes,changed
release|釋放|Give out something.|Water releases energy as it freezes.|releases,released
absorb|吸收|Take something in.|Ice absorbs energy from the heater.|absorbs,absorbed,absorbing
remove|移除|Take something away.|Remove the cover.|removed,removes
collect|收集|Gather material or information.|Collect two readings.|collected,collects
produce|產生|Make something.|The reaction produces a gas.|produces,produced
prevent|防止|Stop something happening.|A lid helps prevent water loss.|prevents
continue|繼續|Keep doing something.|The heater continues to work.|continues,continued,continuously
supply|供應、提供|Give something to a system.|The heater supplies energy.|supplies,supplied,supplying
throughout|在整段期間|From start to finish.|The heater stays on throughout the test.
same|相同|Equal in the feature being compared.|Use the same mass.
reading|讀數|The value shown on an instrument.|Record the first reading.|readings
initial|最初的|At the start.|Measure the initial volume.
final|最後的|At the end.|Read the final temperature.
difference|差別、差值|How two things differ.|Find the difference between 8 g and 5 g.
both|兩者都|The two cases together.|Both samples contain water.
equal|相等|Having the same value.|Use equal masses.
only|只有、僅|Restricts a statement to the named case.|Only one variable is changed.
evidence|證據|An observation supporting an idea.|Use readings as evidence.
before|之前|Earlier than an event.|Read the mass before heating.
after|之後|Later than an event.|Read the mass after heating.
during|在⋯期間|While an event is happening.|Record readings during melting.
while|當⋯時、然而|At the same time, or linking contrasting facts.|Ice melts while the heater is on.
why|為甚麼|A reason is needed.|Why does the reading stay the same?
`);
add('Phrase',`
remains constant|維持不變|The value stays the same over time.|The temperature remains constant at 0 °C.|remain constant,stays constant,stays the same,stay the same
even though|即使、儘管|Joins two true facts that seem surprising together.|The reading stays the same even though energy enters.|although
at the beginning|在開始時|At the first moment.|The ice is cold at the beginning.
throughout the experiment|整個實驗期間|At every point in the experiment.|The mass stays constant throughout the experiment.
as time increases|隨時間增加|Look from earlier to later times.|As time increases, the mass of ice falls.
compared with|與⋯相比|Use the second item as a reference.|Compared with A, B melts sooner.|compared to
the effect of|⋯的影響|The change caused by a factor.|Test the effect of power on melting time.
give a reason|給出原因|Explain why your answer makes sense.|Give a reason for your choice.
support your answer with evidence|用證據支持答案|Quote observations or data.|Support your answer with evidence from the graph.
as a result|因此|Introduces a consequence.|Power doubles. As a result, melting takes less time.
under the same conditions|在相同條件下|Keep other relevant factors equal.|Test both under the same conditions.
unless|除非|Except if. Find the condition that changes the rule.|The lamp stays off unless the circuit is complete.
instead of|而非、代替|One item replaces another.|Use 200 W instead of 100 W.
respectively|分別、按次序|Match the first item with the first value, and so on.|A and B weigh 4 N and 7 N respectively.
more than|多於|Greater than the given value.|The mass is more than 5 g.
less than|少於|Smaller than the given value.|The mass is less than 5 g.
not|不是、不|Reverse the statement. Find the exception.|Which statement is NOT correct?
the higher|愈高|Look for a second change as the first quantity rises.|The higher the power, the shorter the melting time for the same ice.
the greater|愈大|The second quantity becomes larger.|The greater the mass, the greater the weight at the same place.
`);
add('Science',`
temperature|溫度|A measure of how hot or cold something is.|The temperature is 0 °C.
mixture|混合物、混合體|Things present together. Ice and water are two states of one substance.|The mixture contains ice and liquid water.
heater|加熱器|A device that transfers energy by heating.|The heater supplies 100 J every second.
energy|能量|A quantity that can be transferred to cause changes.|Energy enters the ice as it melts.
melting|熔化|Changing from solid to liquid.|The ice is melting.|melt,melts,melted
plateau|平台段|A flat stretch on a graph where the value stays the same.|The plateau lasts from 2 to 5 min.
change of state|物態轉變|Changing between solid, liquid or gas without forming a new substance.|Melting is a change of state.|changes state,change state
particles|粒子|Tiny units that make up a substance.|Particles in ice vibrate about fixed positions.|particle
attraction|吸引力|A pull between particles.|Melting involves overcoming some attractions between particles.|attractions
kinetic energy|動能|Energy due to motion.|Average kinetic energy stays constant during melting.
thermal energy|熱能|Energy associated with random particle motion and interactions.|Thermal energy is transferred to the ice.
ice|冰|Water in its solid state.|The ice melts.
solid|固體|A state with a definite shape and volume.|Ice is a solid.|solids
liquid|液體|A state with a definite volume that takes its container’s shape.|Liquid water can flow.|liquids
thermometer|溫度計|An instrument measuring temperature.|The thermometer reads 0 °C.
melting point|熔點|Temperature at which a pure solid melts at a given pressure.|The melting point of ice is about 0 °C at normal pressure.
mass|質量|A measure of the amount of matter.|Total mass stays at 50 g.
pure|純的|Containing just one substance.|Pure ice contains water only.
graph|圖表|A visual record of how quantities are related.|Find the flat section of the graph.
`
);
export const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function dictionary(lesson){
 const words=Object.assign(Object.create(null),vocabulary);
 for(const w of lesson.words||[])words[w.word]=w;
 const names=new Map(Object.values(words).flatMap(w=>w.forms.map(form=>[form.toLowerCase(),w])));
 const pattern=new RegExp('\\b('+[...names.keys()].sort((a,b)=>b.length-a.length).join('|')+')\\b','gi');
 function tokens(text){
   const a=text.split(pattern);
   return a.map((t,i)=>{
     const w=names.get(t.toLowerCase());
     if(w?.word==='state'&&t==='state')return [t,{word:'change of state',kind:'Science'}];
     return [t,w];
   });
 }
 function mark(text){return tokens(text).map(([t,w])=>w?'<button type="button" class="engWord" data-word="'+esc(w.word)+'">'+esc(t)+'</button>':esc(t)).join('')}
 return {words,tokens,mark};
}
export function speak(text,zh=false){
 const synth=window.speechSynthesis;if(!synth)return false;
 const voice=synth.getVoices().find(v=>(zh?/^(zh[-_]HK|yue)/i:/^en[-_]GB/i).test(v.lang));
 if(zh&&!voice)return false;
 synth.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=zh?'zh-HK':'en-GB';u.rate=.83;if(voice)u.voice=voice;synth.speak(u);return true;
}
export const ice={
  id:'2.1',title:'The frozen laboratory',words:[],
  key:['remains constant','even though','absorb','melting','explain','temperature','mixture','remain','constant','heater','continue','supply','energy','change of state','particles','attraction','kinetic energy','plateau','thermal energy'],
  chunks:['Explain','why the temperature of the ice-water mixture','remains constant','even though','the heater continues to supply energy.'],
  notes:['Give a reason.','Watch the thermometer while both ice and water are present.','Look for the same reading at different times.','Expect two facts that seem to disagree.','The heater is still on.'],
  roles:['Command','Science','Observation','Contrast','Condition'],
  zh:'即使加熱器繼續供應能量，為甚麼冰水混合物的溫度仍然不變？先找出不變的量，再解釋吸收的能量用在哪裏。',
  focus:3,clue:'Which words tell you that two surprising facts are both true?',
  pieces:['The ice','absorbs energy','to change from a solid to a liquid.'],
  error:'The heater stops supplying energy when the temperature reaches 0 °C.',
  model:'The ice absorbs energy to overcome some attractions between particles as it melts. Their average kinetic energy does not rise, so the temperature stays at 0 °C until all the ice has melted.',
  marks:['I linked the energy absorbed to melting as particles leave fixed positions.','I explained that average kinetic energy stays the same, so the temperature does too.'],
  starter:'The heater supplies energy. The ice uses this energy to … . The average kinetic energy … , so … .'
};
export const commands={
 explain:'Only repeat the observation.',describe:'Only give a hidden cause.',compare:'Write about one case only.',identify:'Copy every option.',state:'Copy the full question.',name:'Give a number only.',suggest:'Ignore the conditions.',calculate:'Copy one value without doing the calculation.',predict:'List the apparatus.',justify:'Repeat the choice without evidence.',determine:'List all the given values only.',deduce:'Guess without using the observations.',distinguish:'Give a feature both share.'
};
export const question=l=>l.chunks.join(' ');
export function mix(list){
 const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}

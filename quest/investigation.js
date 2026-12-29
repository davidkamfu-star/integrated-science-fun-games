// Calculations use the same checkpoints as the chart. The answer is never
// embedded in a visible prompt. Units are printed beside the response field.
const questions={
 '1.4':['What volume does stone B displace?', 'mL', (a,b)=>b[2]-b[0],'Subtract the starting level from the final level.'],
 '2.3':['At 2 min, how much more has dissolved in A than in B?', 'g',(a,b)=>a[2]-b[2],'Read the two values at 2 min. Subtract B from A.'],
 '2.6':['How much water does B save over four minutes?', 'L',(a,b)=>a[4]-b[4],'Compare the two totals at the same time.'],
 '3.1':['How much taller is A at the end than at the start?', 'mm',a=>a[4]-a[0],'Final height minus initial height.'],
 '3.4':['How many more caterpillars are counted in B than A in week 4?', 'caterpillars',(a,b)=>b[3]-a[3],'Read the last row and subtract the smaller count.'],
 '5.1':['Of the 40 J supplied to A, how much heats the surroundings?', 'J',a=>40-a[4],'Subtract the light output from the input.'],
 '5.2':['What is the temperature rise of the cool end of rod B?', '°C',(a,b)=>b[4]-b[0],'A rise is a change, so subtract the starting value.'],
 '5.3':['How much energy can system A supply in the last period?', 'kWh',a=>a[3],'Compare the final row with demand.'],
 '6.1':['By how much does the warm dye patch widen from 0 to 2 minutes?', 'mm',(a,b)=>b[2]-b[0],'Use the width at 2 min and subtract its initial width.'],
 '6.2':['How much volume does the air lose over all four load steps?', 'mL',a=>a[0]-a[4],'Find the decrease from the start to the end.'],
 '6.3':['What total mass should remain after mixing in the sealed cup?', 'g',()=>50+5,'Add the two masses. Has anything left the cup?'],
 '6.4':['How much does the warmed column rise after 3 minutes?', 'mm',a=>a[3]-a[0],'Compare the first and last readings of A.'],
 '6.5':['How much higher is pressure B than pressure A at 3 minutes?', 'kPa',(a,b)=>b[3]-a[3],'Compare both runs at the same time.'],
 '7.1':['How much oxygen is in 200 mL of this air?', 'mL',(a,b)=>b[2],'200 mL is two 100 mL portions.'],
 '7.3':['How much does the CO₂ reading increase in B over 3 min?', 'ppm',(a,b)=>b[3]-b[0],'Subtract the starting concentration.'],
 '7.4':['By how much does the CO₂ reading fall in bright light?', 'ppm',a=>a[0]-a[3],'Subtract the final reading from the first.'],
 '7.7':['What is the mean roadside reading?', 'µg/m³',(a,b)=>mean(b),'Add the readings from B and divide by four.'],
 '8.2':['Convert the final reading for B into amperes.', 'A',(a,b)=>b[3]/1000,'1000 mA equals 1 A.'],
 '8.4':['Calculate the resistance of Q at 3 V.', 'Ω',(a,b)=>3/b[3],'Use R = V ÷ I and the current for trial B.'],
 '8.7':['What percentage of the 100 J input becomes light for lamp B?', '%',(a,b)=>b[4]/100*100,'Divide useful output by input and multiply by 100.'],
 '9.3':['After how many additions does B first reach pH 7?', 'additions',(a,b)=>b.indexOf(7),'Start at addition 0. Find 7 in column B.'],
 '9.5':['How much limestone does B lose in 3 days?', 'g',(a,b)=>b[0]-b[3],'Find the decrease, not the mass remaining.'],
 '10.3':['How many full cycles does Q complete in 2 ms?', 'cycles',(a,b)=>b[2],'Check B at the 2 ms checkpoint.'],
 '10.4':['How many more correct responses does A have after three rounds?', 'responses',(a,b)=>a[3]-b[3],'These are running totals. Compare the final row.'],
 '10.6':['What is the mean fall distance for X?', 'cm',a=>mean(a),'Add the three readings and divide by three.'],
 '11.1':['Calculate the speed of Y from 2 to 4 seconds.', 'm/s',(a,b)=>(b[4]-b[2])/2,'Divide the change in distance by the two seconds taken.'],
 '11.3':['How much does the velocity of A change from 0 to 4 s?', 'm/s',a=>a[4]-a[0],'Use the final velocity minus the starting velocity.'],
 '11.4':['How much does a 2 kg mass weigh on the Moon?', 'N',a=>a[2],'Choose A. Read the weight at a mass of 2 kg.'],
 '11.5':['At 3 seconds, how far is the larger parachute above the ground?', 'm',(a,b)=>12-b[3],'The graph shows distance fallen. Subtract it from the starting height.']
};
function mean(a){return a.reduce((sum,v)=>sum+v,0)/a.length}
export function calculation(id,c){
 const q=questions[id];
 if(q)return {ask:q[0],unit:q[1],answer:Number(q[2](...c.trials).toFixed(5)),help:q[3]};
}
export const parts={
 'Cell membrane':'Controls which substances enter and leave the cell.',
 Cytoplasm:'Many chemical reactions occur here.', Nucleus:'Contains chromosomes carrying genetic information.',
 Mitochondrion:'A site of aerobic respiration.',Nucleolus:'Helps produce ribosomes.',
 Trachea:'Carries air towards the two bronchi.', Bronchus:'Carries air into a lung.',Bronchiole:'Small airway leading towards air sacs.',
 Lung:'Contains many tiny air sacs where gases are exchanged.',Diaphragm:'Contracts and moves down during inhalation.',
 Iris:'Changes pupil size to regulate light entry.',Pupil:'An opening through which light enters the eye.',
 'Optic nerve':'Carries signals from the retina to the brain.', Eyepiece:'Magnifies the image formed by the objective.',
 Objective:'The lens close to the specimen.',Slide:'Holds a thin specimen.', 'Focus wheel':'Adjusts the focus.',
 'Positive terminal':'Conventional current leaves this terminal in the external circuit.',
 Switch:'Makes or breaks a conducting path.',Cell:'Provides electrical energy to the circuit.',
 Filament:'Heats up and emits light when current passes through it.', 'Filter bed':'Traps insoluble particles.',
 Filtrate:'Liquid that has passed through the filter.', Scale:'Check the unit and the value of one division.',
 'Solar panel':'Converts light energy into electrical energy.', Canopy:'A wider parachute catches more air at the same speed.',
 Midrib:'A central vein that supports the blade and transports materials.',Vein:'Contains transport tissues.'
};
export const gestures={
 '1.4':['Stone','Drag the stone down to immerse it.',0,1],
 '11.1':['Body Cabin Window Tyre Axle','Drag the car right to advance time.',1,0],
 '11.5':['Canopy Load Cord','Drag the parachute down to replay the fall.',0,1],
 '8.1':['Switch','Tap the red switch to open or close the circuit.',0,0]
};

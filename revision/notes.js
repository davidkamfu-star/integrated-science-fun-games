import {studyFigure} from './study-figures.js';

const escape = value => String(value).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);

function evidenceTable([headers, ...rows], caption = 'Reference table') {
  const head = headers.map(h => '<th scope="col">'+escape(h)+'</th>').join('');
  const body = rows.map(([label,...values]) => '<tr><th scope="row">'+escape(label)+'</th>'+
    values.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('');
  return '<div class="note-table"><table><caption>'+escape(caption)+'</caption><thead><tr>'+head+
    '</tr></thead><tbody>'+body+'</tbody></table></div>';
}

function graph(id, rows) {
  const melting = id === '2.1';
  const points = rows.slice(1).map(row=>[Number(row[0]),Number(row[1].replace('−','-'))]);
  const maxX = points.at(-1)[0], minY = melting ? -6 : 0, maxY = melting ? 8 : 10;
  const x = t=>48+244*t/maxX, y = value=>115-84*(value-minY)/(maxY-minY);
  const ticks = points.map(([t,v])=>'<circle cx="'+x(t)+'" cy="'+y(v)+'" r="3.7"/>'+
    '<text x="'+x(t)+'" y="131">'+t+'</text>').join('');
  const guides = [...new Set(points.map(p=>p[1]))].map(value=>'<path d="M47 '+y(value)+'H293" stroke="#d4dbea"/>'+
    '<text x="30" y="'+(y(value)+4)+'">'+value+'</text>').join('');
  const quantity = melting?'Temperature (°C)':'Distance travelled (m)';
  const caption = melting?'Read across the flat section. Time passes while the temperature stays at 0 °C.':'Read across the flat section. Time passes while the distance stays at 6 m.';
  return '<figure class="note-figure"><svg viewBox="0 0 325 157" role="img" aria-label="'+quantity+' against time. '+caption+' All readings appear in the table.">'+
    '<g font-size="10" fill="#2b4059" text-anchor="middle">'+guides+'<path d="M48 25V115H302" fill="none" stroke="#45617a"/>'+
    '<text x="49" y="15" text-anchor="start">'+quantity+'</text><text x="170" y="149">Time ('+(melting?'min':'s')+')</text>'+
    '<polyline points="'+points.map(([t,v])=>x(t)+','+y(v)).join(' ')+'" fill="none" stroke="#2657a5" stroke-width="3"/>'+ticks+'</g></svg><figcaption>'+caption+'</figcaption></figure>';
}

function ammeter() {
  return '<figure class="note-figure"><svg viewBox="0 0 325 155" role="img" aria-label="Single closed loop. A cell supplies a lamp with one ammeter on each side. Both ammeters read 0.18 A.">'+
    '<g stroke="#264c77" stroke-width="2.6" fill="white"><path d="M34 52H290V117H168M155 117H34V52" fill="none"/>'+
    '<path d="M155 104v26M169 109v16"/><circle cx="84" cy="52" r="15"/><circle cx="162" cy="52" r="15"/><circle cx="240" cy="52" r="15"/>'+
    '<path d="m152 42 20 20m0 -20 -20 20"/></g><g font-size="13" text-anchor="middle" fill="#243b5b"><text x="84" y="57">A</text><text x="240" y="57">A</text>'+
    '<text x="84" y="26">0.18 A</text><text x="240" y="26">0.18 A</text><text x="162" y="84">Lamp</text><text x="162" y="149">Cell</text></g></svg><figcaption>Both ammeters are in the same loop as the lamp.</figcaption></figure>';
}

function stateMap() {
  const path = (from,change,to) => '<li><strong>'+from+'</strong><span class="state-arrow">'+change+' →</span><strong>'+to+'</strong></li>';
  return '<figure class="state-map"><figcaption>State changes of water at normal atmospheric pressure</figcaption>'+
    '<h4>Water absorbs energy</h4><ul>'+path('Ice','Melting · 0 °C','Liquid water')+path('Liquid water','Evaporation at the surface','Water vapour')+path('Liquid water','Boiling throughout · 100 °C','Water vapour')+'</ul>'+
    '<h4>Water releases energy</h4><ul>'+path('Water vapour','Condensation','Liquid water')+path('Liquid water','Freezing · 0 °C','Ice')+'</ul></figure>';
}

function detailsOfTopic(id, deeper) {
  const sections = deeper.sections.map(([heading, body]) =>
    '<section class="note-depth"><h3>'+escape(heading)+'</h3><p>'+escape(body)+'</p></section>').join('');
  const flow = deeper.flow;
  const figure = id==='2.1' ? stateMap() : flow ?
    '<figure class="concept-route"><figcaption>'+escape(flow.title)+'</figcaption><ol>'+
    flow.steps.map(step=>'<li>'+escape(step)+'</li>').join('')+'</ol></figure>' : '';
  return '<div class="depth-grid">'+sections+'</div>'+figure;
}

function closeReading(id, study) {
  return '<section class="study-reading" aria-labelledby="detail-heading"><h2 id="detail-heading" tabindex="-1">'+escape(study.title)+'</h2>'+
    study.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+studyFigure(id)+
    (study.reference ? '<h3 class="study-reference-title">'+escape(study.reference.title)+'</h3>'+evidenceTable(study.reference.rows,study.reference.title) : '')+'</section>';
}

function workedAnswer(study) {
  return '<section class="study-worked" aria-labelledby="work-heading"><h2 id="work-heading" tabindex="-1">Build an exam answer</h2>'+
    '<p class="original-label">Original worked question</p><p class="study-question">'+escape(study.question)+'</p>'+
    '<details><summary>Thinking hint · 繁中提示</summary><p lang="zh-HK">'+escape(study.hintZh)+'</p></details>'+
    '<h3>Work through it</h3><ol>'+study.steps.map(step=>'<li>'+escape(step)+'</li>').join('')+'</ol>'+
    '<div class="study-answer"><h3>Model answer</h3><p>'+escape(study.answer)+'</p></div>'+
    '<div class="exam-tip"><b>Check your reasoning</b><p>'+escape(study.check)+'</p></div></section>';
}

export function notePage(m, lesson, terms, links) {
  const n=lesson.notes;
  const {reading,transfer}=n.deeper;
  const visual = ['2.1','11.1'].includes(m.id) ? graph(m.id,n.table) : m.id==='8.2' ? ammeter() : '';
  return '<article class="revision-note"><nav class="note-jumps" aria-label="In these notes"><button type="button" data-note-jump="detail-heading">Concept in detail</button><button type="button" data-note-jump="work-heading">Worked answer</button><button type="button" data-note-jump="recall-title">Test myself</button></nav><div id="note-material"><section class="note-intro"><h2>Revision notes</h2>'+
    n.explain.map(p=>'<p>'+escape(p)+'</p>').join('')+terms+'</section>'+detailsOfTopic(m.id,n.deeper)+closeReading(m.id,n.study)+
    '<div class="note-grid"><section class="note-reference"><h3>At a glance</h3>'+visual+evidenceTable(n.table)+'</section>'+
    '<section class="note-example"><h3>Worked example</h3><p class="question">'+escape(n.example.question)+'</p><p>'+escape(n.example.answer)+'</p>'+
    '<div class="exam-tip"><b>Exam tip</b><p>'+escape(lesson.coach)+'</p></div></section></div>'+workedAnswer(n.study)+'</div>'+
    '<section class="note-recall" aria-labelledby="recall-title"><h3 id="recall-title" tabindex="-1">Check from memory</h3>'+
    '<button class="cover-notes" type="button" data-action="cover-notes" aria-controls="note-material" aria-expanded="true">Hide notes</button>'+
    '<p>'+escape(n.recall.question)+'</p><details><summary>Check my answer</summary><p>'+escape(n.recall.answer)+'</p></details>'+
    '<div class="transfer-check"><h4>Apply it to a new situation</h4><p>'+escape(transfer.question)+'</p>'+
    '<details><summary>Need a hint? · 繁中提示</summary><p lang="zh-HK">'+escape(transfer.hintZh)+'</p></details>'+
    '<details><summary>Reveal the explanation</summary><p>'+escape(transfer.answer)+'</p></details></div></section>'+
    '<div class="actions note-actions">'+links+'</div><p class="meta">Topic reading · Book '+escape(reading.book)+', pp. '+escape(reading.pages)+
    ' · Oxford bilingual revision notes, Unit '+escape(reading.unit)+', section '+escape(m.id)+' starts on PDF p. '+escape(reading.pdfStart)+'.</p></article>';
}

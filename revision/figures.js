const plots = {
  '2.1': {
    exam: [[0,-6],[2,48],[5,48],[7,66]],
    retest: [[0,18],[1,32],[4,32],[6,50]],
    axes: ['Time (min)', 'Temperature (°C)']
  },
  '11.1': {
    exam: [[0,0],[2,6],[4,6],[7,18]],
    retest: [[0,0],[3,9],[5,9],[9,17]],
    axes: ['Time (s)', 'Distance travelled (m)']
  }
};
export function graph(id, mode) {
  const plot = plots[id];
  if (!plot?.[mode]) return '';
  const points = plot[mode], xs = points.map(p=>p[0]), ys = points.map(p=>p[1]);
  const min = Math.min(0,...ys), max = Math.max(...ys);
  const X = x=>72+x*383/Math.max(...xs), Y = y=>182-(y-min)*133/(max-min);
  const horizontal = [...new Set([min,0,...ys])].sort((a,b)=>a-b).map(y=>
    '<line x1="72" x2="457" y1="'+Y(y)+'" y2="'+Y(y)+'" stroke="#cadbdc"/><text x="63" y="'+(Y(y)+4)+'" text-anchor="end">'+y+'</text>').join('');
  const ticks = xs.map(x=>'<text x="'+X(x)+'" y="201" text-anchor="middle">'+x+'</text>').join('');
  const line = points.map(([x,y])=>X(x)+','+Y(y)).join(' ');
  const table = '<table><thead><tr>'+plot.axes.map(a=>'<th scope="col">'+a+'</th>').join('')+'</tr></thead><tbody>'+points.map(p=>'<tr><td>'+p[0]+'</td><td>'+p[1]+'</td></tr>').join('')+'</tbody></table>';
  return '<svg class="plot" viewBox="0 0 490 235" role="img" aria-label="'+plot.axes[1]+' against '+plot.axes[0]+'. Readings are also available below."><g font-family="system-ui" font-size="14" fill="#173c4b"><text x="16" y="25">'+plot.axes[1]+'</text>'+horizontal+'<path d="M72 42 V182 H460" stroke="#496773" fill="none"/>'+ticks+'<text x="260" y="227" text-anchor="middle">'+plot.axes[0]+'</text><polyline points="'+line+'" fill="none" stroke="#0a6d64" stroke-width="4"/>'+points.map(([x,y])=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4" fill="#124e60"/>').join('')+'</g></svg><details><summary>Read the graph as a table</summary>'+table+'</details>';
}

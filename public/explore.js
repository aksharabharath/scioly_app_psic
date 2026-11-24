import {treeDiagram} from './tree.js';
// Only allowlisted SVG elements and attributes are rendered. Text from the tutor goes through textContent.
const colors = ['#a6ead2','#ffd492','#a9caff','#efaece','#c3b8ff','#191c30','#d59860','#358567','#fff4d5','#ff787a'];
function el(tag, text, action) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (action) {
    item.type = 'button';
    item.onclick = action;
  }
  return item;
}

function svg(tag, attrs) {
  const item = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key,value] of Object.entries(attrs)) item.setAttribute(key, value);
  return item;
}

function illustration(spec, select) {
  if (spec.tree) return treeDiagram(spec,select,svg);
  const canvas=svg('svg',{viewBox:'-16 -16 572 352',role:'group','aria-label':spec.title});
  for (const [kind,ink,...v] of spec.shapes) {
    const color=colors[ink] || '#191c30';
    const [x,y,a,b]=v;
    const style={fill:color,'fill-opacity':ink===5 ? 1 : .68,stroke:color,'stroke-width':2};
    if (kind==='path') canvas.append(svg('path',{d:a,stroke:color,'stroke-width':x,fill:colors[y] || 'none','stroke-linejoin':'round','stroke-linecap':'round'}));
    if (kind==='oval') canvas.append(svg('ellipse',{cx:x,cy:y,rx:a,ry:b,...style}));
    if (kind==='box') canvas.append(svg('rect',{x,y,width:a,height:b,rx:4,...style}));
    if (kind==='polygon') canvas.append(svg('polygon',{points:v.join(' '),...style}));
    if (kind==='line'||kind==='arrow') {
      canvas.append(svg('line',{x1:x,y1:y,x2:a,y2:b,stroke:color,'stroke-width':4}));
      if (kind==='arrow') canvas.append(svg('path',{d:'M-15 -8L0 0L-15 8Z',fill:color,transform:`translate(${a} ${b}) rotate(${Math.atan2(b-y,a-x)*180/Math.PI})`}));
    }
  }
  const pins=spec.nodes.map(({label,pin:[x,y]},i)=>{
    const g=svg('g',{role:'button',tabindex:0,'aria-label':label,transform:`translate(${x} ${y})`});
    const text=svg('text',{'text-anchor':'middle',y:6,'font-size':18,'font-weight':800});
    text.textContent=i+1;
    g.append(svg('circle',{r:15,stroke:'white','stroke-width':2}),text);
    g.onclick=()=>select(i);
    g.onkeydown=e=>{if (['Enter',' '].includes(e.key)) {e.preventDefault();select(i);}};
    canvas.append(g);
    return g;
  });
  return {canvas,focus(i){
    pins.forEach((pin,j)=>{
      pin.firstChild.setAttribute('fill',i===j?'#ffdd89':'#191c30');
      pin.setAttribute('fill',i===j?'#191c30':'white');
      pin.setAttribute('aria-pressed',String(i===j));
    });
  }};
}

function graph(spec, select) {
  const {nodes,links,layout} = spec;
  const n = nodes.length;
  const radial = layout === 'cycle' || layout === 'map';
  const height = radial ? 360 : n > 3 ? 294 : 168;
  const canvas = svg('svg',{viewBox:'0 0 570 '+height,role:'group','aria-label':spec.title});
  const locations = nodes.map((_,i) => {
    if (radial) {
      if (layout === 'map' && !i) return [285,180];
      const angle = Math.PI*2*i/(layout==='map' ? n-1 : n) - Math.PI/2;
      return [285+188*Math.cos(angle),180+130*Math.sin(angle)];
    }
    if (n <= 3) return [(i+.5)*570/n,84];
    if (i < 3) return [95+i*190,68];
    return [475-(i-3)*190,226];
  });
  const edges = links.map(([a,b]) => {
    const [x,y] = locations[a], [u,v] = locations[b];
    const angle = Math.atan2(v-y,u-x);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const pad = Math.min(79/Math.abs(dx),41/Math.abs(dy));
    const endX = u-dx*pad, endY = v-dy*pad;
    const line = svg('g',{stroke:colors[a],fill:'none','stroke-width':3});
    line.append(svg('path',{d:`M${x} ${y} L${endX} ${endY}`}),
      svg('path',{d:'M-10 -7L0 0L-10 7',transform:`translate(${endX} ${endY}) rotate(${angle*180/Math.PI})`}));
    canvas.append(line);
    return line;
  });
  const tiles = nodes.map(({label}, i) => {
    const [x,y] = locations[i];
    const item = svg('g',{transform:`translate(${x} ${y})`,role:'button',tabindex:0,'aria-label':label});
    const lines = [];
    for (let word of label.match(/\S{1,14}/gu) || []) {
      if (lines.length && lines.at(-1).length+word.length < 14) lines[lines.length-1]+=' '+word;
      else lines.push(word);
    }
    item.append(svg('rect',{x:-76,y:-38,width:152,height:76,rx:16,stroke:colors[i],fill:'#242842','stroke-width':2}));
    lines.forEach((line,j)=>{
      const text=svg('text',{x:0,y:6+(j-(lines.length-1)/2)*19,'text-anchor':'middle','font-size':17,'font-weight':650});
      text.textContent=line;
      item.append(text);
    });
    item.onclick=()=>select(i);
    item.onkeydown=e=>{if (['Enter',' '].includes(e.key)) { e.preventDefault(); select(i); }};
    canvas.append(item);
    return item;
  });
  return {canvas, focus(i) {
    tiles.forEach((tile,j)=>{
      tile.firstChild.setAttribute('fill',i===j ? colors[j] : '#242842');
      tile.setAttribute('fill',i===j ? '#151729' : colors[j]);
      tile.setAttribute('aria-pressed',String(i===j));
    });
    edges.forEach((line,j)=>line.setAttribute('opacity',links[j].slice(0,2).includes(i)?1:.38));
  }};
}

export function showExploration(root, data, {ask, resume, back, read}) {
  const {visual,student} = data;
  root.replaceChildren();
  const nav = el('div');
  nav.className='actions';
  if (back) nav.append(el('button','← Previous',back));
  nav.append(el('button','Return to lesson',resume));
  root.append(nav,el('small',student),el('h2',visual.title),el('p',visual.answer));
  if (visual.layout === 'compare') {
    const grid = el('div');
    grid.className='compare-grid';
    visual.nodes.forEach(({label,detail},i)=>{
      const tile=el('button','',()=>ask('Explain '+label+' in more detail.'));
      tile.style.borderTop='4px solid '+colors[i];
      tile.append(el('strong',label),el('span',detail));
      grid.append(tile);
    });
    root.append(grid);
  } else if (visual.nodes.length) {
    const detail = el('div');
    detail.className='node-detail';
    function select(i, speak=true) {
      diagram.focus(i);
      const node = visual.nodes[i];
      data.selected=i;
      detail.replaceChildren(el('strong',node.label), el('span',node.detail));
      for (const [a,b,verb] of visual.links) {
        if (a===i && verb) detail.append(el('button',verb+' → '+visual.nodes[b].label,()=>select(b)));
      }
      detail.append(el('button','Explore '+node.label,()=>ask('Show me how '+node.label+' works here.')));
      if (speak) read(node.detail);
    }
    const illustrated = visual.layout === 'illustration';
    const diagram = illustrated ? illustration(visual,select) : graph(visual,select);
    const scroll = el("div"); scroll.className="scroll-graph"; scroll.append(diagram.canvas);
    root.append(scroll);
    if (illustrated) {
      const legend = el('div');
      legend.className = 'prompts';
      visual.nodes.forEach((node,i)=>legend.append(el('button',(i+1)+' · '+node.label,()=>select(i))));
      root.append(legend,el('small',visual.tree ? 'Select a number to explore each part.' : 'AI sketch · not to scale'));
    }
    root.append(detail);
    select(data.selected||0,false);
  }
  const prompts = el('div');
  prompts.className='prompts';
  visual.followups.forEach(q=>prompts.append(el('button',q,()=>ask(q))));
  root.append(prompts);
}

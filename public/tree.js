// Shared branch coordinates keep the paired structures in register when flipped.
export function treeDiagram(spec, select, svg) {
  const paired = spec.tree === 'airways';
  const canvas = svg('svg',{viewBox:paired?'0 0 600 344':'0 0 340 330',role:'group','aria-label':spec.title});
  const add = (parent,tag,attrs) => {
    const node = svg(tag,attrs);
    parent.append(node);
    return node;
  };
  const path = (parent,d,stroke,width,fill='none')=>add(parent,'path',{d,stroke,'stroke-width':width,fill,'stroke-linecap':'round','stroke-linejoin':'round'});
  const groups = spec.nodes.map(()=>[]);
  const pins = [];
  const branches = [
    [79,150,41,97,103,67],[143,124,128,44,173,57],[220,142,197,84,254,104]
  ];
  function draw(air) {
    const base = add(canvas,'g',{transform:air?'translate(600 310) rotate(180)':paired?'translate(0 0)':'translate(8 -6) scale(1.08)'});
    const part = i => {
      const g = add(base,'g',{'data-part':i});
      groups[i]?.push(g);
      return g;
    };
    const crown = part(2);
    if (!air) {
      add(base,'ellipse',{cx:150,cy:275,rx:116,ry:9,fill:'#111528'});
      for (const [x,y,r] of [[74,129,50],[125,108,61],[202,121,57],[157,70,49],[235,114,35],[81,87,34]]) {
        add(crown,'circle',{cx:x,cy:y,r,fill:'#215b50'});
        add(crown,'circle',{cx:x-4,cy:y-9,r:r*.88,fill:'#287961'});
      }
      const roots = paired ? base : part(3);
      for(const dir of [-1,1]){
        path(roots,`M150 247 Q${150+dir*14} 278 ${150+dir*65} 282 L${150+dir*88} 291`,'#b37b4a',6);
        path(roots,`M150 265 Q${150+dir*28} 289 ${150+dir*40} 301`,'#e6ac6a',4);
      }
    }
    const trunk=part(0), limbs=part(1);
    const tube=(g,d,width)=>{
      path(g,d,air?'#75c5d6':'#b97948',width);
      path(g,d,air?'#254a67':'#e6ae6d',width*.48);
    };
    tube(trunk,'M150 266 Q149 224 150 196',air?30:28);
    if (!air) path(trunk,'M136 237 Q135 266 111 275 Q149 267 186 275 Q166 266 164 237Z','none',0,'#b97948');
    else for(let y=210;y<=260;y+=10) path(trunk,`M137 ${y} Q150 ${y+4} 163 ${y}`,'#9adddf',2);
    // The airway has two primary bronchi. The central twig forks off the left one.
    tube(limbs,'M150 196 Q111 184 79 150',17);
    tube(limbs,'M150 196 Q191 176 220 142',17);
    tube(limbs,'M116 181 Q145 159 143 124',11);
    const tips=part(2);
    for(const [x,y,x1,y1,x2,y2] of branches){
      for(const [u,v] of [[x1,y1],[x2,y2]]){
        tube(limbs,`M${x} ${y} Q${u} ${y-24} ${u} ${v}`,9);
        for(const side of [-1,1]){
          const tx=u+side*14,ty=v-15;
          tube(limbs,`M${u} ${v} L${tx} ${ty}`,4);
          if(air){
            for(const [dx,dy] of [[-6,-4],[6,-4],[0,-12],[0,1]]){
              add(tips,'circle',{cx:tx+dx,cy:ty+dy,r:6,fill:'#ed9fa4',stroke:'#ffd1bc','stroke-width':1.4});
            }
          } else {
            const leaf=add(tips,'g',{transform:`translate(${tx} ${ty}) rotate(${side*44})`});
            path(leaf,'M0 9 Q-18 -4 0 -24 Q18 -4 0 9Z','none',0,side===1?'#85ce79':'#b2da83');
            path(leaf,'M0 9V-14','#408c65',1.8);
          }
        }
      }
    }
    const coords=[[150,231],[air?201:99,165],[air?54:187,air?78:41],[183,283]];
    spec.nodes.forEach(({label},i)=>{
      const [x,y]=coords[i];
      const g=add(canvas,'g',{transform:air?`translate(${600-x} ${310-y})`:paired?`translate(${x} ${y})`:`translate(${8+x*1.08} ${-6+y*1.08})`,role:'button',tabindex:0,'aria-label':label.split(' · ')[air?1:0]});
      add(g,'circle',{r:14,stroke:'white','stroke-width':1.6});
      add(g,'text',{'text-anchor':'middle',y:5,'font-size':15,'font-weight':750}).textContent=i+1;
      g.onclick=()=>select(i);
      g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(i);}};
      pins.push([i,g]);
    });
  }
  draw(false);
  if(paired) {
    draw(true);
    path(canvas,'M296 122 Q327 155 296 188 M295 175 L296 188 L310 186','#f8d28a',3);
    for(const [x,label] of [[150,'TREE'],[450,'AIRWAYS']]) add(canvas,'text',{x,y:327,fill:'#dddef7','text-anchor':'middle','font-size':15,'letter-spacing':3,'font-weight':700}).textContent=label;
  }
  return {canvas,focus(index){
    groups.forEach((parts,i)=>parts.forEach(part=>part.setAttribute('opacity',i===index?1:.80)));
    for(const [i,g] of pins){
      g.firstChild.setAttribute('fill',i===index?'#ffdd89':'#191c30');
      g.setAttribute('fill',i===index?'#191c30':'white');
      g.setAttribute('aria-pressed',String(i===index));
    }
  }};
}

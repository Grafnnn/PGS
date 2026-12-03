(() => {
'use strict';
function mount() {
  const atlas=window.__ATLAS, data=window.U32_ATLAS_CONTROLS, stage=document.querySelector('.stage');
  if(!atlas||!data||!stage||stage.querySelector('.u32-view-panel'))return;
  const css=document.createElement('link');css.rel='stylesheet';css.href='project/u32-controls.css';document.head.append(css);
  const p=document.createElement('div');p.className='u32-view-panel';p.setAttribute('aria-label','Виды паникадила');
  function button(label,cb){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',cb);p.append(b);return b}
  const figs=data.groups.find(g=>g.label==='Фигуры по описи 1842 года');
  const fi=new Set(figs.ids), objects=Object.keys(data.byId), bulbs=data.transparentByDefault;
  const corpus=data.shortFitIDs;
  let ref=false,lit=false,frame=0;
  function members(){return objects.filter(id=>ref||!fi.has(id))}
  function layers(){atlas.setVisibleSet(new Set(members()),{keepOnScope:true})}
  async function fit(ids){const r=stage.getBoundingClientRect();await atlas.fitIds(ids,{pad:.92,reveal:false,insets:{top:r.width>840?116:82,bottom:r.width>840?90:124,left:12,right:12}})}
  const normal=button('Корпус',async()=>{layers();await fit(corpus)});
  button('Весь подвес',async()=>{layers();await fit(members())});
  button('Узел колпака',async()=>{const ids=members().filter(x=>/^S1-(?:[AB]-UPPER|EYE)|^KK-|^U97-CROWN-01/.test(x));atlas.setVisibleSet(new Set(ids.filter(x=>x!=='U97-CROWN-01'&&x!=='KK-02')),{keepOnScope:true});await fit(ids)});
  const selected=document.createElement('select');selected.setAttribute('aria-label','Рожок');selected.append(new Option('Рожок E14',''));Object.keys(data.marks).sort().forEach(m=>selected.append(new Option(m,m)));p.append(selected);
  selected.addEventListener('change',async()=>{if(!selected.value)return;const id='U97-VIZ-U95-EL-'+selected.value+'-LAMP';const ids=data.marks[selected.value].filter(x=>x.includes('-EL-')||x.includes('-CUP-'));layers();(atlas.selectById||atlas.select)(id,{openCard:true});await fit(ids)});
  const overlay=document.createElement('canvas');overlay.className='u32-light-plot';overlay.setAttribute('aria-hidden','true');stage.append(overlay);
  const points=bulbs.map(k=>k.replace(/^U97-VIZ-U95-EL-/,'U99-EL-').replace(/-LAMP$/,'-FILAMENTS'));
  const ctx=overlay.getContext('2d');
  function glow(){
    if(!lit)return;
    const r=overlay.getBoundingClientRect();
    if(overlay.width!==Math.round(r.width)||overlay.height!==Math.round(r.height)){overlay.width=Math.round(r.width);overlay.height=Math.round(r.height)}
    ctx.clearRect(0,0,overlay.width,overlay.height);
    const ids=new Set(atlas.visibleSetState().ids);
    for(const id of points){
      if(!ids.has(id))continue;
      const a=atlas.project(id);if(!a)continue;const x=a.x-r.left,y=a.y-r.top;
      const grad=ctx.createRadialGradient(x,y,0,x,y,10);grad.addColorStop(0,'rgba(255,247,196,.95)');grad.addColorStop(.18,'rgba(255,211,139,.7)');grad.addColorStop(1,'rgba(251,168,63,0)');
      ctx.fillStyle=grad;ctx.fillRect(x-10,y-10,20,20);
    }
    frame=requestAnimationFrame(glow)
  }
  const light=button('Свет E14',()=>{lit=!lit;light.setAttribute('aria-pressed',String(lit));if(lit)glow();else{cancelAnimationFrame(frame);ctx.clearRect(0,0,overlay.width,overlay.height)}});
  light.title='Иллюстрация свечения нитей 42 ламп';light.setAttribute('aria-pressed','false');
  const fig=button('Фигуры по описи',()=>{ref=!ref;fig.setAttribute('aria-pressed',String(ref));layers()});fig.setAttribute('aria-pressed','false');
  const dim=document.createElement('a');dim.dataset.dimensionSheet='';dim.hidden=true;p.append(dim);
  const mobileCard=window.matchMedia('(max-width: 850px)');
  const dimensionLink=document.createElement('a');dimensionLink.className='u32-dimension-link';dimensionLink.hidden=true;
  let drawingFrame=0;
  function activeDrawing(){const id=atlas.selection?.();const n=data.detailPages?.[id];dim.hidden=!n;if(n){dim.href=data.detailURL+'#page='+n;dim.textContent='Лист Д-'+n}
    const side=document.getElementById('right');
    if(!side)return;
    const title=side.querySelector('#cardTitle');
    let box=side.querySelector('.u32-active-sources');
    if(!box){
      box=document.createElement('div');box.className='u32-active-sources';
      const source=document.createElement('a');source.className='u32-working-sheet';
      const limit=document.createElement('p');limit.className='u32-w3-limit';box.append(source,limit)
    }
    if(title&&title.nextElementSibling!==box)title.insertAdjacentElement('afterend',box);
    else if(!box.isConnected)(side.querySelector('.card-body')||side).prepend(box);
    const source=box.querySelector('.u32-working-sheet'),limit=box.querySelector('.u32-w3-limit');
    const target=mobileCard.matches?side.querySelector('.card-dock'):box;
    if(target&&dimensionLink.parentElement!==target)target.prepend(dimensionLink);
    else if(!target)dimensionLink.remove();
    let comparison=box.querySelector('.u32-working-variant');
    if(!comparison){comparison=document.createElement('a');comparison.className='u32-working-variant';box.append(comparison)}
    const variant=id?.startsWith('EL64-W3-')?'W3':id==='К5-63-W5'?'W5':id==='U98-SKIN-VIZ-CORE-S4'?'R52':'';
    comparison.hidden=!variant;if(variant){comparison.href='узлы/'+variant+'.html';comparison.textContent='Опытный 3D-вид · '+variant}
    dimensionLink.hidden=!n;if(n){dimensionLink.href=dim.href;dimensionLink.textContent='Размерная карта · Д-'+n}
    const doc=data.worksheetRefs?.[data.worksheetByID?.[id]];
    source.hidden=!doc;if(doc){source.href=doc.href;source.textContent=doc.label.replace(/^assembly · /,'');source.title=doc.label}
    limit.hidden=!id?.startsWith('EL64-W3-');
    if(!limit.hidden)limit.textContent='Срез 99.3, Ø7,8. В короне кабель пересекает втулку (906,02 мм³), корпус (83,64 мм³), штангу (9,06 мм³) и муфту (0,30 мм³). На стыках осей поворот 8,40° и 19,19°. Монтажный маршрут требует исправления.';
    box.hidden=!id;
  }
  function queueDrawing(){cancelAnimationFrame(drawingFrame);drawingFrame=requestAnimationFrame(activeDrawing)}
  document.addEventListener('atlas:selection',()=>{dim.hidden=true;dimensionLink.hidden=true;queueDrawing()});
  document.addEventListener('atlas:card',queueDrawing);
  mobileCard.addEventListener('change',queueDrawing);
  const link=document.createElement('a');link.href='Историческая справка.html';link.textContent='Справка';p.append(link);
  const trial=document.createElement('a');trial.href='узлы/S4.html';trial.textContent='Опытные узлы';p.append(trial);
  stage.append(p);
  atlas.whenReady().then(async state=>{if(state?.cancelled)return;
    window.AtlasViewSettings?.ghost('barashi-e14-glass',bulbs,{alpha:.27,pick:true});
    for(const [id,colors] of Object.entries(data.partTints||{}))atlas.setPartTint(id,colors);
    if(!location.hash||!(/sel=|id=|item=/.test(location.hash))){layers();atlas.setCamera({az:.45,el:-.12});await fit(corpus)}
    if(innerWidth<=850&&!atlas.selection()){await new Promise(resolve=>setTimeout(resolve,180));document.getElementById('right')?.classList.remove('open')}
    document.documentElement.dataset.u32Fit='done';
  });
}
document.addEventListener('atlas:ready',mount);window.addEventListener('load',mount);const timer=setInterval(()=>{mount();if(document.querySelector('.u32-view-panel'))clearInterval(timer)},160);
})();

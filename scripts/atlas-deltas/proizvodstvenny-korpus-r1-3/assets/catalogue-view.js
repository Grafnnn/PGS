'use strict';
(()=>{
/* 1.0.3: каталог частями — AUX_DATA.parts=[{n,file,…}] в первом файле, части n≥2 — AUX_DATA_PART_<n>={records,blocks}; слияние до первого использования:
   записи и блоки — в порядке n, sources и остальное — из первого файла; нет части — пропускается (плашка ниже), остальные работают; parts нет — как один файл */
function mergeParts(src){
  const base=(src&&Array.isArray(src.records))?Object.assign({blocks:[],sources:{}},src):{records:[],blocks:[],sources:{}},missing=[],notes=[];
  const parts=Array.isArray(base.parts)?base.parts.filter(p=>p&&Number.isFinite(+p.n)):[];
  if(parts.length){
    /* 1.0.4 · сверка с объявлением (parts первого файла): число (необъявленные части), имена (файл, номер в файле), записи (число), дубли (часть, запись, блок) */
    const rec=base.records.slice(),blk=Array.isArray(base.blocks)?base.blocks.slice():[],seen=new Set(rec.map(r=>r&&r.key)),bseen=new Set(blk.map(b=>b&&b.id)),decl=new Set();let dup=0;
    for(const p of parts.slice().sort((a,b)=>a.n-b.n)){
      const n=+p.n;
      if(n<2||decl.has(n)){notes.push(n<2?'Часть каталога '+n+': номера частей — от 2':'Часть каталога '+n+' объявлена дважды');continue;}
      decl.add(n);
      const q=window['AUX_DATA_PART_'+n];
      if(!q||!Array.isArray(q.records)){missing.push(n);continue;}
      if(+q.n!==n)notes.push('Часть каталога '+n+': в файле указан номер '+q.n);
      if(typeof p.file==='string'&&p.file!=='catalogue_view_data_'+n+'.js')notes.push('Часть каталога '+n+': файл '+p.file+', ожидался catalogue_view_data_'+n+'.js');
      if(Number.isFinite(+p.records)&&+p.records!==q.records.length)notes.push('Часть каталога '+n+': записей '+q.records.length+', объявлено '+p.records);
      for(const r of q.records){if(r&&seen.has(r.key)){dup++;continue;}if(r)seen.add(r.key);rec.push(r);}
      if(Array.isArray(q.blocks))for(const b of q.blocks){if(b&&bseen.has(b.id))continue;if(b)bseen.add(b.id);blk.push(b);}
    }
    const extra=Object.keys(window).filter(k=>/^AUX_DATA_PART_\d+$/.test(k));
    for(const k of extra){const m=+k.slice(14);if(!decl.has(m))notes.push('Часть каталога '+m+' не объявлена в первом файле — пропущена');}
    if(dup)notes.push('Повторяющихся записей: '+dup+' (лишние не показаны)');
    base.records=rec;base.blocks=blk;
    for(const k of extra){try{delete window[k];}catch(e){window[k]=undefined;}}
  }
  return {data:base,missing,notes};
}
const $=id=>document.getElementById(id),PM=mergeParts(window.AUX_DATA),D=PM.data,byKey=new Map(D.records.map(r=>[r.key,r])),byIndex=new Map(D.records.map(r=>[r.global_index,r])),blockMap=new Map(D.blocks.map(b=>[b.id,b]));
/* 1.0.4: нет записи/блока — «Загрузка…» гасится, вместо неё сообщение; если не хватает части — называет её */
function miss(){$('loading').hidden=true;if(PM.missing.length){text($('selectedName'),'Тип не найден');errBox(PM.missing.length>1?'Не загрузились части каталога '+PM.missing.join(', ')+'.':'Не загрузилась часть каталога '+PM.missing[0]+'.','Скопируйте или распакуйте папку атласа целиком (вместе с папкой data) и нажмите «Повторить».',()=>location.reload(),PM.missing.map(n=>'data/catalogue_view_data_'+n+'.js').join('\n'));}else text($('selectedName'),'Тип не найден в каталоге — выберите тип в списке');}
/* 1.0.19a М-14: сообщение об ошибке — что случилось → что делать → [Повторить]; путь к файлу — под «Подробности» */
function errBox(what,todo,retry,path){const box=$('error');if(!box)return;box.replaceChildren();const p=document.createElement('p');p.className='err-what';const b=document.createElement('b');b.textContent=what;p.append(b,' '+todo);box.append(p);if(retry){const k=document.createElement('button');k.type='button';k.className='err-retry';k.textContent='Повторить';k.onclick=()=>{box.hidden=true;retry();};box.append(k);}if(path){const d=document.createElement('details');d.className='err-more';const s=document.createElement('summary');s.textContent='Подробности';const c=document.createElement('code');c.textContent=path;d.append(s,c);box.append(d);}box.hidden=false;}
if(PM.missing.length||PM.notes.length){const m=document.querySelector('main');if(m){const n=document.createElement('p');n.id='catalogueParts';n.setAttribute('role','status');n.style.cssText='margin:8px 12px;padding:8px 12px;border-radius:8px;background:var(--c-surface-2);color:var(--c-text);font-size:13px';const t=[];if(PM.missing.length)t.push(PM.missing.length>1?'Части каталога '+PM.missing.join(', ')+' не загружены':'Часть каталога '+PM.missing[0]+' не загружена');n.textContent=t.concat(PM.notes).join('. ')+'.'+(PM.missing.length?' Показаны типы из загруженных частей.':'');m.before(n);}}
/* К1-B3: catalogue.type_aliases конфига объекта ({ старый type_id: номер типа | действующий type_id }); нет ключа — алиасов нет */
const TA=((window.ATLAS_PROJECT||{}).catalogue||{}).type_aliases||{},ALIASES=Object.fromEntries(Object.entries(TA).map(([k,v])=>{const n=Number(v&&typeof v==='object'?v.package:v),r=(typeof v==='string'&&D.records.find(x=>x.id===v))||(Number.isFinite(n)?D.records.find(x=>x.package_no===n):null);return [k,{package_no:r?r.package_no:(Number.isFinite(n)?n:undefined),current_id:typeof v==='string'?v:null}];}));/* значение — действующий type_id или { package: N } (схема) */const NS={catalogue:'Архив каталога',local:'Локальный тип',reference:'Справочная модель',proposal:'Проверочное предложение',test:'Тестовая геометрия',template:'Шаблон'},MODULE=((window.ATLAS_PROJECT||{}).catalogue||{}).module_labels||{}/* К1-B3: подписи модулей — catalogue.module_labels конфига объекта */;
// Optional project manifest: keep the requested record distinct from its shared geometry.
const manifest = window.ATLAS_CATALOGUE_INSTANCES;
const instanceViews = new Map();
if (manifest?.schema === 1 && Array.isArray(manifest.entries)) {
  const claimed = new Map();
  const direct = new Set(D.records.map(record => record.id));
  for (const record of D.records) {
    for (const id of record.instances || []) {
      const existing = claimed.get(id);
      claimed.set(id, existing === undefined ? record.key : null);
    }
  }
  const counts = new Map();
  for (const entry of manifest.entries) {
    const id = entry?.record?.id;
    counts.set(id, (counts.get(id) || 0) + 1);
  }
  for (const entry of manifest.entries) {
    const id = entry?.record?.id;
    const target = entry?.geometry;
    const owner = byKey.get(target?.key);
    if (typeof id !== 'string' || !id || counts.get(id) !== 1 || direct.has(id) ||
        !owner || claimed.get(id) !== owner.key || owner.id !== target.id || owner.block !== target.block ||
        !blockMap.has(owner.block) || entry.passport?.id !== id ||
        !/^#[0-9a-f]{6}$/i.test(entry.record.color) || !Array.isArray(entry.links)) continue;
    const links = entry.links.filter(link => typeof link?.label === 'string' &&
      /^albums\/pdf-[0-9]+\.pdf#page=[1-9][0-9]*$/.test(link?.href));
    if (links.length !== entry.links.length) continue;
    instanceViews.set(id, {
      geometry: owner,
      record: {
        ...entry.record, key: owner.key, block: owner.block,
        vertices: owner.vertices, triangles: owner.triangles,
        props: {original_record: entry.passport, note: entry.passport.notes},
        originalRecord: entry.passport, v9_source_links: links
      }
    });
  }
}
let activeInstance = null;
function displayedRecord(record) {
  return record && activeInstance?.geometry.key === record.key ? activeInstance.record : record;
}
function selectionHash(key) {
  return activeInstance?.geometry.key === key
    ? '#id/' + encodeURIComponent(activeInstance.record.id)
    : '#key/' + encodeURIComponent(key);
}
function meshWithInstanceColor(mesh, instance) {
  if (!instance || instance.record.color === instance.geometry.color) return mesh;
  const rgb = [1, 3, 5].map(offset => parseInt(instance.record.color.slice(offset, offset + 2), 16));
  const colors = new Uint8Array(mesh.faces * 3);
  for (let face = 0; face < mesh.faces; face++) colors.set(rgb, face * 3);
  return {...mesh, colors};
}
let currentBlock=null,scene=null,selected=null,isolate=false,mode='geometry',limit=100,generation=0,ready=false,errors=[],frames=0,imageKey=null;
let az=-1.04,el=.55,center=[0,0,0],radius=1,zoom=1,scheduled=false,pointerMoved=false;
const cache=new Map(),pending=new Map();
const canvas=$('canvas');let gl=null,ctx=null,program=null,gpu=null,ranges=[],loc={};
try{gl=new URLSearchParams(location.search).get('renderer')==='canvas'?null:canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true});}catch(e){errors.push(String(e));}if(!gl)ctx=canvas.getContext('2d');
function fail(e){const m=e?.message||String(e);errors.push(m);if(e&&e.file){errBox('Не загрузилась модель типа.','Скопируйте или распакуйте папку атласа целиком (вместе с папкой data) и нажмите «Повторить».',()=>{if(currentBlock)openBlock(currentBlock,selected,false);},e.file);return;}$('error').textContent=m;$('error').hidden=false;}
function text(n,t){n.textContent=t==null?'—':String(t);}
function count(n){return Number(n).toLocaleString('ru-RU');}
function option(v,label){const o=document.createElement('option');o.value=v;o.textContent=label;return o;}
function rawBytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
async function unpack(s){if(typeof DecompressionStream==='undefined')throw Error('Браузер не поддерживает распаковку gzip. Откройте комплект в современном браузере.');return JSON.parse(await new Response(new Blob([rawBytes(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).text());}
window.R22={accept:async(id,packed)=>{const p=pending.get(id);if(!p)return;try{const raw=await unpack(packed),bytes=rawBytes(raw.binary),entry=D.records.find(r=>r.block===id);if(!entry||raw.id!==id||raw.info.length!==1||raw.info[0][0]!==entry.global_index||bytes.length!==(raw.nv+raw.nf)*12)throw Error('Несогласованный каталожный блок '+id);const col=entry.color||'#abb5bc',c=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)),b={vertices:raw.nv,faces:raw.nf,info:raw.info,records:[entry],v:new Float32Array(bytes.buffer,0,raw.nv*3),f:new Uint32Array(bytes.buffer,raw.nv*12,raw.nf*3),colors:new Uint8Array(raw.nf*3)};for(let j=0;j<raw.nf;j++)b.colors.set(c,j*3);cache.set(id,b);while(cache.size>3)cache.delete(cache.keys().next().value);p.resolve(b);}catch(e){p.reject(e);}finally{clearTimeout(p.timer);p.script.remove();pending.delete(id);}}};
/* К1-B3: папка блоков просмотра — catalogue.blocks_dir конфига объекта, иначе blocks_dir данных, иначе общая data/catalogue_blocks/ */
const BLOCKS_DIR=(()=>{const c=((window.ATLAS_PROJECT||{}).catalogue||{}).blocks_dir||D.blocks_dir;return typeof c==='string'&&c?(c.endsWith('/')?c:c+'/'):'data/catalogue_blocks/';})();
/* К1-B3: коды поиска истории — из номеров типов с history_only (данные); папка исходных GLB — catalogue.original_glb_dir; блок по умолчанию — первый блок данных */
const PCATV=((window.ATLAS_PROJECT||{}).catalogue||{}),HQ=['история',...new Set(D.records.filter(r=>r.history_only&&r.package_no!=null).map(r=>String(r.package_no).padStart(3,'0')))],BLOCK0=(D.blocks[0]||{}).id||null;
function getBlock(id){if(!blockMap.has(id))return Promise.reject(Error('Блок вне вспомогательного комплекта: '+id));if(cache.has(id)){const b=cache.get(id);cache.delete(id);cache.set(id,b);return Promise.resolve(b);}if(pending.has(id))return pending.get(id).promise;const p={script:document.createElement('script')};p.promise=new Promise((resolve,reject)=>{p.resolve=resolve;p.reject=reject;});pending.set(id,p);const abort=()=>{if(!pending.has(id))return;clearTimeout(p.timer);p.script.remove();pending.delete(id);{const er=Error('Не загружен '+BLOCKS_DIR+id+'.js. Распакуйте весь ZIP.');er.file=BLOCKS_DIR+id+'.js';p.reject(er);}};p.timer=setTimeout(abort,30000);p.script.onerror=abort;p.script.src=BLOCKS_DIR+id+'.js';document.head.append(p.script);return p.promise;}
function updatePicker(){const ns=$('namespace').value;$('blockPicker').replaceChildren(...D.blocks.filter(b=>ns==='all'||b.ns===ns).map(b=>option(b.id,`${b.id} · ${b.count} · ${b.title}`)));if(currentBlock&&[...$('blockPicker').options].some(o=>o.value===currentBlock))$('blockPicker').value=currentBlock;}
function viewRecords(){const q=$('search').value.trim().toLocaleLowerCase('ru'),ns=$('namespace').value;return D.records.filter(r=>(r.history_only?HQ.includes(q):!HQ.includes(q))&&(ns==='all'||r.ns===ns)&&(q?(q==='история'||(r.history_only&&q===String(r.package_no).padStart(3,'0'))||[r.key,r.id,r.name,r.category,r.status,r.block,r.module,r.package_no,...Object.keys(ALIASES).filter(a=>ALIASES[a].package_no===r.package_no)].join(' ').toLocaleLowerCase('ru').includes(q)||dispOfV(r).some(t=>t.toLocaleLowerCase('ru').includes(q))):r.block===currentBlock));}
const recWord=n=>{const x=Math.abs(n)%100,y=x%10;return x>10&&x<20?'записей':y===1?'запись':y>1&&y<5?'записи':'записей';};
function fillList(){const list=$('list');list.replaceChildren();let a;if(mode==='images'){const q=$('search').value.trim().toLocaleLowerCase('ru');a=Object.entries(D.sources).filter(([k,s])=>s.restored_image&&(!q||(k+' '+s.title+' '+s.printed_sheet).toLocaleLowerCase('ru').includes(q)));text($('resultCount'),`${a.length} изображений · исходные файлы`);a.slice(0,limit).forEach(([k,s])=>{const b=document.createElement('button');b.className='row';text(b,s.title);const sm=document.createElement('small');text(sm,k+(s.pdf_page?' · PDF '+s.pdf_page:' · без назначенной PDF-страницы'));b.append(sm);b.onclick=()=>showImage(k);list.append(b);});}else{a=viewRecords();text($('resultCount'),`${count(a.length)} ${recWord(a.length)} · показано ${Math.min(limit,a.length)}`);a.slice(0,limit).forEach(base=>{const r=displayedRecord(base);const b=document.createElement('button');b.className='row'+(r.key===selected?' selected':'');b.dataset.key=r.key;text(b,DTN(r)||r.name);const sm=document.createElement('small');text(sm,`${r.package_no!=null?'Тип № '+r.package_no:[r.mark&&r.mark!==r.name?r.mark:'',r.owner_label||''].filter(Boolean).join(' · ')}${r.history_only?' · служебная запись':''}`);const tid=document.createElement('span');tid.className='review-only';tid.textContent=` · ${r.block} · ${r.id}`;sm.append(tid);b.append(sm);b.onclick=()=>openKey(r.key,true,activeInstance?.geometry.key===r.key?activeInstance:null);list.append(b);});}$('more').hidden=a.length<=limit;}
function setMode(m){mode=m;limit=100;$('geometryFilters').hidden=m==='images';$('geometryTab').classList.toggle('active',m==='geometry');$('imagesTab').classList.toggle('active',m==='images');$('geometryTab').setAttribute('aria-pressed',String(m==='geometry'));$('imagesTab').setAttribute('aria-pressed',String(m==='images'));$('search').value='';fillList();}
function prop(label,value){const d=document.createElement('div'),s=document.createElement('span'),b=document.createElement('b');text(s,label);text(b,value);d.append(s,b);return d;}
/* 1.0 · паспорт записи каталога (passport.catalogue конфига; вид D §3): тело (geometry.scope), объём — только с пометкой volume_kind, экземпляры,
   строки паспорта — AtlasStatus.passportRows(props.original_record) (known / «нет в источнике» / конфликт); ключа нет — блока нет */
const PST=()=>window.AtlasStatus&&window.AtlasStatus.passportOn?window.AtlasStatus:null;
/* окно источника без изображения (passport.source_pdf): карточка поверх затемнения, выше шапки сайта; стиль — только при ключе, на токенах */
if(PST()&&PST().passportOn('source_pdf')&&!document.getElementById('cvDocModal')){const st=document.createElement('style');st.id='cvDocModal';st.textContent='.modal.modal--doc{z-index:150;background:var(--c-overlay);justify-content:center;align-items:center;gap:0;padding:16px}.modal.modal--doc #imageCaption{order:1;width:min(520px,100%);box-sizing:border-box;background:var(--c-surface);color:var(--c-text);font-size:14px;line-height:1.5;padding:16px 16px 8px;border-radius:var(--r-l) var(--r-l) 0 0;box-shadow:var(--shadow-3)}.modal.modal--doc .modalbar{order:2;width:min(520px,100%);box-sizing:border-box;background:var(--c-surface);padding:8px 16px 16px;border-radius:0 0 var(--r-l) var(--r-l);box-shadow:var(--shadow-3)}.modal.modal--doc .modalbar>*{min-height:44px}';document.head.append(st);}
function passport(r,b){const ST=PST();if(!ST||!ST.passportOn('catalogue'))return;const o=(r.props&&r.props.original_record)||null,g=(o&&o.geometry)||{};const sec=document.createElement('section');sec.className='type-passport';const h=document.createElement('h3');h.className='type-spec-h';h.textContent='Паспорт';sec.append(h);
if(typeof g.scope==='string'&&g.scope)sec.append(prop('Элемент',g.scope));/* 1.0.19a к2: словарь, строка 1 — «элемент», не «тело» */
if(typeof g.volume_kind==='string'&&g.volume_kind&&Number.isFinite(g.volume_m3))sec.append(prop('Объём',g.volume_m3.toLocaleString('ru-RU',{maximumFractionDigits:3})+' м³ · '+g.volume_kind));
if(Array.isArray(r.instances)&&r.instances.length)sec.append(prop(r.instances.length>1?'Экземпляры':'Экземпляр',r.instances.join(', ')));
for(const x of ST.passportRows(o,{resolve:k=>D.sources[k]||null})){const d=prop(x.label,x.text);if(x.raw){d.firstChild.classList.add('pp-key-raw');d.firstChild.title=x.hint||'';(e=>{const t=e.textContent;if(t.indexOf('_')<0)return;const a=t.split('_');e.replaceChildren();a.forEach((s,i)=>{e.append(s+(i<a.length-1?'_':''));if(i<a.length-1)e.append(document.createElement('wbr'));});})(d.firstChild);/* 1.0.15 B3-7: перенос после «_» */}if(x.fs)d.lastChild.classList.add('card-fs--'+x.fs);if(x.title)d.title=x.title;if(x.links&&x.links.length){const l=document.createElement('small');l.className='type-pass-links';x.links.forEach((y,i)=>{if(i)l.append(' · ');if(y.href){const a=document.createElement('a');a.href=y.href;a.target='_blank';a.rel='noopener';a.textContent=y.label+' ↗';l.append(a);}else l.append(y.label);});d.append(l);}sec.append(d);}
sec.querySelectorAll('b').forEach(v=>v.classList.add('pp-val'));if(sec.children.length>1)b.append(sec);}
/* 1.0.9: отображаемое имя записи (display_titles), иначе как было */
const DTN=r=>(r&&window.AtlasStatus&&window.AtlasStatus.displayTitle&&window.AtlasStatus.displayTitle(r.id))||null;
/* 1.0.11: поиск и по отображаемому имени записи и её частей (render_ids, scene_render_ids) */
const DHV=new WeakMap(),dispOfV=r=>{if(!window.__ATLAS_DISPLAY__||!window.AtlasStatus||!window.AtlasStatus.displayTitle)return [];let a=DHV.get(r);if(!a){a=[...new Set([r.id].concat(r.render_ids||[],r.scene_render_ids||[]).map(k=>window.AtlasStatus.displayTitle(k)).filter(Boolean))];DHV.set(r,a);}return a;};
function card(){const r=displayedRecord(byKey.get(selected));$('recordDetails').replaceChildren();$('recordSources').replaceChildren();$('rawProperties').textContent='';$('isolate').disabled=!r;if(!r){text($('selectedName'),'Выберите элемент');return;}text($('selectedName'),String(DTN(r)||r.name||'').replace(/[\u2300\u2205]/g,'Ø'));const b=$('recordDetails');b.append(window.AtlasTypeCard?window.AtlasTypeCard.head(r):document.createElement('div'));passport(r,b);const tech=document.createElement('details');tech.className='type-tech-details';const ts=document.createElement('summary');ts.textContent='Технические сведения';tech.append(ts,prop('ID типа',r.id),prop('Ключ просмотрщика (не исходный ID)',r.key),prop('Исходный статус',window.AtlasStatus?window.AtlasStatus.label(r.status?.readiness||r.status):r.status?.readiness||r.status),prop('Тип / раздел',`${NS[r.ns]} / ${MODULE[r.module]||r.owner_label||r.module}`),prop('Геометрия',`${count(r.vertices)} вершин · ${count(r.triangles)} треугольников`),prop('Родитель',r.parent_key||r.parent||'Не задан'),prop('Уровень (исходная запись)',r.level));if(r.code_name)tech.append(prop('Код в пакете (имя)',r.code_name));if(r.code_mark)tech.append(prop('Код в пакете (марка)',r.code_mark));if(r.v9_dimensions_mm)b.append(prop('Габарит геометрии, мм',r.v9_dimensions_mm.map(x=>Number(x).toLocaleString('ru-RU')).join(' × ')));if(r.v9_mass_source_kg!=null)b.append(prop('Масса по источнику, кг',r.v9_mass_source_kg));if(r.v9_mass_computed_kg!=null)b.append(prop('Расчётная масса, кг',r.v9_mass_computed_kg));const note=document.createElement('div');note.className='statusnote';text(note,r.warning||'Вспомогательная запись. Восстановление файла не означает согласование размещения, изготовления или монтажа.');b.append(note);
if (activeInstance) {
  const provenance = document.createElement('p');
  provenance.className = 'type-line';
  provenance.textContent = 'Общая 3D-геометрия с ' + activeInstance.geometry.id + '.';
  b.append(provenance);
  tech.append(prop('Геоблок', activeInstance.geometry.block));
  const source = r.originalRecord.geometry;
  if (source?.file) tech.append(prop('Исходный OBJ элемента', source.file));
  if (source?.obj_sha256) tech.append(prop('SHA-256 исходного OBJ', source.obj_sha256));
}
if(r.props?.note&&String(r.props.note).replace(/\s+/g,' ').trim()!==String(r.warning||'').replace(/\s+/g,' ').trim())b.append(prop('Примечание источника',r.props.note));/* 1.0.19a М-9: тот же абзац — один раз */b.append(tech);if(r.sources.length){text($('recordSources'),'Исходные связи с чертежами');r.sources.forEach(x=>{const s=D.sources[x.key],bt=document.createElement('button');bt.className='sourcebutton';text(bt,s?.title||x.key);const doc=s&&!s.restored_image&&PST()&&PST().passportOn('source_pdf')?PST().sourceDoc(s):null;bt.disabled=!s?.restored_image&&!doc;bt.title=s?.role||x.method||'';if(doc)bt.title=[bt.title,s.revision?'редакция '+s.revision:null,s.sha256?'sha256 '+s.sha256:null].filter(Boolean).join(' · ');bt.onclick=()=>showImage(x.key);$('recordSources').append(bt);if(s?.role){const n=document.createElement('small');text(n,s.role);$('recordSources').append(n);}});}else text($('recordSources'),r.source_text||'Точный источник для этой записи в исходнике не назначен.');text($('rawProperties'),JSON.stringify(r.props?.rev04_current_passport||r.props?.v94_current_passport||r.props?.v93_current_passport||r.props?.v92_current_passport||r.props?.v9_current_passport||r.props?.source_dimensions||r.originalRecord,null,2));for(const link of r.v9_source_links||[]){const a=document.createElement('a');a.href=link.href;a.textContent=(link.kind==='schedule'?'Ведомость: ':'Чертёж: ')+link.label+' ↗';if(!link.href.startsWith('DRAWING_V94_'))a.target='_blank';$('recordSources').append(a);}for(const reason of r.v9_missing_source_links||[]){const note=document.createElement('small');text(note,'Источник требует уточнения: '+reason);$('recordSources').append(note);}if(r.original_glb&&PCATV.original_glb_dir){const a=document.createElement('a');a.href=PCATV.original_glb_dir+r.original_glb;a.textContent='Исходный GLB ↗';a.target='_blank';$('recordSources').append(a);}if(r.v9_glb){const g=document.createElement('a');g.href=r.v9_glb;g.textContent='Исправленная геометрия GLB ↗';g.target='_blank';$('recordSources').append(g);}if(r.source_metadata){const p=document.createElement('a');p.href=r.source_metadata;p.textContent='Паспорт размеров и допущений ↗';p.target='_blank';$('recordSources').append(p);}}
async function openBlock(id,key=null,writeHash=true,instance=null){if(!blockMap.has(id)){miss();return;}activeInstance=instance;const g=++generation;ready=false;$('loading').hidden=false;$('error').hidden=true;currentBlock=id;selected=key;isolate=false;updatePicker();$('blockPicker').value=id;if(!key){const vr=viewRecords();if(vr.length===1)selected=vr[0].key;}/* V12.0 · 0.5: единственная деталь блока выбирается сразу */fillList();card();if(writeHash)history.pushState(null,'',key?selectionHash(key):'#block/'+id);try{const b=await getBlock(id);if(g!==generation)return;scene=meshWithInstanceColor(b,instance);buildGPU();fit();ready=true;const d=blockMap.get(id);text($('sceneTitle'),instance?.record.name||d.title);text($('sceneInfo'),`${id} · ${NS[d.ns]} · ${count(d.count)} ${recWord(d.count)} · ${count(d.triangles)} треугольников`);request();}catch(e){if(g===generation)fail(e);}finally{if(g===generation)$('loading').hidden=true;}}
async function openKey(key, writeHash = true, instance = null) {
  const record = byKey.get(key);
  if (!record) return;
  if ($('namespace').value !== 'all' && $('namespace').value !== record.ns) {
    $('namespace').value = 'all';
    updatePicker();
  }
  const oldColor = activeInstance?.record.color || record.color;
  const newColor = instance?.record.color || record.color;
  if (record.block !== currentBlock || !ready || oldColor !== newColor) {
    await openBlock(record.block, key, writeHash, instance);
  } else {
    activeInstance = instance;
    selected = key;
    isolate = false;
    if (writeHash) history.pushState(null, '', selectionHash(key));
    text($('sceneTitle'), instance?.record.name || blockMap.get(record.block).title);
    card();
    fillList();
    request();
  }
  if (innerWidth <= 780) {
    $('navigation').classList.remove('open');
    $('details').classList.add('open');
  }
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function size(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(r.width*dpr)||canvas.height!==Math.round(r.height*dpr)){canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));}return [r.width,r.height,dpr];}
function matrix(){const [w,h]=size(),eye=[Math.cos(az)*Math.cos(el),Math.sin(az)*Math.cos(el),Math.sin(el)],right=[-Math.sin(az),Math.cos(az),0],up=cross(eye,right),sx=2*zoom/Math.max(w,1),sy=2*zoom/Math.max(h,1),sz=-1/Math.max(radius*5,1);return new Float32Array([right[0]*sx,up[0]*sy,eye[0]*sz,0,right[1]*sx,up[1]*sy,eye[1]*sz,0,right[2]*sx,up[2]*sy,eye[2]*sz,0,-dot(right,center)*sx,-dot(up,center)*sy,-dot(eye,center)*sz,1]);}
function activeInfos(){if(!scene)return [];return isolate&&selected?scene.info.filter(i=>byIndex.get(i[0]).key===selected):scene.info;}
function fit(){if(!scene)return;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const [,vs,vc] of activeInfos())for(let n=vs;n<vs+vc;n++)for(let k=0;k<3;k++){const v=scene.v[n*3+k];lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);}center=lo.map((v,k)=>(v+hi[k])/2);radius=Math.max(1e-4,Math.hypot(...hi.map((v,k)=>v-lo[k]))/2);const [w,h]=size();zoom=.40*Math.min(w,h)/radius;request();}
function compile(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function initGPU(){program=gl.createProgram();const v=compile(gl.VERTEX_SHADER,'attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;attribute float aID;uniform mat4 uM;varying vec3 N;varying vec3 C;varying float ID;void main(){N=aN;C=aC;ID=aID;gl_Position=uM*vec4(aP,1.);}'),f=compile(gl.FRAGMENT_SHADER,'precision highp float;varying vec3 N;varying vec3 C;varying float ID;uniform float uSelected;uniform float uPick;void main(){if(uPick>.5){float i=floor(ID+.5);gl_FragColor=vec4(mod(i,256.),mod(floor(i/256.),256.),floor(i/65536.),255.)/255.;return;}vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float light=.52+.36*abs(dot(n,normalize(vec3(.4,-.3,.8))));vec3 c=abs(ID-uSelected)<.1?vec3(1.,.62,.18):C;gl_FragColor=vec4(c*light,1.);}');gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));for(const n of ['aP','aN','aC','aID'])loc[n]=gl.getAttribLocation(program,n);for(const n of ['uM','uSelected','uPick'])loc[n]=gl.getUniformLocation(program,n);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.DITHER);}
function buildGPU(){if(!gl||!scene)return;if(gpu)gl.deleteBuffer(gpu);const a=new Float32Array(scene.faces*3*10),v=scene.v,f=scene.f,c=scene.colors;let off=0;ranges=[];for(const [ri,vs,vc,fs,fc] of scene.info){ranges.push({ri,start:fs*3,count:fc*3});for(let j=fs;j<fs+fc;j++){const p=[f[j*3],f[j*3+1],f[j*3+2]].map(i=>[v[i*3],v[i*3+1],v[i*3+2]]),n=cross(p[1].map((v,k)=>v-p[0][k]),p[2].map((v,k)=>v-p[0][k])),len=Math.hypot(...n)||1;for(const pt of p){a.set([...pt,...n.map(v=>v/len),c[j*3]/255,c[j*3+1]/255,c[j*3+2]/255,ri+1],off);off+=10;}}}if(off!==a.length)throw Error('Неполная подготовка GPU');gpu=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,gpu);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);}
function drawGPU(pick=false){const m=matrix();gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(pick?0:.93,pick?0:.955,pick?0:.965,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!scene||!gpu)return;gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gpu);[['aP',3,0],['aN',3,12],['aC',3,24],['aID',1,36]].forEach(([n,s,o])=>{gl.enableVertexAttribArray(loc[n]);gl.vertexAttribPointer(loc[n],s,gl.FLOAT,false,40,o);});gl.uniformMatrix4fv(loc.uM,false,m);gl.uniform1f(loc.uPick,pick?1:0);gl.uniform1f(loc.uSelected,selected&&!window.AtlasProposalPresentation?byKey.get(selected).global_index+1:-1);for(const r of ranges){if(isolate&&selected&&byIndex.get(r.ri).key!==selected)continue;gl.drawArrays(gl.TRIANGLES,r.start,r.count);}}
function project(v,m,w,h){return [(m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12]+1)*w/2,(1-m[1]*v[0]-m[5]*v[1]-m[9]*v[2]-m[13])*h/2,m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];}
let canvasHit=[];
function drawCanvas(){const m=matrix(),w=canvas.width,h=canvas.height;ctx.fillStyle='#edf4f6';ctx.fillRect(0,0,w,h);if(!scene)return;const pts=[];for(let i=0;i<scene.vertices;i++)pts.push(project(scene.v.subarray(i*3,i*3+3),m,w,h));const faces=[];for(const [ri,vs,vc,fs,fc] of activeInfos())for(let i=fs;i<fs+fc;i++){const p=[pts[scene.f[i*3]],pts[scene.f[i*3+1]],pts[scene.f[i*3+2]]];faces.push({p,z:(p[0][2]+p[1][2]+p[2][2])/3,i,ri});}faces.sort((a,b)=>b.z-a.z);for(const f of faces){ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();const c=scene.colors.subarray(f.i*3,f.i*3+3);ctx.fillStyle=!window.AtlasProposalPresentation&&byIndex.get(f.ri).key===selected?'#efac43':`rgb(${c[0]},${c[1]},${c[2]})`;ctx.fill();}canvasHit=faces;}
function draw(){scheduled=false;if(gl?.isContextLost())return;try{const t=performance.now();if(gl)drawGPU();else if(ctx)drawCanvas();else throw Error('Графический контекст недоступен');frames++;text($('renderStatus'),`${gl?'WebGL':'Canvas · резерв'} · ${scene?count(activeInfos().length):0} записей · ${(performance.now()-t).toFixed(1)} мс`);}catch(e){fail(e);}}
function request(){if(!scheduled){scheduled=true;requestAnimationFrame(draw);}}
function pick(x,y){if(!scene||!ready)return;const r=canvas.getBoundingClientRect(),px=(x-r.left)*canvas.width/r.width,py=(y-r.top)*canvas.height/r.height;let ri=-1;if(gl){drawGPU(true);const p=new Uint8Array(4);gl.readPixels(Math.floor(px),canvas.height-1-Math.floor(py),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);ri=p[0]+256*p[1]+65536*p[2]-1;}else{const side=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);for(let i=canvasHit.length-1;i>=0;i--){const f=canvasHit[i],v=f.p.map((p,j)=>side(p,f.p[(j+1)%3],px,py));if(v.every(x=>x>=0)||v.every(x=>x<=0)){ri=f.ri;break;}}}if(byIndex.has(ri)){selected=byIndex.get(ri).key;if(activeInstance?.geometry.key!==selected)activeInstance=null;card();fillList();const hash=selectionHash(selected);if(location.hash!==hash)history.pushState(null,'',hash);}request();}
const pointers=new Map();let gesture=null;
function gestureStart(){const p=[...pointers.values()];gesture=p.length>=2?{distance:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),zoom}:{x:p[0]?.x,y:p[0]?.y,az,el};}
canvas.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);pointerMoved=false;gestureStart();});canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...pointers.values()];if(p.length>=2&&gesture.distance){const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);zoom=Math.max(.001,Math.min(1e7,gesture.zoom*d/Math.max(gesture.distance,1)));pointerMoved=true;}else if(p.length===1&&gesture.x!=null){const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.abs(dx)+Math.abs(dy)>3)pointerMoved=true;az=gesture.az-dx*.007;el=Math.max(-1.5,Math.min(1.5,gesture.el+dy*.007));}request();});
canvas.addEventListener('pointerup',e=>{if(!pointerMoved&&pointers.size===1)pick(e.clientX,e.clientY);pointers.delete(e.pointerId);if(pointers.size)gestureStart();});canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);pointerMoved=true;if(pointers.size)gestureStart();});canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.001,Math.min(1e7,zoom*Math.exp(-e.deltaY*.001)));request();},{passive:false});
let imScale=1,imX=0,imY=0,lastImageFocus=null;const imPointers=new Map();let imGesture=null;
function imageTransform(){$('sourceImage').style.transform=`translate(${imX}px,${imY}px) scale(${imScale})`;}
function showImage(k){const s=D.sources[k];const doc=s&&!s.restored_image&&PST()&&PST().passportOn('source_pdf')?PST().sourceDoc(s):null;if(!s?.restored_image&&!doc)return;imageKey=k;lastImageFocus=document.activeElement;imScale=1;imX=imY=0;imageTransform();$('modal').hidden=false;$('modal').classList.toggle('modal--doc',!!doc);for(const id of ['imageStage','imageIn','imageOut','imageReset','sourceDownload']){const e=$(id);if(e)e.hidden=!!doc;}if(!doc){$('sourceImage').src='original/'+s.file;$('sourceDownload').href='original/'+s.file;}/* К1-B3: ссылка на PDF источника — pdf_url данных, иначе pdf + pdf_page (без зашитого PDF объекта) */$('sourcePDF').hidden=!(s.pdf_url||(s.pdf&&s.pdf_page));if(!$('sourcePDF').hidden)$('sourcePDF').href=s.pdf_url||('original/'+s.pdf+'#page='+s.pdf_page);if(doc){$('sourcePDF').hidden=false;$('sourcePDF').href=doc.href;}text($('imageCaption'),`${s.title} · Печатный лист: ${s.printed_sheet||'не назначен'} · ${s.pdf_page?'Страница PDF: '+s.pdf_page:'Страница PDF в исходнике не назначена'}${s.role?' · '+s.role:''}`);$('closeImage').focus();}
function closeImage(){$('modal').hidden=true;imPointers.clear();if(lastImageFocus?.isConnected)lastImageFocus.focus();}
function imStart(){const a=[...imPointers.values()];imGesture=a.length>=2?{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),s:imScale}:{x:a[0]?.x,y:a[0]?.y,tx:imX,ty:imY};}
$('imageStage').addEventListener('pointerdown',e=>{imPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});$('imageStage').setPointerCapture(e.pointerId);imStart();});$('imageStage').addEventListener('pointermove',e=>{if(!imPointers.has(e.pointerId))return;imPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=[...imPointers.values()];if(a.length>=2&&imGesture.d)imScale=Math.min(8,Math.max(.3,imGesture.s*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/imGesture.d));else if(imGesture.x!=null){imX=imGesture.tx+e.clientX-imGesture.x;imY=imGesture.ty+e.clientY-imGesture.y;}imageTransform();});['pointerup','pointercancel'].forEach(name=>$('imageStage').addEventListener(name,e=>{imPointers.delete(e.pointerId);if(imPointers.size)imStart();}));$('imageStage').addEventListener('wheel',e=>{e.preventDefault();imScale=Math.min(8,Math.max(.3,imScale*Math.exp(-e.deltaY*.001)));imageTransform();},{passive:false});
$('sourceImage').onerror=()=>{text($('imageCaption'),'Ошибка загрузки исходного изображения: '+imageKey);errors.push('IMAGE_LOAD '+imageKey);};$('closeImage').onclick=closeImage;$('imageIn').onclick=()=>{imScale=Math.min(8,imScale*1.3);imageTransform();};$('imageOut').onclick=()=>{imScale=Math.max(.3,imScale/1.3);imageTransform();};$('imageReset').onclick=()=>{imScale=1;imX=imY=0;imageTransform();};
$('fit').onclick=fit;$('zoomIn').onclick=()=>{zoom*=1.25;request();};$('zoomOut').onclick=()=>{zoom/=1.25;request();};$('isolate').onclick=()=>{isolate=!!selected;fit();};$('restore').onclick=()=>{isolate=false;fit();};$('more').onclick=()=>{limit+=100;fillList();};$('geometryTab').onclick=()=>setMode('geometry');$('imagesTab').onclick=()=>setMode('images');$('search').oninput=()=>{limit=100;fillList();};$('blockPicker').onchange=()=>{setMode('geometry');openBlock($('blockPicker').value);};$('namespace').onchange=()=>{updatePicker();openBlock($('blockPicker').value);};$('navigationToggle').onclick=()=>{$('navigation').classList.toggle('open');$('details').classList.remove('open');};$('detailToggle').onclick=()=>{if(innerWidth<=780){$('details').classList.toggle('open');$('navigation').classList.remove('open');}else{document.body.classList.toggle('detail-closed');request();}};$('closeDetails').onclick=()=>$('details').classList.remove('open');
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeImage();$('navigation').classList.remove('open');$('details').classList.remove('open');}if(e.key==='Tab'&&!$('modal').hidden){const focus=[...$('modal').querySelectorAll('button,a[href]')].filter(x=>!x.hidden),i=focus.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();focus.at(-1).focus();}else if(!e.shiftKey&&i===focus.length-1){e.preventDefault();focus[0].focus();}}});
function missInstance() {
  if (manifest?.schema === 1) {
    generation++;
    activeInstance = null;
    currentBlock = selected = scene = null;
    ready = isolate = false;
    text($('sceneTitle'), 'Тип не найден');
    card();
    fillList();
    request();
  }
  miss();
}
function route(){const parts=location.hash.slice(1).split('/'),kind=parts[0];let value;try{value=decodeURIComponent(parts.slice(1).join('/'));}catch(e){missInstance();return;}if(kind==='source'){if(BLOCK0)openBlock(BLOCK0,null,false);showImage(value);return;}if(kind==='package'){const n=Number(value),r=D.records.find(x=>x.package_no===n);if(r)openKey(r.key,false);else miss();return;}if (kind === 'id' || (kind === 'key' && value.startsWith('catalogue::'))) {
  const id = kind === 'id' ? value : value.slice(11);
  const instance = instanceViews.get(id);
  if (instance) { openKey(instance.geometry.key, false, instance); return; }
  const legacy = ALIASES[id];
  const record = D.records.find(row => row.id === id) ||
    (legacy?.current_id ? D.records.find(row => row.id === legacy.current_id) : null) ||
    (legacy?.package_no != null ? D.records.find(row => row.package_no === legacy.package_no) : null);
  if (record) openKey(record.key, false);
  else missInstance();
  return;
}if(kind==='key'){const legacy=value.startsWith('catalogue::')?ALIASES[value.slice(11)]:null,r=byKey.get(value)||D.records.find(x=>x.package_no===legacy?.package_no||x.id&&('catalogue::'+x.id)===value);if(r)openKey(r.key,false);else miss();return;}if(!kind||!value){/* V12.0 · 0.5: без адреса — первая действующая деталь (служебная запись в поиске не видна: «0 записей»). */const r0=D.records.find(x=>!x.history_only&&blockMap.has(x.block));if(r0){openKey(r0.key,false);return;}}{const id=blockMap.has(value)?value:BLOCK0;const first=D.records.find(x=>x.block===id);if(kind==='block'&&first)openKey(first.key,false);else openBlock(id,null,false);}}

window.addEventListener('hashchange',route);window.addEventListener('popstate',route);new ResizeObserver(()=>request()).observe($('stage'));canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;fail(Error('Графический контекст потерян. Ожидается восстановление браузером.'));});canvas.addEventListener('webglcontextrestored',()=>{try{initGPU();gpu=null;buildGPU();ready=true;$('error').hidden=true;request();}catch(e){fail(e);}});
if(gl){try{initGPU();}catch(e){fail(e);return;}}
window.__AUX={state:()=>({release:D.release,ready,block:currentBlock,selected,recordId:displayedRecord(byKey.get(selected))?.id||null,geometryOwnerId:byKey.get(selected)?.id||null,renderColor:displayedRecord(byKey.get(selected))?.color||null,isolated:isolate,sceneCount:activeInfos().length,allRecords:D.records.length,blocks:D.blocks.length,images:Object.values(D.sources).filter(s=>s.restored_image).length,backend:gl?'WebGL':'Canvas',frames,zoom,az,el,cache:cache.size,errors:[...errors],glError:gl?gl.getError():null}),openBlock,openKey,showImage,closeImage,keys:()=>D.records.map(r=>r.key),blocks:()=>D.blocks,draw,project:key=>{const r=byKey.get(key);if(!r)return null;const p=r.bounds[0].map((x,k)=>(x+r.bounds[1][k])/2),b=canvas.getBoundingClientRect(),v=project(p,matrix(),b.width,b.height);return {x:b.left+v[0],y:b.top+v[1]};}};
if(new URLSearchParams(location.search).get('installed')==='1')$('atlasLink').hidden=false;updatePicker();route();if(!D.records.length){$('loading').hidden=true;text($('selectedName'),'В каталоге пока нет типов');text($('resultCount'),'0 записей');}/* К1-B3: нет данных просмотра — пустое состояние, не вечная «Загрузка…» */
})();

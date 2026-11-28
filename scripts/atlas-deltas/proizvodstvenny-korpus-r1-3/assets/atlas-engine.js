
'use strict';
(async()=>{const K1_OPT={studyNavigation:'details',detailDrawing:'button',pairHeading:'h3',treeScopeOption:'option'},K1_STUB=new Map(),$=s=>document.getElementById(s)||(K1_OPT[s]?(K1_STUB.get(s)||(K1_STUB.set(s,document.createElement(K1_OPT[s]||'select')),K1_STUB.get(s))):null),filterBox=()=>document.querySelector('.filterBox')||K1_STUB.get('.filterBox')||(K1_STUB.set('.filterBox',document.createElement('details')),K1_STUB.get('.filterBox')),canvas=$('canvas');let D;
const AP=window.ATLAS_PROJECT||null,DS=set=>{const out=[];for(const p of (AP&&Array.isArray(AP.plugins)?AP.plugins:[]))if(p&&typeof p==='object'&&p.name===set&&Array.isArray(p.data))for(const d of p.data){const e=typeof d==='string'?{src:d}:d;if(e&&typeof e.src==='string')out.push(e);}return out;},dsLazyOf=e=>Array.isArray(e.pages)&&!e.pages.length,dsGlobal=set=>{for(const e of DS(set))if(!dsLazyOf(e)&&e.global&&window[e.global]!=null)return window[e.global];return null;},dsLoad=e=>e.global&&window[e.global]!=null?Promise.resolve(window[e.global]):new Promise(r=>{const t=document.createElement('script');t.src=e.src;t.async=true;t.onload=t.onerror=()=>r(e.global?window[e.global]??null:null);document.head.append(t);});
const muRebarLoad=Promise.resolve(),REBAR_LAZY=DS('rebar').some(dsLazyOf);let rebarLazyP=null;function rebarLazy(){if(rebarLazyP)return rebarLazyP;rebarLazyP=Promise.all(DS('rebar').filter(dsLazyOf).map(e=>dsLoad(e).then(async v=>{try{v=typeof v==='string'?await AtlasChunks.decode(v):v;}catch(err){console.warn('Набор данных не прочитан: '+e.src,err);v=null;}if(e.global)try{delete window[e.global];}catch(_){}return v;}))).then(V=>{const o={od:null,links:null};for(const v of V){if(!v||typeof v!=='object')continue;if(Array.isArray(v.links)&&!o.links)o.links=v;else if(Array.isArray(v.sections)&&Array.isArray(v.bodies)&&!o.od)o.od=v;}return o;});return rebarLazyP;}
try{D=await AtlasChunks.metadata();}catch(e){$('error').style.display='block';$('error').textContent=e.message;return;}
for(const k of ['drawings','albumCounts','albumSources','albumScopes'])if(!D[k]||typeof D[k]!=='object')D[k]={};
const SC=scenesData(),SCK=SC?scCompile(SC):null,SCF=new Set(SC&&Array.isArray(SC.focus_roles)?SC.focus_roles:[]),worldReviewData=dsGlobal('revisions'),worldRevision=window.AtlasWorldSwitchRuntime;const mu23Id=worldReviewData?.mu23?.old_render_id||null,mu23Pkg=worldReviewData?.mu23?.source_package??null;
let vsetVersion=0;class VSet extends Set{constructor(items){super(items);this.v=++vsetVersion;}add(x){const r=super.add(x);this.v=++vsetVersion;return r;}delete(x){const r=super.delete(x);if(r)this.v=++vsetVersion;return r;}clear(){super.clear();this.v=++vsetVersion;}}
const revisionGroups=[...(worldReviewData?.muGroups||[]),...(worldReviewData?.worldGroups||[])];
if(worldReviewData&&worldRevision){const rvPick=new Set(D.objects.map(x=>x.pickId));for(const record of worldReviewData.review||[]){/* V11: список тел слоя задаётся правилом (раздел − исключения + добавленные) */if(record.oldIdsRule&&!record.oldIds){const r=record.oldIdsRule,ex=new Set(r.exclude||[]);record.oldIds=[...(D.albumScopes[r.scope]||[]).filter(x=>!ex.has(x)),...(r.append||[])];}
 const o={id:record.id,renderId:record.renderId,name:record.name,role:'world_review',parent:null,bounds:record.bounds,kind:'review_geometry',group:RVR()?.group||'WORLD_REVIEW',note:record.reason,page:null,sheet:null,soft:false,plateSlot:false,pickId:record.pickId,triangleCount:record.triangles,vertexCount:record.vertices,_chunk:record.chunk,sourceKeys:[],originalColor:record.color,worldAllowed:false,albumRecord:{key:record.id,id:record.id,ns:'world',bucket:'review',physical:false,level:RVR()?.level||'Проверочный слой',module:'review',block:(RVR()?.block_prefix??'')+record.package_no,bounds:record.bounds,sources:[]}};
 if(D.byId.has(o.renderId)||rvPick.has(o.pickId))throw Error('Повторный ID проверочного тела '+o.renderId);D.objects.push(o);rvPick.add(o.pickId);D.byId.set(o.renderId,o);
 }D.albumScopes.WORLD_REVIEW=(worldReviewData.review||[]).map(x=>x.renderId);}
/* V11.1 (задача E): разделы «Размещено по РД» — области PLACED:<id> по группам раздела 3а задания сборщику.
   Геометрия группы догружается при первом открытии раздела; в «Всё здание» не входят. */
const PLACED_IDS=Object.assign({},placedMeta()?.scope_ids),placedGroupList=[],placedGroupOf=new Map();
{const pl=worldReviewData?.placedLayer,cond=new Set(pl?.conditional_elevation_packages||[]),ctxPk=new Set(pl?.context_packages||[]);let total=0;const problems=[];
 for(const g of pl?.groups||[]){const id=PLACED_IDS[g.id]||(g.id!=null?String(g.id).toUpperCase().replace(/[^\w-]/g,'_'):null);if(!id){problems.push('неизвестная группа '+g.id);continue;}const ids=g.render_ids.filter(x=>D.byId.has(x));if(ids.length!==g.render_ids.length)problems.push(id+': нет '+(g.render_ids.length-ids.length)+' тел');total+=ids.length;
  D.albumScopes['PLACED:'+id]=ids;const rec={id,label:g.label,count:ids.length,packages:g.packages.slice(),renderIds:ids.slice(),conditionalElevations:g.packages.some(n=>cond.has(n)),conditionalPackages:g.packages.filter(n=>cond.has(n)),context:g.packages.every(n=>ctxPk.has(n))};placedGroupList.push(rec);for(const x of ids)placedGroupOf.set(x,rec);}
 const expTotal=Array.isArray(pl?.placed_render_ids)?pl.placed_render_ids.length:null;if(pl&&((Number.isFinite(expTotal)&&total!==expTotal)||problems.length))console.warn('Размещено по РД: состав не совпадает с разделом 3а —',total,problems.join('; '));}
/* Модуль армирования: раздел из набора объекта 'rebar' (тела армирования и узлов; данные + двоичные блоки); огибающие армируемых элементов —
   полупрозрачно, контекст — серым; те и другие не выбираются. В «Всё здание» не входят; геометрия — по щелчку. */
await muRebarLoad;const muRebarData=(()=>{for(const e of DS('rebar')){if(dsLazyOf(e)||!e.global)continue;const v=window[e.global];if(v&&typeof v==='object'&&Array.isArray(v.bodies)&&!Array.isArray(v.sections))return v;}return null;})();const REBAR_SCOPE=(AP&&AP.rebar&&typeof AP.rebar.scope==='string'&&AP.rebar.scope)||(muRebarData&&typeof muRebarData.scope==='string'&&muRebarData.scope)||'REBAR';if(muRebarData)muRebarData.scope=REBAR_SCOPE;const muEnvelope=new Set(),muContext=new Set(),muRebarIds=[];
if(muRebarData?.bodies?.length){const pk=new Set(D.objects.map(x=>x.pickId)),KIND={rebar:'Армирование',deck:'Профлист',angles:'Уголки обрамления'},COL={rebar:'#9e8c7a',deck:'#9aa7b0',angles:'#6b7079'},SPEC={deck:RB('spec_deck',''),angles:''},byMu=new Map(muRebarData.bodies.map(b=>[b.mu,b]));
 /* формат v3: имя, id, цвет, вид и источник пакета выводятся здесь (файл данных короче) */
 for(const b of [...muRebarData.bodies,...(muRebarData.nodes||[])]){const kd=b.kind||'rebar',rb=byMu.get(b.mu)||{};b.kind=kd;b.id=b.id||b.renderId.replace('::','_');b.name=b.name||(KIND[kd]+' '+rbMark(b.mu));b.color=b.color||COL[kd];
  if(kd!=='rebar'){b.package=b.package??rb.package;b.sheet=b.sheet??rb.sheet;b.pdf_page=b.pdf_page??rb.pdf_page;if(b.spec&&!b._sp){b.spec=SPEC[kd]+b.spec+(kd==='angles'?RB('spec_angles_suffix',''):'');b._sp=1;}}
  b.package_source=b.package_source||(RB('package_source','')?rbFill(RB('package_source',''),{package:b.package}):'');if(D.byId.has(b.renderId)||pk.has(b.pickId)){console.warn((muRebarData.section||'Армирование')+': повторный ID',b.renderId);continue;}
  const kind=b.kind||'rebar',lst=rbSheetKey()+' '+(b.sheet||'—')+(b.pdf_page?', стр. PDF '+b.pdf_page:'')+'.',dia=Object.entries(b.bars_by_diameter||{}).map(([k,n])=>k+' — '+n).join('; '),
   eo=(b.eo||[]).length&&RB('eo_warning','')?rbFill(RB('eo_warning',''),{n:b.eo.length}):'',
   warn=kind==='rebar'?'Армирование '+rbMark(b.mu)+': стержни в координатах здания. '+lst+(b.note?' Показано '+b.note+'.':'')+eo+(b.v8_note?' '+b.v8_note[0].toUpperCase()+b.v8_note.slice(1)+'.':''):b.name+': '+(b.spec||'')+'. '+lst;
  const rec={key:b.id,id:b.id,name:b.name,module:'mu_rebar',ns:'world',bucket:'mu_rebar',physical:false,partial:false,level:rbLevel(),group:rbMark(b.mu),category:'mu_'+kind,bounds:b.bounds,color:b.color,parent:null,parent_key:null,supersedes:null,sources:[],members:[],axis:'',zone:'',level_id:REBAR_SCOPE,block:'SOURCE_GLB_'+b.package,nv:b.vertices,nf:b.triangles,overview:false,warning:warn,package_no:b.package,mark:rbMark(b.mu)};
  const props=kind==='rebar'?{'Пакет':RB('package_name','')?rbFill(RB('package_name',''),{package:b.package}):String(b.package),'Источник геометрии':b.package_source,'Марка':rbMark(b.mu),[rbSheetKey()]:b.sheet||'нет в выданной редакции','Стр. PDF':b.pdf_page??'—','Каркасы (КР)':b.kr||'—','Стержни':b.rods||'—','Тел в модели':b.bars_total,'Состав':dia,'Стоек КР в модели':b.posts_model!=null?b.posts_model+' из '+b.posts_spec+RB('posts_note',''):'—',[RB('eo_label','Отверстия')]:(b.eo||[]).length?b.eo.length+' шт.'+RB('eo_prop_suffix',''):'—','Замечания':(b.remarks||[]).join(', ')||'—',['Бетон'+(RB('unit','')?' '+RB('unit',''):'')+' в здании']:b.old_render_id}
   :{'Пакет':RB('package_name','')?rbFill(RB('package_name',''),{package:b.package}):String(b.package),'Марка':rbMark(b.mu),[rbSheetKey()]:b.sheet||'нет в выданной редакции','Стр. PDF':b.pdf_page??'—','По спецификации':b.spec||'—',...(b.count!=null?{'В модели, шт.':b.count}:{})};
  const o={renderId:b.renderId,role:'album_world',group:REBAR_SCOPE,page:null,sheet:null,soft:false,plateSlot:false,pickId:b.pickId,_chunk:b.chunk,albumRecord:rec,id:b.id,name:b.name,parent:null,bounds:b.bounds,sourceKeys:[],originalColor:b.color,note:warn,kind:'mu_'+kind,vertexCount:b.vertices,triangleCount:b.triangles,muRebar:b,originalProperties:props};
  AtlasChunks.accessors(o);D.objects.push(o);D.byId.set(o.renderId,o);pk.add(o.pickId);muRebarIds.push(o.renderId);if(kind==='rebar'&&D.byId.get(b.old_render_id)?.albumRecord?.bucket==='active')muEnvelope.add(b.old_render_id);}
 for(const id of muRebarData.context||[])if(D.byId.has(id))muContext.add(id);
 if(muRebarIds.length)D.albumScopes[REBAR_SCOPE]=[...muRebarIds,...muEnvelope,...muContext];}
/* L · В2 (V11.5): армирование «по щелчку» (скорость запуска) — армирование стен Л-1 и второе направление сеток Пм2/4/6. Записи — data/rebar_ondemand.js
   (window.ATLAS_REBAR_OD_GZIP), геометрия — свои геоблоки. Файл грузится после первого кадра, до связей армирования; раздел REBAR_OD и подразделы REBAR_OD:<id>.
   В «Всё здание» не входят; показываются кнопкой «Показать армирование здесь» и в своём разделе. */
const odSections=[];let odState='idle',odPromise=null;
function loadRebarOD(){if(odPromise)return odPromise;if(!REBAR_LAZY){odState='missing';return odPromise=Promise.resolve();}odState='loading';odPromise=new Promise(res=>{rebarLazy().then(async L=>{try{const x=L.od;if(!x){odState='missing';res();return;}const pk=new Set(D.objects.map(o=>o.pickId)),all=[];
  for(const b of x.bodies||[]){if(D.byId.has(b.renderId)||pk.has(b.pickId))continue;const r=b.rec,o={...b.obj,renderId:b.renderId,pickId:b.pickId,_chunk:b.chunk,albumRecord:r,id:r.id,name:r.name,parent:r.parent,bounds:r.bounds,sourceKeys:r.sources,originalColor:r.color,note:r.warning,kind:r.category,vertexCount:r.nv,triangleCount:r.nf,rebarOnDemand:true};
   if(b.pc!=null){o._passportChunk=b.pc;Object.defineProperty(o,'originalProperties',{configurable:true,get(){return AtlasPassports.peek(o);}});}
   AtlasChunks.accessors(o);D.objects.push(o);D.byId.set(o.renderId,o);byPickId.set(o.pickId,o);pk.add(o.pickId);all.push(o.renderId);}
  for(const sc of x.sections||[]){const ids=sc.ids.filter(i=>D.byId.has(i));D.albumScopes['REBAR_OD:'+sc.id]=ids;odSections.push({id:sc.id,scope:'REBAR_OD:'+sc.id,label:sc.label,count:ids.length});}
  D.albumScopes.REBAR_OD=all;odState='ready';document.dispatchEvent(new CustomEvent('atlas:rebarod',{detail:{sections:odSections.slice(),bodies:all.length}}));}catch(e){odState='error';console.warn('Армирование по щелчку: не прочитано',e);}res();});});return odPromise;}
const isOdScope=s=>typeof s==='string'&&(s==='REBAR_OD'||s.startsWith('REBAR_OD:'));
function odLabel(s){if(s==='REBAR_OD')return 'Армирование по щелчку';const x=odSections.find(q=>q.scope===s);return x?x.label:'Армирование по щелчку';}
/* V11.5 (задача K): наложение армирования и узлов МУ на текущий вид («Кровля», «Всё здание») — по щелчку; бетон этих МУ полупрозрачный и не перехватывает щелчок; при смене раздела снимается. */
const overlayIds=new Set(),overlayIsoKeep=new Set(),overlayAdded=new Set(),overlayConcrete=new Set(),overlayCover=new Set(),muConcreteMu=new Map((muRebarData?.bodies||[]).filter(b=>b.old_render_id).map(b=>[b.old_render_id,b.mu]));let overlayAlpha=.25,coverAlpha=.15;const overlayLayers=new Map(),overlayConcA=new Map(),overlayCoverA=new Map();let overlayV=0;
/* V11.5 (задача K): общая таблица связей «бетон → тела армирования и узлов» — МУ кровли из data/mu_rebar.js, остальное (все МУ здания, монолит Л-1 — разбор F4)
   из data/rebar_links.js (window.ATLAS_REBAR_LINKS = {links:[{concrete, title, overlay, open, rows, missing}], no_rebar:[{id, reason}], note}); итог — window.ATLAS_REBAR_LINKS и __ATLAS.rebarLinkOf(id). */
const rebarLinks=[],rebarLinkBy=new Map();let extRebar=null;
/* data/rebar_links.js — сжатая строка window.ATLAS_REBAR_LINKS_GZIP (base64-gzip JSON, как метаданные): 12 КБ вместо 104 КБ при запуске */
/* файл связей грузится после первого готового кадра модели (loadRebarLinks) — запуск не ждёт его; если строка уже есть (подключена тегом), читается сразу */
for(const e of DS('rebar')){if(dsLazyOf(e)||!e.global||window[e.global]==null)continue;let v=window[e.global];try{v=typeof v==='string'?await AtlasChunks.decode(v):v;}catch(err){v=null;}if(v&&Array.isArray(v.links)&&!v.merged){extRebar=v;break;}}
function addRebarLink(l){if(!l||!Array.isArray(l.overlay))return;l.overlay=l.overlay.filter(id=>D.byId.has(id));l.concrete=(l.concrete||[]).filter(id=>D.byId.has(id));if(!l.overlay.length)return;rebarLinks.push(l);for(const id of [...l.concrete,...l.overlay])if(!rebarLinkBy.has(id))rebarLinkBy.set(id,l);}
for(const b of muRebarData?.bodies||[]){const ov=muRebarIds.filter(id=>D.byId.get(id).muRebar.mu===b.mu),lg=muRebarData.nodes_legend||{};
 addRebarLink({concrete:[b.old_render_id].filter(Boolean),title:(muRebarData.section||'Армирование')+' '+b.mu,overlay:ov,open:b.renderId,source:'mu_rebar',
  rows:[[rbSheetKey(),b.sheet?(b.sheet+(b.pdf_page?' · стр. PDF '+b.pdf_page:'')):null],['Каркасы',b.kr],['Стержни',b.rods],['Тел в модели',b.bars_total]].filter(r=>r[1]!=null&&r[1]!==''),
  missing:lg.mesh?.[b.mu]||null});}
for(const l of extRebar?.links||[])addRebarLink({...l,source:l.source||'rebar_links'});
const noRebar=new Map((extRebar?.no_rebar||[]).map(x=>typeof x==='string'?[x,extRebar.note||'']:[x.id,x.reason||'']));
window.ATLAS_REBAR_LINKS={merged:true,links:rebarLinks,no_rebar:[...noRebar].map(([id,reason])=>({id,reason})),no_rebar_reason:Object.fromEntries(noRebar),no_rebar_note:extRebar?.no_rebar_note||'',note:extRebar?.note||RB('links_note','Связи бетон → армирование')+'.'};
let rebarLinksState=extRebar?'ready':'idle';
const atlasEmit=(n,d)=>document.dispatchEvent(new CustomEvent(n,{detail:d}));let readyWaiters=[];function readyFlush(r,onlyCancel){const w=readyWaiters;readyWaiters=[];for(const x of w){if(onlyCancel&&!x.c)readyWaiters.push(x);else x.r(r);}}
function mergeRebarExt(x){if(!x)return;for(const l of x.links||[])addRebarLink({...l,source:l.source||'rebar_links'});for(const n of x.no_rebar||[]){const k=typeof n==='string'?n:n.id;if(!noRebar.has(k))noRebar.set(k,typeof n==='string'?(x.note||''):(n.reason||''));}
 const L=window.ATLAS_REBAR_LINKS;L.no_rebar=[...noRebar].map(([id,reason])=>({id,reason}));L.no_rebar_reason=Object.fromEntries(noRebar);L.no_rebar_note=x.no_rebar_note||L.no_rebar_note;L.note=x.note||L.note;L.source=x.source;}
async function loadRebarLinks(){if(rebarLinksState!=='idle')return;if(!REBAR_LAZY){rebarLinksState='missing';atlasEmit('atlas:rebarlinksstep',{step:'missing',links:rebarLinks.length});return;}rebarLinksState='loading';atlasEmit('atlas:rebarlinksstep',{step:'loading',links:rebarLinks.length});await loadRebarOD();atlasEmit('atlas:rebarlinksstep',{step:'od',links:rebarLinks.length});rebarLazy().then(async L=>{try{const x=L.links;if(!x){rebarLinksState='missing';atlasEmit('atlas:rebarlinksstep',{step:'missing',links:rebarLinks.length});return;}mergeRebarExt(x);rebarLinksState='ready';
  atlasEmit('atlas:rebarlinksstep',{step:'ready',links:rebarLinks.length});document.dispatchEvent(new CustomEvent('atlas:rebarlinks',{detail:{step:'ready',links:rebarLinks.length}}));if(selection&&D.byId.get(selection)?.role==='album_world'&&rebarLinkBy.has(selection))select(selection,false);}catch(e){rebarLinksState='error';atlasEmit('atlas:rebarlinksstep',{step:'error',links:rebarLinks.length});console.warn('Связи армирования: не прочитаны',e);}});}
function rebarLinkOf(id){const l=rebarLinkBy.get(id);if(l)return l;if(noRebar.has(id))return {no_rebar:true,id,reason:noRebar.get(id)};return null;}
const isMuRebarScope=s=>s===REBAR_SCOPE&&!!D.albumScopes[REBAR_SCOPE],muScopeGhost=o=>!!o&&scope===REBAR_SCOPE&&(muEnvelope.has(o.renderId)||muContext.has(o.renderId)),muGhost=o=>!!o&&(muScopeGhost(o)||overlayConcrete.has(o.renderId)||overlayCover.has(o.renderId)),muGhostAlpha=o=>overlayConcrete.has(o.renderId)?(overlayConcA.get(o.renderId)??overlayAlpha):overlayCover.has(o.renderId)?(overlayCoverA.get(o.renderId)??coverAlpha):muContext.has(o.renderId)?.45:.16,
 muRebarCount=()=>scene.filter(o=>!muEnvelope.has(o.renderId)&&!muContext.has(o.renderId)).length,muRebarBodies=()=>scene.filter(o=>o.kind==='mu_rebar').length;
/* V11.2 (задача I): карта прежних id (metadata.idAliases: снятые тела → тело-преемник) и число действующих тел «Всё здание» по данным. */
const idAlias=x=>(D.idAliases&&x&&D.idAliases[x])||x,nBuilding=(D.albumScopes.BUILDING||[]).filter(id=>D.byId.has(id)).length,nBuildingText=nBuilding.toLocaleString('ru-RU').replace(/\s/g,' ');
const packagesWord=n=>n%10===1&&n%100!==11?'пакет':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'пакета':'пакетов',isPlacedScope=s=>typeof s==='string'&&s.startsWith('PLACED:')&&!!D.albumScopes[s],placedGroupFor=s=>placedGroupList.find(g=>'PLACED:'+g.id===s);
// Pick IDs survive deduplication; array positions do not. Never renumber project IDs.
const byPickId=new Map(D.objects.map(o=>[o.pickId,o]));
const SRD=dsGlobal('source_recovery'),recovery=window.AtlasSourceRecovery&&SRD?window.AtlasSourceRecovery.create(SRD,D.albumSources):{sources:D.albumSources,links:o=>o.sourceKeys||[],note:o=>o.sourceKeys?.length||!DS('source_recovery').length?'':'Не удалось загрузить дополнительные связи с чертежами. Обновите страницу.'};
const albumSources=recovery.sources;
const albumLinks=o=>recovery.links(o);
const gl=['canvas','canvas-legacy'].includes(new URLSearchParams(location.search).get('renderer'))?null:canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'}),ctx2=gl?null:canvas.getContext('2d');if(!gl&&!ctx2){$('error').style.display='block';$('error').textContent='Браузер не предоставил графический контекст. Геометрия приложена в GLB.';return;}
let scope='BUILDING',scene=[],visible=[],selection=null,hidden=new VSet(),isolated=false,az=1.1,el=.43,center=[0,0,0],scale=10,radius=10,queued=false,frame=0,drawMs=0,gesture=null,disposed=false;const pointers=new Map(),cache=new Map(),saved=new Map();
{const c=AP&&AP.camera,fin=Number.isFinite,ok=c&&Array.isArray(c.center)&&c.center.length===3&&c.center.every(fin)&&fin(c.scale)&&c.scale>0;if(ok){center=c.center.slice();scale=c.scale;if(fin(c.az))az=c.az;if(fin(c.el))el=c.el;}else{let b=D.albumHierarchy&&Array.isArray(D.albumHierarchy.physicalBounds)?D.albumHierarchy.physicalBounds:null;if(!b&&AP&&AP.axes){const xs=(AP.axes.x||[]).map(a=>+a.pos_m).filter(fin),ys=(AP.axes.y||[]).map(a=>+a.pos_m).filter(fin);if(xs.length&&ys.length)b=[[Math.min(...xs),Math.min(...ys),0],[Math.max(...xs),Math.max(...ys),0]];}if(b){center=[0,1,2].map(k=>(b[0][k]+b[1][k])/2);const d=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1],b[1][2]-b[0][2]);scale=Math.max(1,d*.55);radius=Math.max(1,d/2);}}}
let reviewPackage=RVR()?.default_package??mu23Pkg??worldReviewData?.review?.[0]?.package_no??0;const RC=RVC()||{},reviewControls=document.createElement('div');reviewControls.id=RC.dom_id||'atlasRevisionControls';if(RC.style)reviewControls.style.cssText=RC.style;
const reviewSelect=document.createElement('select');reviewSelect.id=RC.package_select?.dom_id||'atlasRevisionPackage';for(const r of worldReviewData?.review||[])reviewSelect.add(new Option(rbFill(RC.package_select?.option_label||'{package_no}',r),r.package_no));reviewSelect.value=String(reviewPackage);
const reviewOld=document.createElement('input');reviewOld.type='checkbox';reviewOld.checked=RC.show_old?.checked!==false;reviewOld.id=RC.show_old?.dom_id||'atlasRevisionOld';const reviewOldLabel=document.createElement('label');reviewOldLabel.append(reviewOld,document.createTextNode(RC.show_old?.label??' Показать старые тела'));
const rvHas={mu23:!!(worldReviewData?.mu23&&mu23Id),slabs:!!(worldReviewData?.slabs||[]).length},rvBtn=t=>{const sp=rvSw(t),b=document.createElement('button');b.type='button';b.id=sp?.dom_id||'atlasRevision_'+t;b.textContent=rvLabel(sp,false);return b;};
const muSwitchButton=rvBtn('mu23'),slabSwitchButton=rvBtn('slabs');
const muGroupSelect=document.createElement('select');muGroupSelect.id=RC.group_select?.dom_id||'atlasRevisionGroup';if(RC.group_select?.aria_label)muGroupSelect.setAttribute('aria-label',RC.group_select.aria_label);for(const g of revisionGroups)muGroupSelect.add(new Option(rbFill(RC.group_select?.option_label||'{old_render_id_tail}',Object.assign({},g,{old_render_id_tail:String(g.old_render_id).split('::').pop()})),g.old_render_id));const muGroupButton=document.createElement('button');muGroupButton.type='button';muGroupButton.id=RC.group_button?.dom_id||'atlasRevisionGroupSwitch';muGroupButton.textContent=rvLabel(RC.group_button,false);
if(worldReviewData){$('scopePicker').add(new Option(RVR()?.scope_label||'Проверочный слой','WORLD_REVIEW'));if(RVC()){if(RC.title)reviewControls.append(document.createTextNode(RC.title));if(RC.open_button){const openReview=document.createElement('button');openReview.type='button';openReview.textContent=RC.open_button.label||'';openReview.onclick=()=>setScope('WORLD_REVIEW');reviewControls.append(openReview);}if(RC.package_select&&(worldReviewData.review||[]).length){if(RC.package_select.aria_label)reviewSelect.setAttribute('aria-label',RC.package_select.aria_label);reviewControls.append(reviewSelect);}if(RC.show_old)reviewControls.append(reviewOldLabel);for(const sp of RC.switches||[])if(sp&&rvHas[sp.target])reviewControls.append(sp.target==='mu23'?muSwitchButton:slabSwitchButton);if(RC.group_select&&revisionGroups.length){reviewControls.append(muGroupSelect);if(RC.group_button)reviewControls.append(muGroupButton);}$('left').insertBefore(reviewControls,(e=>e&&e.parentNode===$('left')?e:null)(document.getElementById('studyNavigation')));}}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const z=Math.hypot(...a);return z>1e-20?a.map(x=>x/z):[0,0,1]},mat=a=>a[0].map((_,i)=>a.map(r=>r[i])).flat();
const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
let optimizer=gl?new GraphicsOptimizer(gl):null,program,loc,ap,an,ac,aid,lineProgram,lineLoc,lineP,lineID,program2,loc2,ap2,ac2,ak2,lineProgram2,lineLoc2,lineP2,lineK2,an2=-1;
let sceneVersion=0,readyVersion=-1,sceneErrVer=-1,sceneErrMsg='',loadGeneration=0,quality='auto',interacting=false,idleTimer=0;
const V=window.AtlasViewSettings,S=()=>V.state(),r23Culler=new FrustumCuller();quality=S().quality;let r23BoxRef=null,r23Box=null,hideUndo=[];const r23MaxDimension=gl?Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE)):8192;
function compile(v,f){function shader(t,s){const a=gl.createShader(t);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a;}const p=gl.createProgram(),a=shader(gl.VERTEX_SHADER,v),b=shader(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);gl.deleteShader(a);gl.deleteShader(b);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
/* 1.1 G2: полный вариант основной программы — те же номера атрибутов, что у прежней (одни указатели вершин на обе) */
let P2L=null,P2F=null;function gfxCompileAttr(v,f,binds){function sh(t,src){const a=gl.createShader(t);gl.shaderSource(a,src);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a;}const p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,v),b=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);for(const [n,i] of Object.entries(binds))if(i>=0)gl.bindAttribLocation(p,i,n);gl.linkProgram(p);gl.deleteShader(a);gl.deleteShader(b);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));for(const [n,i] of Object.entries(binds))if(i>=0&&gl.getAttribLocation(p,n)!==i&&gl.getAttribLocation(p,n)>=0)throw Error('attrib '+n);return p;}
function gfxSelectProgram(materials){if(!P2L)return;const want=materials&&P2M?P2M:P2F&&GFX.eff==='high'&&(GFXE.ao||GFXE.shadows)?P2F:P2L;   /* G4: материалы — своя программа; без них — прежние */if(program2!==want.p){program2=want.p;loc2=want.loc;}}
/* 1.1 G4: шейдер материалов (полный R1.7 + материалы и дымка) — компилируется лениво, только когда «Материалы и фон» нужны (после первых кадров, «Высокое»); до этого — прежние программы */
const ATLAS_FULL_VERTEX=`attribute vec3 aP;attribute vec4 aC;attribute vec4 aK;attribute vec3 aN;varying vec3 vN;uniform mat4 uLVP;varying vec4 vL;uniform mat4 uVP;uniform float uZR;uniform float uSelected;varying vec3 point;varying vec4 color;varying float objectId;uniform float uZB;varying float vZ0;void main(){point=aP;vN=aN;vL=uLVP*vec4(aP,1.);color=aC;objectId=floor(aK.r*255.+.5)+floor(aK.g*255.+.5)*256.+floor(aK.b*255.+.5)*65536.;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=(abs(objectId-uSelected)<.5?15.:floor(aK.a*255.+.5))*uZR;vZ0=gl_Position.z/gl_Position.w;gl_Position.z+=uZB*gl_Position.w;}`,ATLAS_MATERIAL_FRAGMENT=`#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec3 uCutLo;uniform vec3 uCutHi;uniform float uSmooth;varying vec3 vN;uniform sampler2D uAO;uniform vec2 uAOInv;uniform float uAOOn;uniform float uPick;uniform float uZB;varying float vZ0;uniform float uSelected;uniform vec3 uSelColor;uniform float uAlpha;uniform vec4 uTint;uniform float uLighting;uniform vec3 uEye;uniform vec3 uLow;uniform vec3 uHigh;varying vec3 point;varying vec4 color;varying float objectId;uniform sampler2D uMat;uniform vec2 uMatW;uniform float uMatOn;uniform float uFogK;uniform float uFogE;uniform vec3 uFogCol;uniform sampler2D uSh;uniform float uShOn;uniform vec2 uShTexel;uniform float uShPCF;uniform float uShBias;uniform float uShDT;varying vec4 vL;float shD(vec2 uv){vec4 e=texture2D(uSh,uv);return uShDT>.5?e.r:dot(e,vec4(1.,1./255.,1./65025.,1./16581375.));}float shadowF(vec3 n,vec3 key){vec3 q=vL.xyz/vL.w*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;float nd=clamp(dot(n,key),0.,1.);float b=uShBias*(1.+2.*sqrt(1.-nd*nd)/max(nd,.15));float z=q.z-b;if(uShPCF<.5)return step(z,shD(q.xy));float s=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++)s+=step(z,shD(q.xy+vec2(float(i)-1.,float(j)-1.)*uShTexel));return s/9.;}void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;if(uZB!=0.&&abs(vZ0)>1.)discard;if(uPick>.5){float id=floor(objectId+.5);gl_FragColor=vec4(mod(id,256.),mod(floor(id/256.),256.),floor(id/65536.),255.)/255.;return;}vec3 cr=cross(dFdx(point),dFdy(point));float cl=length(cr);vec3 n=cl>0.?cr/cl:vec3(0.,0.,1.);if(uSmooth>.5){float sl=length(vN);if(sl>.5){vec3 sn=vN/sl;n=dot(sn,n)<0.?-sn:sn;}}vec3 key=normalize(vec3(.35,-.45,.82));vec3 fill=normalize(vec3(-.5,.6,.35));float hemi=.40+.08*n.z;float shv=1.;if(uShOn>.5&&abs(objectId-uSelected)>=.1&&uTint.a<.5)shv=1.-.85*(1.-shadowF(n,key));float diffuse=.49*max(dot(n,key),0.)*shv+.18*max(dot(n,fill),0.);vec3 h=normalize(key+uEye);vec4 mp=vec4(.12,.4375,.5,1.);if(uMatOn>.5){float mid=floor(objectId+.5);mp=texture2D(uMat,vec2((mod(mid,uMatW.x)+.5)/uMatW.x,(floor(mid/uMatW.x)+.5)/uMatW.y));}float gloss=mp.r*pow(max(dot(n,h),0.),max(mp.g*64.,1.))*shv;diffuse*=mp.b*2.;float glossM=uMatOn;vec3 c=uTint.a>.5?uTint.rgb:color.rgb;bool selected=abs(objectId-uSelected)<.1;if(selected)c=uSelColor;float ao=1.;if(uAOOn>.5&&!selected&&uTint.a<.5)ao=texture2D(uAO,gl_FragCoord.xy*uAOInv).r;if(uLighting>.5){c=glossM>.5&&!selected?clamp(c*(hemi*ao+diffuse*(.15+.85*ao)),0.,1.):c*(selected?max(.75,hemi+diffuse):hemi*ao+diffuse*(.15+.85*ao));c+=glossM>.5&&!selected?gloss*ao*(1.-c):vec3(gloss*ao);}if(uFogK>0.&&!selected&&uTint.a<.5)c=mix(c,uFogCol,uFogK*smoothstep(0.,uFogE,vZ0));vec3 cdl=point-uCutLo,cdh=uCutHi-point;vec3 cfw=max(fwidth(point),vec3(1e-7));vec3 cpx=min(cdl,cdh)/cfw;float cut=min(min(cpx.x,cpx.y),cpx.z);if(cut<2.)c=mix(c,vec3(.12,.16,.2),1.-smoothstep(.75,1.75,cut));gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);}`,ATLAS_MATERIAL_UNIFORMS=['uCutLo','uCutHi','uMat','uMatW','uMatOn','uFogK','uFogE','uFogCol','uLVP','uSh','uShOn','uShTexel','uShPCF','uShBias','uShDT','uAO','uAOInv','uAOOn','uSmooth','uZR','uVP','uPick','uSelected','uEye','uLow','uHigh','uAlpha','uLighting','uTint','uSelColor','uZB'];
let P2M=null,matBuildFailed=false;function gfxPrepareMaterials(){if(P2M||matBuildFailed||!P2L)return;try{const p=gfxCompileAttr(ATLAS_FULL_VERTEX,ATLAS_MATERIAL_FRAGMENT,{aP:ap2,aC:ac2,aK:ak2,aN:an2}),loc=Object.fromEntries(ATLAS_MATERIAL_UNIFORMS.map(k=>[k,gl.getUniformLocation(p,k)]));gl.useProgram(p);gl.uniform1i(loc.uAO,1);gl.uniform1f(loc.uAOOn,0);gl.uniform1i(loc.uSh,3);gl.uniform1f(loc.uShOn,0);gl.uniformMatrix4fv(loc.uLVP,false,identity);gl.uniform1i(loc.uMat,4);gl.uniform1f(loc.uMatOn,0);gl.uniform1f(loc.uFogK,0);P2M={p,loc};}catch(e){matBuildFailed=true;console.warn('Atlas G4: материалы недоступны',e&&e.message);}}
function init(){
 program=compile(`attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;attribute float aId;uniform mat4 uVP;varying vec3 normal;varying vec3 point;varying vec4 color;varying float objectId;uniform float uZB;varying float vZ0;void main(){normal=aN;point=aP;color=aC;objectId=aId;gl_Position=uVP*vec4(aP,1.);vZ0=gl_Position.z/gl_Position.w;gl_Position.z+=uZB*gl_Position.w;}`,`precision highp float;uniform float uPick;uniform float uZB;varying float vZ0;uniform float uSelected;uniform vec3 uSelColor;uniform float uAlpha;uniform vec4 uTint;uniform float uLighting;uniform vec3 uEye;uniform vec3 uLow;uniform vec3 uHigh;varying vec3 normal;varying vec3 point;varying vec4 color;varying float objectId;void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;if(uZB!=0.&&abs(vZ0)>1.)discard;if(uPick>.5){float id=floor(objectId+.5);gl_FragColor=vec4(mod(id,256.),mod(floor(id/256.),256.),floor(id/65536.),255.)/255.;return;}vec3 n=normalize(normal);if(!gl_FrontFacing)n=-n;vec3 key=normalize(vec3(.35,-.45,.82));vec3 fill=normalize(vec3(-.5,.6,.35));float hemi=.40+.08*n.z;float diffuse=.49*max(dot(n,key),0.)+.18*max(dot(n,fill),0.);vec3 h=normalize(key+uEye);float gloss=.12*pow(max(dot(n,h),0.),28.);vec3 c=uTint.a>.5?uTint.rgb:color.rgb;bool selected=abs(objectId-uSelected)<.1;if(selected)c=uSelColor;if(uLighting>.5)c=c*(selected?max(.75,hemi+diffuse):hemi+diffuse)+gloss;gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);}`);
 loc=Object.fromEntries(['uVP','uPick','uSelected','uEye','uLow','uHigh','uAlpha','uLighting','uTint','uSelColor','uZB'].map(s=>[s,gl.getUniformLocation(program,s)]));ap=gl.getAttribLocation(program,'aP');an=gl.getAttribLocation(program,'aN');ac=gl.getAttribLocation(program,'aC');aid=gl.getAttribLocation(program,'aId');
 lineProgram=compile(`attribute vec3 aP;attribute float aId;uniform mat4 uVP;uniform float uLB;uniform vec2 uOff;varying vec3 point;varying float id;void main(){point=aP;id=aId;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=uLB;gl_Position.xy+=uOff*gl_Position.w;}`,`precision highp float;uniform vec3 uLow;uniform vec3 uHigh;uniform float uSelected;uniform vec4 uEdge;uniform vec4 uSelEdge;uniform float uHover;uniform vec4 uHovEdge;varying vec3 point;varying float id;void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;gl_FragColor=abs(id-uSelected)<.1?uSelEdge:abs(id-uHover)<.1?uHovEdge:uEdge;}`);
 lineLoc=Object.fromEntries(['uVP','uLow','uHigh','uSelected','uEdge','uSelEdge','uHover','uHovEdge','uLB','uOff'].map(s=>[s,gl.getUniformLocation(lineProgram,s)]));lineP=gl.getAttribLocation(lineProgram,'aP');lineID=gl.getAttribLocation(lineProgram,'aId');
 /* V11: режим «нормали в шейдере» — плоская нормаль по производным позиции (тот же свет, что у нормали грани, обращённой к зрителю). */
 if(optimizer.derivCapable){
  program2=compile(`attribute vec3 aP;attribute vec4 aC;attribute vec4 aK;attribute vec3 aN;varying vec3 vN;uniform mat4 uVP;uniform float uZR;uniform float uSelected;varying vec3 point;varying vec4 color;varying float objectId;uniform float uZB;varying float vZ0;void main(){point=aP;vN=aN;color=aC;objectId=floor(aK.r*255.+.5)+floor(aK.g*255.+.5)*256.+floor(aK.b*255.+.5)*65536.;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=(abs(objectId-uSelected)<.5?15.:floor(aK.a*255.+.5))*uZR;vZ0=gl_Position.z/gl_Position.w;gl_Position.z+=uZB*gl_Position.w;}`,`#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec3 uCutLo;uniform vec3 uCutHi;uniform float uSmooth;varying vec3 vN;uniform float uPick;uniform float uZB;varying float vZ0;uniform float uSelected;uniform vec3 uSelColor;uniform float uAlpha;uniform vec4 uTint;uniform float uLighting;uniform vec3 uEye;uniform vec3 uLow;uniform vec3 uHigh;varying vec3 point;varying vec4 color;varying float objectId;void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;if(uZB!=0.&&abs(vZ0)>1.)discard;if(uPick>.5){float id=floor(objectId+.5);gl_FragColor=vec4(mod(id,256.),mod(floor(id/256.),256.),floor(id/65536.),255.)/255.;return;}vec3 cr=cross(dFdx(point),dFdy(point));float cl=length(cr);vec3 n=cl>0.?cr/cl:vec3(0.,0.,1.);if(uSmooth>.5){float sl=length(vN);if(sl>.5){vec3 sn=vN/sl;n=dot(sn,n)<0.?-sn:sn;}}vec3 key=normalize(vec3(.35,-.45,.82));vec3 fill=normalize(vec3(-.5,.6,.35));float hemi=.40+.08*n.z;float diffuse=.49*max(dot(n,key),0.)+.18*max(dot(n,fill),0.);vec3 h=normalize(key+uEye);float gloss=.12*pow(max(dot(n,h),0.),28.);vec3 c=uTint.a>.5?uTint.rgb:color.rgb;bool selected=abs(objectId-uSelected)<.1;if(selected)c=uSelColor;if(uLighting>.5)c=c*(selected?max(.75,hemi+diffuse):hemi+diffuse)+gloss;vec3 cdl=point-uCutLo,cdh=uCutHi-point;vec3 cfw=max(fwidth(point),vec3(1e-7));vec3 cpx=min(cdl,cdh)/cfw;float cut=min(min(cpx.x,cpx.y),cpx.z);if(cut<2.)c=mix(c,vec3(.12,.16,.2),1.-smoothstep(.75,1.75,cut));gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);}`);
  loc2=Object.fromEntries(['uCutLo','uCutHi','uLVP','uSh','uShOn','uShTexel','uShPCF','uShBias','uShDT','uAO','uAOInv','uAOOn','uSmooth','uZR','uVP','uPick','uSelected','uEye','uLow','uHigh','uAlpha','uLighting','uTint','uSelColor','uZB'].map(k=>[k,gl.getUniformLocation(program2,k)]));ap2=gl.getAttribLocation(program2,'aP');ac2=gl.getAttribLocation(program2,'aC');ak2=gl.getAttribLocation(program2,'aK');an2=gl.getAttribLocation(program2,'aN');P2L={p:program2,loc:loc2};P2F=null;P2M=null;matBuildFailed=false;try{const pf=gfxCompileAttr(`attribute vec3 aP;attribute vec4 aC;attribute vec4 aK;attribute vec3 aN;varying vec3 vN;uniform mat4 uLVP;varying vec4 vL;uniform mat4 uVP;uniform float uZR;uniform float uSelected;varying vec3 point;varying vec4 color;varying float objectId;uniform float uZB;varying float vZ0;void main(){point=aP;vN=aN;vL=uLVP*vec4(aP,1.);color=aC;objectId=floor(aK.r*255.+.5)+floor(aK.g*255.+.5)*256.+floor(aK.b*255.+.5)*65536.;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=(abs(objectId-uSelected)<.5?15.:floor(aK.a*255.+.5))*uZR;vZ0=gl_Position.z/gl_Position.w;gl_Position.z+=uZB*gl_Position.w;}`,`#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec3 uCutLo;uniform vec3 uCutHi;uniform float uSmooth;varying vec3 vN;uniform sampler2D uAO;uniform vec2 uAOInv;uniform float uAOOn;uniform float uPick;uniform float uZB;varying float vZ0;uniform float uSelected;uniform vec3 uSelColor;uniform float uAlpha;uniform vec4 uTint;uniform float uLighting;uniform vec3 uEye;uniform vec3 uLow;uniform vec3 uHigh;varying vec3 point;varying vec4 color;varying float objectId;uniform sampler2D uSh;uniform float uShOn;uniform vec2 uShTexel;uniform float uShPCF;uniform float uShBias;uniform float uShDT;varying vec4 vL;float shD(vec2 uv){vec4 e=texture2D(uSh,uv);return uShDT>.5?e.r:dot(e,vec4(1.,1./255.,1./65025.,1./16581375.));}float shadowF(vec3 n,vec3 key){vec3 q=vL.xyz/vL.w*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;float nd=clamp(dot(n,key),0.,1.);float b=uShBias*(1.+2.*sqrt(1.-nd*nd)/max(nd,.15));float z=q.z-b;if(uShPCF<.5)return step(z,shD(q.xy));float s=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++)s+=step(z,shD(q.xy+vec2(float(i)-1.,float(j)-1.)*uShTexel));return s/9.;}void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;if(uZB!=0.&&abs(vZ0)>1.)discard;if(uPick>.5){float id=floor(objectId+.5);gl_FragColor=vec4(mod(id,256.),mod(floor(id/256.),256.),floor(id/65536.),255.)/255.;return;}vec3 cr=cross(dFdx(point),dFdy(point));float cl=length(cr);vec3 n=cl>0.?cr/cl:vec3(0.,0.,1.);if(uSmooth>.5){float sl=length(vN);if(sl>.5){vec3 sn=vN/sl;n=dot(sn,n)<0.?-sn:sn;}}vec3 key=normalize(vec3(.35,-.45,.82));vec3 fill=normalize(vec3(-.5,.6,.35));float hemi=.40+.08*n.z;float shv=1.;if(uShOn>.5&&abs(objectId-uSelected)>=.1&&uTint.a<.5)shv=1.-.85*(1.-shadowF(n,key));float diffuse=.49*max(dot(n,key),0.)*shv+.18*max(dot(n,fill),0.);vec3 h=normalize(key+uEye);float gloss=.12*pow(max(dot(n,h),0.),28.)*shv;vec3 c=uTint.a>.5?uTint.rgb:color.rgb;bool selected=abs(objectId-uSelected)<.1;if(selected)c=uSelColor;float ao=1.;if(uAOOn>.5&&!selected&&uTint.a<.5)ao=texture2D(uAO,gl_FragCoord.xy*uAOInv).r;if(uLighting>.5)c=c*(selected?max(.75,hemi+diffuse):hemi*ao+diffuse*(.15+.85*ao))+gloss*ao;vec3 cdl=point-uCutLo,cdh=uCutHi-point;vec3 cfw=max(fwidth(point),vec3(1e-7));vec3 cpx=min(cdl,cdh)/cfw;float cut=min(min(cpx.x,cpx.y),cpx.z);if(cut<2.)c=mix(c,vec3(.12,.16,.2),1.-smoothstep(.75,1.75,cut));gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);}`,{aP:ap2,aC:ac2,aK:ak2,aN:an2});P2F={p:pf,loc:Object.fromEntries(['uCutLo','uCutHi','uLVP','uSh','uShOn','uShTexel','uShPCF','uShBias','uShDT','uAO','uAOInv','uAOOn','uSmooth','uZR','uVP','uPick','uSelected','uEye','uLow','uHigh','uAlpha','uLighting','uTint','uSelColor','uZB'].map(k=>[k,gl.getUniformLocation(pf,k)]))};gl.useProgram(pf);gl.uniform1i(P2F.loc.uAO,1);gl.uniform1f(P2F.loc.uAOOn,0);gl.uniform1i(P2F.loc.uSh,3);gl.uniform1f(P2F.loc.uShOn,0);gl.uniformMatrix4fv(P2F.loc.uLVP,false,identity);}catch(e){P2F=null;console.warn('Atlas G2: эффекты недоступны',e&&e.message);}
  lineProgram2=compile(`attribute vec3 aP;attribute vec4 aK;uniform mat4 uVP;uniform float uLB;uniform float uZR;uniform float uSelected;uniform vec2 uOff;varying vec3 point;varying float id;void main(){point=aP;id=floor(aK.r*255.+.5)+floor(aK.g*255.+.5)*256.+floor(aK.b*255.+.5)*65536.;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=uLB+(abs(id-uSelected)<.5?15.:floor(aK.a*255.+.5))*uZR;gl_Position.xy+=uOff*gl_Position.w;}`,`precision highp float;uniform vec3 uLow;uniform vec3 uHigh;uniform float uSelected;uniform vec4 uEdge;uniform vec4 uSelEdge;uniform float uHover;uniform vec4 uHovEdge;varying vec3 point;varying float id;void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;gl_FragColor=abs(id-uSelected)<.1?uSelEdge:abs(id-uHover)<.1?uHovEdge:uEdge;}`);
  lineLoc2=Object.fromEntries(['uZR','uVP','uLow','uHigh','uSelected','uEdge','uSelEdge','uHover','uHovEdge','uLB','uOff'].map(k=>[k,gl.getUniformLocation(lineProgram2,k)]));lineP2=gl.getAttribLocation(lineProgram2,'aP');lineK2=gl.getAttribLocation(lineProgram2,'aK');
 }
}
if(gl)init();
/* 1.1 G: профиль качества «Высокое» / «Экономное» и FXAA.
   Выбор — 'auto' | 'high' | 'eco' в localStorage (atlas:global:gfx_profile, try/catch); 'auto': телефон, сенсорный экран без мыши,
   узкий экран, ≤ 2 ГБ памяти или < 4 ядер — «Экономное», иначе «Высокое». ?gfx=high|eco — на один запуск, не запоминается.
   «Высокое»: при качестве «Авто» — до 2× плотности пикселей (бюджет 8,3 Мп, на узком экране 4 Мп); FXAA — только если у контекста нет MSAA
   (?aa=fxaa — принудительно, ?aa=off — выключить). «Экономное»: не больше 1,5×, бюджет 3 Мп, без дополнительных проходов.
   Гладкое освещение — в обоих профилях (?smooth=0 — плоско, для сравнения). Canvas — не больше 1,5× (растр на процессоре). */
const GFX=(()=>{const qs=new URLSearchParams(location.search),SH=window.AtlasShell,key=SH&&typeof SH.globalKey==='function'?SH.globalKey('gfx_profile'):'atlas:global:gfx_profile',ok=v=>v==='auto'||v==='high'||v==='eco';
 let choice='auto',once=null;try{const v=localStorage.getItem(key);if(ok(v))choice=v;}catch(e){}if(qs.get('gfx')==='high'||qs.get('gfx')==='eco')once=qs.get('gfx');
 function detect(){try{const ua=navigator.userAgent||'',mob=/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua)||!!(navigator.userAgentData&&navigator.userAgentData.mobile),touchOnly=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches,small=Math.min(screen.width||1e4,screen.height||1e4)<=600,mem=navigator.deviceMemory,cores=navigator.hardwareConcurrency;
  if(mob||touchOnly||small)return 'eco';if((mem&&mem<4)||(cores&&cores<4))return 'eco';return 'high';}catch(e){return 'high';}}
 const auto=detect();
 return {key,auto,smooth:window.ATLAS_SMOOTH===true,aa:qs.get('aa')||'',get choice(){return once||choice;},get eff(){const c=once||choice;return c==='auto'?auto:c;},
  set(v){if(!ok(v))return false;choice=v;once=null;try{localStorage.setItem(key,v);}catch(e){}return true;}};})();
const GFX_MSAA=gl?(gl.getParameter(gl.SAMPLES)|0):0;let gfxFx=null,gfxFxProg=null,gfxFxLoc=null,gfxFxA=-1,gfxFxBuf=null;
function gfxFxaaOn(){return !!gl&&GFX.aa!=='off'&&(GFX.aa==='fxaa'||(GFX.eff==='high'&&GFX_MSAA===0));}
function gfxFxFree(){if(!gfxFx)return;try{gl.deleteFramebuffer(gfxFx.fbo);gl.deleteTexture(gfxFx.tex);gl.deleteRenderbuffer(gfxFx.depth);}catch(e){}gfxFx=null;}
function gfxFxTarget(w,h){if(gfxFx&&gfxFx.w===w&&gfxFx.h===h&&gl.isFramebuffer(gfxFx.fbo))return gfxFx;gfxFxFree();
 try{if(!gfxFxProg||!gl.isProgram(gfxFxProg)){gfxFxProg=compile('attribute vec2 aP;varying vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}',
   'precision mediump float;uniform sampler2D uT;uniform vec2 uR;varying vec2 vU;void main(){vec3 L=vec3(.299,.587,.114);vec3 cNW=texture2D(uT,vU+vec2(-1.,-1.)*uR).rgb,cNE=texture2D(uT,vU+vec2(1.,-1.)*uR).rgb,cSW=texture2D(uT,vU+vec2(-1.,1.)*uR).rgb,cSE=texture2D(uT,vU+vec2(1.,1.)*uR).rgb,cM=texture2D(uT,vU).rgb;float lNW=dot(cNW,L),lNE=dot(cNE,L),lSW=dot(cSW,L),lSE=dot(cSE,L),lM=dot(cM,L);float lMin=min(lM,min(min(lNW,lNE),min(lSW,lSE))),lMax=max(lM,max(max(lNW,lNE),max(lSW,lSE)));vec2 d=vec2(-((lNW+lNE)-(lSW+lSE)),(lNW+lSW)-(lNE+lSE));float rd=max((lNW+lNE+lSW+lSE)*.03125,.0078125),rc=1./(min(abs(d.x),abs(d.y))+rd);d=clamp(d*rc,-8.,8.)*uR;vec3 A=.5*(texture2D(uT,vU+d*(-1./6.)).rgb+texture2D(uT,vU+d*(1./6.)).rgb);vec3 B=A*.5+.25*(texture2D(uT,vU-d*.5).rgb+texture2D(uT,vU+d*.5).rgb);float lB=dot(B,L);gl_FragColor=vec4((lB<lMin||lB>lMax)?A:B,1.);}');
   gfxFxLoc={uT:gl.getUniformLocation(gfxFxProg,'uT'),uR:gl.getUniformLocation(gfxFxProg,'uR')};gfxFxA=gl.getAttribLocation(gfxFxProg,'aP');gfxFxBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,gfxFxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);}
  const fbo=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_STENCIL,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,depth);
  const okFb=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gfxFx={w,h,fbo,tex,depth};if(!okFb){gfxFxFree();return null;}return gfxFx;}catch(e){gfxFxFree();return null;}}
function gfxFxResolve(t){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,t.w,t.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.depthMask(false);gl.useProgram(gfxFxProg);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(gfxFxA);gl.bindBuffer(gl.ARRAY_BUFFER,gfxFxBuf);gl.vertexAttribPointer(gfxFxA,2,gl.FLOAT,false,8,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.uniform1i(gfxFxLoc.uT,0);gl.uniform2f(gfxFxLoc.uR,1/t.w,1/t.h);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(gfxFxA);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);}
function gfxResolution(w,h,dpr,moving){const q=V.resolution(w,h,dpr,moving,gl?'WebGL':'Canvas',r23MaxDimension),s=S(),P=GFX.eff;if(s.quality!=='auto'&&P!=='eco')return q;
 const mobile=matchMedia('(max-width:850px)').matches;let ratio=s.quality==='auto'?Math.min(dpr,P==='high'&&gl?2:1.5):Math.min(q.ratio,1.5);if(moving&&s.adaptive)ratio=Math.min(ratio,mobile?.85:1);
 const budget=(P==='high'?(mobile?4:8.3):3)*1e6;ratio=Math.min(ratio,Math.sqrt(budget/Math.max(1,w*h)),r23MaxDimension/Math.max(w,h));return {width:Math.max(1,Math.floor(w*ratio)),height:Math.max(1,Math.floor(h*ratio)),ratio,budget,profile:P};}
function gfxState(){return {focus:{on:typeof focOn!=='undefined'&&focOn,fragDepth:typeof FOC_FD!=='undefined'&&!!FOC_FD,ms:typeof focMs!=='undefined'?Math.round(focMs*10)/10:0},matfx:{enabled:GFXE.matfx,active:typeof matOn==='function'&&matOn()&&!!P2M,built:!!P2M,failed:matBuildFailed,classes:typeof matStats!=='undefined'?matStats:{}},program:(P2M&&program2===P2M.p)?'full+materials':(P2F&&program2===P2F.p)?'full':'lite',shadows:{enabled:GFXE.shadows,weak:typeof gfxFt!=='undefined'?Math.round(gfxFt):0,active:typeof shActive!=='undefined'&&shActive,size:shR?shR.size:0,texel:shLast?Math.round(shLast.texel*1e4)/1e4:0,renders:typeof shRenders!=='undefined'?shRenders:0,ms:typeof shMs!=='undefined'?Math.round(shMs*10)/10:0,error:typeof shErr!=='undefined'?shErr:''},ao:{enabled:GFXE.ao,active:typeof aoActive!=='undefined'&&aoActive,ms:typeof aoMs!=='undefined'?Math.round(aoMs*10)/10:0,depthTexture:typeof AO_DT!=='undefined'&&!!AO_DT,error:typeof aoErr!=='undefined'?aoErr:''},choice:GFX.choice,effective:GFX.eff,auto:GFX.auto,smooth:GFX.smooth,msaaSamples:GFX_MSAA,fxaa:gfxFxaaOn(),fxaaActive:!!gfxFx,canvas:{width:canvas.width,height:canvas.height,cssWidth:canvas.clientWidth,dpr:devicePixelRatio||1}};}
function gfxUI(){const bg=$('r23_background'),host=bg&&bg.closest('label');if(!host||$('r23_gfxProfile'))return;const l=document.createElement('label'),s=document.createElement('select');l.append(document.createTextNode('Качество картинки'));s.id='r23_gfxProfile';
 s.append(new Option('Авто — '+(GFX.auto==='high'?'высокое':'экономное'),'auto'),new Option('Высокое','high'),new Option('Экономное','eco'));s.value=GFX.choice;s.title='Высокое: чёткость до 2× и сглаживание краёв. Экономное: до 1,5×, без дополнительных проходов. Гладкое освещение — в обоих.';
 s.onchange=()=>{GFX.set(s.value);if(GFX.eff!=='high'||!gfxFxaaOn())gfxFxFree();if(GFX.eff!=='high'){aoFree();shFree();}gfxFxSync();resize();request();};l.append(s);host.after(l);
 const cb=(id,text,key,title)=>{const lb=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id=id;c.checked=GFXE[key];lb.title=title;lb.append(c,document.createTextNode(text));c.onchange=()=>{GFXE.set(key,c.checked);if(!c.checked&&key==='ao')aoFree();if(!c.checked&&key==='shadows')shFree();request();};return lb;};
 const aoL=cb('r23_gfxAO','Затенение углов','ao','Мягкое затенение углов и стыков. Только в профиле «Высокое», на неподвижном кадре.');l.after(aoL);const shL=cb('r23_gfxShadows','Тени','shadows','Тени от солнца (направление основного света). Только в профиле «Высокое».');l.after(shL);const mfL=cb('r23_gfxMat','Материалы и фон','matfx','Блеск по материалам (металл, бетон, пластик, грунт), небо-градиент и лёгкая дымка вдали. Только в профиле «Высокое».');l.after(mfL);gfxFxSync();}
function gfxFxSync(){
 const supported=!!gl&&optimizer?.mode==='deriv',available=supported&&GFX.eff==='high';
 for(const id of ['r23_gfxAO','r23_gfxShadows','r23_gfxMat']){
  const input=$(id);if(!input)continue;
  const label=input.parentNode;
  label.dataset.effectHint||=label.title;
  label.title=supported?label.dataset.effectHint:'Для этого режима отрисовки эффект недоступен.';
  input.disabled=!available;
  label.style.opacity=available?'':'.55';
 }
}
window.AtlasGfx={materials:()=>{const rules=matRules(),d=matDefault();return (D&&D.objects||[]).map(o=>[rules.length?matClassOf(o,rules,d):'default',o.renderId]);},state:gfxState,set:v=>{const r=GFX.set(v);const e=$('r23_gfxProfile');if(e)e.value=GFX.choice;if(!gfxFxaaOn())gfxFxFree();if(GFX.eff!=='high'){aoFree();shFree();}try{gfxFxSync();}catch(x){}resize();request();return r;},effect:(k,v)=>{if(v===undefined)return GFXE[k];GFXE.set(k,v);const e=$(k==='ao'?'r23_gfxAO':k==='matfx'?'r23_gfxMat':'r23_gfxShadows');if(e)e.checked=!!v;if(!v&&k==='ao')aoFree();if(!v&&k==='shadows')shFree();request();return !!v;}};
/* 1.1 G2: затенение углов (SSAO) — только профиль «Высокое», WebGL (deriv), неподвижный кадр (при движении с «Облегчать отрисовку» — без него, как контуры).
   Проход глубины и нормалей в половинном разрешении: цвет — нормаль в осях вида (rg) и глубина 16 бит (ba); при WEBGL_depth_texture глубина читается из текстуры (24 бит).
   10 выборок в полусфере по нормали (радиус — 3 % высоты кадра, 0,35…0,8 м; сила 2,4, мягкая S-кривая), поворот выборок по шуму пикселя, порог высоты препятствия 10 % радиуса (мелкий рельеф облицовки и стыки панелей не затеняются), проверка диапазона; размытие 7×7 (две оси) с учётом глубины.
   В основном проходе затенение умножает рассеянный свет (полностью) и прямой (на 85 %); выбранный и окрашенный (подсветка) элементы, стекло, контуры и фон — без затенения.
   Включается со второго кадра готовой сцены (первый кадр не ждёт). Выключатель «Затенение углов» (atlas:global:gfx_ao); ?ao=0|1 — на один запуск. */
const GFXE=(()=>{const qs=new URLSearchParams(location.search),key=k=>'atlas:global:gfx_'+k,rd=k=>{try{const v=localStorage.getItem(key(k));return v==null?null:v==='1';}catch(e){return null;}};
 const st={ao:rd('ao'),shadows:rd('shadows'),matfx:rd('matfx')};if(st.ao==null)st.ao=true;if(st.shadows==null)st.shadows=true;if(st.matfx==null)st.matfx=true;const once={};for(const k of ['ao','shadows','matfx']){const v=qs.get(k);if(v==='0'||v==='1')once[k]=v==='1';}
 return {get ao(){return 'ao' in once?once.ao:st.ao;},get shadows(){return 'shadows' in once?once.shadows:st.shadows;},get matfx(){return 'matfx' in once?once.matfx:st.matfx;},set(k,v){st[k]=!!v;delete once[k];try{localStorage.setItem(key(k),v?'1':'0');}catch(e){}}};})();
let AO_DT=gl&&!/[?&]aodt=0(?:&|$)/.test(location.search)?gl.getExtension('WEBGL_depth_texture'):null;   /* ?aodt=0 — проверка пути без расширения (глубина в RGBA) */let aoR=null,aoP=null,aoWait=-1,aoWaitVer=-1,aoActive=false,aoMs=0,aoErr='',aoBuf=null;
function aoOn(){const s=S();return !!gl&&!aoErr&&GFX.eff==='high'&&GFXE.ao&&!!optimizer&&optimizer.mode==='deriv'&&aoWait===0&&performance.now()>=aoAt&&!(interacting&&s.adaptive)&&s.mode!=='outline'&&s.lighting!=='flat';}
let aoAt=0;function aoTick(){if(!gl||readyVersion!==sceneVersion)return;if(aoWaitVer!==sceneVersion){aoWaitVer=sceneVersion;aoWait=2;}if(aoWait>0){aoWait--;if(aoWait===0){aoAt=performance.now()+400;setTimeout(request,420);}else request();}}   /* R1.6: после двух кадров — ещё 0,4 с до эффектов */   /* после смены сцены — два кадра без эффектов, затем кадр с эффектами (кадры запрашиваются сами) */
function aoFree(){if(!aoR)return;try{for(const t of [aoR.prep,aoR.a,aoR.b]){gl.deleteFramebuffer(t.fbo);gl.deleteTexture(t.tex);if(t.depth){if(t.depthTex)gl.deleteTexture(t.depth);else gl.deleteRenderbuffer(t.depth);}}}catch(e){}aoR=null;}
function aoTex(w,h,filter){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t;}
function aoTarget(w,h,filter,withDepth){const fbo=gl.createFramebuffer(),tex=aoTex(w,h,filter);let depth=null,depthTex=false;gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
 if(withDepth){if(AO_DT){depth=gl.createTexture();depthTex=true;gl.bindTexture(gl.TEXTURE_2D,depth);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);}
  else{depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);}}
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;return {fbo,tex,depth,depthTex,ok};}
function aoTargets(w,h){if(aoR&&aoR.w===w&&aoR.h===h&&gl.isFramebuffer(aoR.prep.fbo))return aoR;aoFree();
 try{const prep=aoTarget(w,h,gl.NEAREST,true),a=aoTarget(w,h,gl.LINEAR,false),b=aoTarget(w,h,gl.LINEAR,false);gl.bindFramebuffer(gl.FRAMEBUFFER,null);aoR={w,h,prep,a,b};if(!prep.ok||!a.ok||!b.ok){aoFree();aoErr='Буфер затенения недоступен';return null;}return aoR;}catch(e){gl.bindFramebuffer(gl.FRAMEBUFFER,null);aoFree();aoErr=String(e&&e.message||e);return null;}}
function aoPrograms(){if(aoP&&gl.isProgram(aoP.prep.p))return aoP;
 const loc=(p,u,a)=>({p,u:Object.fromEntries(u.map(k=>[k,gl.getUniformLocation(p,k)])),a:Object.fromEntries(a.map(k=>[k,gl.getAttribLocation(p,k)]))});
 const DEP=AO_DT?'float dep(vec2 uv){return texture2D(uDepth,uv).r;}':'float dep(vec2 uv){vec4 t=texture2D(uPrep,uv);return t.b+t.a/255.;}';
 const FSQ='attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}';
 const prep=loc(compile('attribute vec3 aP;attribute vec4 aK;attribute vec3 aN;uniform mat4 uVP;uniform float uZR;uniform float uSelected;varying vec3 point;varying vec3 vN;void main(){point=aP;vN=aN;float id=floor(aK.r*255.+.5)+floor(aK.g*255.+.5)*256.+floor(aK.b*255.+.5)*65536.;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=(abs(id-uSelected)<.5?15.:floor(aK.a*255.+.5))*uZR;}',
  '#extension GL_OES_standard_derivatives : enable\nprecision highp float;uniform vec3 uLow;uniform vec3 uHigh;uniform mat3 uRot;uniform float uSmooth;varying vec3 point;varying vec3 vN;void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;vec3 cr=cross(dFdx(point),dFdy(point));float cl=length(cr);vec3 n=cl>0.?cr/cl:vec3(0.,0.,1.);if(uSmooth>.5){float sl=length(vN);if(sl>.5){vec3 sn=vN/sl;n=dot(sn,n)<0.?-sn:sn;}}vec3 v=uRot*n;if(v.z<0.)v=-v;float d=gl_FragCoord.z*255.;gl_FragColor=vec4(v.xy*.5+.5,floor(d)/255.,fract(d));}'),['uVP','uZR','uSelected','uLow','uHigh','uRot','uSmooth'],['aP','aK','aN']);
 const ao=loc(compile(FSQ,'precision highp float;uniform sampler2D uPrep;uniform sampler2D uDepth;uniform vec2 uInv;uniform vec2 uPx;uniform float uDW;uniform float uR;uniform float uBias;uniform float uK;varying vec2 vU;'+DEP+
  'void main(){vec4 t=texture2D(uPrep,vU);float d=dep(vU);if(d>.9999){gl_FragColor=vec4(1.);return;}vec3 n=vec3(t.xy*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));vec3 P=vec3(gl_FragCoord.xy*uPx,-d*uDW);'+
  'float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2831853;vec3 rv=vec3(cos(a),sin(a),0.);vec3 tg=rv-n*dot(rv,n);tg=length(tg)>1e-4?normalize(tg):vec3(1.,0.,0.);vec3 bt=cross(n,tg);float occ=0.;'+
  'for(int i=0;i<10;i++){float fi=float(i);float r=sqrt((fi+.5)/10.);float ang=fi*2.39996;float sc=(fi+1.)/10.;sc=.12+.88*sc*sc;vec3 k=vec3(r*cos(ang),r*sin(ang),sqrt(max(.05,1.-r*r)))*sc;vec3 Q=P+(tg*k.x+bt*k.y+n*k.z)*uR;vec2 su=Q.xy/uPx*uInv;'+
  'if(su.x<0.||su.y<0.||su.x>1.||su.y>1.)continue;float sd=dep(su);if(sd>.9999)continue;float sz=-sd*uDW;float rc=smoothstep(0.,1.,uR/max(abs(P.z-sz),1e-6));occ+=(sz>=Q.z+uBias?1.:0.)*rc;}'+
  'float o=clamp(1.-uK*occ/10.,0.,1.);o=mix(o,o*o*(3.-2.*o),.5);gl_FragColor=vec4(o,o,o,1.);}'),['uPrep','uDepth','uInv','uPx','uDW','uR','uBias','uK'],['aQ']);
 const blur=loc(compile(FSQ,'precision highp float;uniform sampler2D uAOt;uniform sampler2D uPrep;uniform sampler2D uDepth;uniform vec2 uDir;uniform float uDW;uniform float uR;varying vec2 vU;'+DEP+
  'void main(){float c=dep(vU);float s=0.,w=0.;for(int i=0;i<7;i++){float fi=float(i)-3.;vec2 uv=vU+uDir*fi;float dz=abs(dep(uv)-c)*uDW;float wi=exp(-dz/max(uR*.5,1e-4))*(1.-abs(fi)/4.);s+=texture2D(uAOt,uv).r*wi;w+=wi;}float o=s/max(w,1e-4);gl_FragColor=vec4(o,o,o,1.);}'),['uAOt','uPrep','uDepth','uDir','uDW','uR'],['aQ']);
 if(!aoBuf||!gl.isBuffer(aoBuf)){aoBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,aoBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);}
 return aoP={prep,ao,blur};}
/* 1.1 G2: тени от солнца — только «Высокое», WebGL (deriv). Направленный свет совпадает с основным светом шейдера (key = (0,35; −0,45; 0,82)).
   Одна карта теней (до 2048², глубина — WEBGL_depth_texture, иначе упаковка в RGBA), PCF 3×3; при движении с «Облегчать отрисовку» — одна выборка.
   Область — габарит видимых непрозрачных тел в осях света; если в кадре меньше четверти этой области — область кадра ×1,3 (по глубине света — вся сцена,
   чтобы тени отбрасывали и тела вне кадра). Карта перерисовывается только при смене набора тел, сечения или области кадра (при движении — после остановки).
   Тени дают только непрозрачные тела (полупрозрачные, «призрачные» и опорные — нет); рельеф и все тела тени получают; выбранный и окрашенный элементы — без тени.
   При движении с «Облегчать отрисовку»: одна выборка; если кадр слабый (средний интервал > 50 мс) — тени на время движения выключаются.
   Выключатель «Тени» (atlas:global:gfx_shadows); ?shadows=0|1 — на один запуск. */
/* слабый кадр: при движении средний интервал кадров > 50 мс (< 20 кадров/с) — тени на время движения выключаются */
let gfxFt=0,gfxFtLast=0;function gfxFrameTick(){const now=performance.now();if(interacting&&gfxFtLast&&now-gfxFtLast<1000)gfxFt=gfxFt?gfxFt*.75+(now-gfxFtLast)*.25:now-gfxFtLast;else if(!interacting)gfxFt=0;gfxFtLast=now;}
function gfxWeak(){return interacting&&S().adaptive&&gfxFt>50;}
let shR=null,shP=null,shKey='',shErr='',shActive=false,shLast=null,shCK='',shScene=null,shRenders=0,shMs=0;const shIds=new WeakMap();let shIdN=0;
const shId=o=>{if(!o||typeof o!=='object')return String(o);let v=shIds.get(o);if(!v){v=++shIdN;shIds.set(o,v);}return v;};
const SH_L=(()=>{const v=[.35,-.45,.82],l=Math.hypot(v[0],v[1],v[2]);return v.map(x=>x/l);})(),SH_X=(()=>{const z=SH_L,x=[0*z[2]-1*z[1],1*z[0]-0*z[2],0];const l=Math.hypot(x[0],x[1],x[2])||1;return x.map(a=>a/l);})(),SH_Y=cross(SH_L,SH_X);
function shOn(){const s=S();return !!gl&&!shErr&&GFX.eff==='high'&&GFXE.shadows&&!!optimizer&&optimizer.mode==='deriv'&&aoWait===0&&performance.now()>=aoAt&&s.mode!=='outline'&&s.lighting!=='flat';}
function shFree(){if(!shR)return;try{gl.deleteFramebuffer(shR.fbo);gl.deleteTexture(shR.tex);if(shR.depthTex)gl.deleteTexture(shR.depth);else gl.deleteRenderbuffer(shR.depth);}catch(e){}shR=null;shKey='';shLast=null;}
function shTarget(){const N=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE)|0,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)|0);if(shR&&shR.size===N&&gl.isFramebuffer(shR.fbo))return shR;shFree();
 try{const t=aoTarget(N,N,gl.NEAREST,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(!t.ok){shErr='Буфер теней недоступен';return null;}return shR={size:N,fbo:t.fbo,tex:t.tex,depth:t.depth,depthTex:t.depthTex};}catch(e){gl.bindFramebuffer(gl.FRAMEBUFFER,null);shErr=String(e&&e.message||e);return null;}}
function shProgram(){if(shP&&gl.isProgram(shP.p))return shP;const p=compile('attribute vec3 aP;uniform mat4 uLVP;varying vec3 point;void main(){point=aP;gl_Position=uLVP*vec4(aP,1.);}',
 'precision highp float;uniform vec3 uLow;uniform vec3 uHigh;varying vec3 point;void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;'+(AO_DT?'gl_FragColor=vec4(1.);':'vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;')+'}');
 return shP={p,uLVP:gl.getUniformLocation(p,'uLVP'),uLow:gl.getUniformLocation(p,'uLow'),uHigh:gl.getUniformLocation(p,'uHigh'),aP:gl.getAttribLocation(p,'aP')};}
const shDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function shRun(visibleIds,box,cullMatrix,DS,fxT){const s=S(),ck=[shId(optimizer.ranges),shId(visibleIds),box[0].join(','),box[1].join(','),s.transparent,s.opacity,selection||''].join('|');
 if(ck!==shCK){shCK=ck;const cs=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const r of optimizer.ranges){if(!r.count||!visibleIds.has(r.id)||![0,1,2].every(k=>r.bounds[1][k]>=box[0][k]&&r.bounds[0][k]<=box[1][k]))continue;const ro=D.byId.get(r.id);if(!ro||muGhost(ro)||bodyDisplayAlpha(ro,r.alpha,false)<.999)continue;cs.push(r);
   const b0=[0,1,2].map(k=>Math.max(r.bounds[0][k],box[0][k])),b1=[0,1,2].map(k=>Math.min(r.bounds[1][k],box[1][k]));
   for(let i=0;i<8;i++){const p=[i&1?b1[0]:b0[0],i&2?b1[1]:b0[1],i&4?b1[2]:b0[2]],v=[shDot(SH_X,p),shDot(SH_Y,p),shDot(SH_L,p)];for(let k=0;k<3;k++){if(v[k]<lo[k])lo[k]=v[k];if(v[k]>hi[k])hi[k]=v[k];}}}
  cs.sort((a,b)=>a.start-b.start);shScene=cs.length?{cs,lo,hi}:null;}
 if(!shScene)return null;const {cs,lo,hi}=shScene;let x0=lo[0],x1=hi[0],y0=lo[1],y1=hi[1];
 /* область кадра в осях света */
 try{const inv=invert4(cullMatrix),zr=focusDepth>0?focusDepth:Math.max(radius*5,1),dz=Math.min(1,2*scale/zr);   /* глубина кадра — ±2 высоты кадра от центра, а не весь срез */let a=[Infinity,Infinity],b=[-Infinity,-Infinity];for(let i=0;i<8;i++){const q=[i&1?1:-1,i&2?1:-1,i&4?dz:-dz],w=[0,1,2,3].map(r=>inv[r]*q[0]+inv[4+r]*q[1]+inv[8+r]*q[2]+inv[12+r]),p=[w[0]/w[3],w[1]/w[3],w[2]/w[3]],u=[shDot(SH_X,p),shDot(SH_Y,p)];for(let k=0;k<2;k++){if(u[k]<a[k])a[k]=u[k];if(u[k]>b[k])b[k]=u[k];}}
  const ix0=Math.max(x0,a[0]),ix1=Math.min(x1,b[0]),iy0=Math.max(y0,a[1]),iy1=Math.min(y1,b[1]);
  if(ix1>ix0&&iy1>iy0&&(ix1-ix0)*(iy1-iy0)<.25*(x1-x0)*(y1-y0)){const cx=(ix0+ix1)/2,cy=(iy0+iy1)/2,hw=(ix1-ix0)*.65,hh=(iy1-iy0)*.65;x0=Math.max(x0,cx-hw);x1=Math.min(x1,cx+hw);y0=Math.max(y0,cy-hh);y1=Math.min(y1,cy+hh);}}catch(e){}
 const g=Math.max(x1-x0,y1-y0)/16||1;x0=Math.floor(x0/g)*g;y0=Math.floor(y0/g)*g;x1=Math.ceil(x1/g)*g;y1=Math.ceil(y1/g)*g;
 const key=ck+'|'+[x0,x1,y0,y1].map(v=>v.toFixed(3)).join(',');
 if(shLast&&key===shKey&&gl.isFramebuffer(shR&&shR.fbo))return shLast;
 if(shLast&&interacting&&s.adaptive&&gl.isFramebuffer(shR&&shR.fbo))return shLast;   /* при движении — прежняя карта, новая после остановки */
 const R=shTarget();let P;try{P=R&&shProgram();}catch(e){shErr=String(e&&e.message||e);}if(!R||!P)return null;const t0=performance.now();
 const pz=(hi[2]-lo[2])*.01+1e-3,z0=lo[2]-pz,z1=hi[2]+pz,hx=(x1-x0)/2,hy=(y1-y0)/2,hz=(z1-z0)/2,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;
 const M=mat([[SH_X[0]/hx,SH_X[1]/hx,SH_X[2]/hx,-cx/hx],[SH_Y[0]/hy,SH_Y[1]/hy,SH_Y[2]/hy,-cy/hy],[-SH_L[0]/hz,-SH_L[1]/hz,-SH_L[2]/hz,cz/hz],[0,0,0,1]]);
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.fbo);gl.viewport(0,0,R.size,R.size);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.colorMask(!AO_DT,!AO_DT,!AO_DT,!AO_DT);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);gl.useProgram(P.p);gl.uniformMatrix4fv(P.uLVP,false,M);gl.uniform3fv(P.uLow,box[0]);gl.uniform3fv(P.uHigh,box[1]);
 for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,optimizer.vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,optimizer.ibo);gl.enableVertexAttribArray(P.aP);gl.vertexAttribPointer(P.aP,3,gl.FLOAT,false,DS,0);
 let first=-1,count=0;const fl=()=>{if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,first*4);first=-1;count=0;};for(const r of cs){if(first>=0&&r.start===first+count)count+=r.count;else{fl();first=r.start;count=r.count;}}fl();
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.bindFramebuffer(gl.FRAMEBUFFER,fxT?fxT.fbo:null);gl.viewport(0,0,canvas.width,canvas.height);
 gl.useProgram(program2);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);for(const a of [ap2,ac2,ak2,an2].filter(a=>a>=0&&(a!==an2||DS>=24)))gl.enableVertexAttribArray(a);
 const texel=(2*Math.max(hx,hy))/R.size;shKey=key;shRenders++;shMs=performance.now()-t0;
 return shLast={tex:AO_DT?R.depth:R.tex,mat:M,size:R.size,texel,bias:1.5*texel/(2*hz),rendered:true};}
/* 1.1 G4: материалы по классам, фон-градиент, дымка — только «Высокое» (полная программа), выключатель «Материалы и фон» (atlas:global:gfx_matfx; ?matfx=0|1).
   Классы движка (общие): metal — заметный блик; concrete, wood — матовые; plastic — средний мягкий блик; soil — без блика; neutral — без блика (данных мало); glass — как было.
   Соответствие тел классам — только в конфиге объекта: graphics.materials.rules [{field:'part'|'id'|'name'|'category'|'mark'|'any', pattern, flags, class}],
   порядок правил = приоритет (сначала часть тела «::Часть», затем точный тип, затем префикс родителя); не совпало — graphics.materials.default (нет — neutral).
   Блик добавляется «экраном» (c + блик·(1 − c)) — канал не насыщается.
   Цвета тел не меняются — меняются блик (сила, острота) и доля прямого света. Таблица pickId → параметры — текстура (без массивов в шейдере).
   Фон: светлая и тёмная темы — вертикальный градиент (сверху — небо, у горизонта — прежний цвет фона); «Белый» — без изменений.
   Дымка: только за центром кадра (дальний план), сила от габарита видимой сцены (0 для < 30 м, до 0,55 от 480 м), цвет — фон у горизонта; выбранное и окрашенное — без дымки. */
const MAT_CLASSES={default:[.12,28,1],neutral:[0,1,1],metal:[.6,40,.86],concrete:[.02,6,1.02],plastic:[.3,20,1],wood:[.03,8,1],soil:[0,1,1.04],glass:[.12,28,1]};
let matTex=null,matW=256,matH=1,matKey='',matStats={},gradP=null,gradBuf=null;
function matDefault(){const g=((window.ATLAS_PROJECT||{}).graphics||{}).materials;return g&&MAT_CLASSES[g.default]?g.default:'neutral';}
function matRules(){const g=((window.ATLAS_PROJECT||{}).graphics||{}).materials;const rs=Array.isArray(g&&g.rules)?g.rules:[];return rs.map(r=>{try{return r&&typeof r.pattern==='string'&&MAT_CLASSES[r.class]?{f:r.field||'any',re:new RegExp(r.pattern,r.flags||'i'),c:r.class}:null;}catch(e){return null;}}).filter(Boolean);}
function matClassOf(o,rules,dflt){const ar=o.albumRecord||{},rid=String(o.renderId||o.id||''),fld={part:rid.includes('::')?rid.slice(rid.lastIndexOf('::')+2):'',id:rid,name:(o.name||'')+' '+(ar.name||''),category:ar.category||o.kind||'',mark:ar.mark||''};fld.any=fld.id+' '+fld.name+' '+fld.category+' '+fld.mark;
 for(const r of rules){const t=fld[r.f]!==undefined?fld[r.f]:fld.any;if(t&&r.re.test(t))return r.c;}return dflt;}
function matTexture(){const objs=D&&D.objects;if(!gl||!objs)return null;const key=objs.length+'|'+JSON.stringify(((window.ATLAS_PROJECT||{}).graphics||{}).materials||null).length;if(matTex&&matKey===key&&gl.isTexture(matTex))return matTex;
 const rules=matRules(),dflt=matDefault();let maxId=0;for(const o of objs)if(o.pickId>maxId)maxId=o.pickId;matW=256;matH=Math.max(1,Math.ceil((maxId+1)/matW));const px=new Uint8Array(matW*matH*4),enc=p=>[Math.round(Math.min(1,p[0])*255),Math.round(Math.min(1,p[1]/64)*255),Math.round(Math.min(1,p[2]/2)*255),255];
 const def=enc(MAT_CLASSES.default);for(let i=0;i<matW*matH;i++)px.set(def,i*4);matStats={};
 for(const o of objs){if(!(o.pickId>=0))continue;const c=rules.length?matClassOf(o,rules,dflt):'default';matStats[c]=(matStats[c]||0)+1;px.set(enc(MAT_CLASSES[c]),o.pickId*4);}
 if(!matTex||!gl.isTexture(matTex))matTex=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,matTex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,matW,matH,0,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.activeTexture(gl.TEXTURE0);matKey=key;return matTex;}
function matOn(){const s=S();return !!gl&&GFX.eff==='high'&&GFXE.matfx&&!!optimizer&&optimizer.mode==='deriv'&&(P2M||(aoWait===0&&performance.now()>=aoAt))&&s.lighting!=='flat';}   /* задержка только до первой подготовки материалов */
/* цвета фона: горизонт — прежний фон темы, верх — к небу */
function matSky(s){if(s.background==='white')return null;const dk=s.background==='dark',hz=(sp('bgA',dk)||(dk?[.082,.153,.20]:[.946,.961,.973])).slice(0,3),sky=dk?[.015,.045,.075]:[.985,.993,1],t=dk?.55:.55;return {top:hz.map((v,i)=>v+(sky[i]-v)*t),hz};}
function matGradient(s){const k=matSky(s);if(!k)return;if(!gradP||!gl.isProgram(gradP.p)){const p=compile('attribute vec2 aQ;varying float vY;void main(){vY=aQ.y*.5+.5;gl_Position=vec4(aQ,.9999,1.);}','precision mediump float;uniform vec3 uTop;uniform vec3 uHz;varying float vY;void main(){float t=smoothstep(.15,1.,vY);gl_FragColor=vec4(mix(uHz,uTop,t),1.);}');gradP={p,uTop:gl.getUniformLocation(p,'uTop'),uHz:gl.getUniformLocation(p,'uHz'),aQ:gl.getAttribLocation(p,'aQ')};}
 if(!gradBuf||!gl.isBuffer(gradBuf)){gradBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,gradBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);}
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(gradP.p);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(gradP.aQ);gl.bindBuffer(gl.ARRAY_BUFFER,gradBuf);gl.vertexAttribPointer(gradP.aQ,2,gl.FLOAT,false,8,0);gl.uniform3fv(gradP.uTop,k.top);gl.uniform3fv(gradP.uHz,k.hz);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(gradP.aQ);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);}
/* дымка: сила от габарита видимой сцены, конец — за дальним краем сцены (в единицах NDC глубины) */
function matFog(s){const b=r23SceneBox(),d=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1],b[1][2]-b[0][2]),k=(s.background==='light'?.12:.55)*Math.max(0,Math.min(1,Math.log2(Math.max(d,1)/30)/4)),zr=focusDepth>0?focusDepth:Math.max(radius*5,1),sk=matSky(s),col=sk?sk.hz:[1,1,1];return {k,e:Math.max(.02,(d/2)/zr),col};}
/* 1.1 G5: «Читаемый фокус» — экранный контур выбранного (2 px на DPR 1, цвет выбора) и наведённого (1 px, цвет наведения) тела; граница разреза — в шейдере.
   Контур: маска тела (его диапазоны, с тем же сдвигом глубины, что в основном проходе, с отсечением сечением) в текстуру размера кадра — R = тело, GBA = глубина 24 бит;
   затем полноэкранный проход в прямоугольнике тела: пиксель вне маски рядом с маской — контур. С EXT_frag_depth глубина контура = глубина тела: видимая часть — полностью,
   за непрозрачным препятствием — полупрозрачно (35 %); прозрачные тела глубину не пишут — контур за ними виден. Без расширения — поверх всего. Все профили WebGL; Canvas — как было. */
let FOC_FD=gl?gl.getExtension('EXT_frag_depth'):null;let focR=null,focP=null,focBuf=null,focMs=0,focOn=!/[?&]focus=0(?:&|$)/.test(location.search);
function focTarget(w,h){if(focR&&focR.w===w&&focR.h===h&&gl.isFramebuffer(focR.t.fbo))return focR;if(focR){try{gl.deleteFramebuffer(focR.t.fbo);gl.deleteTexture(focR.t.tex);gl.deleteRenderbuffer(focR.t.depth);}catch(e){}focR=null;}
 const fbo=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer();gl.bindTexture(gl.TEXTURE_2D,tex);for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(!ok){focOn=false;return null;}return focR={w,h,t:{fbo,tex,depth}};}
function focPrograms(){if(focP&&gl.isProgram(focP.mask.p))return focP;const L=(p,u,a)=>({p,u:Object.fromEntries(u.map(k=>[k,gl.getUniformLocation(p,k)])),a:Object.fromEntries(a.map(k=>[k,gl.getAttribLocation(p,k)]))});
 const mask=L(compile('attribute vec3 aP;attribute vec4 aK;uniform mat4 uVP;uniform float uZR;uniform float uSelected;varying vec3 point;void main(){point=aP;float id=floor(aK.r*255.+.5)+floor(aK.g*255.+.5)*256.+floor(aK.b*255.+.5)*65536.;gl_Position=uVP*vec4(aP,1.);gl_Position.z-=(abs(id-uSelected)<.5?15.:floor(aK.a*255.+.5))*uZR;}',
  'precision highp float;uniform vec3 uLow;uniform vec3 uHigh;varying vec3 point;void main(){if(any(lessThan(point,uLow))||any(greaterThan(point,uHigh)))discard;vec3 e=fract(gl_FragCoord.z*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(1.,e);}'),['uVP','uZR','uSelected','uLow','uHigh'],['aP','aK']);
 const FD=!!FOC_FD;const line=L(compile('attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}',
  (FD?'#extension GL_EXT_frag_depth : enable\n':'')+'precision highp float;uniform sampler2D uM;uniform vec2 uInv;uniform float uW;uniform vec4 uCol;uniform float uOcc;varying vec2 vU;'+
  'void main(){if(texture2D(uM,vU).r>.5)discard;float best=2.;for(int i=0;i<8;i++){float a=float(i)*.7853982;vec2 d=vec2(cos(a),sin(a));for(int k=1;k<=4;k++){float r=float(k);if(r>uW+.01)break;vec4 m=texture2D(uM,vU+d*r*uInv);if(m.r>.5){float z=dot(m.gba,vec3(1.,1./255.,1./65025.));best=min(best,z);}}}if(best>1.5)discard;'+
  (FD?'gl_FragDepthEXT=clamp(best-.0004,0.,1.);':'')+'gl_FragColor=vec4(uCol.rgb,uCol.a*uOcc);}'),['uM','uInv','uW','uCol','uOcc'],['aQ']);
 if(!focBuf||!gl.isBuffer(focBuf)){focBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,focBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);}
 return focP={mask,line};}
/* прямоугольник тела на экране (пиксели кадра) по углам габарита */
function focRect(o,m,pad){const W=canvas.width,H=canvas.height;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<8;i++){const p=[i&1?o.bounds[1][0]:o.bounds[0][0],i&2?o.bounds[1][1]:o.bounds[0][1],i&4?o.bounds[1][2]:o.bounds[0][2]];const x=m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15]||1;const sx=(x/w*.5+.5)*W,sy=(y/w*.5+.5)*H;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy);}
 x0=Math.max(0,Math.floor(x0-pad));y0=Math.max(0,Math.floor(y0-pad));x1=Math.min(W,Math.ceil(x1+pad));y1=Math.min(H,Math.ceil(y1+pad));return x1>x0&&y1>y0?[x0,y0,x1-x0,y1-y0]:null;}
/* контур одного тела: rs — его диапазоны; col — RGBA; wCss — толщина в CSS px */
function focOutline(rs,pickId,o,m,box,DS,fxT,col,wCss){if(!rs.length||!o)return;const W=canvas.width,H=canvas.height,dpr=W/Math.max(1,canvas.clientWidth),w=Math.max(1,Math.min(4,Math.round(wCss*dpr))),rc=focRect(o,m,w+2);if(!rc)return;
 let R,P;try{R=focTarget(W,H);P=R&&focPrograms();}catch(e){focOn=false;return;}if(!R||!P)return;
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.t.fbo);gl.viewport(0,0,W,H);gl.disable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
 const k=P.mask;gl.useProgram(k.p);gl.uniformMatrix4fv(k.u.uVP,false,m);gl.uniform1f(k.u.uZR,zRankOn?Z_STEP_NDC:0);gl.uniform1f(k.u.uSelected,pickId);gl.uniform3fv(k.u.uLow,box[0]);gl.uniform3fv(k.u.uHigh,box[1]);
 for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,optimizer.vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,optimizer.ibo);gl.enableVertexAttribArray(k.a.aP);gl.vertexAttribPointer(k.a.aP,3,gl.FLOAT,false,DS,0);gl.enableVertexAttribArray(k.a.aK);gl.vertexAttribPointer(k.a.aK,4,gl.UNSIGNED_BYTE,true,DS,16);
 for(const r of rs)gl.drawElements(gl.TRIANGLES,r.count,gl.UNSIGNED_INT,r.start*4);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fxT?fxT.fbo:null);gl.viewport(0,0,W,H);gl.enable(gl.SCISSOR_TEST);gl.scissor(rc[0],rc[1],rc[2],rc[3]);const q=P.line;gl.useProgram(q.p);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(q.a.aQ);gl.bindBuffer(gl.ARRAY_BUFFER,focBuf);gl.vertexAttribPointer(q.a.aQ,2,gl.FLOAT,false,8,0);
 gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,R.t.tex);gl.uniform1i(q.u.uM,5);gl.uniform2f(q.u.uInv,1/W,1/H);gl.uniform1f(q.u.uW,w);gl.uniform4f(q.u.uCol,col[0],col[1],col[2],col[3]);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 if(FOC_FD){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.uniform1f(q.u.uOcc,1);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.GREATER);gl.uniform1f(q.u.uOcc,.35);gl.drawArrays(gl.TRIANGLES,0,3);}else{gl.disable(gl.DEPTH_TEST);gl.uniform1f(q.u.uOcc,1);gl.drawArrays(gl.TRIANGLES,0,3);}
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.disableVertexAttribArray(q.a.aQ);gl.disable(gl.SCISSOR_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);}
/* граница разреза: плоскости пользовательского сечения (сечение панели или API), остальные — вне диапазона */
function focCut(box){const lo=[-1e20,-1e20,-1e20],hi=[1e20,1e20,1e20];if(!secAPI&&$('sliceAxis').value==='none')return [lo,hi];const sc=sourceClip();for(let k=0;k<3;k++){if(box[0][k]>sc[0][k]+1e-9)lo[k]=box[0][k];if(box[1][k]<sc[1][k]-1e-9)hi[k]=box[1][k];}return [lo,hi];}
function aoQuad(P,fbo,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,w,h);gl.useProgram(P.p);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(P.a.aQ);gl.bindBuffer(gl.ARRAY_BUFFER,aoBuf);gl.vertexAttribPointer(P.a.aQ,2,gl.FLOAT,false,8,0);gl.drawArrays(gl.TRIANGLES,0,3);}
function aoRun(solids,m,box,selected,fxT,DS){const t0=performance.now(),W=canvas.width,H=canvas.height,w=Math.max(1,W>>1),h=Math.max(1,H>>1);let R,P;try{R=aoTargets(w,h);P=R&&aoPrograms();}catch(e){aoErr=String(e&&e.message||e);R=null;}if(!R||!P)return null;
 const r=[-Math.sin(az),Math.cos(az),0],f=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],u=cross(f,r),zr=focusDepth>0?focusDepth:Math.max(radius*5,1),pxF=2*scale/H;
 const Rw=Math.min(.8,Math.max(.35,.03*2*scale)),uDW=2*zr;   /* радиус — 3 % высоты кадра в мировых единицах, 0,35…0,8 м */
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.prep.fbo);gl.viewport(0,0,w,h);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.clearColor(.5,.5,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const p=P.prep;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,m);gl.uniform1f(p.u.uZR,zRankOn?Z_STEP_NDC:0);gl.uniform1f(p.u.uSelected,selected);gl.uniform3fv(p.u.uLow,box[0]);gl.uniform3fv(p.u.uHigh,box[1]);gl.uniform1f(p.u.uSmooth,GFX.smooth&&DS>=24?1:0);
 gl.uniformMatrix3fv(p.u.uRot,false,[r[0],u[0],f[0],r[1],u[1],f[1],r[2],u[2],f[2]]);
 for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,optimizer.vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,optimizer.ibo);
 gl.enableVertexAttribArray(p.a.aP);gl.vertexAttribPointer(p.a.aP,3,gl.FLOAT,false,DS,0);gl.enableVertexAttribArray(p.a.aK);gl.vertexAttribPointer(p.a.aK,4,gl.UNSIGNED_BYTE,true,DS,16);
 if(p.a.aN>=0){if(DS>=24){gl.enableVertexAttribArray(p.a.aN);gl.vertexAttribPointer(p.a.aN,3,gl.BYTE,true,DS,20);}else gl.vertexAttrib3f(p.a.aN,0,0,0);}
 let first=-1,count=0;const flushP=()=>{if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,first*4);first=-1;count=0;};
 for(const it of solids){const q=it.r;if(first>=0&&q.start===first+count)count+=q.count;else{flushP();first=q.start;count=q.count;}}flushP();
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.prep.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,AO_DT?R.prep.depth:R.prep.tex);
 const A=P.ao;gl.useProgram(A.p);gl.uniform1i(A.u.uPrep,0);gl.uniform1i(A.u.uDepth,1);gl.uniform2f(A.u.uInv,1/w,1/h);gl.uniform2f(A.u.uPx,2*scale*(W/H)/w,2*scale/h);gl.uniform1f(A.u.uDW,uDW);gl.uniform1f(A.u.uR,Rw);gl.uniform1f(A.u.uBias,Math.max(Rw*.1,uDW/(AO_DT?1.6e7:65536)*3));gl.uniform1f(A.u.uK,2.4);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);aoQuad(A,R.a.fbo,w,h);
 const B=P.blur;gl.useProgram(B.p);gl.uniform1i(B.u.uPrep,0);gl.uniform1i(B.u.uDepth,1);gl.uniform1i(B.u.uAOt,2);gl.uniform1f(B.u.uDW,uDW);gl.uniform1f(B.u.uR,Rw);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,R.a.tex);gl.uniform2f(B.u.uDir,1.5/w,0);aoQuad(B,R.b.fbo,w,h);
 gl.bindTexture(gl.TEXTURE_2D,R.b.tex);gl.uniform2f(B.u.uDir,0,1.5/h);aoQuad(B,R.a.fbo,w,h);
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R.a.tex);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fxT?fxT.fbo:null);gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);
 gl.useProgram(program2);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);for(const a of [ap2,ac2,ak2,an2].filter(a=>a>=0&&(a!==an2||DS>=24)))gl.enableVertexAttribArray(a);
 aoMs=performance.now()-t0;return R.a.tex;}
/* V11: прогрессивная отрисовка — первый кадр, как только загружены блоки оболочки (фасады, кровля, существующие перекрытия). */
let partialVersion=-1,sectionOfIndex=null;
function sectionOf(o){if(!sectionOfIndex){sectionOfIndex=new Map();const H=D.albumHierarchy;for(const id of H.nodes.construction?.children||[]){const n=H.nodes[id];if(!n?.span)continue;for(let i=n.span[0];i<n.span[1];i++){const ai=H.order[i];if(!sectionOfIndex.has(ai))sectionOfIndex.set(ai,id);}}}return Number.isInteger(o.albumIndex)?sectionOfIndex.get(o.albumIndex):undefined;}
let shellGI=undefined,shellSections=null,shellIds=null,shellInfo={source:'const',sections:[],ids:[],blocks:null,triangles:null,warn:false};function shellSets(){const gi=window.ATLAS_GEOMETRY_INDEX||null;if(shellSections&&gi===shellGI)return;shellGI=gi;const ok=a=>Array.isArray(a)&&a.length&&a.every(x=>typeof x==='string');const sec=gi&&ok(gi.shell_sections)?gi.shell_sections:[],ids=gi&&ok(gi.shell_ids)?gi.shell_ids:[];shellSections=new Set(sec);shellIds=new Set(ids);shellInfo.source=gi&&ok(gi.shell_sections)&&ok(gi.shell_ids)?'index':'const';shellInfo.sections=sec.slice();shellInfo.ids=ids.slice();}const isShellObject=o=>{shellSets();return shellIds.has(o.renderId)||shellSections.has(sectionOf(o));};function shellCheck(list){if(shellInfo.blocks!=null)return;const sh=list.filter(isShellObject);shellInfo.blocks=new Set(sh.map(o=>o._chunk)).size;shellInfo.triangles=sh.reduce((a,o)=>a+(o.triangleCount||0),0);shellInfo.warn=shellInfo.blocks>6||shellInfo.triangles>170000;if(shellInfo.warn)console.warn('Оболочка первого кадра: блоков '+shellInfo.blocks+', треугольников '+shellInfo.triangles+' (порог 6 и 170 000) — первый кадр будет медленнее');}
/* V12.3: приоритет глубины против ряби совпадающих граней — визуальное правило, данные не меняются. */
const zRankOn=!/[?&]zrank=0(?:&|$)/.test(location.search),zRankCache=new Map(),Z_STEP_NDC=2.4e-7,Z_STEP_M=5e-5;
function zRank(o){if(!zRankOn||!o)return 0;let r=zRankCache.get(o.renderId);if(r!==undefined)return r;
 let h=0;for(let i=0;i<o.renderId.length;i++)h=(h*31+o.renderId.charCodeAt(i))>>>0;r=h%15;zRankCache.set(o.renderId,r);return r;}
function sceneItems(list){const old=selection;selection=null;const items=list.map(o=>{const color=colour(o).slice();return {g:o.g,get v(){return o.v;},get f(){return o.f;},renderId:o.renderId,pickId:o.pickId,bounds:o.bounds,color,rank:zRank(o)};});selection=old;return items;}
const TEXT_KEYS=['sectionTitle','sectionSub','scopeWarning','viewTitle','viewNote','quantityLabel'];function scopeInfoNow(){const t={};for(const k of TEXT_KEYS){const e=$(k);t[k]=e?e.textContent:null;}return {scope,level:activeLevel,label:albumLabel(),count:scene.length,texts:t};}function textHook(){const h=window.__ATLAS_TEXT;if(typeof h==='function'){const ctx={scope,level:activeLevel,label:albumLabel(),count:scene.length};for(const k of TEXT_KEYS){const e=$(k);if(!e)continue;try{const v=h(k,e.textContent,ctx);if(typeof v==='string'&&v!==e.textContent)e.textContent=v;}catch(err){console.warn('__ATLAS_TEXT: '+k,err);}}}atlasEmit('atlas:scopeinfo',scopeInfoNow());}
async function prepareScene(){textHook();if(overlayIds.size){const add=[...overlayIds].map(id=>D.byId.get(id)).filter(o=>o&&!scene.includes(o));if(add.length){scene=scene.concat(add);for(const o of add)overlayAdded.add(o.renderId);}}const backed=scene.filter(o=>!o.transientOverlay),g=++loadGeneration,ver=sceneVersion;readyVersion=-1;if(gl&&optimizer&&!disposed)optimizer.batcher.spawn();/* 1.0.2 E1: Worker сборки поднимается, пока грузятся блоки */sceneErrVer=-1;if(hoverId)hoverOff();readyFlush({cancelled:true,sceneVersion:ver,scope},true);$('loading').hidden=false;$('loadText').textContent='Загрузка выбранного раздела…';
 const progressive=!!gl&&optimizer.mode==='deriv'&&scene.length>=1000,shellChunks=progressive?new Set(backed.filter(isShellObject).map(o=>o._chunk)):null;if(progressive)shellCheck(scene);let early=false;
 /* 1.0.2 E1: оболочки нет, есть camera.fit_exclude и fit_exclude_defer: true — ранний кадр без тел исключённых владельцев (их блоки — после); готовы все блоки — сразу полный */
 const fxFirst=progressive&&!shellChunks.size&&fitExSplit(scene)&&fitEx.d===true,firstOf=fxFirst?o=>!fitEx(o):isShellObject,firstChunks=fxFirst?new Set(backed.filter(firstOf).map(o=>o._chunk)):shellChunks,allChunks=fxFirst?new Set(backed.map(o=>o._chunk)):null;
 const onReady=progressive&&firstChunks.size?()=>{if(early||g!==loadGeneration)return;for(const c of firstChunks)if(!AtlasChunks.loaded(c))return;early=true;if(fxFirst&&[...allChunks].every(c=>AtlasChunks.loaded(c)))return;optimizer.prepare(sceneItems(scene.filter(fxFirst?o=>o.g&&firstOf(o):o=>o.g)),{partial:true}).then(ok=>{if(ok&&g===loadGeneration&&readyVersion!==ver&&!disposed){partialVersion=ver;$('loading').hidden=true;request();atlasEmit('atlas:sceneready',{sceneVersion:ver,scope,partial:true});}}).catch(()=>{});}:null;
 try{await AtlasChunks.ensure(backed,(n,total)=>{if(g===loadGeneration)$('loadText').textContent='Геометрия: '+n+' / '+total+' блоков';},progressive?firstOf:null,onReady);if(g!==loadGeneration||disposed)return;
 if(gl){$('loadText').textContent='Подготовка геометрии в Worker…';const items=sceneItems(scene);const ok=await optimizer.prepare(items);if(!ok||g!==loadGeneration)return;}
 else{cache.clear();}
 readyVersion=ver;$('loading').hidden=true;$('error').style.display='none';request();hashPendingTry();atlasEmit('atlas:sceneready',{sceneVersion:ver,scope,partial:false});readyFlush({cancelled:false,sceneVersion:ver,scope});if(rebarLinksState==='idle')setTimeout(loadRebarLinks,0);}catch(e){if(e.obsolete||g!==loadGeneration)return;sceneErrVer=ver;sceneErrMsg=e.message;readyFlush({cancelled:false,error:e.message,sceneVersion:ver,scope});fitTok++;if(pendingFocus)focusFinish('cancelled');$('loading').hidden=true;sceneErrShow(e.message);console.error(e);}}
/* 1.0.4 E1 (В5): ошибка загрузки сцены — текст и кнопка «Повторить загрузку»; повтор — новая версия сцены и prepareScene (блоки с ошибкой запрашиваются заново); снаружи — __ATLAS.retry() */
function sceneErrShow(m){const el=$('error');el.style.display='block';el.textContent=m;const b=document.createElement('button');b.type='button';b.className='atlas-retry';b.textContent='Повторить загрузку';b.onclick=()=>sceneRetry();el.append(' ',b);}
function sceneRetry(){if(disposed)return false;$('error').style.display='none';sceneVersion++;prepareScene();return true;}
/* V12.2 А1: подкраска снаружи (__ATLAS.setTint). WebGL — uTint в шейдере, Canvas2D — здесь. */
let tintMap=null,hlSet=null;function hlColor(){return (sp('selectA',S().background==='dark')||[1,.48,.10,1]).slice(0,3);}
/* 1.0.17 Е-1: setTint — цвет общий для всех тел одного цвета (tintCol: один массив на RGB), поэтому отрисовка склеивает их в один вызов; ключ тела — renderId, псевдоним idAliases, id записи, originalId или «original::<id>» (tintId). Состояние — свойства функций (урок К1). */
function tintCol(c){const v=c.some(x=>x>1)?c.slice(0,3).map(x=>x/255):c.slice(0,3).map(Number),k=v.join(','),m=tintCol.m||(tintCol.m=new Map());let a=m.get(k);if(!a){if(m.size>4096)m.clear();a=v;m.set(k,a);}return a;}
function tintId(id){if(typeof id!=='string'||!id)return null;if(D.byId.has(id))return id;const t=x=>{if(D.byId.has(x))return x;const a=idAlias(x);if(a!==x&&D.byId.has(a))return a;let m=tintId.m;if(!m){m=new Map();for(const o of D.objects||[]){if(o.id&&o.id!==o.renderId&&!m.has(o.id))m.set(o.id,o.renderId);if(o.originalId&&!m.has(o.originalId))m.set(o.originalId,o.renderId);}tintId.m=m;}return m.get(x)||null;};return t(id)||(id.startsWith('original::')?t(id.slice(10)):null);}
function tintMapOf(m){const e=m instanceof Map?[...m]:(m&&typeof m==='object'?Object.entries(m):[]);let r=null;for(const [k,c] of e){if(!Array.isArray(c)||c.length<3)continue;const id=tintId(k);if(!id)continue;(r||(r=new Map())).set(id,tintCol(c));}return r;}
/* 1.0.17 Е-2: слои окраски по владельцам — setTint(owner, map|null); setTint(map) — владелец 'default'. Итоговая карта — по приоритету (выше — сильнее): выбор > highlight > default > issues > прочие владельцы > progress. */
function tintRank(k){return k==='default'?3:k==='issues'?2:k==='progress'?0:1;}
function setTint(a,b){const L=setTint.L||(setTint.L=new Map()),owner=typeof a==='string'?a:'default',m=typeof a==='string'?b:a,t=tintMapOf(m);if(t)L.set(owner,t);else L.delete(owner);if(L.size<=1&&L.has('default'))tintMap=L.get('default');else{let r=null;for(const k of [...L.keys()].sort((x,y)=>tintRank(x)-tintRank(y)))for(const [id,c] of L.get(k))(r||(r=new Map())).set(id,c);tintMap=r;}request();return t?t.size:0;}
function colour(o){const c=colourBase(o);if(hlSet&&!gl&&selection!==o.renderId&&hlSet.has(o.renderId)){const t=hlColor();return [t[0],t[1],t[2],c[3]];}if(tintMap&&!gl&&selection!==o.renderId){const t=tintMap.get(o.renderId);if(t)return [t[0],t[1],t[2],c[3]];}return c;}
function colourBase(o){if(scope===REBAR_SCOPE&&muContext.has(o.renderId)&&selection!==o.renderId)return [.56,.58,.61,1];if((o.role==='album_world'||o.role==='world_review')&&selection!==o.renderId){const h=o.originalColor||'#9cabb0';/* 1.0.7 E1: '#rrggbbAA' — alpha из цвета (стекло: прозрачный проход WebGL и canvas); '#rrggbb' — 1, как прежде */return [parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255,h.length===9&&/^#[0-9a-fA-F]{8}$/.test(h)?parseInt(h.slice(7,9),16)/255:1];}if(selection===o.renderId)return sp('selectA',S().background==='dark')||[1.,.48,.10,1];{const c=scColour(o);if(c)return c;}return o.soft?[.66,.75,.80,.14]:[.49,.58,.64,1];}
function sourceClip(){return scClip()||[[-1e5,-1e5,-1e5],[1e5,1e5,1e5]];}
var secAPI=null;function secNorm(o,keep){if(!o||typeof o!=='object')return null;const n=x=>typeof x==='number'&&isFinite(x);if(o.box){const a=o.box[0],b=o.box[1];if(!Array.isArray(a)||!Array.isArray(b)||a.length<3||b.length<3||![...a.slice(0,3),...b.slice(0,3)].every(n))return null;return {box:[[0,1,2].map(k=>Math.min(a[k],b[k])),[0,1,2].map(k=>Math.max(a[k],b[k]))],keep:!!keep};}const k={x:0,y:1,z:2,0:0,1:1,2:2}[o.axis];if(k===undefined||!n(o.value))return null;return {axis:k,value:o.value,flip:!!o.flip,keep:!!keep};}function secState(){const ax=$('sliceAxis').value;return {section:secAPI?(secAPI.box?{box:secAPI.box.map(x=>x.slice())}:{axis:'xyz'[secAPI.axis],value:secAPI.value,flip:secAPI.flip}):null,keepOnScope:!!secAPI?.keep,slider:{axis:ax==='none'?null:'xyz'[+ax],value:+$('sliceValue').value,flip:$('r23SliceFlip').checked}};}
function clip(){const b=sourceClip(),axis=$('sliceAxis').value;if(secAPI){if(secAPI.box){for(let k=0;k<3;k++){b[0][k]=Math.max(b[0][k],secAPI.box[0][k]);b[1][k]=Math.min(b[1][k],secAPI.box[1][k]);}}else if(secAPI.flip)b[0][secAPI.axis]=Math.max(b[0][secAPI.axis],secAPI.value);else b[1][secAPI.axis]=Math.min(b[1][secAPI.axis],secAPI.value);}if(axis!=='none'&&scene.length){const k=+axis,box=r23SceneBox(),value=box[0][k]+(box[1][k]-box[0][k])*(+$('sliceValue').value/100);if($('r23SliceFlip').checked)b[0][k]=Math.max(b[0][k],value);else b[1][k]=Math.min(b[1][k],value);}return b;}
/* V11.1 (дополнение 28.09): сдвиг сцены над шторкой телефона. Высота шторки — window.AtlasSheet {height,state} и событие
   document 'atlas:sheet' (их ставит интерфейс). Центр кадра поднимается в середину свободной части холста над шторкой. */
let focusDepth=0,pendingFocus=null;var camKey='';function focusFinish(st){const pf=pendingFocus;pendingFocus=null;if(pf){if(pf.res)pf.res(st);atlasEmit('atlas:focus',{id:pf.id,ids:pf.ids||[pf.id],status:st,focusDepth});}}function camNotify(){const k=[az,el,scale,radius,focusDepth,...center].map(x=>Math.round(x*1e6)).join(',');if(k===camKey)return;const was=camKey;camKey=k;if(was&&(hoverId||hovT)){hovSnapOk=false;hoverOff(true);}atlasEmit('atlas:camera',{az,el,center:center.slice(),scale,radius,focusDepth});}
function sheetFraction(){if(innerWidth>850)return 0;const sh=window.AtlasSheet;if(!sh||!(sh.height>0)||sh.state==='closed')return 0;const r=canvas.getBoundingClientRect();if(!r.height)return 0;const top=innerHeight-sh.height,ov=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(top,r.top));return Math.min(.85,ov/r.height);}
function sheetOffsetY(){return sheetFraction();}
function ndcOf(p){const m=viewmatrix();return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13]];}
/* Выбранный элемент — в свободной части кадра (над шторкой): при необходимости сдвинуть и уменьшить масштаб. */
function ensureSelectedVisible(){const o=objSelected();if(!o||!scene.includes(o))return;const f=sheetFraction(),lo=o.bounds[0],hi=o.bounds[1];let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(let i=0;i<8;i++){const q=ndcOf([i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]]);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
 const yb=-1+2*f+.04,yt=.96,xl=-.96,xr=.96;if(x0>=xl&&x1<=xr&&y0>=yb&&y1<=yt)return;
 const need=Math.max((x1-x0)/(xr-xl),(y1-y0)/Math.max(.05,yt-yb));if(need>1)scale*=need*1.1;
 const c=o.bounds[0].map((v,k)=>(v+o.bounds[1][k])/2),q=ndcOf(c),r=[-Math.sin(az),Math.cos(az),0],fw=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],u=cross(fw,r),asp=canvas.width/canvas.height,dx=q[0]-(xl+xr)/2,dy=q[1]-(yb+yt)/2;
 center=center.map((v,k)=>v+r[k]*dx*scale*asp+u[k]*dy*scale);request();}
document.addEventListener('atlas:sheet',()=>{ensureSelectedVisible();request();});
/* Показ элемента («К элементу», переход по ссылке): элемент в кадре с запасом; если его закрывают другие тела —
   срез глубины вокруг элемента (ближняя и дальняя плоскости по габариту элемента), затем взгляд сверху-сбоку. */
function focusElement(o,opt){if(!o)return;if(pendingFocus)focusFinish('cancelled');if(sceneErrVer===sceneVersion&&readyVersion!==sceneVersion){fitTok++;pendingFocus={id:o.renderId,res:opt&&opt.res};focusFinish('cancelled');return;}fit([o]);scale*=(opt&&opt.pad>0?opt.pad:1.35);const f=sheetFraction();if(f>0)scale/=Math.max(.15,1-f);pendingFocus={id:o.renderId,step:0,keep:!!(opt&&opt.keepAngle),rv:opt&&typeof opt.reveal==='boolean'?opt.reveal:'auto',res:opt&&opt.res};fitTok++;if(!gl&&pendingFocus){const pf=pendingFocus;if(readyVersion===sceneVersion)focusCanvasTick(pf);else requestAnimationFrame(()=>focusCanvasTick(pf));}request();}
var fitTok=0;function focusCanvasTick(pf){if(pendingFocus!==pf||disposed)return;if(readyVersion!==sceneVersion){requestAnimationFrame(()=>focusCanvasTick(pf));return;}const o=D.byId.get(pf.id);if(!o||!o.g||!scene.includes(o)||!visibleState().ids.has(o.renderId)){focusFinish('cancelled');request();return;}focusCanvas(pf);request();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(pendingFocus===pf)focusFinish('done');}));}
function focusCanvas(pf){const o=D.byId.get(pf.id);if(!o)return;const seen=()=>focusSeenCPU(o)||focusHalf(o);const depth=()=>{const fw=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)];let d=0;for(let i=0;i<8;i++){const p=[i&1?o.bounds[1][0]:o.bounds[0][0],i&2?o.bounds[1][1]:o.bounds[0][1],i&4?o.bounds[1][2]:o.bounds[0][2]];d=Math.max(d,Math.abs(dot(fw,sub(p,center))));}return d*1.05+.02;};if(pf.rv!==true&&seen())return;if(pf.rv===false){if(!pf.keep){el=Math.min(1.2,Math.max(el,.3)+.45);pf.step=2;}return;}focusDepth=depth();pf.step=1;if(seen()||pf.keep)return;el=Math.min(1.2,Math.max(el,.3)+.45);focusDepth=0;focusDepth=depth();pf.step=2;}
function focusSeenCPU(o){const M=viewmatrix(),inv=invert4(M),box=clip(),inBox=p=>[0,1,2].every(k=>p[k]>=box[0][k]-1e-6&&p[k]<=box[1][k]+1e-6),pt=S().pickThrough;const pa=x=>{const gh=muGhost(x),a=gh&&(x.renderId!==selection||overlayConcrete.has(x.renderId)||overlayCover.has(x.renderId))?muGhostAlpha(x):bodyDisplayAlpha(x,colour(x)[3],x.renderId===selection);return isRefBody(x)?x!==o&&refPickThrough(x):(x!==o&&ghostNoPickOf(x))||((pt||gh)&&a<.99);};const rk=x=>zRankOn?(x.renderId===selection?15:zRank(x))*Z_STEP_M:0;const vs=visibleState().list.filter(x=>x.g&&x.bounds&&!pa(x)),lo=o.bounds[0],hi=o.bounds[1];const slab=(b,A,dir)=>{let a0=0,a1=1;for(let k=0;k<3;k++){if(Math.abs(dir[k])<1e-15){if(A[k]<b[0][k]||A[k]>b[1][k])return null;continue;}let ta=(b[0][k]-A[k])/dir[k],tb=(b[1][k]-A[k])/dir[k];if(ta>tb){const z=ta;ta=tb;tb=z;}if(ta>a0)a0=ta;if(tb<a1)a1=tb;if(a0>a1)return null;}return a0;};for(const t of [[.5,.5,.5],[.3,.3,.5],[.7,.7,.5],[.3,.7,.5],[.7,.3,.5],[.5,.5,.2],[.5,.5,.8]]){const p=lo.map((v,k)=>v+(hi[k]-v)*t[k]),q=mulPt(M,p[0],p[1],p[2]);if(Math.abs(q[0])>=1||Math.abs(q[1])>=1)continue;const A=mulPt(inv,q[0],q[1],-1),B=mulPt(inv,q[0],q[1],1),dir=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],len=Math.hypot(dir[0],dir[1],dir[2])||1,mx=15*Z_STEP_M/len;let best=null;for(const x of vs){const tin=slab(x.bounds,A,dir);if(tin===null||(best&&tin-mx>=best.e))continue;const g=occPI(x);if(!g)continue;const Q=g.P,I=g.I,off=rk(x)/len;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,e1x=Q[b]-Q[a],e1y=Q[b+1]-Q[a+1],e1z=Q[b+2]-Q[a+2],e2x=Q[c]-Q[a],e2y=Q[c+1]-Q[a+1],e2z=Q[c+2]-Q[a+2],px=dir[1]*e2z-dir[2]*e2y,py=dir[2]*e2x-dir[0]*e2z,pz=dir[0]*e2y-dir[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-15)continue;const f=1/det,sx=A[0]-Q[a],sy=A[1]-Q[a+1],sz=A[2]-Q[a+2],u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dir[0]*qx+dir[1]*qy+dir[2]*qz);if(v<0||u+v>1)continue;const tt=f*(e2x*qx+e2y*qy+e2z*qz);if(tt<0||tt>1)continue;const e=tt-off;if(best&&e>=best.e)continue;if(!inBox([A[0]+dir[0]*tt,A[1]+dir[1]*tt,A[2]+dir[2]*tt]))continue;best={e,o:x};}}if(best&&best.o===o)return true;}return false;}
function focusSamples(o){const lo=o.bounds[0],hi=o.bounds[1],pts=[];for(const t of [[.5,.5,.5],[.3,.3,.5],[.7,.7,.5],[.3,.7,.5],[.7,.3,.5],[.5,.5,.2],[.5,.5,.8]]){const q=ndcOf(lo.map((v,k)=>v+(hi[k]-v)*t[k]));if(Math.abs(q[0])<1&&Math.abs(q[1])<1)pts.push({x:Math.max(0,Math.min(canvas.width-1,Math.floor((q[0]+1)/2*canvas.width))),y:Math.max(0,Math.min(canvas.height-1,Math.floor((q[1]+1)/2*canvas.height)))});}return pts;}
function focusVisible(o){if(!gl)return true;const bytes=new Uint8Array(4);for(const pt of focusSamples(o)){draw(true,pt,o.renderId);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,bytes);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(bytes[0]+(bytes[1]<<8)+(bytes[2]<<16)===o.pickId)return true;}return false;}
/* 1.0.15 E1-1: reveal у focus/fitIds — 'auto' (умолчание): срез глубины только если цель закрыта; true — срез всегда; false — без среза (у одного тела подъём взгляда остаётся, keepAngle — без подъёма). Один id без insets — пошаговый фокус (focusElement). Набор / insets: fitSeen — после кадра тело закрыто, если ни одна из 16 точек его поверхности не видна (occlusion: 'occluded'); частично видно, вне кадра или вне сечения — не закрыто. */
function fitSeen(o){return occlusionOf(o.renderId,{samples:16,silent:true}).state!=='occluded';}
/* 1.0.16 E1-2 (occlusion, вариант C): цель фокуса не закрыта, если видно не меньше половины из 16 точек её поверхности (как occlusion: visible или partly ≥ 0,5); стекло и прозрачные тела не заслоняют. Дополняет прежнюю проверку — срез только снимается, не добавляется. r2 (19.10): те же точки, тела-заслоны и правило, что у occlusionOf, но без поиска ближайшего заслона: для точки достаточно любого попадания до неё; выход, как только видна половина точек или это уже невозможно; треугольники тела проверяются блоками по 128 с габаритом блока (focusBlk, один раз на геометрию). Ответ тот же, цена на тяжёлых сетях — единицы мс. Состояние — свойства функций (урок К1). */
function focusBlk(x,g){const m=focusBlk.m||(focusBlk.m=new WeakMap());let b=m.get(x);if(b&&b.g===g)return b;const P=g.P,I=g.I,nt=I.length/3,K=128,nb=Math.ceil(nt/K),B=new Float64Array(nb*6);for(let j=0;j<nb;j++){let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;for(let t=j*K*3,te=Math.min(I.length,(j+1)*K*3);t<te;t++){const v=I[t]*3,a=P[v],b2=P[v+1],c=P[v+2];if(a<x0)x0=a;if(a>x1)x1=a;if(b2<y0)y0=b2;if(b2>y1)y1=b2;if(c<z0)z0=c;if(c>z1)z1=c;}const e=1e-6*(1+Math.max(x1-x0,y1-y0,z1-z0));B[j*6]=x0-e;B[j*6+1]=y0-e;B[j*6+2]=z0-e;B[j*6+3]=x1+e;B[j*6+4]=y1+e;B[j*6+5]=z1+e;}b={g,B,K,nb};m.set(x,b);return b;}
function focusHalf(o,cnt){const Z=cnt?{vis:0,on:0}:false;if(!o)return Z;const vs=visibleState();if(!vs.ids.has(o.renderId))return Z;const d=occPI(o);if(!d)return Z;const box=clip(),inBox=p=>[0,1,2].every(k=>p[k]>=box[0][k]-1e-6&&p[k]<=box[1][k]+1e-6),N=16,P=d.P,nv=P.length/3,cc=[0,1,2].map(k=>(o.bounds[0][k]+o.bounds[1][k])/2),pts=[];const step=Math.max(1,Math.floor(nv/(N*4)));for(let i=0;i<nv&&pts.length<N*4;i+=step){const q=[0,1,2].map(k=>P[i*3+k]+(cc[k]-P[i*3+k])*.02);if(inBox(q))pts.push(q);}const sel=[];for(let i=0;i<N&&pts.length;i++){const q=pts[Math.floor(i*pts.length/N)];if(!sel.includes(q))sel.push(q);}if(!sel.length)return Z;const M=viewmatrix(),inv=invert4(M),on=[];for(const p of sel){const q=mulPt(M,p[0],p[1],p[2]);if(Math.abs(q[0])>1||Math.abs(q[1])>1||q[2]<-1||q[2]>1)continue;on.push([p,q]);}if(!on.length)return Z;const need=Math.ceil(on.length/2),occ=vs.list.filter(x=>x!==o&&x.g&&x.bounds&&!muGhost(x)&&!(bodyDisplayAlpha(x,colour(x)[3],false)<.99));const slab=(lo,hi,A,dir)=>{let a0=0,a1=1;for(let k=0;k<3;k++){if(Math.abs(dir[k])<1e-15){if(A[k]<lo[k]||A[k]>hi[k])return null;continue;}let ta=(lo[k]-A[k])/dir[k],tb=(hi[k]-A[k])/dir[k];if(ta>tb){const z=ta;ta=tb;tb=z;}if(ta>a0)a0=ta;if(tb<a1)a1=tb;if(a0>a1)return null;}return a0;};let vis=0,done=0;for(const [p,q] of on){const A=mulPt(inv,q[0],q[1],-1),B=mulPt(inv,q[0],q[1],1),dir=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L2=dir[0]*dir[0]+dir[1]*dir[1]+dir[2]*dir[2];const tp=((p[0]-A[0])*dir[0]+(p[1]-A[1])*dir[1]+(p[2]-A[2])*dir[2])/L2-.005/Math.sqrt(L2);let hit=false;for(const x of occ){const tin=slab(x.bounds[0],x.bounds[1],A,dir);if(tin===null||tin>=tp)continue;const g=occPI(x);if(!g)continue;const bk=focusBlk(x,g),Q=g.P,I=g.I,BB=bk.B,lo=[0,0,0],hi=[0,0,0];for(let j=0;j<bk.nb&&!hit;j++){lo[0]=BB[j*6];lo[1]=BB[j*6+1];lo[2]=BB[j*6+2];hi[0]=BB[j*6+3];hi[1]=BB[j*6+4];hi[2]=BB[j*6+5];const tb=slab(lo,hi,A,dir);if(tb===null||tb>=tp)continue;for(let t=j*bk.K*3,te=Math.min(I.length,(j+1)*bk.K*3);t<te;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,e1x=Q[b]-Q[a],e1y=Q[b+1]-Q[a+1],e1z=Q[b+2]-Q[a+2],e2x=Q[c]-Q[a],e2y=Q[c+1]-Q[a+1],e2z=Q[c+2]-Q[a+2],px=dir[1]*e2z-dir[2]*e2y,py=dir[2]*e2x-dir[0]*e2z,pz=dir[0]*e2y-dir[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-15)continue;const f=1/det,sx=A[0]-Q[a],sy=A[1]-Q[a+1],sz=A[2]-Q[a+2],u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dir[0]*qx+dir[1]*qy+dir[2]*qz);if(v<0||u+v>1)continue;const tt=f*(e2x*qx+e2y*qy+e2z*qz);if(tt<0||tt>=tp)continue;if(!inBox([A[0]+dir[0]*tt,A[1]+dir[1]*tt,A[2]+dir[2]*tt]))continue;hit=true;break;}}if(hit)break;}done++;if(!hit)vis++;if(cnt)continue;if(vis>=need)return true;if(vis+(on.length-done)<need)return false;}return cnt?{vis,on:on.length}:vis>=need;}
function checkFocus(){const pf=pendingFocus;if(!pf||readyVersion!==sceneVersion||!optimizer?.ready)return;const o=D.byId.get(pf.id);if(!o||!scene.includes(o)||!visible.includes(o)){focusFinish('cancelled');return;}
 if(!(pf.rv===true&&pf.step===0)&&(focusVisible(o)||focusHalf(o))){focusFinish('done');request();return;}
 if(pf.rv===false){if(pf.step===0&&!pf.keep){el=Math.min(1.2,Math.max(el,.3)+.45);pf.step=2;request();return;}focusFinish('done');request();return;}
 if(pf.step===0){const fw=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)];let d=0;for(let i=0;i<8;i++){const p=[i&1?o.bounds[1][0]:o.bounds[0][0],i&2?o.bounds[1][1]:o.bounds[0][1],i&4?o.bounds[1][2]:o.bounds[0][2]];d=Math.max(d,Math.abs(dot(fw,sub(p,center))));}focusDepth=d*1.05+.02;pf.step=1;request();return;}
 if(pf.step===1&&!pf.keep){el=Math.min(1.2,Math.max(el,.3)+.45);pf.step=2;const keep=focusDepth;focusDepth=0;const o2=o;const fw=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)];let d=0;for(let i=0;i<8;i++){const p=[i&1?o2.bounds[1][0]:o2.bounds[0][0],i&2?o2.bounds[1][1]:o2.bounds[0][1],i&4?o2.bounds[1][2]:o2.bounds[0][2]];d=Math.max(d,Math.abs(dot(fw,sub(p,center))));}focusDepth=Math.max(keep?0:0,d*1.05+.02);request();return;}
 focusFinish('done');}
function viewmatrix(){const r=[-Math.sin(az),Math.cos(az),0],f=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],u=cross(f,r),asp=canvas.width/canvas.height,z=focusDepth>0?focusDepth:Math.max(radius*5,1);return mat([[r[0]/scale/asp,r[1]/scale/asp,r[2]/scale/asp,-dot(r,center)/scale/asp+r23CenterOffset()],[u[0]/scale,u[1]/scale,u[2]/scale,-dot(u,center)/scale+sheetOffsetY()],[-f[0]/z,-f[1]/z,-f[2]/z,dot(f,center)/z],[0,0,0,1]]);}
/* V11 (п. 5): видимые объекты пересчитываются только при изменении раздела, скрытых, изоляции, фильтров вида или переключателей ревизий — не в каждом кадре. */
var isoSet=null,isoV=0;let visibleCache=null,visibleSet=null,visibleSetV=0,visibleSetKeep=false;
/* 1.0.8 E1 (Я1): опорные тела объекта — ключ конфига reference_bodies (список renderId; например, проектная поверхность рельефа DTM). В обычном виде скрыты, обычный щелчок их пропускает, видны полупрозрачно (≤ 0,15) при переключателе __R23.terrainReference(true), когда тело выбрано или при изоляции; фокус на них работает. Каталог и геометрия не меняются. Нет ключа — как прежде. Образец — SITE-патч Codex R9; renderId в ядре не зашит. Состояние — в свойствах функции (урок К1). */
function refSet(){let s=refSet.s;if(s===undefined){const r=AP&&AP.reference_bodies;s=Array.isArray(r)?new Set(r.filter(x=>typeof x==='string'&&x)):null;if(s&&!s.size)s=null;refSet.s=s;refSet.shown=false;}return s;}
function isRefBody(o){const s=refSet();return !!s&&!!o&&s.has(o.renderId);}
function refVisible(o){return !isRefBody(o)||refSet.shown||o.renderId===selection||isolated;}
function refPickThrough(o){return isRefBody(o)&&!isolated;}
/* 1.0.14 E1: призрак с {pick:false} (AtlasViewSettings.ghost) не ловит щелчок, наведение и pickSurface и не заслоняет проверку фокуса; выбранное тело — ловит */
function ghostNoPickOf(o){return !!o&&(o.transientOverlay||o.renderId!==selection&&typeof V.ghostNoPick==='function'&&V.ghostNoPick(o.renderId));}
function bodyDisplayAlpha(o,base,selected){return isRefBody(o)?Math.min(base,.15):V.alpha(o,base,selected);}
function visibilityKey(){const st=S(),ws=worldRevision?.state();return (refSet()?(refSet.shown?1:0)+'|'+selection+'|':'')+sceneVersion+'|'+visibleSetV+'|'+scene.length+'|'+overlayIds.size+':'+overlayV+'|'+hidden.v+'|'+(isolated?'1:'+(isoSet?'s'+isoV:selection):'0')+'|'+st.showRebar+st.showFacade+st.showConcrete+'|'+(ws?ws.active+':'+ws.slabsActive+':'+ws.muGroupsActive.join(','):'');}
function visibleState(){const key=visibilityKey();if(visibleCache&&visibleCache.scene===scene&&visibleCache.key===key)return visibleCache;const list=scene.filter(o=>refVisible(o)&&!hidden.has(o.renderId)&&!worldRevision?.disabled(o.renderId)&&(!isolated||(isoSet?isoSet.has(o.renderId):o.renderId===selection)||overlayIsoKeep.has(o.renderId))&&(V.visible(o)||overlayIds.has(o.renderId))&&(!visibleSet||visibleSet.has(o.renderId)||overlayIds.has(o.renderId)));visibleCache={scene,key,list,ids:new Set(list.map(o=>o.renderId))};visEvt();return visibleCache;}
/* 1.0.16 E1-4 (A8): atlas:visibility {count, hidden, isolated, visibleSet, overlay} — сразу (setTimeout 0, одна проверка на такт из request(), не ждёт кадра; r3) и только при смене скрытых, изоляции, visibleSet, наложений, опорных тел и флажков вида (не сцены: потоковая загрузка события не даёт). Состояние — свойства функции (урок К1). */
function visEvtKey(){const st=S(),ws=worldRevision?.state();return hidden.v+'|'+isoV+'|'+(isolated?(isoSet?'s':'1:'+selection):'0')+'|'+visibleSetV+'|'+overlayV+'|'+(refSet()&&refSet.shown?1:0)+'|'+st.showRebar+st.showFacade+st.showConcrete+'|'+(ws?ws.active+':'+ws.slabsActive+':'+ws.muGroupsActive.join(','):'');}
function visEvt(){const k=visEvtKey();if(visEvt.k===undefined){visEvt.k=k;return;}if(k===visEvt.k)return;visEvt.k=k;if(visEvt.q)return;visEvt.q=1;setTimeout(()=>{visEvt.q=0;const v=visibleState();atlasEmit('atlas:visibility',{count:v.list.length,hidden:hidden.size,isolated,visibleSet:!!visibleSet,overlay:overlayIds.size});},0);}
function currentVisible(){return visibleState().list.slice();}
let pickFaces=[];const r24Rasterizer=ctx2?new AtlasCanvasRasterizer():null;let r24LegacyCanvas=new URLSearchParams(location.search).get('renderer')==='canvas-legacy';
/* Generated section faces are native depth-tested triangles; never add them to source meshes. */
function closedSectionShells(vertices,faces){
 const cache=closedSectionShells.cache ||= new WeakMap();
 const prior=cache.get(faces);
 if(prior && prior.vertices===vertices)return prior.sealed;
 const idByPosition=new Map(), ids=new Int32Array(vertices.length), parent=[];
 for(let i=0;i<vertices.length;i++){
  const point=vertices[i], key=point[0]+','+point[1]+','+point[2];
  let id=idByPosition.get(key);
  if(id===undefined){id=parent.length;parent.push(id);idByPosition.set(key,id);}
  ids[i]=id;
 }
 function root(id){
  while(id!==parent[id]){parent[id]=parent[parent[id]];id=parent[id];}
  return id;
 }
 const unmatched=new Map();
 for(const f of faces){
  const a=ids[f[0]],b=ids[f[1]],c=ids[f[2]];
  if(a===b||a===c||b===c)continue;
  const ar=root(a);parent[root(b)]=ar;parent[root(c)]=ar;
  for(let k=0;k<3;k++){
   const u=ids[f[k]],v=ids[f[(k+1)%3]], key=u<v?u+','+v:v+','+u;
   if(!unmatched.delete(key))unmatched.set(key,u);
  }
 }
 const open=new Set();
 for(const id of unmatched.values())open.add(root(id));
 const sealed=new Uint8Array(vertices.length);
 for(let i=0;i<ids.length;i++)sealed[i]=open.has(root(ids[i]))?0:1;
 cache.set(faces,{vertices,sealed});
 return sealed;
}

function cutMaterialTriangles(object, axis, value, box, output) {
 const bounds=object.bounds;
 const u=(axis+1)%3, v=(axis+2)%3;
 const lo=bounds[0], hi=bounds[1];
 if(value<=lo[axis] || value>=hi[axis] || hi[u]<=box[0][u] || lo[u]>=box[1][u] || hi[v]<=box[0][v] || lo[v]>=box[1][v])return;
 const extent=Math.max(1,Math.abs(lo[0]),Math.abs(lo[1]),Math.abs(lo[2]),Math.abs(hi[0]),Math.abs(hi[1]),Math.abs(hi[2]));
 const eps=Math.max(1e-9,Number.EPSILON*64*extent);
 if(value<=bounds[0][axis]+eps || value>=bounds[1][axis]-eps)return;
 const vertices=object.v, faces=object.f;
 if(!vertices?.length || !faces?.length)return;
 const edges=new Map(), points=new Map();
 function endpoint(a,b,sourceVertex){
  const t=(value-a[axis])/(b[axis]-a[axis]);
  const x=a[u]+t*(b[u]-a[u]),y=a[v]+t*(b[v]-a[v]);
  const key=Math.round((x-bounds[0][u])/eps)+','+Math.round((y-bounds[0][v])/eps);
  let p=points.get(key);
  if(!p){p={key,x,y,next:[],sourceVertex};points.set(key,p);}
  return p;
 }
 for(const face of faces){
  const aLow=vertices[face[0]][axis]<value;
  if(aLow===(vertices[face[1]][axis]<value) && aLow===(vertices[face[2]][axis]<value))continue;
  let lo=null,hi=null;
  for(let i=0;i<3;i++){
   const a=vertices[face[i]],b=vertices[face[(i+1)%3]];
   if((a[axis]<value)===(b[axis]<value))continue;
   const p=a[axis]<b[axis]?endpoint(a,b,face[i]):endpoint(b,a,face[(i+1)%3]);
   if(lo===null)lo=p;else hi=p;
  }
  if(!hi||lo===hi)continue;
  const key=lo.key<hi.key?lo.key+';'+hi.key:hi.key+';'+lo.key;
  if(!edges.delete(key))edges.set(key,[lo,hi]);
 }
 for(const [a,b] of edges.values()){a.next.push(b);b.next.push(a);}
 // Only closed contours contribute material. An unclosed sheet can never fill another body's opening.
 const visited=new Set(), contour=[];let isClosedShell;
 for(const p of points.values()){
  if(visited.has(p)||!p.next.length)continue;
  const component=[],queue=[p];visited.add(p);
  let closed=true;
  for(let k=0;k<queue.length;k++){
   const a=queue[k];component.push(a);
   if(a.next.length%2!==0)closed=false;
   for(const b of a.next)if(!visited.has(b)){visited.add(b);queue.push(b);}
  }
  if(!closed)continue;
  // A loop from an open tube is not a solid disk. Resolve closure per connected source shell.
  isClosedShell ||= closedSectionShells(vertices,faces);
  if(component.some(p=>!isClosedShell[p.sourceVertex]))continue;
  for(const a of component)for(const b of a.next)if(a.x<b.x)contour.push([a,b]);
 }
 // Even/odd intervals between contours cover concavities, cavities and islands exactly.
 const xMin=box[0][u],xMax=box[1][u],yMin=box[0][v],yMax=box[1][v];
 const events=new Map();
 function eventAt(x){
  let e=events.get(x);
  if(!e){e={x,starts:[],ends:[]};events.set(x,e);}
  return e;
 }
 for(const [a,b] of contour){
  const x0=Math.max(a.x,xMin),x1=Math.min(b.x,xMax);
  if(x1-x0<=eps)continue;
  const edge={x:a.x,y:a.y,slope:(b.y-a.y)/(b.x-a.x)};
  eventAt(x0).starts.push(edge);eventAt(x1).ends.push(edge);
  for(const limit of [yMin,yMax]){
   if(limit<=Math.min(a.y,b.y)||limit>=Math.max(a.y,b.y))continue;
   const x=a.x+(limit-a.y)/edge.slope;if(x>x0&&x<x1)eventAt(x);
  }
 }
 const scan=[...events.values()].sort((a,b)=>a.x-b.x),active=new Set();
 function point(x,y){const p=[0,0,0];p[axis]=value;p[u]=x;p[v]=y;return p;}
 const yAt=(edge,x)=>edge.y+(x-edge.x)*edge.slope;
 const bounded=y=>Math.min(yMax,Math.max(yMin,y));
 for(let i=0;i+1<scan.length;i++){
  const e=scan[i],x0=e.x,x1=scan[i+1].x;
  for(const edge of e.ends)active.delete(edge);
  for(const edge of e.starts)active.add(edge);
  if(x1-x0<=eps||!active.size||active.size%2)continue;
  const xmid=(x0+x1)/2;
  const ordered=[...active].sort((a,b)=>yAt(a,xmid)-yAt(b,xmid));
  for(let j=0;j<ordered.length;j+=2){
   const lower=ordered[j],upper=ordered[j+1];
   const l0=bounded(yAt(lower,x0)),l1=bounded(yAt(lower,x1)),h0=bounded(yAt(upper,x0)),h1=bounded(yAt(upper,x1));
   if(h1-l1>eps)output.push(point(x0,l0),point(x1,l1),point(x1,h1));
   if(h0-l0>eps)output.push(point(x0,l0),point(x1,h1),point(x0,h0));
  }
 }
}

function currentCapSection(box) {
 if(!secAPI && $('sliceAxis').value==='none'){
  if(currentCapSection.last){currentCapSection.last=null;releaseOpaqueCaps();}
  return null;
 }
 const key=box[0].join(',')+';'+box[1].join(',');
 if(currentCapSection.last?.key===key)return currentCapSection.last;
 const limits=focCut(box),planes=[];
 for(let axis=0;axis<3;axis++){
  if(limits[0][axis]>-1e19)planes.push([axis,limits[0][axis]]);
  if(limits[1][axis]<1e19&&limits[1][axis]!==limits[0][axis])planes.push([axis,limits[1][axis]]);
 }
 const memo=new WeakMap(), empty=[];
 const single=planes.length===1?planes[0]:null;
 const crosses=single?bounds=>bounds[0][single[0]]<single[1]&&bounds[1][single[0]]>single[1]:bounds=>{
  for(const [axis,value] of planes)if(bounds[0][axis]<value&&bounds[1][axis]>value)return true;
  return false;
 };
 const state={key,crosses,triangles(object){
   const identity=object.g||object._vc||object, prior=memo.get(identity);
   if(prior!==undefined)return prior;
   let result=null;
   const bounds=object.bounds;
   for(const [axis,value] of planes){
    if(value<=bounds[0][axis] || value>=bounds[1][axis])continue;
    result ||= [];
    cutMaterialTriangles(object,axis,value,box,result);
   }
   const triangles=result?.length?result:empty;
   memo.set(identity,triangles);return triangles;
 }};
 currentCapSection.last=state;return state;
}

// The measuring ray intersects the same finite material triangles as the native pick buffers.
function pickMaterialCap(object,triangles,origin,ray,best){
 for(let i=0;i<triangles.length;i+=3){
  const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
  const axis=a[0]===b[0]&&a[0]===c[0]?0:a[1]===b[1]&&a[1]===c[1]?1:2;
  if(Math.abs(ray[axis])<1e-14)continue;
  const t=(a[axis]-origin[axis])/ray[axis];
  if(t<0||t>1||(best&&t>=best.t))continue;
  const u=(axis+1)%3,v=(axis+2)%3,x=origin[u]+ray[u]*t,y=origin[v]+ray[v]*t;
  const eps=Math.max(1e-9,Number.EPSILON*64*Math.max(1,Math.abs(x),Math.abs(y)));
  const orient=(p,q)=>{
   const dx=q[u]-p[u],dy=q[v]-p[v],cross=dx*(y-p[v])-dy*(x-p[u]);
   const tol=eps*(Math.abs(dx)+Math.abs(dy));
   return cross>tol?1:cross < -tol?-1:0;
  };
  const o1=orient(a,b),o2=orient(b,c),o3=orient(c,a);
  if((o1<0||o2<0||o3<0)&&(o1>0||o2>0||o3>0))continue;
  const normal=[0,0,0];normal[axis]=ray[axis]>0?-1:1;
  best={t,o:object,point:origin.map((val,k)=>val+t*ray[k]),normal,onSection:true};
 }
 return best;
}

// Opaque caps use a dedicated buffer; picks and sorted transparent faces keep streaming.
function releaseOpaqueCaps(){
 const gpu=submitCapsGL.gpu;
 if(gpu?.opaqueBuf){gl.deleteBuffer(gpu.opaqueBuf);gpu.opaqueBuf=null;gpu.opaqueBatch=null;}
}
function sameCapBatch(previous,next){
 if(!previous || previous.length!==next.length)return false;
 for(let i=0;i<next.length;i++){
  const a=previous[i],b=next[i];
  if(a.positions!==b.positions||a.bias!==b.bias||a.r!==b.r||a.g!==b.g||a.b!==b.b||a.a!==b.a)return false;
 }
 return true;
}
function freeCapBuffers(){
 releaseOpaqueCaps();
 const gpu=submitCapsGL.gpu;
 if(gpu){gl.deleteBuffer(gpu.buf);gl.deleteProgram(gpu.program);submitCapsGL.gpu=null;}
 currentCapSection.last=null;
}

function submitCapsGL(items,section,view,picking,mode,restore,opaque) {
 if(!section||!items.length||(!picking&&mode==='outline'))return 0;
 const batch=[],seen=new Set();let count=0;
 for(const item of items){
  const id=item.r.id,body=D.byId.get(id);
  if(!section.crosses(body.bounds))continue;
  const positions=section.triangles(body);
  if(!positions.length||seen.has(id))continue;
  seen.add(id);
  const pickId=body.pickId;
  const chosen=selection===id;
  const color=picking?[(pickId&255)/255,((pickId>>>8)&255)/255,((pickId>>>16)&255)/255]:
     chosen?(sp('selectA',S().background==='dark')||[1,.48,.10]):
     item.t||colour(body);
  const shade=picking||chosen?1:.76;
  const bias=zRankOn&&optimizer.mode==='deriv'?(chosen?15:zRank(body))*Z_STEP_NDC:0;
  batch.push({positions,bias,r:color[0]*shade,g:color[1]*shade,b:color[2]*shade,a:picking?1:item.a});
  count+=positions.length;
 }
 if(!count)return 0;
 let gpu=submitCapsGL.gpu;
 if(!gpu){
  const program=compile('attribute vec4 p; attribute vec4 c; uniform mat4 m; varying mediump vec4 color; void main(){color=c;gl_Position=m*vec4(p.xyz,1.);gl_Position.z-=p.w;}',
   'precision mediump float; varying mediump vec4 color; void main(){gl_FragColor=color;}');
  gpu=submitCapsGL.gpu={program,buf:gl.createBuffer(),m:gl.getUniformLocation(program,'m'),p:gl.getAttribLocation(program,'p'),c:gl.getAttribLocation(program,'c')};
 }
 const reusable=opaque&&!picking;
 if(reusable&&!gpu.opaqueBuf)gpu.opaqueBuf=gl.createBuffer();
 gl.useProgram(gpu.program);gl.uniformMatrix4fv(gpu.m,false,view);
 for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);
 gl.bindBuffer(gl.ARRAY_BUFFER,reusable?gpu.opaqueBuf:gpu.buf);
 if(!reusable||!sameCapBatch(gpu.opaqueBatch,batch)){
  const bytes=new Float32Array(count*8);let offset=0;
  for(const {positions,bias,r,g,b,a} of batch)for(const p of positions){
   bytes[offset++]=p[0];bytes[offset++]=p[1];bytes[offset++]=p[2];bytes[offset++]=bias;
   bytes[offset++]=r;bytes[offset++]=g;bytes[offset++]=b;bytes[offset++]=a;
  }
  gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.DYNAMIC_DRAW);
  if(reusable)gpu.opaqueBatch=batch;
 }
 gl.enableVertexAttribArray(gpu.p);gl.vertexAttribPointer(gpu.p,4,gl.FLOAT,false,32,0);
 gl.enableVertexAttribArray(gpu.c);gl.vertexAttribPointer(gpu.c,4,gl.FLOAT,false,32,16);
 gl.drawArrays(gl.TRIANGLES,0,count);restore();return 1;
}

function drawCanvas(){hovSnapOk=false;
 if(r24LegacyCanvas){drawLegacyCanvas();return;}if(disposed)return;
 const w=canvas.width,h=canvas.height,right=[-Math.sin(az),Math.cos(az),0],eye=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],up=cross(eye,right),factor=h/(2*scale),offset=r23CenterOffset()*w/2,oy=sheetOffsetY()*h/2;
 const project=p=>{const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];return [w/2+offset+(right[0]*x+right[1]*y+right[2]*z)*factor,h/2-oy-(up[0]*x+up[1]*y+up[2]*z)*factor,eye[0]*x+eye[1]*y+eye[2]*z];};
 hovProj=project;visible=currentVisible();const cutBox=clip();const stats=r24Rasterizer.render(ctx2,{w,h,objects:visible,matrix:viewmatrix(),culler:r23Culler,box:cutBox,capSection:currentCapSection(cutBox),project,light:norm([.4,-.65,.8]),...partCanvas(),partTint:partTintCanvas(),alpha:(o,base,selected)=>muGhost(o)&&(!selected||overlayConcrete.has(o.renderId)||overlayCover.has(o.renderId))?muGhostAlpha(o):bodyDisplayAlpha(o,base,selected),pickThroughObject:o=>refPickThrough(o)||ghostNoPickOf(o),selected:selection,settings:S(),pal:{bg:S().background==='white'?null:sp('bgA',S().background==='dark'),edge:sp('edgeA',S().background==='dark'),'select-edge':sp('select-edgeA',S().background==='dark')},interacting,bias:Math.min(Math.max(radius*5,1)*.00003,.0005),zRank,zStep:zRankOn?Z_STEP_M:0,edges:$('edges').checked,pixelRatio:h/canvas.clientHeight});
 frame++;drawMs=stats.cpuMs;pickFaces=[];$('renderInfo').textContent=visible.length.toLocaleString('ru-RU')+' отображений · '+stats.triangles.toLocaleString('ru-RU')+' треуг. · Canvas Z';
}
function drawLegacyCanvas(){
 if(disposed)return;const start=performance.now(),w=canvas.width,h=canvas.height,ctx=ctx2,s=S();visible=currentVisible();ctx.fillStyle=s.background==='white'?'#ffffff':sp('bg',s.background==='dark',s.background==='dark'?'#152733':'#f1f7f9');ctx.fillRect(0,0,w,h);
 const right=[-Math.sin(az),Math.cos(az),0],eye=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],up=cross(eye,right),factor=h/(2*scale),light=norm([.4,-.65,.8]),clipbox=clip(),out=[],m=viewmatrix(),offset=r23CenterOffset()*w/2,oy=sheetOffsetY()*h/2;
 const project=p=>{const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];return [w/2+offset+(right[0]*x+right[1]*y+right[2]*z)*factor,h/2-oy-(up[0]*x+up[1]*y+up[2]*z)*factor,eye[0]*x+eye[1]*y+eye[2]*z];};
 function clipping(poly){for(let axis=0;axis<3;axis++)for(let side=0;side<2;side++){const next=[],cut=clipbox[side][axis];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=side?a[axis]<=cut:a[axis]>=cut,ib=side?b[axis]<=cut:b[axis]>=cut;if(ia)next.push(a);if(ia!==ib){const t=(cut-a[axis])/(b[axis]-a[axis]);next.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}poly=next;if(!poly.length)return [];}return poly;}
 for(const o of visible){if(!o.v||!o.f||!r23Culler.isVisible(o.bounds,m)||[0,1,2].some(k=>o.bounds[1][k]<clipbox[0][k]||o.bounds[0][k]>clipbox[1][k]))continue;
  let geo=cache.get(o.renderId);if(!geo){const normals=new Float32Array(o.f.length*3),shades=new Uint8Array(o.f.length);
   for(let j=0;j<o.f.length;j++){const f=o.f[j],a=o.v[f[0]],b=o.v[f[1]],c=o.v[f[2]],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const len=Math.hypot(nx,ny,nz)||1;nx/=len;ny/=len;nz/=len;normals[j*3]=nx;normals[j*3+1]=ny;normals[j*3+2]=nz;shades[j]=Math.round((.42+.58*Math.abs(nx*light[0]+ny*light[1]+nz*light[2]))*255);}
   geo={normals,shades,bytes:normals.byteLength+shades.byteLength};cache.set(o.renderId,geo);
  }
  const projected=o.v.map(project),needClip=[0,1,2].some(k=>o.bounds[0][k]<clipbox[0][k]||o.bounds[1][k]>clipbox[1][k]),col=colour(o),opacity=muGhost(o)&&(o.renderId!==selection||overlayConcrete.has(o.renderId)||overlayCover.has(o.renderId))?muGhostAlpha(o):bodyDisplayAlpha(o,col[3],o.renderId===selection),palette=new Map();
  for(let j=0;j<o.f.length;j++){const ni=j*3;if(geo.normals[ni]*eye[0]+geo.normals[ni+1]*eye[1]+geo.normals[ni+2]*eye[2]<=0)continue;const f=o.f[j];let pp;
   if(needClip){const poly=clipping(f.map(k=>o.v[k]));if(poly.length<3)continue;pp=poly.map(project);}else pp=[projected[f[0]],projected[f[1]],projected[f[2]]];
   let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity,depth=0,area=0;for(let k=0;k<pp.length;k++){const a=pp[k],b=pp[(k+1)%pp.length];xmin=Math.min(xmin,a[0]);ymin=Math.min(ymin,a[1]);xmax=Math.max(xmax,a[0]);ymax=Math.max(ymax,a[1]);depth+=a[2];area+=a[0]*b[1]-b[0]*a[1];}if(xmax<0||xmin>w||ymax<0||ymin>h||Math.abs(area)<.05)continue;
   const shade=s.lighting==='flat'?255:geo.shades[j];let color=palette.get(shade);if(!color){color='rgba('+Math.round(col[0]*shade)+','+Math.round(col[1]*shade)+','+Math.round(col[2]*shade)+','+opacity+')';palette.set(shade,color);}
   out.push({pp,depth:depth/pp.length,id:o.renderId,soft:opacity<.99,bounds:[xmin,ymin,xmax,ymax],color,opaque:opacity>=.999});
  }
 }
 out.sort((a,b)=>a.depth-b.depth);for(const f of out){ctx.beginPath();ctx.moveTo(f.pp[0][0],f.pp[0][1]);for(let k=1;k<f.pp.length;k++)ctx.lineTo(f.pp[k][0],f.pp[k][1]);ctx.closePath();ctx.fillStyle=f.color;if(s.mode!=='outline'){ctx.fill();if(f.opaque){ctx.strokeStyle=f.color;ctx.lineWidth=.45;ctx.stroke();}}}
 // Feature edges, not triangulation seams. Drawing only after motion settles.
 if(!interacting||!s.adaptive){const targets=visible.filter(o=>o.renderId===selection||$('edges').checked||s.mode!=='solid');for(const o of targets){if(!o.v||!r23Culler.isVisible(o.bounds,m))continue;let g=cache.get(o.renderId);if(!g)continue;if(!g.edges){const ce=window.AtlasCreaseEdgesVF(o.v,o.f);g.edges=[];for(let k=0;k<ce.length;k+=2)g.edges.push({p:ce[k],q:ce[k+1]});}
   ctx.strokeStyle=o.renderId===selection?sp('select-edge',s.background==='dark','#f57c1a'):sp('edge',s.background==='dark',s.background==='dark'?'#93b1c080':'#2c4c5f60');ctx.lineWidth=Math.max(.6,h/canvas.clientHeight*.7);ctx.beginPath();for(const e of g.edges){const a=o.v[e.p],b=o.v[e.q];if([a,b].some(p=>[0,1,2].some(k=>p[k]<clipbox[0][k]||p[k]>clipbox[1][k])))continue;const pa=project(a),pb=project(b);ctx.moveTo(pa[0],pa[1]);ctx.lineTo(pb[0],pb[1]);}ctx.stroke();
  }}
 pickFaces=out;frame++;drawMs=performance.now()-start;$('renderInfo').textContent=visible.length.toLocaleString('ru-RU')+' отображений · '+out.length.toLocaleString('ru-RU')+' граней · Canvas';
}

// On an empty pixel, use only actually visible pixels of a thin engineering object.
const THIN_PICK_PX=8;
function thinPickObject(o){
 if(!o||!o.g)return false;
 const r=o.albumRecord||{};
 return /труб|кабел|воздуховод|pipe|duct|cable/i.test([o.name,r.category,r.module].join(' ')) &&
   !/фасон|упор|футляр|муфт|креплен|колодец|канал кабель|врезк|проходк|wall|стен|маркер/i.test(o.name||'');
}
function nearbyThin(x,y,sx,sy,readId){
 const rx=Math.ceil(THIN_PICK_PX*sx),ry=Math.ceil(THIN_PICK_PX*sy),eligible=new Map(),visible=visibleState().ids;
 let best=null,bestDistance=THIN_PICK_PX**2+1e-9;
 for(let dy=-ry;dy<=ry;dy++)for(let dx=-rx;dx<=rx;dx++){
  const distance=(dx/sx)**2+(dy/sy)**2;
  if(distance>=bestDistance)continue;
  const id=readId(x+dx,y+dy);
  if(!id)continue;
  if(!eligible.has(id)){
   const o=byPickId.get(id);
   eligible.set(id,o&&o.pickId===id&&visible.has(o.renderId)&&thinPickObject(o)?o:null);
  }
  if(eligible.get(id)){best=eligible.get(id);bestDistance=distance;}
 }
 return best;
}
function nearbyThinGL(x,y,sx,sy){
 const r=Math.ceil(THIN_PICK_PX*Math.max(sx,sy)),size=2*r+1;
 draw(true,{x,y,size});
 const pixels=new Uint8Array(size*size*4);
 gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return nearbyThin(x,y,sx,sy,(px,py)=>{
  if(px<0||py<0||px>=canvas.width||py>=canvas.height)return 0;
  const i=((py-y+r)*size+px-x+r)*4;
  return pixels[i]+(pixels[i+1]<<8)+(pixels[i+2]<<16);
 });
}
function pickCanvas(e){if(!r24LegacyCanvas){
 if(queued||r24Rasterizer.width!==canvas.width||r24Rasterizer.height!==canvas.height)drawCanvas();
 const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;
 const x=Math.floor((e.clientX-rect.left)*sx),y=Math.floor((e.clientY-rect.top)*sy);
 const id=r24Rasterizer.pick(x,y),o=byPickId.get(id);
 if(o&&o.pickId===id){rememberOrbitHit(o,e);if(!partClick(o,e))select(o.renderId);}
 else if(!id){const near=nearbyThin(x,y,sx,sy,(px,py)=>r24Rasterizer.pick(px,py));if(near)select(near.renderId);}
 request();return;
 }const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
 function inside(poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
 for(let i=pickFaces.length-1;i>=0;i--){const f=pickFaces[i],b=f.bounds;if(f.soft&&S().pickThrough)continue;const hit=D.byId.get(f.id);if(muGhost(hit)||hit?.transientOverlay)continue;if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&inside(f.pp)){const o=D.byId.get(f.id);if(o)rememberOrbitHit(o,e);select(f.id);break;}}request();
}

function draw(pick=false,pickPoint=null,focusPickId=null){if(!pick){selNotify();camNotify();if(hoverId&&!hoverEnabled()){hovSnapOk=false;hoverOff(true);}if(hoverId&&readyVersion===sceneVersion&&!visibleState().ids.has(hoverId)){hovSnapOk=false;hoverOff(true);}}if((readyVersion!==sceneVersion&&(pick||partialVersion!==sceneVersion))||disposed)return;if(!gl){if(!pick){drawCanvas();if(!window.__ATLAS_FIRST_FRAME)window.__ATLAS_FIRST_FRAME=performance.now();drawAxis();r23Overlay();hovSnapOk=false;if(hoverId)hoverPaint();}return;}if(gl.isContextLost()||!optimizer.ready)return;
 const start=performance.now(),s=S();const visState=visibleState();visible=visState.list;const visibleIds=visState.ids,cullMatrix=viewmatrix(),pickN=pick?Math.max(1,pickPoint?.size|0):1,m=pick?(pickN>1?regionMatrix(cullMatrix,pickPoint.x-(pickN>>1),pickPoint.y-(pickN>>1),pickN):AtlasGraphics24.pickMatrix(cullMatrix,pickPoint?.x??Math.floor(canvas.width/2),pickPoint?.y??Math.floor(canvas.height/2),canvas.width,canvas.height)):cullMatrix,box=clip(),selected=objSelected()?.pickId||-1,hovP=!pick&&hoverId&&hoverId!==selection?(D.byId.get(hoverId)?.pickId??-1):-1,eye=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)];
 const DS=optimizer.stride>=20&&optimizer.stride<=32?optimizer.stride:20,fxT=!pick&&gfxFxaaOn()?gfxFxTarget(canvas.width,canvas.height):null;   /* 1.1 G: шаг вершины из буфера (24 — с нормалью); FXAA — кадр в текстуру */
 gl.bindFramebuffer(gl.FRAMEBUFFER,pick?optimizer.pickTarget(pickN,pickN).fbo:fxT?fxT.fbo:null);gl.viewport(0,0,pick?pickN:canvas.width,pick?pickN:canvas.height);
 const bg=s.background==='white'?[1,1,1]:sp('bgA',s.background==='dark')||(s.background==='dark'?[.082,.153,.20]:[.946,.961,.973]);gl.clearColor(pick?0:bg[0],pick?0:bg[1],pick?0:bg[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const matReq=!pick&&optimizer.mode==='deriv'&&matOn();if(matReq)gfxPrepareMaterials();const mfx=matReq&&!!P2M;if(mfx)matGradient(s);   /* 1.1 G4: небо */gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.DITHER);gl.depthMask(true);if(optimizer.mode==='deriv')gfxSelectProgram(mfx);const deriv=optimizer.mode==='deriv',L=deriv?loc2:loc;gl.useProgram(deriv?program2:program);gl.uniformMatrix4fv(L.uVP,false,m);gl.uniform1f(L.uPick,pick?1:0);const partR=!pick&&s.mode!=='outline'&&selPart&&selPart.id===selection?selPart:null;let partIt=null;gl.uniform1f(L.uSelected,partR?-1:selected);gl.uniform3fv(L.uSelColor,(sp('selectA',s.background==='dark')||[1,.48,.10,1]).slice(0,3));gl.uniform1f(L.uZB,0);gl.uniform1f(L.uLighting,s.lighting==='flat'?0:1);gl.uniform3fv(L.uEye,eye);gl.uniform3fv(L.uLow,box[0]);gl.uniform3fv(L.uHigh,box[1]);if(deriv){gl.uniform1f(L.uZR,zRankOn?Z_STEP_NDC:0);gl.uniform1f(L.uSmooth,GFX.smooth?1:0);}
 for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);for(const a of (deriv?[ap2,ac2,ak2,an2].filter(a=>a>=0&&(a!==an2||DS>=24)):[ap,an,ac,aid]))gl.enableVertexAttribArray(a);
 let bound=null;function bind(kind){if(deriv){if(bound)return;bound='all';gl.bindBuffer(gl.ARRAY_BUFFER,optimizer.vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,optimizer.ibo);gl.vertexAttribPointer(ap2,3,gl.FLOAT,false,DS,0);gl.vertexAttribPointer(ac2,4,gl.UNSIGNED_BYTE,true,DS,12);gl.vertexAttribPointer(ak2,4,gl.UNSIGNED_BYTE,true,DS,16);if(an2>=0&&DS>=24)gl.vertexAttribPointer(an2,3,gl.BYTE,true,DS,20);else if(an2>=0)gl.vertexAttrib3f(an2,0,0,0);return;}if(bound===kind)return;bound=kind;gl.bindBuffer(gl.ARRAY_BUFFER,kind==='opaque'?optimizer.solid:optimizer.glass);if(optimizer.indexed)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,kind==='opaque'?optimizer.solidIndices:optimizer.glassIndices);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,32,12);gl.vertexAttribPointer(ac,4,gl.UNSIGNED_BYTE,true,32,24);gl.vertexAttribPointer(aid,1,gl.FLOAT,false,32,28);}
 const ranges=optimizer.ranges.filter(r=>visibleIds.has(r.id)&&optimizer.culler.isVisible(r.bounds,pick&&pickN>1?m:cullMatrix)&&[0,1,2].every(k=>r.bounds[1][k]>=box[0][k]&&r.bounds[0][k]<=box[1][k]));optimizer.culled=visible.length-ranges.length;let calls=0;
 const solids=[],glass=[],hlC=hlSet&&!pick?hlColor():null;for(const r of ranges){const ro=D.byId.get(r.id),gh=muGhost(ro),a=gh&&(r.pickId!==selected||overlayConcrete.has(ro.renderId)||overlayCover.has(ro.renderId))?muGhostAlpha(ro):bodyDisplayAlpha(ro,r.alpha,r.pickId===selected);if(pick&&(refPickThrough(ro)||ghostNoPickOf(ro))&&ro.renderId!==focusPickId)continue;if(pick&&(s.pickThrough||gh)&&a<.99&&!(isRefBody(ro)&&ro.renderId===focusPickId))continue;const item={r,a,t:hlC&&r.pickId!==selected&&hlSet.has(r.id)?hlC:tintMap&&!pick?tintMap.get(r.id)||null:null,depth:dot(r.bounds[0],eye)+dot(r.bounds[1],eye)};if(partR&&r.pickId===selected)partIt=item;if(pick||a>=.999)solids.push(item);else if(partIt===item&&partR.t1*3<=r.count){for(const [st,n] of [[r.start,partR.t0*3],[r.start+partR.t1*3,r.count-partR.t1*3]])if(n>0)glass.push(Object.assign({},item,{r:Object.assign({},r,{start:st,count:n})}));}else glass.push(item);}
 let first=-1,count=0,kind=null,alphaValue=1,tintValue=null;gl.uniform4f(L.uTint,0,0,0,0);
 function flush(){if(count){bind(kind);gl.uniform1f(L.uAlpha,alphaValue);if(tintValue)gl.uniform4f(L.uTint,tintValue[0],tintValue[1],tintValue[2],1);else if(tintMap||hlSet)gl.uniform4f(L.uTint,0,0,0,0);if(optimizer.indexed)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,first*4);else gl.drawArrays(gl.TRIANGLES,first,count);calls++;}first=-1;count=0;}
 function run(items){for(const {r,a,t} of items){if(first>=0&&r.kind===kind&&a===alphaValue&&t===tintValue&&r.start===first+count)count+=r.count;else{flush();first=r.start;count=r.count;kind=r.kind;alphaValue=a;tintValue=t;}}flush();}
/* 1.0.17 Е-1: при окраске непрозрачные тела без цвета — в прежнем порядке, окрашенные — группами (буфер, альфа, цвет): WEBGL_multi_draw — один вызов на группу, без него — по смежным диапазонам. Без окраски — прежний run(). */
 function runTint(items){const plain=[],groups=new Map();for(const it of items){if(!it.t){plain.push(it);continue;}const k=it.r.kind+'|'+it.a+'|'+it.t.join(',');let g=groups.get(k);if(!g)groups.set(k,g=[]);g.push(it);}const MD=gl.getExtension('WEBGL_multi_draw');if(!MD)run(plain);else{gl.uniform4f(L.uTint,0,0,0,0);let i=0;while(i<plain.length){const k0=plain[i].r.kind,a0=plain[i].a,st=[],ct=[];for(;i<plain.length&&plain[i].r.kind===k0&&plain[i].a===a0;i++){const r=plain[i].r,n=st.length;if(n&&st[n-1]+ct[n-1]===r.start)ct[n-1]+=r.count;else{st.push(r.start);ct.push(r.count);}}bind(k0);gl.uniform1f(L.uAlpha,a0);if(st.length===1){if(optimizer.indexed)gl.drawElements(gl.TRIANGLES,ct[0],gl.UNSIGNED_INT,st[0]*4);else gl.drawArrays(gl.TRIANGLES,st[0],ct[0]);}else if(optimizer.indexed)MD.multiDrawElementsWEBGL(gl.TRIANGLES,new Int32Array(ct),0,gl.UNSIGNED_INT,new Int32Array(st.map(x=>x*4)),0,st.length);else MD.multiDrawArraysWEBGL(gl.TRIANGLES,new Int32Array(st),0,new Int32Array(ct),0,st.length);calls++;}}for(const g of groups.values()){g.sort((x,y)=>x.r.start-y.r.start);const st=[],ct=[];for(const {r} of g){const n=st.length;if(n&&st[n-1]+ct[n-1]===r.start)ct[n-1]+=r.count;else{st.push(r.start);ct.push(r.count);}}const it=g[0];bind(it.r.kind);gl.uniform1f(L.uAlpha,it.a);gl.uniform4f(L.uTint,it.t[0],it.t[1],it.t[2],1);if(MD&&st.length>1){if(optimizer.indexed)MD.multiDrawElementsWEBGL(gl.TRIANGLES,new Int32Array(ct),0,gl.UNSIGNED_INT,new Int32Array(st.map(x=>x*4)),0,st.length);else MD.multiDrawArraysWEBGL(gl.TRIANGLES,new Int32Array(st),0,new Int32Array(ct),0,st.length);calls++;}else for(let i=0;i<st.length;i++){if(optimizer.indexed)gl.drawElements(gl.TRIANGLES,ct[i],gl.UNSIGNED_INT,st[i]*4);else gl.drawArrays(gl.TRIANGLES,st[i],ct[i]);calls++;}}gl.uniform4f(L.uTint,0,0,0,0);tintValue=null;}
 if(!pick)gfxFrameTick();if(deriv&&L.uMatOn){const mt=mfx?matTexture():null;if(mt){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,mt);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(L.uMatOn,1);gl.uniform2f(L.uMatW,matW,matH);const fg=matFog(s);gl.uniform1f(L.uFogK,fg.k);gl.uniform1f(L.uFogE,fg.e);gl.uniform3fv(L.uFogCol,fg.col);}else{gl.uniform1f(L.uMatOn,0);gl.uniform1f(L.uFogK,0);}}   /* 1.1 G4: материалы, дымка */
 if(deriv){const fc=focCut(box);gl.uniform3fv(L.uCutLo,fc[0]);gl.uniform3fv(L.uCutHi,fc[1]);}   /* 1.1 G5: граница разреза */
 const shT=!pick&&deriv&&shOn()&&!gfxWeak()?shRun(visibleIds,box,cullMatrix,DS,fxT):null;shActive=!!shT;if(shT){bound=null;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,shT.tex);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(L.uShOn,1);gl.uniformMatrix4fv(L.uLVP,false,shT.mat);gl.uniform2f(L.uShTexel,1/shT.size,1/shT.size);gl.uniform1f(L.uShBias,shT.bias);gl.uniform1f(L.uShDT,AO_DT?1:0);gl.uniform1f(L.uShPCF,interacting&&s.adaptive?0:1);}else if(deriv)gl.uniform1f(L.uShOn,0);   /* 1.1 G2: тени */
 const aoT=!pick&&deriv&&aoOn()&&solids.length?aoRun(solids,m,box,selected,fxT,DS):null;aoActive=!!aoT;if(aoT){bound=null;gl.uniform1f(L.uAOOn,1);gl.uniform2f(L.uAOInv,1/canvas.width,1/canvas.height);}else if(deriv)gl.uniform1f(L.uAOOn,0);   /* 1.1 G2: затенение углов */
 const capSection=currentCapSection(box);
 function drawCapItems(items,opaque=false){
  calls+=submitCapsGL(items,capSection,m,pick,s.mode,()=>{
   gl.useProgram(deriv?program2:program);bound=null;
   for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);
   for(const a of (deriv?[ap2,ac2,ak2,an2].filter(a=>a>=0&&(a!==an2||DS>=24)):[ap,an,ac,aid]))gl.enableVertexAttribArray(a);
  },opaque);
 }
 if(pick||s.mode!=='outline'){if(!pick&&tintMap)runTint(solids);else run(solids);if(capSection)drawCapItems(solids,true);if(glass.length){if(aoT)gl.uniform1f(L.uAOOn,0);glass.sort((a,b)=>a.depth-b.depth);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 if(!capSection)run(glass);else{
   const pending=[];
   for(const item of glass){
     pending.push(item);
     if(capSection.triangles(D.byId.get(item.r.id)).length){run(pending);pending.length=0;drawCapItems([item]);}
   }
   if(pending.length)run(pending);
 }
 }}
 {const M=setPartTint.m;if(!pick&&s.mode!=='outline'&&M&&M.size){const byCol=new Map();for(const r of ranges){if(r.pickId===selected)continue;const e=M.get(r.id);if(!e||!e.ranges)continue;for(const [t0,t1,c] of e.ranges){if(t1*3>r.count||t1<=t0)continue;let g=byCol.get(c);if(!g)byCol.set(c,g={a:bodyDisplayAlpha(D.byId.get(r.id),r.alpha,false),k:r.kind,st:[],ct:[]});g.st.push(r.start+t0*3);g.ct.push((t1-t0)*3);}}if(byCol.size){const MD=gl.getExtension('WEBGL_multi_draw');gl.uniform1f(L.uSelected,-1);for(const [c,g] of byCol){if(g.a<.999){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}else{gl.disable(gl.BLEND);gl.depthMask(true);}bind(g.k);gl.uniform1f(L.uAlpha,g.a<.999?g.a:1);gl.uniform4f(L.uTint,c[0],c[1],c[2],1);if(MD&&g.st.length>1){if(optimizer.indexed)MD.multiDrawElementsWEBGL(gl.TRIANGLES,new Int32Array(g.ct),0,gl.UNSIGNED_INT,new Int32Array(g.st.map(x=>x*4)),0,g.st.length);else MD.multiDrawArraysWEBGL(gl.TRIANGLES,new Int32Array(g.st),0,new Int32Array(g.ct),0,g.st.length);calls++;}else for(let i=0;i<g.st.length;i++){if(optimizer.indexed)gl.drawElements(gl.TRIANGLES,g.ct[i],gl.UNSIGNED_INT,g.st[i]*4);else gl.drawArrays(gl.TRIANGLES,g.st[i],g.ct[i]);calls++;}}gl.uniform4f(L.uTint,0,0,0,0);gl.uniform1f(L.uSelected,partR?-1:selected);gl.depthMask(true);gl.disable(gl.BLEND);}}}   /* 1.0.17 Е-4: окраска частей */
 if(partR&&partIt){const it=partIt,pr=it.r;if(partR.t1>partR.t0&&partR.t1*3<=pr.count){const pa=it.a<.999?it.a:1;if(pa<1){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}else{gl.disable(gl.BLEND);gl.depthMask(true);}bind(pr.kind);gl.uniform1f(L.uSelected,selected);gl.uniform3fv(L.uSelColor,partSelCol().slice(0,3));gl.uniform1f(L.uAlpha,pa);gl.uniform4f(L.uTint,0,0,0,0);const st=pr.start+partR.t0*3,n=(partR.t1-partR.t0)*3;if(optimizer.indexed)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,st*4);else gl.drawArrays(gl.TRIANGLES,st,n);calls++;gl.uniform1f(L.uSelected,-1);gl.uniform3fv(L.uSelColor,(sp('selectA',s.background==='dark')||[1,.48,.10,1]).slice(0,3));}}   /* 1.0.16 E1-1: часть — второй проход поддиапазона (LEQUAL), альфа как у выбранного тела */
 gl.depthMask(true);gl.disable(gl.BLEND);
 if(!pick&&(!interacting||!s.adaptive||s.mode==='outline')){const edges=ranges.filter(r=>r.pickId===selected||r.pickId===hovP||$('edges').checked||s.mode!=='solid');if(edges.length){const depthPass=($('edges').checked||s.mode!=='solid')&&s.mode!=='outline';if(depthPass){gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);run(solids);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);}const LL=deriv?lineLoc2:lineLoc;gl.useProgram(deriv?lineProgram2:lineProgram);gl.uniform1f(LL.uLB,depthPass?0:.000015);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);if(deriv){gl.enableVertexAttribArray(lineP2);gl.enableVertexAttribArray(lineK2);gl.bindBuffer(gl.ARRAY_BUFFER,optimizer.vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,optimizer.ebo);gl.vertexAttribPointer(lineP2,3,gl.FLOAT,false,DS,0);gl.vertexAttribPointer(lineK2,4,gl.UNSIGNED_BYTE,true,DS,16);}else{gl.enableVertexAttribArray(lineP);gl.enableVertexAttribArray(lineID);gl.bindBuffer(gl.ARRAY_BUFFER,optimizer.edges);if(optimizer.indexed)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,optimizer.edgeIndices);gl.vertexAttribPointer(lineP,3,gl.FLOAT,false,16,0);gl.vertexAttribPointer(lineID,1,gl.FLOAT,false,16,12);}gl.uniformMatrix4fv(LL.uVP,false,m);if(deriv)gl.uniform1f(LL.uZR,zRankOn?Z_STEP_NDC:0);gl.uniform3fv(LL.uLow,box[0]);gl.uniform3fv(LL.uHigh,box[1]);gl.uniform1f(LL.uSelected,selected);gl.uniform4fv(LL.uSelEdge,sp('select-edgeA',s.background==='dark')||[.68,.25,.025,1]);gl.uniform1f(LL.uHover,hovP);gl.uniform2f(LL.uOff,0,0);gl.uniform4fv(LL.uHovEdge,(sp('hover-edgeA',s.background==='dark')||(s.background==='dark'?[.788,.635,1,1]:[.42,.129,.659,1])).slice(0,3).concat([1]));gl.uniform4fv(LL.uEdge,sp('edgeA',s.background==='dark')||(s.background==='dark'?[.68,.8,.87,.65]:[.14,.22,.28,.46]));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 let f=-1,n=0;const finish=()=>{if(n){if(optimizer.indexed)gl.drawElements(gl.LINES,n,gl.UNSIGNED_INT,f*4);else gl.drawArrays(gl.LINES,f,n);calls++;}f=-1;n=0;};for(const r of edges){if(!r.edgeCount)continue;if(f>=0&&r.edgeStart===f+n)n+=r.edgeCount;else{finish();f=r.edgeStart;n=r.edgeCount;}}finish();const hr=hovP>=0&&!(deriv&&focOn)?edges.filter(r=>r.pickId===hovP&&r.edgeCount):[];if(hr.length){const hrc=s.mode!=='outline'?hoverRect(D.byId.get(hoverId),m):null;if(hrc){gl.enable(gl.SCISSOR_TEST);gl.scissor(hrc[0],hrc[1],hrc[2],hrc[3]);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);gl.disable(gl.BLEND);gl.useProgram(deriv?program2:program);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);for(const a of (deriv?[ap2,ac2,ak2,an2].filter(a=>a>=0&&(a!==an2||DS>=24)):[ap,an,ac,aid]))gl.enableVertexAttribArray(a);bound=null;const RM=regionMatrix(m,hrc[0],hrc[1],Math.max(hrc[2],hrc[3])),own=[],oth=[];for(const it of solids){if(!optimizer.culler.isVisible(it.r.bounds,RM))continue;(it.r.pickId===hovP?own:oth).push(it);}for(const it of glass)if(it.r.pickId===hovP)own.push(it);const zl=Math.hypot(m[2],m[6],m[10]);gl.uniform1f(L.uZB,HOVER_TOL*zl);run(oth);gl.uniform1f(L.uZB,HOVER_OWN*zl);run(own);gl.uniform1f(L.uZB,0);gl.colorMask(true,true,true,true);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(deriv?lineProgram2:lineProgram);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);if(deriv){gl.enableVertexAttribArray(lineP2);gl.enableVertexAttribArray(lineK2);gl.bindBuffer(gl.ARRAY_BUFFER,optimizer.vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,optimizer.ebo);gl.vertexAttribPointer(lineP2,3,gl.FLOAT,false,DS,0);gl.vertexAttribPointer(lineK2,4,gl.UNSIGNED_BYTE,true,DS,16);}else{gl.enableVertexAttribArray(lineP);gl.enableVertexAttribArray(lineID);gl.bindBuffer(gl.ARRAY_BUFFER,optimizer.edges);if(optimizer.indexed)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,optimizer.edgeIndices);gl.vertexAttribPointer(lineP,3,gl.FLOAT,false,16,0);gl.vertexAttribPointer(lineID,1,gl.FLOAT,false,16,12);}}gl.uniform1f(LL.uSelected,-1);gl.uniform1f(LL.uHover,-1);const dk=s.background==='dark',hcl=(sp('hover-edgeA',dk)||(dk?[.788,.635,1,1]:[.42,.129,.659,1])).slice(0,3).concat([1]),hha=(sp('hover-haloA',dk)||(dk?[.043,.024,.078,1]:[1,1,1,1])).slice(0,3).concat([1]),pass=(c,offs)=>{gl.uniform4fv(LL.uEdge,c);for(const [dx,dy] of offs){gl.uniform2f(LL.uOff,dx*2/canvas.width,dy*2/canvas.height);for(const r of hr){if(optimizer.indexed)gl.drawElements(gl.LINES,r.edgeCount,gl.UNSIGNED_INT,r.edgeStart*4);else gl.drawArrays(gl.LINES,r.edgeStart,r.edgeCount);calls++;}}},ring=[];for(let dy=-1;dy<=2;dy++)for(let dx=-1;dx<=2;dx++)if(dx<0||dx>1||dy<0||dy>1)ring.push([dx,dy]);pass(hha,ring);pass(hcl,[[0,0],[1,0],[0,1],[1,1]]);gl.uniform2f(LL.uOff,0,0);if(hrc)gl.disable(gl.SCISSOR_TEST);}gl.depthMask(true);gl.disable(gl.BLEND);}}
 if(!pick&&deriv&&focOn&&s.mode!=='outline'){const t0=performance.now(),dk=s.background==='dark';if(hovP>=0){const ho=D.byId.get(hoverId);if(ho)focOutline(ranges.filter(r=>r.pickId===hovP),hovP,ho,m,box,DS,fxT,(sp('hover-edgeA',dk)||(dk?[.788,.635,1,1]:[.42,.129,.659,1])).slice(0,3).concat([.85]),1);}if(selected>=0){const so=objSelected();if(so)focOutline(ranges.filter(r=>r.pickId===selected),selected,so,m,box,DS,fxT,(sp('select-edgeA',dk)||[.68,.25,.025,1]).slice(0,3).concat([1]),2);}focMs=performance.now()-t0;}   /* 1.1 G5: контур фокуса */
 if(fxT)gfxFxResolve(fxT);
 if(!pick){aoTick();if(pendingFocus&&readyVersion===sceneVersion)setTimeout(checkFocus,0);if(!window.__ATLAS_FIRST_FRAME)window.__ATLAS_FIRST_FRAME=performance.now();optimizer.drawCalls=calls;frame++;drawMs=performance.now()-start;$('renderInfo').textContent=visible.length.toLocaleString('ru-RU')+' отображений · '+ranges.reduce((s,r)=>s+r.count/3,0).toLocaleString('ru-RU')+' треуг. · '+calls+' выз. · WebGL';drawAxis();r23Overlay();}
}

/* V12.0 А3: цвета холста из --scene-* по теме страницы; нет переменной — цвет V11.5 */
const scenePal={},SPK=['bg','edge','grid','grid-text','label-bg','label-fg','label-line','axis-x','axis-y','axis-z','axis-center','focus','select','select-edge','bounds','hover-edge','hover-halo','part-select'];let spBg=null;
function cssRGBA(c){const x=cssRGBA.x||(cssRGBA.x=document.createElement('canvas').getContext('2d'));x.fillStyle='#010203';x.fillStyle=c;const v=x.fillStyle;if(v==='#010203')return null;if(v[0]==='#')return [1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255).concat(1);const m=v.match(/[\d.]+/g);return [m[0]/255,m[1]/255,m[2]/255,m[3]===undefined?1:+m[3]];}
function readScenePal(){const cs=getComputedStyle(document.documentElement),p={};for(const k of SPK){const v=cs.getPropertyValue('--scene-'+k).trim();if(v)p[k]=v;}for(const k of ['bg','edge','select','select-edge','hover-edge','hover-halo','part-select'])if(p[k])p[k+'A']=cssRGBA(p[k]);scenePal[document.documentElement.dataset.theme==='dark'?'dark':'light']=p;}
function sp(k,dark,def){if(spBg!==S().background){spBg=S().background;readScenePal();}return (scenePal[dark?'dark':'light']||{})[k]||def;}
document.addEventListener('atlas:theme',()=>{readScenePal();request();});
function drawAxis(){const a=$('axisCanvas');if(!S().xyz)return;const ctx=a.getContext('2d'),d=Math.min(3,devicePixelRatio||1);if(a.width!==100*d||a.height!==95*d){a.width=100*d;a.height=95*d;}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,100,95);const r=[-Math.sin(az),Math.cos(az),0],f=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],u=cross(f,r);const k=S().background==='dark',halo=S().background==='white'?'#ffffff':sp('bg',k,k?'#152733':'#f1f7f9');for(const [i,col,label] of [[0,sp('axis-x',k,'#b04b46'),'X'],[1,sp('axis-y',k,'#477a65'),'Y'],[2,sp('axis-z',k,'#3d6eb6'),'Z']]){const x=48+r[i]*31,y=48-u[i]*31;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(48,48);ctx.lineTo(x,y);ctx.stroke();ctx.font='bold 12px "Golos Text",system-ui';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle=halo;ctx.strokeText(label,x+4,y-3);ctx.fillText(label,x+4,y-3);}ctx.beginPath();ctx.arc(48,48,3,0,Math.PI*2);ctx.fillStyle=sp('axis-center',k,'#253c4a');ctx.fill();}
function request(){if(!request.vq){request.vq=1;setTimeout(()=>{request.vq=0;try{visEvt();}catch(e){}},0);}if(queued||disposed||document.hidden)return;queued=true;requestAnimationFrame(()=>{queued=false;draw();});}document.addEventListener('visibilitychange',()=>{if(!document.hidden)request();});
const isFocus=o=>o.role==='album_world'||o.role==='world_review'||SCF.has(o.role);
/* Ядро 1.0.2 (E1, r2): camera.fit_exclude конфига — владельцы (owner_code записи альбома, иначе group тела), тела которых не участвуют в подгонке кадра по всей сцене (первый кадр, «Домой», кнопки вида, ракурсы) — только без изоляции и без visibleSet; если среди оставшихся нет видимых — подгонка по всем видимым; исключены все — по всем. Центр и масштаб — по урезанному набору, глубина отсечения — по полному. camera.fit_exclude_defer: true — и первый кадр WebGL без них (их блоки — следом). Нет ключа — как прежде. Неизвестный ключ camera — одно предупреждение. Состояние — в свойствах функции (урок К1: без const/let верхнего уровня). */
function fitEx(o){let s=fitEx.s;if(s===undefined){const c=AP&&AP.camera,K=['center','scale','az','el','fit_exclude','fit_exclude_defer','fit_pad'];if(c&&typeof c==='object'){const bad=Object.keys(c).filter(k=>!K.includes(k));if(bad.length)console.warn('Конфиг объекта: camera — неизвестный ключ '+bad.join(', ')+' (известны: '+K.join(', ')+')');if(c.fit_exclude!=null&&!Array.isArray(c.fit_exclude))console.warn('Конфиг объекта: camera.fit_exclude — нужен список owner_code');}const x=c&&Array.isArray(c.fit_exclude)?c.fit_exclude.filter(v=>typeof v==='string'&&v):[];s=fitEx.s=x.length?new Set(x):null;fitEx.d=!!(s&&c.fit_exclude_defer===true);const fp=c&&c.fit_pad;fitEx.p=typeof fp==='number'&&fp>=0&&fp<=1?fp:null;if(fp!=null&&fitEx.p===null)console.warn('Конфиг объекта: camera.fit_pad — нужно число от 0 до 1');}if(!s||!o)return false;const r=o.albumRecord;return s.has(r&&r.owner!=null?String(r.owner):o.group);}
function fitExList(L){if(fitEx.s===undefined)fitEx(null);if(!fitEx.s||isolated||visibleSet)return L;const M=L.filter(o=>!fitEx(o));if(!M.length)return L;const vis=visibleState().ids;if(M.some(o=>vis.has(o.renderId)))return M;const W=L.filter(o=>vis.has(o.renderId));return W.length?W:L;}
function fitExDepth(F,r){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const o of F)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],o.bounds[0][k]);hi[k]=Math.max(hi[k],o.bounds[1][k]);}const c=lo.map((x,i)=>(x+hi[i])/2);return Math.max(r,Math.hypot(...sub(hi,lo))*.58+Math.hypot(...sub(center,c)));}
function preserveVisibleDepth(){const surrounding=currentVisible();if(surrounding.length)radius=fitExDepth(surrounding,radius);focusDepth=0;}
function fitExSplit(L){if(fitEx.s===undefined)fitEx(null);if(!fitEx.s)return false;let a=false,b=false;for(const o of L){if(fitEx(o))a=true;else b=true;if(a&&b)return true;}return false;}
/* 1.0.14 E1: fit(list,{insets,pad}) — кадр в свободный прямоугольник холста (CSS px): описанная сфера габарита (0,58 диагонали × pad) касается меньшей стороны прямоугольника, центр габарита — в центре прямоугольника с учётом сдвигов движка (r23CenterOffset, шторка). Прямоугольник меньше 16 px — без insets. Состояние не держит. */
function fitInsets(lo,hi,fo){const I=fo.insets||{},W=canvas.clientWidth,Hc=canvas.clientHeight,n=v=>Number.isFinite(+v)?Math.max(0,+v):0,L=n(I.left),R=n(I.right),T=n(I.top),B=n(I.bottom),fw=W-L-R,fh=Hc-T-B;if(!(W>0&&Hc>0)||fw<16||fh<16)return false;const rho=Math.max(.05,Math.hypot(...sub(hi,lo))*.58)*(Number.isFinite(fo.pad)&&fo.pad>0?fo.pad:1),asp=canvas.width/canvas.height;scale=Math.max(rho*W/(asp*fw),rho*Hc/fh);const m=lo.map((x,i)=>(x+hi[i])/2),r=[-Math.sin(az),Math.cos(az),0],f=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],u=cross(f,r),tx=2*(L+fw/2)/W-1,ty=1-2*(T+fh/2)/Hc,ox=r23CenterOffset(),oy=sheetOffsetY();center=m.map((v,k)=>v-r[k]*(tx-ox)*scale*asp-u[k]*(ty-oy)*scale);return true;}
/* 1.0.15 E1-5 (r2): провайдер отступов для «вписать всё» (setFitInsets): после обычного fit по всей сцене (первый кадр, «Вписать», Home, смена раздела, ракурсы) проекция габаритов вписываемых тел ставится центром в центр свободного прямоугольника холста (CSS px); масштаб тот же, что без провайдера, и уменьшается, только если габарит (запас 5 %) в прямоугольник не помещается. Нет провайдера, нули, ошибка, прямоугольник < 16 px — прежний кадр. Явный список и {insets} провайдер не трогают. Состояние — fitProvInsets.f (урок К1). */
function fitProvInsets(){const f=fitProvInsets.f;if(typeof f!=='function')return null;let I=null;try{I=f();}catch(e){return null;}if(!I||typeof I!=='object')return null;const n=v=>Number.isFinite(+v)?Math.max(0,+v):0,o={top:n(I.top),right:n(I.right),bottom:n(I.bottom),left:n(I.left)};return o.top+o.right+o.bottom+o.left>0?o:null;}
function fitWholeInsets(list){const I=fitProvInsets();if(!I||!list||!list.length)return false;const W=canvas.clientWidth,Hc=canvas.clientHeight,fw=W-I.left-I.right,fh=Hc-I.top-I.bottom;if(!(W>0&&Hc>0)||fw<16||fh<16)return false;const asp=canvas.width/canvas.height,r=[-Math.sin(az),Math.cos(az),0],f=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],u=cross(f,r);let r0=Infinity,r1=-Infinity,u0=Infinity,u1=-Infinity;for(const o of list){const b=o.bounds;for(let i=0;i<8;i++){const q=[b[i&1?1:0][0],b[i&2?1:0][1],b[i&4?1:0][2]],x=dot(r,q),y=dot(u,q);if(x<r0)r0=x;if(x>r1)r1=x;if(y<u0)u0=y;if(y>u1)u1=y;}}if(!(r1>=r0&&u1>=u0))return false;const need=Math.max((u1-u0)/2/(fh/Hc),(r1-r0)/2/(asp*fw/W))*1.05;if(need>scale)scale=need;const m=center.map((v,k)=>v+r[k]*((r0+r1)/2-dot(r,center))+u[k]*((u0+u1)/2-dot(u,center))),tx=2*(I.left+fw/2)/W-1,ty=1-2*(I.top+fh/2)/Hc,ox=r23CenterOffset(),oy=sheetOffsetY();center=m.map((v,k)=>v-r[k]*(tx-ox)*scale*asp-u[k]*(ty-oy)*scale);return true;}
function fit(list,wh){const noArg=list==null;focusDepth=0;const fo=wh&&typeof wh==='object'?wh:null;if(Array.isArray(list)&&list.some(x=>typeof x==='string'))list=list.map(x=>typeof x==='string'?D.byId.get(idAlias(x)):x).filter(x=>x&&x.bounds);const whole=!list||list===scene||wh===fitExList;if(scScope(scope)?.fit?.all&&!list)list=scene;list=list||scene.filter(isFocus);if(!list.length)list=scene;if(!list.length){request();return;}const full=list;/* 1.0.16 E1-5 (B1): память «вписать всё» — тот же ключ (сцена, вид списка, видимость, ракурс, размеры холста, шторка, сдвиг под карточку, раздел, уровень) — та же камера без пересчёта (fitExList, проекции); провайдер отступов применяется заново. Камера побитно та же. */const mk=whole&&!(fo&&fo.insets)&&(wh===fitExList||full===scene||noArg)?[scene,wh===fitExList?'L':(full===scene||full.length===scene.length)?'S':'U',visibilityKey(),az,el,canvas.clientWidth,canvas.clientHeight,canvas.width,canvas.height,sheetFraction(),r23CenterOffset(),scope,activeLevel]:null,mm=fit.m;if(mk&&mm&&mm.k.length===mk.length&&mm.k.every((v,i)=>v===mk[i])){center=mm.c.slice();radius=mm.r;scale=mm.s;fit.hits=(fit.hits||0)+1;if(fitProvInsets.f)fitWholeInsets(mm.l);request();return;}if(whole)list=fitExList(list);let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const o of list){for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],o.bounds[0][k]);hi[k]=Math.max(hi[k],o.bounds[1][k]);}}center=lo.map((x,i)=>(x+hi[i])/2);radius=Math.max(.05,Math.hypot(...sub(hi,lo))*.58);scale=radius/Math.min(1-sheetFraction(),(canvas.clientWidth*(1+ r23CenterOffset()))/canvas.clientHeight);if(list!==full)radius=fitExDepth(full,radius);if(whole){if(fitEx.s===undefined)fitEx(null);if(fitEx.p!=null){/* 1.0.4 E1: camera.fit_pad — кадр по проекции углов габаритов тел на экран (центр — середина проекции, по середине холста: сдвиг под карточку r23CenterOffset компенсируется), запас fit_pad с каждой стороны; нет ключа — прежняя сфера */const R=[-Math.sin(az),Math.cos(az),0],F=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],U=cross(F,R);let r0=Infinity,r1=-Infinity,u0=Infinity,u1=-Infinity;for(const o of list){const b=o.bounds;for(let i=0;i<8;i++){const q=[b[i&1?1:0][0],b[i&2?1:0][1],b[i&4?1:0][2]],x=dot(R,q),y=dot(U,q);if(x<r0)r0=x;if(x>r1)r1=x;if(y<u0)u0=y;if(y>u1)u1=y;}}const dx=(r0+r1)/2-dot(R,center),dy=(u0+u1)/2-dot(U,center);center=center.map((v,k)=>v+R[k]*dx+U[k]*dy);const A=canvas.clientWidth/canvas.clientHeight;scale=Math.max(.05,Math.max((u1-u0)/2/Math.max(.05,1-sheetFraction()),(r1-r0)/2/A)*(1+2*fitEx.p));const off=r23CenterOffset();if(off)center=center.map((v,k)=>v+R[k]*off*scale*A);}}const fsc=scScope(scope)?.fit?.side_scale;if(fsc&&Math.abs(az)<1e-7&&Math.abs(el)<1e-7)scale=Math.max((hi[2]-lo[2])*fsc,(hi[1]-lo[1])*fsc/(canvas.clientWidth/canvas.clientHeight));fit.m=mk?{k:mk,c:center.slice(),r:radius,s:scale,l:list}:null;if(fo&&fo.insets)fitInsets(lo,hi,fo);else if(whole&&fitProvInsets.f)fitWholeInsets(list);
 // Explicit element framing can keep the orthographic depth of surrounding visible bodies.
 if(fo?.preserveVisibleDepth)preserveVisibleDepth();
 request();}
function resize(){const q=gfxResolution(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight),devicePixelRatio||1,interacting);if(canvas.width!==q.width||canvas.height!==q.height){canvas.width=q.width;canvas.height=q.height;}V.moving(interacting);request();}new ResizeObserver(resize).observe(canvas.parentElement);
function objSelected(){return D.byId.get(selection);}
function pairRecords(){if(isAlbumScope(scope)||objSelected()?.role==='album_world')return [];return scPairs(objSelected());}
/* К1b: разделы проверки строятся по данным объекта — набор 'review_sections', ключ scenes (язык — docs ядра «Разделы проверки: формат scenes»).
   Условия, шаблоны и регулярки разбираются один раз при загрузке набора в функции (без eval / new Function); битая регулярка, неизвестный ключ или
   оператор — одно предупреждение в консоль, раздел открывается. Нет набора — разделов нет. */
function scenesData(){for(const e of DS('review_sections')){if(dsLazyOf(e)||!e.global)continue;const v=window[e.global];if(v&&typeof v==='object'&&v.scenes&&typeof v.scenes==='object')return v.scenes;}return null;}
function scWarn(m){const w=scWarn.seen||(scWarn.seen=new Set());if(w.has(m))return;w.add(m);console.warn('Разделы проверки (scenes): '+m);}
function scRe(src){try{return new RegExp(src);}catch(e){scWarn('регулярное выражение не читается: '+src);return null;}}
function scScope(s){return SC&&SC.scopes&&Object.prototype.hasOwnProperty.call(SC.scopes,s)?SC.scopes[s]:null;}
function scCtl(id){const c=scCtl.cache;if(c&&c.has(id))return c.get(id);const e=document.getElementById(id),v=e?(e.type==='checkbox'?e.checked:e.value):undefined;if(c)c.set(id,v);return v;}   /* на время отбора тел значения переключателей читаются один раз */
function scPathFn(path){const a=String(path).split('.'),key=a[0].startsWith('@')?a.shift().slice(1):null;return ctx=>{let v=key?ctx[key]:ctx.o;for(const k of a){if(v==null)return undefined;v=v[k];}return v;};}
function scExprFn(e){const parts=e.split('|'),h=parts.shift();let get;
 if(h==='scope')get=()=>scope;else if(h==='n')get=()=>scene.length;else if(h==='n:focus')get=()=>scene.filter(isFocus).length;
 else if(h.startsWith('n:role=')){const r=h.slice(7);get=()=>scene.filter(o=>o.role===r).length;}else if(h.startsWith('v:')){const id=h.slice(2);get=()=>scCtl(id);}else get=scPathFn(h);
 const F=parts.map(f=>{const i=f.indexOf(':'),k=i<0?f:f.slice(0,i),a=i<0?'':f.slice(i+1);switch(k){
  case 'fixed':return v=>Number(v).toFixed(+a);case 'round':return v=>Math.round(v);case 'mul':return v=>v*+a;case 'strip':return v=>String(v).replace(a,'');
  case 'pluck':return v=>(v||[]).map(x=>x[a]);case 'join':return v=>(v||[]).join(a);case 'enc':return v=>encodeURIComponent(v);case 'len':return v=>v?v.length:0;
  default:scWarn('неизвестный фильтр шаблона: '+k);return v=>v;}});
 return F.length?ctx=>{let v=get(ctx);for(const f of F)v=f(v);return v;}:get;}
function scTplFn(t){const m=/^\{([^{}]+)\}$/.exec(t);if(m)return scExprFn(m[1]);const P=[];let last=0;t.replace(/\{([^{}]+)\}/g,(all,e,i)=>{P.push(t.slice(last,i),scExprFn(e));last=i+all.length;return all;});P.push(t.slice(last));
 if(P.length===1)return ()=>t;return ctx=>{let s='';for(const p of P)s+=typeof p==='string'?p:String(p(ctx));return s;};}
function scV(x){if(typeof x==='string')return scTplFn(x);if(x&&typeof x==='object'&&!Array.isArray(x)){
 if('if' in x){const c=scC(x.if),a=scV(x.then),b=scV(x.else);return ctx=>c(ctx)?a(ctx):b(ctx);}
 if('cases' in x){const L=(x.cases||[]).map(([c,v])=>[scC(c),scV(v)]),e=scV(x.else);return ctx=>{for(const [c,v] of L)if(c(ctx))return v(ctx);return e(ctx);};}
 if('first' in x){const L=(x.first||[]).map(scV);return ctx=>{for(const f of L){const r=f(ctx);if(r)return r;}return undefined;};}
 if('value' in x){const id=x.value;return ()=>scCtl(id);}if('path' in x)return scPathFn(x.path);scWarn('неизвестное значение: '+Object.keys(x).join(','));return ()=>undefined;}
 return ()=>x;}
function scKeys(){return scKeys.s||(scKeys.s=new Set(['and','or','not','if','then','else','scope','scope_prefix','role','role_prefix','checked','pick','field','all','replace','role_eq_value','role_by_value','field_eq_value','field_eq_scope','in_set','key','in_clip','value','path','eq','ne','in','truthy','starts','ends','includes','gt','len']));}
function scTestFn(c){if('eq' in c){const e=scV(c.eq);return (v,ctx)=>v===e(ctx);}if('ne' in c){const e=scV(c.ne);return (v,ctx)=>v!==e(ctx);}if('in' in c){const L=c.in||[];return v=>L.includes(v);}
 if('truthy' in c){const t=!!c.truthy;return v=>t?!!v:!v;}if('starts' in c){const a=c.starts;return v=>typeof v==='string'&&v.startsWith(a);}if('ends' in c){const a=c.ends;return v=>typeof v==='string'&&v.endsWith(a);}
 if('includes' in c){const a=c.includes;return v=>typeof v==='string'&&v.includes(a);}if('gt' in c){const a=c.gt;return v=>v>a;}if('len' in c){const t=!!c.len;return v=>!!(v&&v.length)===t;}return v=>!!v;}
function scC(c){if(c===true)return ()=>true;if(c===false||c==null)return ()=>false;if(Array.isArray(c)){const L=c.map(scC);return ctx=>L.every(f=>f(ctx));}
 if(typeof c!=='object'){scWarn('условие должно быть объектом: '+JSON.stringify(c));return ()=>false;}for(const k of Object.keys(c))if(!scKeys().has(k))scWarn('неизвестный ключ условия: '+k);
 if('and' in c){const L=(c.and||[]).map(scC);return ctx=>L.every(f=>f(ctx));}if('or' in c){const L=(c.or||[]).map(scC);return ctx=>L.some(f=>f(ctx));}if('not' in c){const f=scC(c.not);return ctx=>!f(ctx);}
 if('if' in c){const a=scC(c.if),b=scC(c.then),d=scC(c.else);return ctx=>a(ctx)?b(ctx):d(ctx);}
 if('scope' in c){const s=c.scope;return Array.isArray(s)?()=>s.includes(scope):()=>scope===s;}if('scope_prefix' in c){const p=String(c.scope_prefix);return ()=>scope.startsWith(p);}
 if('role' in c){const r=c.role;return Array.isArray(r)?ctx=>!!ctx.o&&r.includes(ctx.o.role):ctx=>!!ctx.o&&ctx.o.role===r;}
 if('role_prefix' in c){const p=String(c.role_prefix);return ctx=>!!ctx.o&&typeof ctx.o.role==='string'&&ctx.o.role.startsWith(p);}
 if('checked' in c){const id=c.checked;return ()=>!!scCtl(id);}
 if('pick' in c){const id=c.pick,all=c.all??'all',f=scPathFn(c.field),re=c.replace?scRe(c.replace[0]):null,to=c.replace?c.replace[1]:'';return ctx=>{const v=scCtl(id);if(v===all)return true;let x=f(ctx);if(re&&typeof x==='string')x=x.replace(re,to);return x===v;};}
 if('role_eq_value' in c){const r=c.role_eq_value;return ctx=>!!ctx.o&&ctx.o.role===r.prefix+scCtl(r.value);}
 if('role_by_value' in c){const r=c.role_by_value;return ctx=>{const v=scCtl(r.value);return !!ctx.o&&ctx.o.role===(Object.prototype.hasOwnProperty.call(r.map||{},v)?r.map[v]:r.else);};}
 if('field_eq_value' in c){const f=scPathFn(c.field_eq_value[0]),id=c.field_eq_value[1];return ctx=>f(ctx)===scCtl(id);}if('field_eq_scope' in c){const f=scPathFn(c.field_eq_scope);return ctx=>f(ctx)===scope;}
 if('in_set' in c){const set=c.in_set,f=scPathFn(c.key||'id');return ctx=>{const S=D[set],k=f(ctx);return !!(S&&k!=null&&S[k]);};}
 if('in_clip' in c)return ctx=>{const b=clip(),o=ctx.o;return [0,1,2].every(k=>o.bounds[1][k]>=b[0][k]&&o.bounds[0][k]<=b[1][k]);};
 if('value' in c){const id=c.value,t=scTestFn(c);return ctx=>t(scCtl(id),ctx);}if('path' in c||'field' in c){const f=scPathFn(c.path??c.field),t=scTestFn(c);return ctx=>t(f(ctx),ctx);}
 scWarn('условие без оператора: '+Object.keys(c).join(','));return ()=>false;}
function scCompRules(L){return (L||[]).map(r=>({w:scC(r.when),rules:r.rules?scCompRules(r.rules):null,show:r.rules?null:scC(r.show)}));}
function scCompTexts(L){return (L||[]).map(r=>({w:scC(r.when),t:scV(r.text)}));}
function scCompProps(L){return (L||[]).map(p=>({w:p.when!==undefined?scC(p.when):null,each:p.each?{set:p.each.set,by:p.each.by,match:scPathFn(p.each.match||'id'),path:p.each.path?scPathFn(p.each.path):null,as:p.each.as||'x'}:null,label:scV(p.label),value:scV(p.value)}));}
function scCompSteps(L){return (L||[]).map(s=>s.core?{core:s.core}:{w:s.when!==undefined?scC(s.when):null,with:s.with?{set:s.with.set,by:s.with.by||'id',match:scPathFn(s.with.match||'id'),as:s.with.as||'q'}:null,clear:!!s.clear,props:scCompProps(s.props),steps:s.steps?scCompSteps(s.steps):null,
 warning:'warning' in s?scV(s.warning):null,drawing_text:'drawing_text' in s?scV(s.drawing_text):null,pairs_heading:'pairs_heading' in s?scV(s.pairs_heading):null,pairs_text:'pairs_text' in s?scV(s.pairs_text):null,link:s.link?{href:scV(s.link.href),text:scV(s.link.text)}:null,detail:!!s.detail});}
function scCompile(sc){try{const K={rules:scCompRules(sc.rules),colours:(sc.colours||[]).map(r=>({w:scC(r.when),rgba:r.rgba})),
 pairs:(sc.pairs||[]).map(r=>({w:scC(r.when),set:r.set||null,key:r.key!=null?scV(r.key):null,filter:r.filter?scC(r.filter):null,spread:!!r.spread,map:r.map?Object.entries(r.map).map(([k,v])=>[k,scV(v)]):null})),card:scCompSteps(sc.card),texts:{},state:[]};
 const P=sc.card_pairs||{};K.cp={drawing_text:scCompTexts(P.drawing_text),heading:scCompTexts(P.heading),empty:scCompTexts(P.empty),show:P.show?scRe(P.show):null,click:P.click?{w:scC(P.click.when),ensure_checked:P.click.ensure_checked,fit:P.click.fit}:null};
 const DR=sc.drawing||{};K.dr={default_doc:DR.default_doc,captions:scCompTexts(DR.captions),hrefs:scCompTexts(DR.hrefs),alts:scCompTexts(DR.alts),detail:DR.detail?{key_prefix:DR.detail.key_prefix||'',caption:scV(DR.detail.caption),href:scV(DR.detail.href)}:null};
 for(const [s,v] of Object.entries(sc.scopes||{})){K.texts[s]={};for(const [k,t] of Object.entries(v&&v.texts||{}))K.texts[s][k]=scV(t);}
 for(const [k,e] of Object.entries(sc.state||{}))K.state.push([k,typeof e==='string'?scExprFn(e):{objects:e.in==='objects',w:e.when!==undefined?scC(e.when):null,d:e.distinct?scPathFn(e.distinct):null}]);
 K.eq=sc.equivalent&&sc.equivalent.strip?{field:sc.equivalent.field,re:scRe(sc.equivalent.strip)}:null;return K;}catch(e){console.warn('Разделы проверки (scenes): набор не прочитан',e);return null;}}
function scRun(L,o,ctx){ctx=ctx||{o};for(const r of L){if(r.w(ctx))return r.rules?scRun(r.rules,o,ctx):r.show(ctx);}return false;}
function scColour(o){if(!SCK)return null;const ctx={o};for(const r of SCK.colours)if(r.w(ctx))return r.rgba;return null;}
function scClip(){const c=scScope(scope)?.clip;if(!c)return null;if(c.box)return c.box.map(v=>v.slice());
 if(c.around_role){const h=D.objects.find(o=>o.role===c.around_role),p=c.pad;if(!h)return null;return [h.bounds[0].map((v,i)=>v-p[i]),h.bounds[1].map((v,i)=>v+p[i])];}
 if(c.around){const a=c.around,b=(D[a.set]||[]).find(r=>r[a.key]===scCtl(a.value));return b?[[b[a.center][0]-a.half,b[a.center][1]-a.half,a.z[0]],[b[a.center][0]+a.half,b[a.center][1]+a.half,a.z[1]]]:(c.else||[[-1e5,-1e5,-1e5],[1e5,1e5,1e5]]).map(v=>v.slice());}return null;}
function scPairs(o){if(!SCK)return [];const ctx={o};for(const r of SCK.pairs){if(!r.w(ctx))continue;if(!r.set)return [];let L=D[r.set];if(r.key)L=L?.[r.key(ctx)];L=L||[];
 if(r.filter)L=L.filter(p=>r.filter({o,p}));if(r.map)L=L.map(p=>{const q=r.spread?{...p}:{},c={o,p};for(const [k,f] of r.map)q[k]=f(c);return q;});return L;}return [];}
function scText(L,ctx,d){for(const r of L||[])if(r.w(ctx))return r.t(ctx);return d;}
function scCard(o,prop,steps,ctx){for(const s of steps){if(s.core){if(s.core==='drawing_pairs')scCardPairs(o);continue;}if(s.w&&!s.w(ctx))continue;let c=ctx;
 if(s.with){const S=D[s.with.set],k=s.with.match(ctx),r=Array.isArray(S)?S.find(x=>x[s.with.by]===k):S?S[k]:undefined;if(!r)continue;c={...ctx,[s.with.as]:r};}
 if(s.clear)$('props').replaceChildren();
 for(const p of s.props){if(p.w&&!p.w(c))continue;if(p.each){const L=p.each.path?(p.each.path(c)||[]):(D[p.each.set]||[]).filter(x=>x[p.each.by]===p.each.match(c));for(const x of L){const cc={...c,[p.each.as]:x};prop(p.label(cc),p.value(cc));}continue;}prop(p.label(c),p.value(c));}
 if(s.steps)scCard(o,prop,s.steps,c);if(s.warning)$('objectWarning').textContent=s.warning(c);if(s.drawing_text)$('drawing').textContent=s.drawing_text(c);
 if(s.pairs_heading)$('pairHeading').textContent=s.pairs_heading(c);if(s.pairs_text)$('pairs').textContent=s.pairs_text(c);
 if(s.link){const a=document.createElement('a');a.href=s.link.href(c);a.textContent=s.link.text(c);a.style.display='block';$('pairs').append(a);}if(s.detail)$('detailDrawing').style.display='block';}}
function scCardPairs(o){const P=SCK.cp;$('drawing').disabled=!o.page;$('drawing').textContent=scText(P.drawing_text,{o},'');
 const re=P.show,pairs=scPairs(o).filter(p=>(p.a===o.id||p.b===o.id)&&(!re||re.test(p.classification)));$('pairs').replaceChildren();$('pairHeading').textContent=scText(P.heading,{o,n:pairs.length},'');
 for(const p of pairs.slice(0,20)){const b=document.createElement('button');b.className='pair';b.textContent=(p.a===o.id?p.b:p.a)+(p.surface_gap_mm!==undefined?' · '+p.surface_gap_mm.toFixed(2)+' мм':p.intersection_material_m3!==undefined?' · '+(p.intersection_material_m3*1e6).toFixed(2)+' см³':'');
  b.onclick=()=>{const ids=[p.a,p.b],k=P.click&&P.click.w({o})?P.click:null;if(k&&k.ensure_checked&&!scene.some(q=>q.id===p.b)){const e=document.getElementById(k.ensure_checked);if(e)e.checked=true;rebuild(true);}isolated=false;hidden=new VSet(scene.filter(q=>!ids.includes(q.id)).map(q=>q.renderId));fit(k&&k.fit==='a'?scene.filter(q=>q.id===p.a):scene.filter(q=>ids.includes(q.id)));};$('pairs').append(b);}
 if(!pairs.length)$('pairs').textContent=scText(P.empty,{o},'');}
function scState(){const out={};if(!SCK)return out;for(const [k,e] of SCK.state){if(typeof e==='function'){out[k]=e({o:null});continue;}const src=e.objects?D.objects:scene,L=e.w?src.filter(o=>e.w({o})):src;out[k]=e.d?new Set(L.map(o=>e.d({o}))).size:L.length;}return out;}
function select(id,updateHash=true){if(!partKeep&&selPart){const pi=selPart.id;selPart=null;partHash(pi);atlasEmit('atlas:part',{id:pi,part:null,index:null,source:'select'});}const albumObject=D.byId.get(id);if(['album_world','world_review'].includes(albumObject?.role)){selectAlbum(albumObject,updateHash);return;}$('detailDrawing').style.display='none';$('right').scrollTop=0;selection=id;const o=objSelected();if(!o)return;if(updateHash)document.dispatchEvent(new CustomEvent('atlas:selection',{detail:{id:selection,prev:selPrev,source:'user'}}));selNotify(updateHash?'user':'api');$('selectedName').textContent=o.name;$('selectedId').textContent=o.id;$('objectWarning').textContent=o.note;$('props').replaceChildren();function prop(k,v){if(v===undefined||v===null||v==='')return;const d=document.createElement('div'),s=document.createElement('span'),b=document.createElement('b');s.textContent=k;b.textContent=typeof v==='number'?v.toLocaleString('ru-RU',{maximumFractionDigits:6}):String(v);d.append(s,b);$('props').append(d);}if(SCK)scCard(o,prop,SCK.card,{o});
$('selectionCaption').textContent=o.name;if(updateHash){const at=filteredItems.findIndex(x=>x.renderId===id);if(at>=0)virtualList.scrollTo(at);}for(const b of $('list').querySelectorAll('button'))b.classList.toggle('selected',b.dataset.id===id);if(updateHash){try{writeOwnHash(new URLSearchParams({scope,...Object.fromEntries(Object.entries(SC&&SC.hash_write||{}).map(([k,id])=>[k,scCtl(id)])),id:o.id}));}catch{}}request();}
// R22: complete source world in its original coordinates.
let activeLevel=new URLSearchParams(location.hash.slice(1)).get('level')||'';
function matchesLevel(o){return !activeLevel||o.albumRecord?.level===activeLevel;}
function nodeCount(n){return D.albumHierarchy.order.slice(...n.span).filter(i=>{const r=D.albumIndex[i];return D.byId.has(D.albumIndexToRender[i])&&r.ns==='world'&&r.bucket==='active'&&r.physical&&(!activeLevel||r.level===activeLevel);}).length;}
const albumTreeOff=()=>(window.__ATLAS_OPTIONS||{}).albumTree===false;let levelCountsCache=null,levelCountsN=-1,levelNavKey=null;
function levelCounts(){if(levelCountsCache&&levelCountsN===D.objects.length)return levelCountsCache;const counts=new Map();for(const o of D.objects)if(o.role==='album_world'&&o.albumRecord.bucket==='active'&&o.albumRecord.physical){const level=o.albumRecord.level||'Уровень не определён';counts.set(level,(counts.get(level)||0)+1);}levelCountsCache=counts;levelCountsN=D.objects.length;return counts;}
function renderLevelNavigation(){
 const host=$('levelNavigation');host.hidden=!isAlbumScope(scope)||(['HISTORY','HELPERS','WORLD_REVIEW'].includes(scope)||isPlacedScope(scope)||isMuRebarScope(scope)||isOdScope(scope));
 const counts=levelCounts();
 if(activeLevel&&!counts.has(activeLevel))activeLevel='';$('levelName').textContent=activeLevel||'Все уровни';const lk=activeLevel+'|'+levelCountsN;if(lk===levelNavKey&&$('levelChoices').childElementCount)return;levelNavKey=lk;$('levelChoices').replaceChildren();
 for(const [label,count]of [['Все уровни',[...counts.values()].reduce((a,b)=>a+b,0)],...[...counts].sort((a,b)=>a[0].localeCompare(b[0],'ru',{numeric:true}))]){const value=label==='Все уровни'?'':label,b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(activeLevel===value));const small=document.createElement('small');small.textContent=count.toLocaleString('ru-RU');b.append(small);b.onclick=()=>{activeLevel=value;host.open=false;saved.clear();setScope('BUILDING',false);syncAlbumHash();if(innerWidth<=850)$('left').classList.add('open');};$('levelChoices').append(b);}
}
function isAlbumScope(s){return s==='BUILDING'||s==='HISTORY'||s==='HELPERS'||s==='WORLD_REVIEW'||s.startsWith('TREE:')||isPlacedScope(s)||isMuRebarScope(s)||isOdScope(s);}
function albumNodeId(){return scope.startsWith('TREE:')?scope.slice(5):'building';}
function albumLabel(){if(isOdScope(scope))return odLabel(scope);if(isMuRebarScope(scope))return 'Армирование и узлы МУ покрытия';if(isPlacedScope(scope))return placedGroupFor(scope)?.label||'Размещено по РД';if(scope==='HISTORY')return T('scope.history','История');if(scope==='HELPERS')return 'Вспомогательная мировая геометрия';return D.albumHierarchy.nodes[albumNodeId()]?.label||'Всё здание';}
function isoApply(ids,doFit,src){if(ids==null){isoSet=null;isolated=false;}else{isoSet=new Set([].concat(ids).map(id=>idAlias(id)).filter(id=>D.byId.has(id)));if(!isoSet.size){isoSet=null;isolated=false;}else isolated=true;}isoV++;$('isolate').textContent=isolated?'Вернуть окружение':'Изолировать';if(doFit&&isoSet)fit([...isoSet].map(id=>D.byId.get(id)));request();atlasEmit('atlas:isolate',{on:isolated,ids:isoSet?[...isoSet]:[],source:src||'api'});return isoSet?isoSet.size:0;}
var hashPending=null,selPrev=null;function selNotify(src){const id=selection||null;if(id===selPrev)return;const prev=selPrev;selPrev=id;atlasEmit('atlas:selectionchange',{id,prev,source:src||'api'});}function deselectAll(src){selection=null;if(selPart){const pi=selPart.id;selPart=null;partHash(pi);atlasEmit('atlas:part',{id:pi,part:null,index:null,source:'deselect'});}if(isoSet){isoSet=null;isoV++;}if(isolated){isolated=false;$('isolate').textContent='Изолировать';}$('selectedName').textContent='Выберите элемент на модели или в списке';$('selectedId').textContent='';$('objectWarning').textContent='';$('props').replaceChildren();$('pairs').replaceChildren();$('drawing').disabled=true;$('selectionCaption').textContent='';syncAlbumHash();request();selNotify(src||'api');return true;}function writeOwnHash(p){const own=new Set(['scope','id','level','layer',...Object.keys(SC&&SC.hash_write||{})]);for(const [k,v] of new URLSearchParams(location.hash.slice(1)))if(!own.has(k))p.append(k,v);history.replaceState(null,'','#'+p);}function hashPendingTry(){const q=hashPending;if(!q||q.scope!==scope)return;hashPending=null;const o=scene.find(o=>o.id===q.id||o.renderId===q.id);if(o){select(o.renderId,false);focusElement(o);if(q.part)partApi(o.renderId,q.part);}}function syncAlbumHash(){try{const p=new URLSearchParams({scope});if(activeLevel)p.set('level',activeLevel);const o=objSelected();if(o)p.set('id',o.role==='album_world'?o.renderId:o.id);writeOwnHash(p);}catch{}}
function renderAlbumTree(){
 renderLevelNavigation();const host=$('albumTree');host.hidden=!isAlbumScope(scope)||albumTreeOff();if(host.hidden)return;
 if(scope==='WORLD_REVIEW'){host.hidden=true;return;}
 const H=D.albumHierarchy,node=H.nodes[albumNodeId()]||H.nodes.building;
 $('albumTreePath').replaceChildren();if((['HISTORY','HELPERS','WORLD_REVIEW'].includes(scope)||isPlacedScope(scope)||isMuRebarScope(scope)||isOdScope(scope)))$('albumTreePath').textContent=albumLabel();else{let chain=[],n=node;while(n){if(n.id!=='construction')chain.unshift(n);n=H.nodes[n.parent];}for(const n of chain){const b=document.createElement('button');b.textContent=n.label;b.onclick=()=>setScope(n.id==='building'?'BUILDING':'TREE:'+n.id);$('albumTreePath').append(b,document.createTextNode(' / '));}}
 $('albumTreeItems').replaceChildren();$('albumUp').disabled=albumNodeId()==='building';
 $('albumUp').onclick=()=>setScope(node.parent&&node.parent!=='construction'?'TREE:'+node.parent:'BUILDING');
 $('albumRoot').onclick=()=>setScope('BUILDING');
 const children=node.id==='building'?H.nodes.construction.children:node.children;
 if(scope==='HISTORY'||scope==='HELPERS')return;
 children.filter(id=>H.nodes[id]&&nodeCount(H.nodes[id])>0).forEach(id=>{const n=H.nodes[id],button=document.createElement('button');button.className='album-node';button.dataset.node=id;button.title=n.label+' · '+nodeCount(n)+' действующих тел';const title=document.createElement('span');title.textContent=n.label;button.append(title);const badge=document.createElement('small');badge.textContent=nodeCount(n).toLocaleString('ru-RU');button.append(badge);button.onclick=()=>setScope('TREE:'+id);$('albumTreeItems').append(button);});
}
function selectAlbum(o,updateHash=true){
 selection=o.renderId;if(updateHash)document.dispatchEvent(new CustomEvent('atlas:selection',{detail:{id:selection,prev:selPrev,source:'user'}}));selNotify(updateHash?'user':'api');$('detailDrawing').style.display='none';$('right').scrollTop=0;$('selectedName').textContent=o.name;$('selectedId').textContent=o.id;$('props').replaceChildren();$('pairs').replaceChildren();
 const r=o.albumRecord;$('objectWarning').textContent=[r.bucket==='active'?T('body.active','Действующее тело исходной модели.'):r.bucket==='history'?'Историческая геометрия. Не входит в действующий подсчёт.':'Вспомогательная мировая геометрия. Не входит в действующий подсчёт.',o.note].filter(Boolean).join(' ');
 function prop(k,v){if(v===undefined||v===null||v==='')return;const d=document.createElement('div'),s=document.createElement('span'),b=document.createElement('b');s.textContent=k;b.textContent=typeof v==='object'?JSON.stringify(v):String(v);d.append(s,b);$('props').append(d);}
 prop('Ключ исходного реестра',r.key);prop('Исходный блок',r.block);prop('Пространство / статус',r.ns+' / '+r.bucket);prop('Уровень',r.level);prop('Родитель',r.parent);prop('Геометрия',o.vertexCount+' вершин · '+o.triangleCount+' треугольников');
 if(o.role==='world_review'){const source=worldReviewData.review.find(x=>x.renderId===o.renderId);prop('Инженерный статус','ПРОВЕРОЧНЫЙ 3D СЛОЙ; worldAllowed=false; физический объём не учитывается');prop('Исходный GLB / SHA256',source.source_glb+' / '+source.source_glb_sha256);prop('Смещение',source.offset_authority);prop('Причина проверки',source.reason);}
 if(mu23Id&&o.renderId===mu23Id&&worldRevision){const active=worldRevision.state().active,meta=worldReviewData.mu23;prop(RVT('mu23_prop_edition','Редакция'),active?RVT('mu23_new','Новая геометрия пакета {package}',{package:mu23Pkg}):RVT('mu23_old','Исходное тело Atlas'));prop(RVT('mu23_prop_volume','Объём новой / старой редакции, м³'),meta.new_volume_m3+' / '+meta.old_volume_m3);prop(RVT('mu23_prop_deck','Заменяемое тело'),meta.deck_replaced_render_id+(active?' · старое тело отключено':' · старое тело показано'));prop(RVT('mu23_prop_note','Изменение'),active?meta.note:'Переключение на новую редакцию доступно в панели слева.');}
 for(const r of cardPropsAll())if(r&&r.id===o.renderId&&typeof r.label==='string')prop(r.label,r.value);
 const muGroup=revisionGroups.find(g=>g.old_render_id===o.renderId);if(muGroup){const active=worldRevision.groupActive(o.renderId);prop('Группа · редакция',active?'Новая редакция пакета '+muGroup.source_package:'Прежнее тело Atlas');prop('Группа · отключаемые старые тела',muGroup.disabled_old_ids.length+' отдельных ID группы');prop('Группа · сохранённые соседние тела',muGroup.preserved_ids.length+' отдельных ID');if(active)$('objectWarning').textContent='Новая редакция '+muGroup.source_mark+' · '+muGroup.assembly_package+'. Прежняя геометрия заменена на том же renderId; перечисленные старые тела отключены. Архивное примечание прежней редакции: '+(o.note||'нет');}
 const slabInfo=worldReviewData?.slabs?.find(x=>x.old_render_id===o.renderId);if(slabInfo){const newSlab=worldRevision.state().slabsActive;prop('Перекрытие · редакция',newSlab?'Исправленная существующая плита '+slabInfo.source_package:'Исходный контур Atlas');prop('Выключаемое прежнее тело',slabInfo.old_render_id+' (тот же renderId/pickId)');prop('Вычеты МУ, настилов и балок',slabInfo.mask_subtracted_v8_bodies+' тел в исходной маске; они остаются в Atlas');if(newSlab){$('objectWarning').textContent='Действует исходная маска плиты '+slabInfo.source_package+'; прежнее тело отключено. Примечание прежнего реестра (архивная редакция): '+(o.note||'нет');prop('Примечание прежней редакции (архив)',o.note);}}
 const details=document.createElement('details'),summary=document.createElement('summary'),pre=document.createElement('pre'),retry=document.createElement('button');summary.textContent='Все исходные свойства';pre.textContent='Свойства загружаются при раскрытии — без изменения исходных значений.';pre.className='original-properties';retry.textContent='Повторить загрузку';retry.hidden=true;retry.type='button';details.append(summary,pre,retry);$('props').append(details);
 let passportLoading=false,passportReady=false;async function loadPassport(){if(passportLoading||passportReady||!details.open)return;passportLoading=true;retry.hidden=true;pre.textContent='Загрузка исходных свойств…';details.setAttribute('aria-busy','true');try{const properties=await AtlasPassports.get(o);if(details.isConnected&&selection===o.renderId){pre.textContent=JSON.stringify(properties,null,2);passportReady=true;}}catch(err){if(details.isConnected&&selection===o.renderId){pre.textContent='Не удалось загрузить свойства: '+err.message;retry.hidden=false;}}finally{passportLoading=false;details.removeAttribute('aria-busy');}}
 details.addEventListener('toggle',loadPassport);retry.onclick=loadPassport;
 const ss=albumLinks(o).filter(s=>albumSources[s.key]?.available);$('drawing').disabled=!ss.length;$('drawing').textContent=ss.length?'Источник / чертёж · '+ss.length:'Источник не назначен';$('pairHeading').textContent='Исходные связи с чертежами';
 const sourceNote=recovery.note(o);if(sourceNote){const note=document.createElement('p');note.className='sub';note.textContent=sourceNote;$('pairs').append(note);}
 ss.forEach(link=>{const s=albumSources[link.key],b=document.createElement('button');b.className='album-source';b.textContent=s.title;const sm=document.createElement('small');sm.textContent=link.key+' · метод: '+link.method+(s.pdf_page?' · PDF '+s.pdf_page:' · PDF-страница не назначена');b.append(sm);b.onclick=()=>showAlbumSource(link.key);$('pairs').append(b);});
 $('selectionCaption').textContent=o.name;for(const b of $('list').querySelectorAll('button'))b.classList.toggle('selected',b.dataset.id===o.renderId);if(updateHash){const at=filteredItems.findIndex(x=>x.renderId===o.renderId);if(at>=0)virtualList.scrollTo(at);syncAlbumHash();}request();
}
function showAlbumSource(key){
 const s=albumSources[key];if(!s?.available)return;
 openDrawingModal();const img=$('drawingImg'), preview=s.image_preview || ((window.ATLAS_SHEET_PREVIEWS||{})[s.image]);
 if(window.AtlasViewer?.showImage)window.AtlasViewer.showImage(img,s.image,preview);else img.src=s.image;
 img.alt=s.title;$('drawingImg').style.width='100%';$('drawingImg').style.maxWidth='1600px';
 $('drawingCaption').textContent=s.title+' · '+(s.printed_sheet?'печатный лист '+s.printed_sheet:'печатный лист не указан')+' · '+(s.pdf_page?'страница PDF '+s.pdf_page:'точная PDF-страница не назначена')+(s.original_pdf_page?' · исходная страница полного альбома '+s.original_pdf_page:'')+(s.representation==='pdf_page_preview_generated'?' · превью полного листа из исходного PDF':' · исходное изображение');
 $('fullDrawing').href=s.pdf_url||s.image;$('fullDrawing').textContent=s.pdf_url?(s.excerpt?'PDF выдержки ↗':'Полный PDF ↗'):'Исходное изображение ↗';$('closeDrawing').focus();
}
function scopeMemberIds(s){if(typeof s!=='string')return [];let ids;if(s.startsWith('TREE:')){const node=D.albumHierarchy.nodes[s.slice(5)];ids=node?D.albumHierarchy.order.slice(...node.span).filter(i=>D.albumIndex[i].ns==='world'&&D.albumIndex[i].bucket==='active'&&D.albumIndex[i].physical).map(i=>D.albumIndexToRender[i]):[];}else ids=D.albumScopes[s]||[];return ids.filter(id=>D.byId.has(id)&&!worldRevision?.disabled(id)&&(s==='WORLD_REVIEW'||D.byId.get(id).worldAllowed!==false));}
function rebuildAlbum(keepCamera=false){
 for(const id of SC&&Array.isArray(SC.album_hide)?SC.album_hide:[]){const e=document.getElementById(id);if(e)e.style.display='none';}
 if(scope==='WORLD_REVIEW'){
  const RR=worldReviewData?.review||[],r=RR.find(x=>x.package_no===reviewPackage)||RR[0];if(!r||!worldRevision){scene=[];hidden.clear();sceneVersion++;prepareScene();refreshList();request();return;}const oldIds=reviewOld.checked?r.oldIds.filter(id=>!(mu23Id&&r.package_no===mu23Pkg&&worldRevision.state().active&&id===mu23Id)&&!(worldRevision.state().slabsActive&&worldReviewData.slabs?.some(x=>x.source_package===r.package_no&&x.old_render_id===id))&&!worldRevision.groupActive(id)&&!worldRevision.disabled(id)):[];const ids=[r.renderId,...oldIds];
  scene=[...new Set(ids)].map(id=>D.byId.get(id)).filter(Boolean);hidden.clear();isolated=false;$('isolate').textContent='Изолировать';$('albumTree').hidden=true;$('levelNavigation').hidden=true;filterBox().hidden=true;
  $('nCandidate').textContent=RVT('review_count','Проверочное тело',r);$('quantityLabel').textContent=RVT('review_quantity','ПРОВЕРКА 3D',r);$('sectionTitle').textContent=RVT('review_title','Пакет {package_no}',r);$('sectionSub').textContent=RVT('review_sub','',r);
  $('scopeWarning').textContent=RVT('review_warning','{reason}',r);
  $('viewTitle').textContent=RVT('review_view_title','Проверочный слой · пакет {package_no}',r);$('viewNote').textContent=RVT('review_view_note','Метры. Проверочное тело не входит в физические суммы.',r);
  sceneVersion++;prepareScene();refreshList();if(!keepCamera)fit(scene);selection=r.renderId;select(r.renderId,false);request();return;
 }
 const previous=objSelected();renderAlbumTree();filterBox().hidden=true;
 let ids;if(scope.startsWith('TREE:')){const node=D.albumHierarchy.nodes[albumNodeId()];ids=node?D.albumHierarchy.order.slice(...node.span).filter(i=>D.albumIndex[i].ns==='world'&&D.albumIndex[i].bucket==='active'&&D.albumIndex[i].physical).map(i=>D.albumIndexToRender[i]):[];}else ids=localScope(scope)?[]:D.albumScopes[scope]||[];
 scene=ids.map(id=>D.byId.get(id)).filter(o=>o&&!worldRevision?.disabled(o.renderId)&&(scope==='WORLD_REVIEW'||o.worldAllowed!==false)).filter(o=>(['HISTORY','HELPERS','WORLD_REVIEW'].includes(scope)||isPlacedScope(scope)||isMuRebarScope(scope)||isOdScope(scope))||matchesLevel(o));hidden.clear();isolated=false;$('isolate').textContent='Изолировать';$('nCandidate').textContent=(isMuRebarScope(scope)?muRebarCount():scene.length).toLocaleString('ru-RU');$('quantityLabel').textContent=isMuRebarScope(scope)?'ТЕЛ АРМИРОВАНИЯ И УЗЛОВ':isOdScope(scope)?'ТЕЛ АРМИРОВАНИЯ':isPlacedScope(scope)?'РАЗМЕЩЁННЫХ ПАКЕТОВ':scope==='HISTORY'?'ИСТОРИЧЕСКИХ ТЕЛ':scope==='HELPERS'?'ВСПОМОГАТЕЛЬНЫХ ТЕЛ':'ДЕЙСТВУЮЩИХ ТЕЛ';$('r20ContextCount').textContent='0';
 $('sectionTitle').textContent=activeLevel&&!(['HISTORY','HELPERS','WORLD_REVIEW'].includes(scope)||isPlacedScope(scope)||isMuRebarScope(scope)||isOdScope(scope))?activeLevel+' · '+albumLabel():albumLabel();$('sectionSub').textContent=T('section.sub','Исходная геометрия сохранена.');
 $('scopeWarning').textContent=isOdScope(scope)?'Армирование, загружаемое по щелчку (скорость запуска): в «Всё здание» не входит; то же — кнопкой «Показать армирование здесь» в карточке стены или плиты.':isMuRebarScope(scope)?rbFill(RB('scope_warning','{section}: {bodies} тел армирования, всего {count} тел. Не входят в {building} действующих тел.'),{section:muRebarData?.section||'Армирование',bodies:muRebarBodies(),count:muRebarCount(),building:nBuildingText}):isPlacedScope(scope)?(g=>{const t=placedMeta()?.texts||{};return rbFill(t.scope_warning||'Размещено по РД · {label}: {count} {packages} в координатах здания (смещение 0). Не входят в {n_building} действующих тел.',{label:g.label,count:g.count,packages:packagesWord(g.count),n_building:nBuildingText})+(g.conditionalElevations?(t.scope_warning_conditional??' Отметки условные: в РД отметок прокладки нет, высотная увязка отложена.'):'')+(g.context?(t.scope_warning_context??' Контекст — существующие сети, не объём работ.'):'');})(placedGroupFor(scope)):scope==='HISTORY'?'Исторические тела сохранены отдельно и не входят в '+nBuildingText+' действующих.':scope==='HELPERS'?'Вспомогательные тела в мировой системе координат; не прибавляются к действующему зданию.':nBuildingText+' действующих тел во всём здании. Геометрия и исходные свойства сохранены; это не новая инженерная приёмка.';
 $('viewTitle').textContent=(activeLevel&&!(['HISTORY','HELPERS','WORLD_REVIEW'].includes(scope)||isPlacedScope(scope)||isMuRebarScope(scope)||isOdScope(scope))?activeLevel+' · ':'')+albumLabel()+' · '+(isMuRebarScope(scope)?muRebarCount():scene.length).toLocaleString('ru-RU')+(isPlacedScope(scope)?' '+packagesWord(scene.length):' тел');$('viewNote').textContent='XYZ: метры · Z вверх · исходные координаты без изменения';$('stack').style.display='none';
 sceneVersion++;prepareScene();refreshList();if(!keepCamera)fit(scene);selection=(previous&&scene.some(o=>o.renderId===previous.renderId)?previous:null)?.renderId||null;if(selection)select(selection,false);else{$('selectedName').textContent='Выберите элемент на модели или в списке';$('props').replaceChildren();$('pairs').replaceChildren();$('drawing').disabled=true;}request();
}

let searchSections=null;const navigation=new NavigationOptimizer(D.objects,{extra:o=>{/* V11: название раздела дерева — в поисковом индексе */if(!searchSections){searchSections=new Map();const H=D.albumHierarchy;for(const id of H.nodes.construction?.children||[]){const n=H.nodes[id];if(!n?.span)continue;for(let i=n.span[0];i<n.span[1];i++){const ai=H.order[i];if(!searchSections.has(ai))searchSections.set(ai,n.label);}}}const r=o.albumRecord;if(!r)return '';if(r.module==='placed_rd')return 'Размещено по РД '+(r.mark||'')+' '+(r.package_no||'');return Number.isInteger(o.albumIndex)?searchSections.get(o.albumIndex)||'':'';}});
const virtualList=new VirtualTree($('list'),[],{renderItem:o=>{const b=document.createElement('button');b.className='row'+(o.renderId===selection?' selected':'');b.dataset.id=o.renderId;b.title=o.name+' · '+o.id;b.setAttribute('aria-label',o.name+' '+o.id);b.textContent=(o.newSlot?'● ':'')+o.name;const small=document.createElement('small');small.textContent=o.id;b.append(small);return b;}});
$('list').addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b){select(b.dataset.id);if(innerWidth<=850)$('left').classList.remove('open');}});
let filteredItems=[];
function refreshList(){const q=$('search').value.trim();const flags={query:q,scope};let list=navigation.filterCache.get(scene,flags);if(!list){const ids=q?new Set(navigation.search(q).map(i=>D.objects[i].renderId)):null;list=scene.filter(o=>!o.transientOverlay&&(isFocus(o)||q||!!scScope(scope)?.list_all)&&(!ids||ids.has(o.renderId)));navigation.filterCache.set(scene,flags,list);}filteredItems=list;virtualList.updateItems(list);$('listCount').textContent=list.length+' элементов';}
function rebuild(keepCamera=false){if(isAlbumScope(scope)){rebuildAlbum(keepCamera);return;}$('albumTree').hidden=true;$('levelNavigation').hidden=true;filterBox().hidden=false;
 const sc=scScope(scope)||{},P=SC&&SC.panels||{};for(const id of Object.keys(P)){const e=document.getElementById(id);if(e)e.style.display=(sc.panels||[]).includes(id)?P[id]:'none';}
 const fs=sc.frame_select;if(fs){const sel=document.getElementById(fs.control);if(sel&&sel.dataset.scope!==scope){const M=(D[fs.source]||[]).filter(f=>String(f.id).startsWith(fs.prefix)),old=sel.value;sel.replaceChildren(new Option(fs.all_label,'all'),...M.map(f=>new Option(f.label,f.id)));sel.dataset.scope=scope;sel.value=M.some(f=>f.id===old)?old:'all';}}
 const previous=objSelected();if(SCK){scCtl.cache=new Map();try{scene=D.objects.filter(o=>o.role!=='album_world'&&scRun(SCK.rules,o));}finally{scCtl.cache=null;}}else scene=[];
 hidden.clear();isolated=false;$('isolate').textContent='Изолировать';$('nCandidate').textContent=scene.filter(isFocus).length;
 const T=SCK&&SCK.texts[scope]||{};for(const [k,id,d] of [['quantity','quantityLabel',''],['title','sectionTitle',scope],['sub','sectionSub',''],['warning','scopeWarning',''],['view_title','viewTitle',scope],['view_note','viewNote','']])$(id).textContent=T[k]?T[k]({o:null}):d;
$('r20ContextCount').textContent=scene.filter(o=>!isFocus(o)).length;
 sceneVersion++;prepareScene();refreshList();if(!keepCamera)fit();if(!scene.some(o=>o.renderId===selection)){const key=previous?.originalId||previous?.id,eq=SCK&&SCK.eq,re=eq&&eq.re;const equivalent=(key?scene.find(o=>o.id===key||o.originalId===key):null)|| (re&&previous?.[eq.field]?scene.find(o=>o[eq.field]&&o.id.replace(re,'')===previous.id.replace(re,'')):null);selection=equivalent?.renderId||((window.__ATLAS_OPTIONS||{}).autoSelect===false?null:scene.find(isFocus)?.renderId);}
  select(selection,false);request();
}
function setScope(s,store=true){if(store)hashPending=null;const prevScope=scope,overlayCleared=overlayScopeDrop();if(visibleSet&&!visibleSetKeep){visibleSet=null;visibleSetV++;}hideUndo=[];focusDepth=0;fitTok++;focusFinish('cancelled');if(isOdScope(s)&&odState!=='ready'){loadRebarOD().then(()=>{if(D.albumScopes[s])setScope(s,store);});return;}if(!isAlbumScope(s)||['HISTORY','HELPERS'].includes(s)||isPlacedScope(s)||isMuRebarScope(s)||isOdScope(s))activeLevel='';$('studyNavigation').open=!isAlbumScope(s)||['HISTORY','HELPERS'].includes(s);if(s.startsWith('TREE:')&&!D.albumHierarchy.nodes[s.slice(5)])s='BUILDING';if(s.startsWith('TREE:')){$('treeScopeOption').value=s;$('treeScopeOption').textContent=D.albumHierarchy.nodes[s.slice(5)].label;}$('fullDrawing').textContent='Полный PDF ↗';filterBox().open=!scScope(s)?.filters_closed;$('scopePicker').value=s;$('error').style.display='none';$('sliceAxis').value='none';if(secAPI&&!secAPI.keep){secAPI=null;if(!r23Restore.q)atlasEmit('atlas:section',secState());}if(store)saved.set(scope,{az,el,center:center.slice(),scale,radius});scope=s;V.resetSearch();document.querySelectorAll('[data-scope]').forEach(b=>b.classList.toggle('active',b.dataset.scope===s));const camera=saved.get(s);rebuild(!!camera);if(overlayLayers.size)overlayUnion();if(camera){({az,el,center,scale,radius}=camera);request();}if(window.innerWidth<=850&&!isAlbumScope(s))$('left').classList.remove('open');if(store&&isAlbumScope(s))syncAlbumHash();atlasEmit('atlas:scope',{scope:s,prev:prevScope,level:activeLevel,source:store?'ui':'hash',overlayCleared});}
$('navBuilding').onclick=()=>{activeLevel='';saved.clear();setScope('BUILDING',false);syncAlbumHash();};for(const b of document.querySelectorAll('[data-scope]'))b.onclick=()=>setScope(b.dataset.scope);
for(const [id,m] of Object.entries(SC&&SC.controls||{})){const e=document.getElementById(id);if(e)e.onchange=()=>rebuild(m==='keep');}$('transparent').onchange=request;$('search').oninput=refreshList;$('scopePicker').onchange=()=>setScope($('scopePicker').value);
{const st=SC&&SC.stack,sb=st&&document.getElementById(st.button);if(sb)sb.onclick=()=>{let b=scCtl(st.control);if(b==='all')b=(D[st.first.set]||[])[0]?.[st.first.key];const f=t=>String(t).split('{b}').join(b),ids=st.ids.map(f);if(st.add_map&&D[st.add_map])for(const id of ids.slice())if(D[st.add_map][id])ids.push(D[st.add_map][id]);hidden=new VSet(scene.filter(o=>!ids.includes(o.id)).map(o=>o.renderId));isolated=false;select(f(st.select),false);const ex=(st.fit_exclude||[]).map(f),focus=scene.filter(o=>ids.includes(o.id)&&!ex.includes(o.id));fit(focus);request();};}$('fit').onclick=()=>{fitTok++;if(pendingFocus)focusFinish('cancelled');fit();};$('restore').onclick=()=>{hidden.clear();hideUndo=[];for(const key of ['showRebar','showFacade','showConcrete'])V.set(key,true);isolated=false;$('isolate').textContent='Изолировать';request();};/* R24.1: per-object transparency replaces focus; «К детали» remains in the view menu. */$('isolate').onclick=()=>{if(isolated&&isoSet){isoApply(null,false,'user');return;}if(!selection)return;hidden.delete(selection);isolated=!isolated;isoSet=null;isoV++;$('isolate').textContent=isolated?'Вернуть окружение':'Изолировать';atlasEmit('atlas:isolate',{on:isolated,ids:isolated?[selection]:[],source:'user'});fit(isolated&&objSelected()?[objSelected()]:undefined);};$('hide').onclick=()=>{if(!selection)return;if(hidden.has(selection)){hidden.delete(selection);V.toast('Показан: '+objSelected().name);}else{hideUndo.push([selection]);if(hideUndo.length>30)hideUndo.shift();hidden.add(selection);V.toast('Скрыт: '+objSelected().name);}request();};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{const m={iso:[1.1,.43],plan:[-Math.PI/2,Math.PI/2],front:[Math.PI/2,0],side:[0,0]}[b.dataset.view];[az,el]=m;fit(isolated&&objSelected()?[objSelected()]:undefined);};
function showDrawing(){const a=objSelected();if(a?.role==='album_world'){const link=albumLinks(a).find(x=>albumSources[x.key]?.available);if(link)showAlbumSource(link.key);return;}$('fullDrawing').textContent='Полный PDF ↗';const o=objSelected();if(!o?.page)return;const img=D.drawings[String(o.page)];if(!img)throw Error('Drawing image missing: '+o.page);openDrawingModal();$('drawingImg').src=img;const DR=SCK&&SCK.dr||{},c={o,pg:o.physicalPage||o.page,doc:o.sourceDoc||DR.default_doc};$('drawingCaption').textContent=scText(DR.captions,c,'');{const h=scText(DR.hrefs,c,null);if(h!=null)$('fullDrawing').href=h;const al=scText(DR.alts,c,null);if(al!=null)$('drawingImg').alt=al;}$('closeDrawing').focus();}
$('detailDrawing').onclick=()=>{const o=objSelected(),DT=SCK&&SCK.dr.detail;if(!o?.detail_page||!DT)return;const key=(DT.key_prefix||'')+o.detail_page;if(!D.drawings[key])throw Error('Missing detail image');openDrawingModal();$('drawingImg').src=D.drawings[key];$('drawingCaption').textContent=DT.caption({o});$('fullDrawing').href=DT.href({o});$('closeDrawing').focus();};$('drawing').onclick=showDrawing;$('closeDrawing').onclick=()=>{$('modal').classList.remove('open');$('drawing').focus();};
for(const [button,pane,other] of [['menu','left','right'],['card','right','left']])$(button).onclick=()=>{$(pane).classList.toggle('open');$(other).classList.remove('open');};for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>{if(atlasCancelable('atlas:close',{pane:b.dataset.close,source:'button'}))$(b.dataset.close).classList.remove('open');};
canvas.oncontextmenu=e=>e.preventDefault();function gestureState(){const p=[...pointers.values()];return p.length>=2?{d:Math.max(1,Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)),x:(p[1].x+p[0].x)/2,y:(p[1].y+p[0].y)/2}:null;}
function pan(dx,dy){const r=[-Math.sin(az),Math.cos(az),0],f=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)],u=cross(f,r),k=2*scale/canvas.clientHeight;center=center.map((v,i)=>v-dx*k*r[i]+dy*k*u[i]);}
let orbitMode=null,orbitToggle=null,orbitSelected=null,lastOrbitHit=null;
let orbitMarker=null,orbitMarkerTimer;
function hideOrbitMarker(){
 clearTimeout(orbitMarkerTimer);
 if(orbitMarker)orbitMarker.hidden=true;
}
function showOrbitMarker(point){
 const [x,y,visible]=projectToScreen(point),stage=canvas.closest('.stage');
 if(!visible||!stage)return;
 if(!orbitMarker){
  orbitMarker=document.createElement('span');
  orbitMarker.id='atlasOrbitMarker';
  orbitMarker.setAttribute('aria-hidden','true');
  Object.assign(orbitMarker.style,{
   position:'absolute',zIndex:'8',pointerEvents:'none',width:'12px',height:'12px',
   border:'2px solid #fff',borderRadius:'50%',boxShadow:'0 0 0 1px #24343e,inset 0 0 0 1px #24343e',
   boxSizing:'border-box',transform:'translate(-50%,-50%)'
  });
  stage.append(orbitMarker);
 }
 const rect=stage.getBoundingClientRect();
 orbitMarker.style.left=(x-rect.left-stage.clientLeft)+'px';
 orbitMarker.style.top=(y-rect.top-stage.clientTop)+'px';
 orbitMarker.hidden=false;
}
function isPlanCamera(){return Math.abs(el-Math.PI/2)<1e-8;}
function syncOrbitToggle(){
 if(!orbitToggle)return;
 const plan=isPlanCamera(),o=objSelected(),hasSelected=!!o?.g&&visibleState().ids.has(o.renderId);
 if(plan)hideOrbitMarker();
 if(orbitMode==='selected'&&!hasSelected)orbitMode='surface';
 orbitToggle.disabled=plan;
 orbitToggle.setAttribute('aria-pressed',String(!!orbitMode&&!plan));
 orbitToggle.title=plan?'Вращение доступно в 3D':orbitMode==='selected'?'Вращать вокруг выбранного':'Вращать одним пальцем или перетаскиванием';
 if(orbitSelected){
  orbitSelected.disabled=plan||!hasSelected;
  orbitSelected.setAttribute('aria-pressed',String(!plan&&orbitMode==='selected'));
 }
}
function installOrbitToggle(){
 const plan=document.querySelector('[data-view="plan"]');
 if(!plan)return;
 if(!orbitToggle){
  const b=document.createElement('button');
  b.type='button';b.id='atlasOrbitToggle';
  b.setAttribute('aria-label','Вращать');
  b.setAttribute('aria-controls',canvas.id);
  const compact=matchMedia('(max-width: 430px)'),icon=window.AtlasIcons?.el('rotate');
  function drawOrbitLabel(){
   b.replaceChildren(compact.matches&&icon?icon:'Вращать');
  }
  compact.addEventListener('change',drawOrbitLabel);
  drawOrbitLabel();
  b.addEventListener('click',()=>{orbitMode=orbitMode?null:'surface';syncOrbitToggle();});
  orbitToggle=b;
 }
 if(plan.nextElementSibling!==orbitToggle)plan.after(orbitToggle);
 const focus=$('focusSelected');
 if(focus&&!orbitSelected){
  const selected=document.createElement('button');
  selected.type='button';selected.id='atlasOrbitSelected';selected.textContent='Вокруг выбранного';
  selected.setAttribute('aria-controls',canvas.id);
  selected.addEventListener('click',()=>{
   if(orbitMode!=='selected'&&!selectedOrbitPoint()){
    V.toast?.('Выберите видимую точку элемента на модели.');
    return;
   }
   orbitMode=orbitMode==='selected'?null:'selected';syncOrbitToggle();
   V.open?.(false);canvas.focus({preventScroll:true});
  });
  orbitSelected=selected;
 }
 if(focus&&focus.nextElementSibling!==orbitSelected)focus.after(orbitSelected);
 syncOrbitToggle();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installOrbitToggle,{once:true});
else installOrbitToggle();
document.addEventListener('atlas:camera',()=>{if(orbitToggle&&orbitToggle.disabled!==isPlanCamera())syncOrbitToggle();});
document.addEventListener('atlas:ready',installOrbitToggle);
for(const name of ['atlas:selectionchange','atlas:visibility'])document.addEventListener(name,syncOrbitToggle);
document.addEventListener('atlas:sheet',hideOrbitMarker);
window.addEventListener('resize',hideOrbitMarker);
window.addEventListener('pagehide',hideOrbitMarker);

function orbitAxes(){
 const r=[-Math.sin(az),Math.cos(az),0];
 const f=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)];
 return [r,cross(f,r),f];
}
function rotateOrbit(dx,dy,point){
 const offset=point?sub(point,center):null;
 const anchor=offset?orbitAxes().map(axis=>dot(axis,offset)):null;
 az-=dx*.008;
 el=Math.max(-1.5,Math.min(Math.PI/2-1e-4,el+dy*.008));
 if(anchor){
  const [r,u,f]=orbitAxes();
  // Preserve the anchor in the camera basis, including its depth in the clipping slab.
  center=point.map((v,i)=>v-r[i]*anchor[0]-u[i]*anchor[1]-f[i]*anchor[2]);
 }
}
function exactOrbitHit(x,y,id){
 return pickSurface(x,y,{snap:false,radiusPx:0,onlyId:id,track:false});
}
function rememberOrbitHit(o,e){
 const hit=exactOrbitHit(e.clientX,e.clientY,o.renderId);
 lastOrbitHit=hit?{id:o.renderId,geometry:o.g,point:hit.point}:null;
}
function selectedOrbitPoint(){
 const o=objSelected();
 if(!o?.g||!visibleState().ids.has(o.renderId))return null;
 if(lastOrbitHit?.id===o.renderId&&lastOrbitHit.geometry===o.g&&projectToScreen(lastOrbitHit.point)[2])return lastOrbitHit.point;
 const [lo,hi]=partBounds()||o.bounds;
 if(Math.hypot(...hi.map((v,i)=>v-lo[i]))>scale)return null;
 const p=lo.map((v,i)=>(v+hi[i])/2);
 return projectToScreen(p)[2]?p:null;
}
function orbitPoint(p){
 const selected=selectedOrbitPoint();
 if(p.mode==='selected')return selected;
 if(p.mode==='surface')return exactOrbitHit(p.sx,p.sy)?.point??selected;
 return selected??exactOrbitHit(p.sx,p.sy)?.point??null;
}
for(const event of ['mousedown','auxclick'])canvas.addEventListener(event,e=>{if(e.button===1)e.preventDefault();});
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'&&e.button!==0&&e.button!==1&&e.button!==2)return;
 hideOrbitMarker();
 if(e.button===1)e.preventDefault();
 const primary=e.button===0||e.pointerType==='touch';
 if(primary&&document.activeElement!==canvas)canvas.focus({preventScroll:true});
 const shiftMiddle=e.button===1&&e.shiftKey;
 const mode=orbitMode||(shiftMiddle?'surface':null);
 const rotate=e.pointerType==='touch'?!!mode:(e.button===0&&!e.shiftKey)||shiftMiddle;
 interacting=true;clearTimeout(idleTimer);resize();canvas.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false,primary,rotate,mode,anchor:undefined});
 gesture=gestureState();
 if(gesture)for(const p of pointers.values()){p.moved=true;p.rotate=false;}
});
canvas.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(!p.moved){
  dx=p.x-p.sx;dy=p.y-p.sy;
  if(Math.hypot(dx,dy)<=4)return;
  p.moved=true;
 }
 const next=gestureState();
 if(next&&gesture){
  scale=Math.max(.015,Math.min(1e4,scale*gesture.d/next.d));
  pan(next.x-gesture.x,next.y-gesture.y);
 }else if(!p.rotate||isPlanCamera())pan(dx,dy);
 else{
  if(p.anchor===undefined){
   p.anchor=orbitPoint(p);
   if(p.anchor)showOrbitMarker(p.anchor);
  }
  rotateOrbit(dx,dy,p.anchor);
 }
 gesture=next;request();
});

/* V11.1 (задача H): линейка. Точка на поверхности с привязкой к вершине, ребру (излом или граница, середина ребра) и грани —
   по сжатой геометрии объекта (o.g) лучом ортографической камеры; кандидаты — объекты в радиусе привязки из прохода выбора N×N.
   Пока линейка выключена и замеров нет, код не работает (скорость запуска не меняется). */
let measureStats=null,toolMode=null,measurements=[],measureCursor=null,hoverQueued=null;const surfCache=new WeakMap();
function regionMatrix(m,x0,y0,N){const out=new Float32Array(m),W=canvas.width,H=canvas.height,ax=W/N,bx=(W-2*x0)/N-1,ay=H/N,by=(H-2*y0)/N-1;for(let c=0;c<4;c++){const i=c*4;out[i]=m[i]*ax+m[i+3]*bx;out[i+1]=m[i+1]*ay+m[i+3]*by;}return out;}
function invert4(m){const a=m,inv=new Float64Array(16);
 inv[0]=a[5]*a[10]*a[15]-a[5]*a[11]*a[14]-a[9]*a[6]*a[15]+a[9]*a[7]*a[14]+a[13]*a[6]*a[11]-a[13]*a[7]*a[10];inv[4]=-a[4]*a[10]*a[15]+a[4]*a[11]*a[14]+a[8]*a[6]*a[15]-a[8]*a[7]*a[14]-a[12]*a[6]*a[11]+a[12]*a[7]*a[10];inv[8]=a[4]*a[9]*a[15]-a[4]*a[11]*a[13]-a[8]*a[5]*a[15]+a[8]*a[7]*a[13]+a[12]*a[5]*a[11]-a[12]*a[7]*a[9];inv[12]=-a[4]*a[9]*a[14]+a[4]*a[10]*a[13]+a[8]*a[5]*a[14]-a[8]*a[6]*a[13]-a[12]*a[5]*a[10]+a[12]*a[6]*a[9];
 inv[1]=-a[1]*a[10]*a[15]+a[1]*a[11]*a[14]+a[9]*a[2]*a[15]-a[9]*a[3]*a[14]-a[13]*a[2]*a[11]+a[13]*a[3]*a[10];inv[5]=a[0]*a[10]*a[15]-a[0]*a[11]*a[14]-a[8]*a[2]*a[15]+a[8]*a[3]*a[14]+a[12]*a[2]*a[11]-a[12]*a[3]*a[10];inv[9]=-a[0]*a[9]*a[15]+a[0]*a[11]*a[13]+a[8]*a[1]*a[15]-a[8]*a[3]*a[13]-a[12]*a[1]*a[11]+a[12]*a[3]*a[9];inv[13]=a[0]*a[9]*a[14]-a[0]*a[10]*a[13]-a[8]*a[1]*a[14]+a[8]*a[2]*a[13]+a[12]*a[1]*a[10]-a[12]*a[2]*a[9];
 inv[2]=a[1]*a[6]*a[15]-a[1]*a[7]*a[14]-a[5]*a[2]*a[15]+a[5]*a[3]*a[14]+a[13]*a[2]*a[7]-a[13]*a[3]*a[6];inv[6]=-a[0]*a[6]*a[15]+a[0]*a[7]*a[14]+a[4]*a[2]*a[15]-a[4]*a[3]*a[14]-a[12]*a[2]*a[7]+a[12]*a[3]*a[6];inv[10]=a[0]*a[5]*a[15]-a[0]*a[7]*a[13]-a[4]*a[1]*a[15]+a[4]*a[3]*a[13]+a[12]*a[1]*a[7]-a[12]*a[3]*a[5];inv[14]=-a[0]*a[5]*a[14]+a[0]*a[6]*a[13]+a[4]*a[1]*a[14]-a[4]*a[2]*a[13]-a[12]*a[1]*a[6]+a[12]*a[2]*a[5];
 inv[3]=-a[1]*a[6]*a[11]+a[1]*a[7]*a[10]+a[5]*a[2]*a[11]-a[5]*a[3]*a[10]-a[9]*a[2]*a[7]+a[9]*a[3]*a[6];inv[7]=a[0]*a[6]*a[11]-a[0]*a[7]*a[10]-a[4]*a[2]*a[11]+a[4]*a[3]*a[10]+a[8]*a[2]*a[7]-a[8]*a[3]*a[6];inv[11]=-a[0]*a[5]*a[11]+a[0]*a[7]*a[9]+a[4]*a[1]*a[11]-a[4]*a[3]*a[9]-a[8]*a[1]*a[7]+a[8]*a[3]*a[5];inv[15]=a[0]*a[5]*a[10]-a[0]*a[6]*a[9]-a[4]*a[1]*a[10]+a[4]*a[2]*a[9]+a[8]*a[1]*a[6]-a[8]*a[2]*a[5];
 const det=a[0]*inv[0]+a[1]*inv[4]+a[2]*inv[8]+a[3]*inv[12];for(let i=0;i<16;i++)inv[i]/=det;return inv;}
function mulPt(m,x,y,z){return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];}
function surfData(o){const g=o.g;if(!g)return null;let d=surfCache.get(o);if(d&&d.g===g)return d;const nv=g.nv,P=new Float64Array(nv*3);
 if(g.pf)P.set(g.pf);else{const q=g.q,lo=g.lo,sc=g.sc;for(let i=0;i<nv;i++){P[i*3]=lo[0]+q[i*3]*sc[0];P[i*3+1]=lo[1]+q[i*3+1]*sc[1];P[i*3+2]=lo[2]+q[i*3+2]*sc[2];}}
 const I=g.idx,E=window.AtlasCreaseEdges(P,0,I,0,g.nf,nv);d={g,P,I,E:Uint32Array.from(E)};   /* V12.2 E5: общее правило рёбер */surfCache.set(o,d);return d;}
const occGeo=new WeakMap();function occPI(o){const g=o.g;if(!g)return null;const d=surfCache.get(o);if(d&&d.g===g)return d;let c=occGeo.get(o);if(c&&c.g===g)return c;const nv=g.nv,P=new Float64Array(nv*3);if(g.pf)P.set(g.pf);else{const q=g.q,lo=g.lo,sc=g.sc;for(let i=0;i<nv;i++){P[i*3]=lo[0]+q[i*3]*sc[0];P[i*3+1]=lo[1]+q[i*3+1]*sc[1];P[i*3+2]=lo[2]+q[i*3+2]*sc[2];}}c={g,P,I:g.idx};occGeo.set(o,c);return c;}
function occlusionOf(id,opt){const t0=performance.now();id=id==null?selection:idAlias(id);const res=(state,x)=>{const r=Object.assign({id:id||null,state,fraction:null,samples:0,visible:0,offscreen:0,by:[]},x||{});r.ms=Math.round((performance.now()-t0)*10)/10;if(!(opt&&opt.silent))atlasEmit('atlas:occlusion',r);return r;};if(!id)return res('none');const o=D.byId.get(id),vs=visibleState();if(!o||!vs.ids.has(o.renderId))return res('hidden');const d=occPI(o);if(!d)return res('hidden');const box=clip(),inBox=p=>[0,1,2].every(k=>p[k]>=box[0][k]-1e-6&&p[k]<=box[1][k]+1e-6),N=Math.max(1,Math.min(64,(opt&&opt.samples|0)||9)),P=d.P,nv=P.length/3,cc=[0,1,2].map(k=>(o.bounds[0][k]+o.bounds[1][k])/2),pts=[];const step=Math.max(1,Math.floor(nv/(N*4)));for(let i=0;i<nv&&pts.length<N*4;i+=step){const q=[0,1,2].map(k=>P[i*3+k]+(cc[k]-P[i*3+k])*.02);if(inBox(q))pts.push(q);}const sel=[];for(let i=0;i<N&&pts.length;i++){const q=pts[Math.floor(i*pts.length/N)];if(!sel.includes(q))sel.push(q);}if(!sel.length)return res('hidden');const M=viewmatrix(),inv=invert4(M),occ=vs.list.filter(x=>x!==o&&x.g&&x.bounds&&!muGhost(x)&&!(bodyDisplayAlpha(x,colour(x)[3],false)<.99)),by=new Map();let vis=0,off=0;const slab=(b,A,dir)=>{let a0=0,a1=1;for(let k=0;k<3;k++){if(Math.abs(dir[k])<1e-15){if(A[k]<b[0][k]||A[k]>b[1][k])return null;continue;}let ta=(b[0][k]-A[k])/dir[k],tb=(b[1][k]-A[k])/dir[k];if(ta>tb){const z=ta;ta=tb;tb=z;}if(ta>a0)a0=ta;if(tb<a1)a1=tb;if(a0>a1)return null;}return a0;};for(const p of sel){const q=mulPt(M,p[0],p[1],p[2]);if(Math.abs(q[0])>1||Math.abs(q[1])>1||q[2]<-1||q[2]>1){off++;continue;}const A=mulPt(inv,q[0],q[1],-1),B=mulPt(inv,q[0],q[1],1),dir=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L2=dir[0]*dir[0]+dir[1]*dir[1]+dir[2]*dir[2];const tp=((p[0]-A[0])*dir[0]+(p[1]-A[1])*dir[1]+(p[2]-A[2])*dir[2])/L2-.005/Math.sqrt(L2);let best=null;for(const x of occ){const tin=slab(x.bounds,A,dir);if(tin===null||tin>=tp||(best&&tin>=best.t))continue;const g=occPI(x);if(!g)continue;const Q=g.P,I=g.I;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,e1x=Q[b]-Q[a],e1y=Q[b+1]-Q[a+1],e1z=Q[b+2]-Q[a+2],e2x=Q[c]-Q[a],e2y=Q[c+1]-Q[a+1],e2z=Q[c+2]-Q[a+2],px=dir[1]*e2z-dir[2]*e2y,py=dir[2]*e2x-dir[0]*e2z,pz=dir[0]*e2y-dir[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-15)continue;const f=1/det,sx=A[0]-Q[a],sy=A[1]-Q[a+1],sz=A[2]-Q[a+2],u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dir[0]*qx+dir[1]*qy+dir[2]*qz);if(v<0||u+v>1)continue;const tt=f*(e2x*qx+e2y*qy+e2z*qz);if(tt<0||tt>=tp||(best&&tt>=best.t))continue;if(!inBox([A[0]+dir[0]*tt,A[1]+dir[1]*tt,A[2]+dir[2]*tt]))continue;best={t:tt,o:x};}}if(best)by.set(best.o,(by.get(best.o)||0)+1);else vis++;}const on=sel.length-off,st=on===0?'offscreen':vis===on?'visible':vis===0?'occluded':'partly';return res(st,{fraction:on?Math.round(vis/on*1000)/1000:null,samples:sel.length,visible:vis,offscreen:off,by:[...by].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([x,n])=>({id:x.renderId,name:x.name,n}))});}
let occLast=null;/* 1.0.17 Н-д1: чип «Закрыт окружением» — по той же выборке, что правило C у фокуса (16 точек поверхности, focusHalf): закрыто, если на экране видно меньше половины. visible/total — точки (видимые / в кадре); счёт без ближайшего заслона, блоками треугольников — дёшево. */
function isOccludedOf(id){id=id==null?selection:idAlias(id);const o=id&&D.byId.get(id),c=o?focusHalf(o,true):{vis:0,on:0},total=c.on,st=!total?'hidden':c.vis===total?'visible':c.vis===0?'occluded':'partly',out={id:id||null,occluded:total>0&&c.vis*2<total,visible:c.vis,total,state:st};if(!occLast||occLast.id!==out.id||occLast.occluded!==out.occluded)atlasEmit('atlas:occludedchange',Object.assign({prev:occLast&&occLast.id===out.id?occLast.occluded:null},out));occLast=out;return out;}
/* 1.0.15 E1-3: кандидаты pickSurface — как у щелчка (призраки, опорные тела вне изоляции, при «сквозь прозрачные» — тела с альфой < 0,99); прилипание к ребру — только к части ребра внутри сечения (у обрезанного ребра нет прилипания к середине). Без сечения и прозрачных — как прежде. */
function pickSurface(clientX,clientY,opts={}){
 if(readyVersion!==sceneVersion||(gl&&!optimizer?.ready))return null;const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return null;
 const snapOn=opts.snap!==false,rCss=Number.isFinite(opts.radiusPx)?opts.radiusPx:(innerWidth<=850?24:10);
 const T0=performance.now(),M=viewmatrix(),inv=invert4(M),nx=(clientX-rect.left)/rect.width*2-1,ny=1-(clientY-rect.top)/rect.height*2,A=mulPt(inv,nx,ny,-1),B=mulPt(inv,nx,ny,1),dir=[B[0]-A[0],B[1]-A[1],B[2]-A[2]];
 const scr=p=>{const q=mulPt(M,p[0],p[1],p[2]);return [(q[0]+1)/2*rect.width,(1-q[1])/2*rect.height,q[2]];},mx=clientX-rect.left,my=clientY-rect.top;
 const P1=mulPt(inv,nx+2/rect.width,ny,-1),wpp=Math.hypot(P1[0]-A[0],P1[1]-A[1],P1[2]-A[2]),rW=rCss*wpp,box=clip();
 /* отбор кандидатов без видеокарты: пересечение луча с габаритами видимых объектов (для привязки — габарит, расширенный на радиус) */
 const slabT=(b,e)=>{let t0=0,t1=1;for(let k=0;k<3;k++){const lo=b[0][k]-e,hi=b[1][k]+e;if(Math.abs(dir[k])<1e-15){if(A[k]<lo||A[k]>hi)return null;continue;}let ta=(lo-A[k])/dir[k],tb=(hi-A[k])/dir[k];if(ta>tb){const x=ta;ta=tb;tb=x;}if(ta>t0)t0=ta;if(tb<t1)t1=tb;if(t0>t1)return null;}return t0;};
 const ptS=S().pickThrough,cands=[],vs=visibleState(),target=opts.onlyId&&D.byId.get(opts.onlyId);
 const candidates=opts.onlyId?(target&&vs.ids.has(target.renderId)?[target]:[]):vs.list;
 for(const o of candidates){if(!o.g||!o.bounds||muGhost(o)||ghostNoPickOf(o)||refPickThrough(o)||(ptS&&bodyDisplayAlpha(o,colour(o)[3],o.renderId===selection)<.99))continue;const te=slabT(o.bounds,rW);if(te===null)continue;cands.push({o,te,tin:slabT(o.bounds,0)});}
 cands.sort((x,y)=>x.te-y.te);
 const inBox=p=>[0,1,2].every(k=>p[k]>=box[0][k]-1e-6&&p[k]<=box[1][k]+1e-6);
 let best=null;   // ближайшее к камере пересечение с гранью
 for(const c of cands.filter(c=>c.tin!==null).sort((x,y)=>x.tin-y.tin)){if(best&&c.tin>best.t)break;const o=c.o,d=snapOn?surfData(o):occPI(o);if(!d)continue;const P=d.P,I=d.I;
  for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,cc=I[t+2]*3,e1x=P[b]-P[a],e1y=P[b+1]-P[a+1],e1z=P[b+2]-P[a+2],e2x=P[cc]-P[a],e2y=P[cc+1]-P[a+1],e2z=P[cc+2]-P[a+2];
   const px=dir[1]*e2z-dir[2]*e2y,py=dir[2]*e2x-dir[0]*e2z,pz=dir[0]*e2y-dir[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-15)continue;const f=1/det,sx=A[0]-P[a],sy=A[1]-P[a+1],sz=A[2]-P[a+2],u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;
   const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dir[0]*qx+dir[1]*qy+dir[2]*qz);if(v<0||u+v>1)continue;const tt=f*(e2x*qx+e2y*qy+e2z*qz);if(tt<0||tt>1||(best&&tt>=best.t))continue;
   const hp=[A[0]+dir[0]*tt,A[1]+dir[1]*tt,A[2]+dir[2]*tt];if(!inBox(hp))continue;
   let nx2=e1y*e2z-e1z*e2y,ny2=e1z*e2x-e1x*e2z,nz2=e1x*e2y-e1y*e2x;const l=Math.hypot(nx2,ny2,nz2)||1;nx2/=l;ny2/=l;nz2/=l;if(nx2*dir[0]+ny2*dir[1]+nz2*dir[2]>0){nx2=-nx2;ny2=-ny2;nz2=-nz2;}best={t:tt,o,point:hp,normal:[nx2,ny2,nz2]};}}
 const querySection=currentCapSection(box);
 if(querySection&&S().mode!=='outline')for(const candidate of cands){
  if(best&&candidate.te>best.t+1e-9)break;
  best=pickMaterialCap(candidate.o,querySection.triangles(candidate.o),A,dir,best);
 }
 const objs=snapOn||opts.track!==false?cands.filter(c=>c.te<=(best?best.t:1)+1e-9).slice(0,60).map(c=>c.o):[];
 if(!objs.length&&!best)return null;
 if(opts.track!==false)measureStats={rayMs:performance.now()-T0,cands:cands.length,objs:objs.length,verts:objs.reduce((n,o)=>n+(o.g?.nv||0),0)};
 if(snapOn){const hitZ=best?scr(best.point)[2]:1,tolZ=.004;let v=null,e=null;
  for(const o of objs){const d=surfData(o);if(!d)continue;const P=d.P,nv=P.length/3;
   for(let i=0;i<nv;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]];if(!inBox(p))continue;const s=scr(p);if(s[2]>hitZ+tolZ)continue;const dd=Math.hypot(s[0]-mx,s[1]-my);if(dd<=rCss&&(!v||dd<v.dd))v={dd,o,point:p};}
   const E=d.E;for(let k=0;k<E.length;k+=2){const p=[P[E[k]*3],P[E[k]*3+1],P[E[k]*3+2]],q=[P[E[k+1]*3],P[E[k+1]*3+1],P[E[k+1]*3+2]],sp=scr(p),sq=scr(q),ex=sq[0]-sp[0],ey=sq[1]-sp[1],L2=ex*ex+ey*ey;
    let c0=0,c1=1;for(let j=0;j<3&&c0<=c1;j++){const dj=q[j]-p[j],bl=box[0][j]-1e-6,bh=box[1][j]+1e-6;if(Math.abs(dj)<1e-15){if(p[j]<bl||p[j]>bh)c1=-1;continue;}let ta=(bl-p[j])/dj,tb=(bh-p[j])/dj;if(ta>tb){const x=ta;ta=tb;tb=x;}if(ta>c0)c0=ta;if(tb<c1)c1=tb;}if(c0>c1)continue;const cut=c0>0||c1<1;let t=L2>0?((mx-sp[0])*ex+(my-sp[1])*ey)/L2:0;t=Math.max(c0,Math.min(c1,t));const mid=Math.hypot((sp[0]+sq[0])/2-mx,(sp[1]+sq[1])/2-my);if(!cut&&mid<=rCss*.6)t=.5;
    const zz=sp[2]+(sq[2]-sp[2])*t;if(zz>hitZ+tolZ)continue;const dd=Math.hypot(sp[0]+ex*t-mx,sp[1]+ey*t-my);if(dd<=rCss&&(!e||dd<e.dd))e={dd,o,t,point:[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],mid:t===.5&&!cut,a:p,b:q};}}
  if(v)return {point:v.point,id:v.o.renderId,name:v.o.name,snap:'vertex',normal:best?.o===v.o?best.normal:null};
  if(e)return {point:e.point,id:e.o.renderId,name:e.o.name,snap:'edge',edge:{a:e.a,b:e.b,t:e.t,mid:e.mid},normal:best?.o===e.o?best.normal:null};}
 if(best)return {point:best.point,id:best.o.renderId,name:best.o.name,snap:'face',normal:best.normal,...(best.onSection?{onSection:true}:{})};
 return null;}
function projectToScreen(p){const rect=canvas.getBoundingClientRect(),q=mulPt(viewmatrix(),p[0],p[1],p[2]),box=clip(),inBox=[0,1,2].every(k=>p[k]>=box[0][k]&&p[k]<=box[1][k]);return [rect.left+(q[0]+1)/2*rect.width,rect.top+(1-q[1])/2*rect.height,Math.abs(q[0])<=1&&Math.abs(q[1])<=1&&Math.abs(q[2])<=1&&inBox];}
function setToolMode(mode){toolMode=mode==='measure'||mode==='mark'?mode:null;canvas.style.cursor=toolMode?'crosshair':'';if(toolMode)hoverOff();else if(hovLast){hovQ={x:hovLast.x,y:hovLast.y};hoverLater();}if(!toolMode){measureCursor=null;}document.dispatchEvent(new CustomEvent('atlas:toolmode',{detail:{mode:toolMode}}));request();return toolMode;}
canvas.addEventListener('pointermove',e=>{if(toolMode!=='measure'||e.buttons)return;hoverQueued={x:e.clientX,y:e.clientY};requestAnimationFrame(()=>{const h=hoverQueued;if(!h)return;hoverQueued=null;const hit=pickSurface(h.x,h.y);document.dispatchEvent(new CustomEvent('atlas:measurehover',{detail:{hit,clientX:h.x,clientY:h.y}}));});});
function drawMeasures(ctx,project,w,h,dark){if(!measurements.length&&!measureCursor)return;const brand=getComputedStyle(document.documentElement).getPropertyValue('--brand').trim()||'#0B4F6C',labels=[];ctx.save();
 for(const m of measurements){const pts=(m.points||[]).map(project);if(!pts.length)continue;ctx.strokeStyle=brand;ctx.lineWidth=2;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
  for(const p of pts){ctx.beginPath();ctx.arc(p[0],p[1],3.5,0,Math.PI*2);ctx.fillStyle='#FFFFFF';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=brand;ctx.stroke();}
  if(m.label){
   const a=pts[Math.max(0,pts.length-2)],b=pts[pts.length-1];
   labels.push({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,lines:String(m.label).split('\n')});
  }
 }
 if(measureCursor?.point){const p=project(measureCursor.point),k=measureCursor.snap;ctx.lineWidth=2;ctx.strokeStyle=brand;ctx.fillStyle='#FFFFFF';ctx.beginPath();
  if(k==='vertex')ctx.arc(p[0],p[1],6,0,Math.PI*2);else if(k==='edge'){ctx.moveTo(p[0],p[1]-7);ctx.lineTo(p[0]+7,p[1]);ctx.lineTo(p[0],p[1]+7);ctx.lineTo(p[0]-7,p[1]);ctx.closePath();}else{ctx.moveTo(p[0],p[1]-7);ctx.lineTo(p[0]+7,p[1]+6);ctx.lineTo(p[0]-7,p[1]+6);ctx.closePath();}
  ctx.fill();ctx.stroke();if(dark){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;ctx.stroke();}}
 ctx.restore();
 if(!labels.length)return;
 return reserve=>{
  ctx.save();ctx.font='600 13px "Golos Text",system-ui';
  for(const {x,y,lines} of labels){
   const tw=Math.min(w-8,Math.max(...lines.map(t=>ctx.measureText(t).width))+16);
   const th=lines.length*17+8,left=Math.min(w-tw-4,Math.max(4,x-tw/2));
   const candidates=[y-th-10,y+10,y-2*th-18,y+th+18];
   const top=candidates.map(v=>Math.min(h-th-4,Math.max(4,v))).find(v=>v>=4&&reserve(left,v,tw,th));
   if(top===undefined)continue;
   ctx.fillStyle=brand;ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(left,top,tw,th,6);else ctx.rect(left,top,tw,th);
   ctx.fill();
   if(dark){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;ctx.stroke();}
   ctx.fillStyle='#FFFFFF';lines.forEach((t,i)=>ctx.fillText(t,left+8,top+17+i*17,tw-16));
  }
  ctx.restore();
 };
}
/* G: стержни тоньше пикселя при общем виде — если щелчок между стержнями, выбирается ближайшее тело армирования, чей габарит пересекает луч. */
function muOverlayIds(arg){const all=arg==null||arg==='all',want=new Set();if(!all)for(const x of [].concat(arg)){if(typeof x==='number')want.add(x);else if(D.byId.get(x)?.muRebar)want.add(D.byId.get(x).muRebar.mu);else if(muConcreteMu.has(x))want.add(muConcreteMu.get(x));}
 return muRebarIds.filter(id=>{const b=D.byId.get(id)?.muRebar;return b&&(all||want.has(b.mu));});}
function resolveOverlay(arg){const ids=new Set(),conc=new Set(),take=l=>{for(const x of l.overlay)ids.add(x);for(const c of l.concrete||[])conc.add(c);};
 if(arg==null||arg==='all'){for(const l of rebarLinks)if(l.source==='mu_rebar')take(l);}
 else if(typeof arg==='object'&&!Array.isArray(arg)&&Array.isArray(arg.overlay))take({overlay:arg.overlay.filter(id=>D.byId.has(id)),concrete:(arg.concrete||[]).filter(id=>D.byId.has(id))});
 else for(const x of [].concat(arg)){if(typeof x==='number'){for(const id of muOverlayIds(x))ids.add(id);for(const [c,mu] of muConcreteMu)if(mu===x)conc.add(c);continue;}
  const l=rebarLinkBy.get(x);if(l&&(l.concrete.includes(x)||x===l.open))take(l);else if(D.byId.has(x)){ids.add(x);if(l)for(const c of l.concrete)conc.add(c);}}
 return {ids:[...ids],concrete:[...conc]};}
/* V12.3 E14: слои наложения. overlayIds/overlayConcrete/overlayCover/overlayAdded — объединение слоёв. */
function overlayUnion(){const sceneIds=new Set(scene.map(o=>o.renderId));overlayIds.clear();overlayConcrete.clear();overlayCover.clear();overlayConcA.clear();overlayCoverA.clear();
 for(const l of overlayLayers.values())for(const id of l.ids)overlayIds.add(id);overlayIsoKeep.clear();for(const l of overlayLayers.values())if(!l.isolateHide)for(const id of l.ids)overlayIsoKeep.add(id);   /* 1.0.16 E1-3 (A2): слой с {isolateHide} при изоляции скрыт */
 for(const l of overlayLayers.values()){l.concrete=new Set(l.concreteReq.filter(c=>sceneIds.has(c)));l.cover=new Set();
  /* слои кровли над МУ (до 1 м по высоте — с уклонообразующим утеплителем; над верхом плиты, закрывают не меньше половины её площади) — тоже полупрозрачно, иначе сверху армирования не видно */
  if(l.coverOn)for(const cid of l.concrete){const c=D.byId.get(cid).bounds,A=(c[1][0]-c[0][0])*(c[1][1]-c[0][1]);
   for(const o of scene){if(l.concrete.has(o.renderId)||l.ids.has(o.renderId)||!o.bounds)continue;const b=o.bounds,t=b[1][2]-b[0][2];if(t>1.0||b[0][2]<c[1][2]-0.02||b[0][2]>c[1][2]+0.6)continue;
    const ix=Math.min(b[1][0],c[1][0])-Math.max(b[0][0],c[0][0]),iy=Math.min(b[1][1],c[1][1])-Math.max(b[0][1],c[0][1]);if(ix>0&&iy>0&&ix*iy>=0.5*A)l.cover.add(o.renderId);}}
  for(const c of l.concrete){overlayConcrete.add(c);overlayConcA.set(c,Math.max(overlayConcA.get(c)??0,l.alpha));}
  for(const c of l.cover){overlayCover.add(c);overlayCoverA.set(c,Math.max(overlayCoverA.get(c)??0,l.coverAlpha));}}
 overlayV++;visibleCache=null;}
function overlaySync(){scene=scene.filter(o=>!overlayAdded.has(o.renderId)||overlayIds.has(o.renderId));for(const id of [...overlayAdded])if(!overlayIds.has(id))overlayAdded.delete(id);
 const inScene=new Set(scene.map(o=>o.renderId)),add=[...overlayIds].map(id=>D.byId.get(id)).filter(o=>o&&!inScene.has(o.renderId));for(const o of add)overlayAdded.add(o.renderId);if(add.length)scene=scene.concat(add);sceneVersion++;prepareScene();request();}
function readyNow(){return readyVersion===sceneVersion?Promise.resolve({cancelled:false,sceneVersion,scope}):sceneErrVer===sceneVersion?Promise.resolve({cancelled:false,error:sceneErrMsg,sceneVersion,scope}):null;}
function overlayReady(){return readyNow()||new Promise(r=>readyWaiters.push({r,c:false}));}
function overlayDetail(layer){return overlayIds.size?{active:true,ids:[...overlayIds],concrete:[...overlayConcrete],cover:[...overlayCover],alpha:overlayAlpha,layer,layers:[...overlayLayers.keys()]}:{active:false,ids:[],layer,layers:[]};}
function overlayStateOf(layer){if(layer==null)return {active:overlayIds.size>0,ids:[...overlayIds],concrete:[...overlayConcrete],cover:[...overlayCover],alpha:overlayAlpha,coverAlpha,layers:[...overlayLayers.keys()]};
 const l=overlayLayers.get(String(layer));return l?{active:true,layer:String(layer),ids:[...l.ids],concrete:[...l.concrete],cover:[...l.cover],alpha:l.alpha,coverAlpha:l.coverAlpha,keepOnScope:l.keepOnScope,mus:l.mus.slice()}:{active:false,layer:String(layer),ids:[]};}
function overlayScopeDrop(){if(!overlayLayers.size&&!overlayIds.size)return false;let dropped=false;for(const [k,l] of [...overlayLayers])if(!l.keepOnScope){overlayLayers.delete(k);dropped=true;}
 overlayAdded.clear();overlayUnion();if(rebarPreview&&!overlayLayers.has(rebarPreviewLayer)){D.byId.delete(rebarPreview);rebarPreview=null;}if(dropped)document.dispatchEvent(new CustomEvent('atlas:overlay',{detail:overlayDetail(null)}));return dropped;}
/* An external mesh may use the scene renderer without joining the project catalogue or chunk cache. */
const rebarPreviewLayer='project-rebar-preview';
let rebarPreview=null,rebarPreviewSerial=0;
function clearRebarPreview(){
 if(!rebarPreview)return false;
 const id=rebarPreview;
 rebarPreview=null;
 const changed=hideOverlay(rebarPreviewLayer);
 D.byId.delete(id);
 return changed;
}
function showRebarPreview(mesh,hosts,host){
 if(disposed||selection!==host||!visibleState().ids.has(host)||!hosts.includes(host))return null;
 const {positions,indices,bounds}=mesh;
 const nv=positions.length/3,nf=indices.length/3;
 if(!Number.isInteger(nv)||nv<1||!Number.isInteger(nf)||nf<1)return null;
 let pickId=0xffffff;
 while(byPickId.has(pickId))pickId--;
 const renderId='project-rebar-preview::'+(++rebarPreviewSerial);
 const o={id:renderId,renderId,pickId,role:'album_world',kind:'preview_rebar',transientOverlay:true,
  name:mesh.name,bounds,originalColor:'#db7b36',vertexCount:nv,triangleCount:nf};
 AtlasChunks.accessors(o);
 AtlasChunks.setGeometry(o,{nv,nf,pf:positions,idx:indices,bytes:positions.byteLength+indices.byteLength});
 clearRebarPreview();
 D.byId.set(renderId,o);
 rebarPreview=renderId;
 const layer=showOverlay({overlay:[renderId],concrete:hosts},{layer:rebarPreviewLayer,concreteAlpha:.20,cover:false});
 if(!layer){clearRebarPreview();return null;}
 return {id:renderId,ready:layer.ready};
}
function showOverlay(arg,opts={}){const r=resolveOverlay(arg);if(Array.isArray(opts.concrete))for(const c of opts.concrete)if(D.byId.has(c)&&!r.concrete.includes(c))r.concrete.push(c);const ids=r.ids,layer=opts.layer==null?'default':String(opts.layer);
 if(!ids.length||(isMuRebarScope(scope)&&ids.every(id=>muRebarIds.includes(id))))return null;
 const mus=new Set(ids.map(id=>D.byId.get(id).muRebar?.mu).filter(v=>v!=null));
 overlayAlpha=Number.isFinite(opts.concreteAlpha)?Math.max(0,Math.min(1,opts.concreteAlpha)):.25;coverAlpha=Number.isFinite(opts.coverAlpha)?Math.max(0,Math.min(1,opts.coverAlpha)):.15;
 overlayLayers.set(layer,{isolateHide:!!opts.isolateHide,ids:new Set(ids),concreteReq:r.concrete.slice(),alpha:overlayAlpha,coverAlpha,coverOn:opts.cover!==false,keepOnScope:!!opts.keepOnScope,mus:[...mus].sort((a,b)=>a-b),concrete:new Set(),cover:new Set()});
 overlayUnion();overlaySync();const l=overlayLayers.get(layer);
 const st={active:true,ids:ids.slice(),concrete:[...l.concrete],cover:[...l.cover],alpha:l.alpha,mus:l.mus.slice(),layer,layers:[...overlayLayers.keys()],count:ids.length};document.dispatchEvent(new CustomEvent('atlas:overlay',{detail:st}));return Object.assign({},st,{ready:overlayReady()});}
function hideOverlay(layer){const key=layer==null?'default':String(layer),keys=key==='*'?[...overlayLayers.keys()]:overlayLayers.has(key)?[key]:[];if(!keys.length)return false;const prevIds=new Set(overlayIds);for(const k of keys)overlayLayers.delete(k);overlayUnion();const sel=selection&&prevIds.has(selection)&&!overlayIds.has(selection)?D.byId.get(selection):null;overlaySync();
 if(sel){const l=rebarLinkBy.get(sel.renderId),cid=(l?.concrete||[]).find(c=>scene.some(o=>o.renderId===c))||(sel.muRebar?[...muConcreteMu].find(([c,mu])=>mu===sel.muRebar.mu&&scene.some(o=>o.renderId===c))?.[0]:null);if(cid)select(cid,false);else selection=null;}request();document.dispatchEvent(new CustomEvent('atlas:overlay',{detail:overlayDetail(key)}));return true;}
function muRebarBoxPick(clientX,clientY){const rect=canvas.getBoundingClientRect();if(!rect.width)return null;const inv=invert4(viewmatrix()),nx=(clientX-rect.left)/rect.width*2-1,ny=1-(clientY-rect.top)/rect.height*2,A=mulPt(inv,nx,ny,-1),B=mulPt(inv,nx,ny,1),d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]];let best=null,bt=Infinity;
 for(const o of visibleState().list){if(!o.muRebar||!o.bounds)continue;let t0=0,t1=1,ok=true;for(let k=0;k<3&&ok;k++){const lo=o.bounds[0][k],hi=o.bounds[1][k];if(Math.abs(d[k])<1e-15){if(A[k]<lo||A[k]>hi)ok=false;continue;}let ta=(lo-A[k])/d[k],tb=(hi-A[k])/d[k];if(ta>tb){const x=ta;ta=tb;tb=x;}t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1)ok=false;}if(ok&&t0<bt){bt=t0;best=o;}}return best;}
/* 1.0.16 E1-1 (A1): часть внутри тела (ATLAS.parts/1, AtlasParts). Выбор остаётся телом (renderId, pickId, карточка-родитель, изоляция, скрытие — по телу);
   часть — надстройка selPart: поддиапазон треугольников t0…t1 и вершин v0…v1 по таблице tri/vtx ленивого блока частей. Луч — только по выбранному телу
   (позиции без рёбер, occPI; запасная вершина ≤ 12 px — тоже в кубе сечения). Подсветка — второй проход по поддиапазону (WebGL) / грани t0…t1 (canvas),
   цвет — токен --scene-part-select (нет — цвет выбора). Прозрачная сеть — часть с той же альфой, что выбранное тело; «Только контуры» — как выбранное тело
   целиком. Без указателя частей — как прежде. Состояние — var и свойства функций (урок К1). */
var selPart=null,partKeep=false,partStats=null;
function partColour(o){const s=selection;selection=null;try{return colour(o);}finally{selection=s;}}
function partSelCol(){const d=S().background==='dark';return sp('part-selectA',d)||sp('selectA',d)||[1,.48,.10,1];}
function partCanvas(){const p=selPart&&selPart.id===selection&&S().mode!=='outline'?selPart:null;return p?{colour:o=>o.renderId===selection?partColour(o):colour(o),part:{id:p.id,t0:p.t0,t1:p.t1,col:partSelCol()}}:{colour,part:null};}
function partMem(o){const L=partMem.l||(partMem.l=[]),i=L.indexOf(o);if(i>=0)L.splice(i,1);L.push(o);let sum=0;for(const x of L)sum+=x.g?x.g.nv*24:0;
 for(let j=0;sum>8e6&&j<L.length;){const x=L[j];if(x===o||x.renderId===selection){j++;continue;}sum-=x.g?x.g.nv*24:0;L.splice(j,1);occGeo.delete(x);}}
function partFace(o,clientX,clientY){const d=occPI(o);if(!d)return null;partMem(o);const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return null;
 const M=viewmatrix(),inv=invert4(M),nx=(clientX-rect.left)/rect.width*2-1,ny=1-(clientY-rect.top)/rect.height*2,A=mulPt(inv,nx,ny,-1),B=mulPt(inv,nx,ny,1),dir=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],box=clip(),P=d.P,I=d.I;let best=-1,bt=Infinity;
 const out=(x,y,z)=>x<box[0][0]-1e-6||y<box[0][1]-1e-6||z<box[0][2]-1e-6||x>box[1][0]+1e-6||y>box[1][1]+1e-6||z>box[1][2]+1e-6;
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,e1x=P[b]-P[a],e1y=P[b+1]-P[a+1],e1z=P[b+2]-P[a+2],e2x=P[c]-P[a],e2y=P[c+1]-P[a+1],e2z=P[c+2]-P[a+2],px=dir[1]*e2z-dir[2]*e2y,py=dir[2]*e2x-dir[0]*e2z,pz=dir[0]*e2y-dir[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-15)continue;
  const f=1/det,sx=A[0]-P[a],sy=A[1]-P[a+1],sz=A[2]-P[a+2],u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dir[0]*qx+dir[1]*qy+dir[2]*qz);if(v<0||u+v>1)continue;const tt=f*(e2x*qx+e2y*qy+e2z*qz);if(tt<0||tt>1||tt>=bt)continue;
  if(out(A[0]+dir[0]*tt,A[1]+dir[1]*tt,A[2]+dir[2]*tt))continue;bt=tt;best=t/3;}
 if(best>=0)return {f:best};
 let bv=-1,bd=144;const W=rect.width/2,H=rect.height/2,mx=clientX-rect.left,my=clientY-rect.top;for(let i=0,n=P.length/3;i<n;i++){if(out(P[i*3],P[i*3+1],P[i*3+2]))continue;const q=mulPt(M,P[i*3],P[i*3+1],P[i*3+2]);if(q[2]<-1||q[2]>1)continue;const x=(q[0]+1)*W-mx,y=(1-q[1])*H-my,dd=x*x+y*y;if(dd<bd){bd=dd;bv=i;}}
 return bv>=0?{v:bv}:null;}
function partOk(o,B){return !!(B&&o&&o.g&&B.nf===o.g.nf&&B.nv===o.g.nv&&Array.isArray(B.parts)&&Array.isArray(B.tri)&&B.tri.length===B.parts.length+1&&B.tri[0]===0&&B.tri[B.tri.length-1]===o.g.nf&&Array.isArray(B.vtx)&&B.vtx.length===B.parts.length+1&&B.vtx[0]===0&&B.vtx[B.vtx.length-1]===o.g.nv);}
function partSet(o,B,k,src){const prev=selPart;selPart=B&&k>=0&&k<B.parts.length?{id:o.renderId,k,key:B.parts[k].id,t0:B.tri[k],t1:B.tri[k+1],v0:B.vtx[k],v1:B.vtx[k+1],part:B.parts[k],count:B.parts.length}:null;
 if((prev&&prev.id)!==(selPart&&selPart.id)||(prev&&prev.key)!==(selPart&&selPart.key))atlasEmit('atlas:part',{id:selPart?selPart.id:(prev&&prev.id)||null,part:selPart?selPart.key:null,index:selPart?k:null,source:src||'user'});}
function partBounds(){const p=selPart;if(!p||p.id!==selection)return null;if(p.b)return p.b;const o=D.byId.get(p.id),d=o&&occPI(o);if(!d||!(p.v1>p.v0))return null;const P=d.P,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=p.v0;i<p.v1;i++)for(let k=0;k<3;k++){const v=P[i*3+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v;}p.b=[lo,hi];return p.b;}
function partHash(pid){try{const q=new URLSearchParams(location.hash.slice(1));if(selPart&&selPart.id===selection)q.set('part',selPart.key);else{if(!q.has('part'))return;const hid=q.get('id'),ho=hid&&D.byId.get(idAlias(hid));if(pid&&ho&&ho.renderId!==pid)return;q.delete('part');}
 const t=q.toString();history.replaceState(null,'',t?'#'+t:location.pathname+location.search);}catch(e){}}
function partClick(o,e){const PA=window.AtlasParts;if(!PA||!PA.has||!PA.has(o.renderId))return false;const tk=partClick.n=(partClick.n||0)+1,T0=performance.now(),face=partFace(o,e.clientX,e.clientY),T1=performance.now();
 const go=(B,late)=>{if(B&&!partOk(o,B)){console.warn('[A1] таблица частей не совпадает с геометрией тела',o.renderId);B=null;}const k=B&&face?(face.f!=null?PA.byFace(B,face.f):PA.byVertex(B,face.v)):-1;
  if(tk===partClick.n)partStats={rayMs:+(T1-T0).toFixed(2),face,k,late:!!late,waitMs:+(performance.now()-T0).toFixed(2),tris:o.g?o.g.nf:0};
  if(late){if(tk!==partClick.n||selection!==o.renderId)return;partSet(o,B,k,'user');partHash();request();return;}
  partKeep=true;try{partSet(o,B,k,'user');select(o.renderId);}finally{partKeep=false;}partHash();request();};
 const B0=PA.peek(o.renderId);if(B0){go(B0);return true;}let done=false;const tm=setTimeout(()=>{if(!done){done=true;go(null);}},400);
 PA.body(o.renderId).then(B=>{if(done)return go(B,true);done=true;clearTimeout(tm);go(B);},()=>{if(!done){done=true;clearTimeout(tm);go(null);}});return true;}
function partApi(id,key,n){const PA=window.AtlasParts,o=D.byId.get(idAlias(id));if(!o||!PA||!PA.body)return Promise.resolve(false);
 return PA.body(o.renderId).then(B=>{if(B&&!o.g&&(n|0)<40)return new Promise(r=>setTimeout(r,250)).then(()=>partApi(id,key,(n|0)+1));if(!partOk(o,B))return false;const k=key==null?-1:PA.byKey(B,key);
  if(selection!==o.renderId){partKeep=true;try{partSet(o,B,k,'api');select(o.renderId,false);}finally{partKeep=false;}}else partSet(o,B,k,'api');partHash(o.renderId);request();return k>=0;},()=>false);}
function partFocus(opt){const b=partBounds();if(!b)return false;fitTok++;if(pendingFocus)focusFinish('cancelled');fit([{bounds:b}]);scale*=(opt&&opt.pad>0?opt.pad:1.35);const f=sheetFraction();if(f>0)scale/=Math.max(.15,1-f);request();return true;}
/* 1.0.17 Е-3: режим отметки (setToolMode('mark')) — щелчок по телу шлёт atlas:markpick {id, part, shiftKey, ctrlKey, clientX, clientY}; выбор, карточка и адрес не меняются. part — id части из блока частей (если у тела есть части; блок грузится по требованию, событие — когда он придёт). Пусто — id: null. pickRect(x0,y0,x1,y1,{maxMs}) — тела, видимые в прямоугольнике экрана (CSS px): WebGL — буфер выбора плитками до 1024 px (тела отсекаются по области) (как щелчок: призраки, прозрачные при «сквозь»), canvas — буфер id растеризатора; дольше maxMs (по умолчанию 1500) — частичный ответ (complete:false). */
function markPick(e){if(readyVersion!==sceneVersion)return;let o=null;const rect=canvas.getBoundingClientRect();if(gl){const x=Math.max(0,Math.min(canvas.width-1,Math.floor((e.clientX-rect.left)*canvas.width/rect.width))),y=Math.max(0,Math.min(canvas.height-1,canvas.height-1-Math.floor((e.clientY-rect.top)*canvas.height/rect.height)));draw(true,{x,y});const b=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.bindFramebuffer(gl.FRAMEBUFFER,null);o=byPickId.get(b[0]+(b[1]<<8)+(b[2]<<16))||null;if(o&&!visible.includes(o))o=null;}else if(!r24LegacyCanvas){if(queued||r24Rasterizer.width!==canvas.width||r24Rasterizer.height!==canvas.height)drawCanvas();const id=r24Rasterizer.pick((e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height);o=byPickId.get(id)||null;if(o&&o.pickId!==id)o=null;}const ev={id:o?o.renderId:null,part:null,shiftKey:!!e.shiftKey,ctrlKey:!!(e.ctrlKey||e.metaKey),clientX:e.clientX,clientY:e.clientY};request();const PA=window.AtlasParts;if(o&&PA&&PA.has&&PA.has(o.renderId)){const face=partFace(o,e.clientX,e.clientY),go=B=>{if(B&&face&&partOk(o,B)){const k=face.f!=null?PA.byFace(B,face.f):PA.byVertex(B,face.v);if(k>=0)ev.part=B.parts[k].id;}atlasEmit('atlas:markpick',ev);};const B0=PA.peek(o.renderId);if(B0)go(B0);else PA.body(o.renderId).then(go,()=>go(null));return;}atlasEmit('atlas:markpick',ev);}
function pickRect(cx0,cy0,cx1,cy1,opt){const T0=performance.now(),lim=opt&&opt.maxMs>0?opt.maxMs:1500,rect=canvas.getBoundingClientRect(),out={ids:[],complete:true,ms:0};if(readyVersion!==sceneVersion||!rect.width||!rect.height){out.complete=false;return out;}const sx=canvas.width/rect.width,sy=canvas.height/rect.height,X0=Math.max(0,Math.floor((Math.min(cx0,cx1)-rect.left)*sx)),X1=Math.min(canvas.width,Math.ceil((Math.max(cx0,cx1)-rect.left)*sx)),Y0=Math.max(0,Math.floor((Math.min(cy0,cy1)-rect.top)*sy)),Y1=Math.min(canvas.height,Math.ceil((Math.max(cy0,cy1)-rect.top)*sy)),ids=new Set();if(X1<=X0||Y1<=Y0)return out;if(gl){if(!optimizer?.ready){out.complete=false;return out;}const N=opt&&opt.tile>=16?Math.min(1024,opt.tile|0):Math.min(1024,Math.max(16,X1-X0,Y1-Y0)),buf=new Uint8Array(N*N*4),gy0=canvas.height-Y1,gy1=canvas.height-Y0;outer:for(let ty=gy0;ty<gy1;ty+=N)for(let tx=X0;tx<X1;tx+=N){if(performance.now()-T0>lim){out.complete=false;break outer;}draw(true,{x:tx+(N>>1),y:ty+(N>>1),size:N});gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,buf);const w=Math.min(N,X1-tx),h=Math.min(N,gy1-ty);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=(j*N+i)*4,id=buf[q]+(buf[q+1]<<8)+(buf[q+2]<<16);if(id)ids.add(id);}}gl.bindFramebuffer(gl.FRAMEBUFFER,null);request();}else if(!r24LegacyCanvas){if(queued||r24Rasterizer.width!==canvas.width||r24Rasterizer.height!==canvas.height)drawCanvas();const R=r24Rasterizer.ids,W=r24Rasterizer.width;if(R)for(let y=Y0;y<Y1;y++){const b=y*W;for(let x=X0;x<X1;x++){const id=R[b+x];if(id)ids.add(id);}}}else out.complete=false;const vs=visibleState().ids;for(const id of ids){const o=byPickId.get(id);if(o&&o.pickId===id&&vs.has(o.renderId))out.ids.push(o.renderId);}out.ms=+(performance.now()-T0).toFixed(1);return out;}
/* 1.0.17 Е-4: окраска частей — setPartTint(renderId, {partKey: colour}|null). Таблица частей — AtlasParts (блок грузится по требованию). WebGL — проход по поддиапазонам тела цветом (LEQUAL, та же глубина; группы по цвету — WEBGL_multi_draw), canvas — цвет граней (fc: грань → номер цвета). Выбранное тело — цветом выбора (часть выбора — поверх). Состояние — setPartTint.m (урок К1). */
function setPartTint(id,m){const M=setPartTint.m||(setPartTint.m=new Map()),rid=tintId(id);if(!rid)return 0;if(!m||typeof m!=='object'||!Object.keys(m).length){M.delete(rid);request();return 0;}const e={want:Object.entries(m).filter(([,c])=>Array.isArray(c)&&c.length>=3).map(([k,c])=>[k,tintCol(c)]),ranges:null,fc:null,cols:null};M.set(rid,e);const PA=window.AtlasParts,o=D.byId.get(rid);const res=B=>{if(M.get(rid)!==e||!B||!partOk(o,B))return;const cols=[],ci=new Map(),fc=new Uint16Array(B.nf),rg=[];for(const [k,c] of e.want){const i=PA.byKey(B,k);if(i<0)continue;let n=ci.get(c);if(n==null){cols.push(c);n=cols.length;ci.set(c,n);}fc.fill(n,B.tri[i],B.tri[i+1]);rg.push([B.tri[i],B.tri[i+1],c]);}e.ranges=rg;e.fc=fc;e.cols=cols;request();};if(PA&&PA.has&&PA.has(rid)){const B0=PA.peek(rid);if(B0&&o&&o.g)res(B0);else PA.body(rid).then(B=>{const w=n=>{if(o&&o.g)res(B);else if(n<40)setTimeout(()=>w(n+1),250);};w(0);},()=>{});}request();return e.want.length;}
function partTintCanvas(){const M=setPartTint.m;if(!M||!M.size)return null;const r=new Map();for(const [id,e] of M)if(e.fc&&id!==selection)r.set(id,e);return r.size?r:null;}
function pick(e){if(toolMode==='mark'){markPick(e);return;}if(toolMode==='measure'){const hit=pickSurface(e.clientX,e.clientY);document.dispatchEvent(new CustomEvent('atlas:measurepoint',{detail:{hit,clientX:e.clientX,clientY:e.clientY,shiftKey:!!e.shiftKey,pointerType:e.pointerType||'mouse'}}));return;}if(readyVersion!==sceneVersion)return;if(!gl){pickCanvas(e);return;}const rect=canvas.getBoundingClientRect(),x=Math.max(0,Math.min(canvas.width-1,Math.floor((e.clientX-rect.left)*canvas.width/rect.width))),y=Math.max(0,Math.min(canvas.height-1,canvas.height-1-Math.floor((e.clientY-rect.top)*canvas.height/rect.height)));draw(true,{x,y});const bytes=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,bytes);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const id=bytes[0]+(bytes[1]<<8)+(bytes[2]<<16),o=byPickId.get(id);if(o&&visible.includes(o)){
  rememberOrbitHit(o,e);
  if(!partClick(o,e))select(o.renderId);
 }else{
  const near=!id?nearbyThinGL(x,y,canvas.width/rect.width,canvas.height/rect.height):null;
  if(near)select(near.renderId);
  else if(isMuRebarScope(scope)||overlayIds.size){const q=muRebarBoxPick(e.clientX,e.clientY);if(q)select(q.renderId);}
 }
 request();
}
/* V12.9 W8: рёбра тела под курсором (мышь, 70 мс покоя; вид — D). */
var hoverId=null,hovQ=null,hovT=0,hovSnap=null,hovSnapOk=false,hovEdges=null,hovProj=null,hovLast=null;
var hoverApi=null;function hoverEnabled(){return hoverApi!==null?hoverApi:S().hoverHighlight===true;}
function RB(k,d){const r=AP&&AP.rebar;return r&&typeof r[k]==='string'?r[k]:d;}function rbFill(t,o){return String(t).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}function rbMark(mu){const u=RB('unit','');return (u?u+' ':'')+mu;}function rbSheetKey(){const c=RB('document','');return c?'Лист '+c:'Лист';}function rbLevel(){const d=muRebarData||{},s=d.section||'Армирование',l=d.level?String(d.level):'';return l?s+' · '+l.charAt(0).toLowerCase()+l.slice(1):s;}function RVR(){return RVM()?.revisions?.[0]||null;}function RVC(){return RVR()?.controls||null;}function RVT(k,d,o){const t=RVR()?.texts,v=t&&typeof t[k]==='string'?t[k]:d;return o?rbFill(v,o):v;}function rvSw(t){return (RVC()?.switches||[]).find(x=>x&&x.target===t)||null;}function rvLabel(sp,active){return sp?(active&&typeof sp.label_active==='string'?sp.label_active:sp.label||''):'';}function RVM(){return dsGlobal('revisions_meta');}function placedMeta(){const m=RVM(),L=m&&Array.isArray(m.layers)?m.layers:[];return L.find(l=>l&&/placedLayer/.test(l.source||''))||L[0]||null;}function cardPropsAll(){return (RVM()?.revisions||[]).flatMap(x=>x&&Array.isArray(x.card_props)?x.card_props:[]);}function T(k,d){const t=dsGlobal('texts')?.engine;return t&&typeof t[k]==='string'?t[k]:d;}function revisionsApi(){const W=worldRevApi;if(!worldReviewData||!W)return null;const emit=()=>atlasEmit('atlas:revision',{state:W.state()});return {scope:'WORLD_REVIEW',state:()=>W.state(),records:()=>(worldReviewData.review||[]).slice(),packages:()=>(worldReviewData.review||[]).map(r=>r.package_no),setPackage:n=>{W.setReviewPackage(n);emit();},groups:()=>W.muGroups(),toggle:async t=>{const r=t==='mu23'?await W.toggleMU23():t==='slabs'?await W.toggleSlabs():await W.toggleMUGroup(t);emit();return r;},meta:()=>RVM()?.revisions?.[0]||null,layer:()=>({meta:placedMeta(),groups:placedGroupList.map(g=>Object.assign({},g,{scope:'PLACED:'+g.id,packages:g.packages.slice(),renderIds:g.renderIds.slice()}))})};}function filePrefix(){return String(AP&&AP.files&&AP.files.prefix||AP&&AP.project_id||'atlas').replace(/[^\w-]/g,'_');}function viewSchema(){return AP&&AP.view&&AP.view.schema||(AP&&AP.project_id?AP.project_id+'-view-1':'atlas-view-1');}function localScope(k){const ids=D.albumScopes[k];return Array.isArray(ids)&&ids.length>0&&ids.every(id=>D.byId.get(id)?.worldAllowed===false);}function emptyWorld(){return AP&&AP.empty_world&&!(D.albumScopes.BUILDING||[]).length?AP.empty_world:null;}
var HOVER_TOL=.10,HOVER_OWN=.015;
function hoverRect(o,m){if(!o||!o.bounds)return null;const W=canvas.width,H=canvas.height;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(let i=0;i<8;i++){const q=[i&1?o.bounds[1][0]:o.bounds[0][0],i&2?o.bounds[1][1]:o.bounds[0][1],i&4?o.bounds[1][2]:o.bounds[0][2]],X=m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],Y=m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13];x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);}
 const a=Math.max(0,Math.floor((x0+1)/2*W)-4),b=Math.max(0,Math.floor((y0+1)/2*H)-4),c=Math.min(W,Math.ceil((x1+1)/2*W)+4),d=Math.min(H,Math.ceil((y1+1)/2*H)+4);return c>a&&d>b?[a,b,c-a,d-b]:null;}
function hoverOwnDepth(o,P,w,h,bx,ZD,R){const V=o.v,F=o.f,pv=V.map(P);let x0=w,y0=h,x1=-1,y1=-1;for(const q of pv){if(!(Math.abs(q[0])<1e7&&Math.abs(q[1])<1e7))continue;x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
 x0=Math.max(0,Math.floor(x0)-1);y0=Math.max(0,Math.floor(y0)-1);x1=Math.min(w-1,Math.ceil(x1)+1);y1=Math.min(h-1,Math.ceil(y1)+1);if(x1<x0||y1<y0)return {x0:0,y0:0,w:0,h:0,d:new Float32Array(0)};
 const W2=x1-x0+1,H2=y1-y0+1,d=new Float32Array(W2*H2).fill(-Infinity),clipped=[0,1,2].some(k=>o.bounds[0][k]<bx[0][k]||o.bounds[1][k]>bx[1][k]);
 const tri=(a,b,c)=>{const ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(!ar)return;const mx=Math.max(x0,Math.floor(Math.min(a[0],b[0],c[0]))),Mx=Math.min(x1,Math.ceil(Math.max(a[0],b[0],c[0]))),my=Math.max(y0,Math.floor(Math.min(a[1],b[1],c[1]))),My=Math.min(y1,Math.ceil(Math.max(a[1],b[1],c[1])));
  for(let y=my;y<=My;y++){const py=y+.5;for(let x=mx;x<=Mx;x++){const px=x+.5,w0=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar,w1=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar,w2=1-w0-w1;if(w0<-1e-6||w1<-1e-6||w2<-1e-6)continue;const z=w0*a[2]+w1*b[2]+w2*c[2],k=(y-y0)*W2+(x-x0);if(z>d[k])d[k]=z;}}};
 for(const f of F){if(!f||f.length<3)continue;let pts;if(clipped&&R.clipPolygon){const poly=R.clipPolygon([V[f[0]],V[f[1]],V[f[2]]],bx);if(poly.length<3)continue;pts=poly.map(P);}else pts=[pv[f[0]],pv[f[1]],pv[f[2]]];if(ZD<Infinity&&R.clipZ){pts=R.clipZ(pts,-ZD,ZD);if(pts.length<3)continue;}for(let k=1;k<pts.length-1;k++)tri(pts[0],pts[k],pts[k+1]);}
 return {x0,y0,w:W2,h:H2,d};}
function hoverClip(va,vb,bx,P,ZD){let lo=0,hi=1;for(let k=0;k<3;k++){const d=vb[k]-va[k];if(Math.abs(d)<1e-20){if(va[k]<bx[0][k]||va[k]>bx[1][k])return null;continue;}let t0=(bx[0][k]-va[k])/d,t1=(bx[1][k]-va[k])/d;if(t0>t1){const q=t0;t0=t1;t1=q;}lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>hi)return null;}
 let a=P(va.map((x,k)=>x+(vb[k]-x)*lo)),b=P(va.map((x,k)=>x+(vb[k]-x)*hi));if(ZD<Infinity){let t0=0,t1=1;for(const [lim,s] of [[ZD,1],[-ZD,-1]]){const fa=(a[2]-lim)*s,fb=(b[2]-lim)*s;if(fa>0&&fb>0)return null;if(fa>0)t0=Math.max(t0,fa/(fa-fb));else if(fb>0)t1=Math.min(t1,fa/(fa-fb));}if(t0>t1)return null;const Q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];[a,b]=[Q(t0),Q(t1)];}return [a,b];}
function hoverCol(dk){return sp('hover-edge',dk)||(dk?'#C9A2FF':'#6B21A8');}function hoverHalo(dk){return sp('hover-halo',dk)||(dk?'#0B0614':'#FFFFFF');}
function hoverSet(o,quiet){const id=o?o.renderId:null;if(id===hoverId)return;hoverId=id;if(!toolMode)canvas.style.cursor=id?'pointer':'';if(!id)hovEdges=null;atlasEmit('atlas:hover',{id});if(quiet)return;if(gl)request();else hoverPaint();}
/* 1.1 (api 28): frame() — копия текущего кадра модели (без подписей, наведения и осей) в новом canvas того же размера, что буфер; для сравнения двух кадров при одной камере (atlas-compare). Буфер WebGL после показа очищается (preserveDrawingBuffer:false), поэтому кадр рисуется и копируется в одном вызове. Нет 2D-контекста — null. */
function r28Frame(){if(hoverId)hoverOff(true);draw();const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;const x=c.getContext('2d');if(!x)return null;x.drawImage(canvas,0,0);return c;}
function hoverOff(quiet){clearTimeout(hovT);hovQ=null;if(hoverId)hoverSet(null,quiet===true);}
function hoverPick(cx,cy){if(readyVersion!==sceneVersion||disposed||toolMode)return null;const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return null;let id=0;
 if(gl){if(gl.isContextLost()||!optimizer.ready)return null;const x=Math.max(0,Math.min(canvas.width-1,Math.floor((cx-rect.left)*canvas.width/rect.width))),y=Math.max(0,Math.min(canvas.height-1,canvas.height-1-Math.floor((cy-rect.top)*canvas.height/rect.height)));draw(true,{x,y});const b=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.bindFramebuffer(gl.FRAMEBUFFER,null);id=b[0]+(b[1]<<8)+(b[2]<<16);}
 else{if(r24LegacyCanvas||!r24Rasterizer||r24Rasterizer.width!==canvas.width||r24Rasterizer.height!==canvas.height)return null;id=r24Rasterizer.pick((cx-rect.left)*canvas.width/rect.width,(cy-rect.top)*canvas.height/rect.height);}
 const o=id?byPickId.get(id):null;return o&&o.pickId===id&&visibleState().ids.has(o.renderId)?o:null;}
function hoverPaint(){if(gl||!ctx2||r24LegacyCanvas||!r24Rasterizer)return;const w=canvas.width,h=canvas.height,R=r24Rasterizer,ids=R.ids,o0=hoverId&&hoverId!==selection?D.byId.get(hoverId):null,o=o0&&o0.v&&o0.f&&visibleState().ids.has(o0.renderId)?o0:null;
 if(!hovSnapOk&&!o)return;ctx2.save();ctx2.setTransform(1,0,0,1,0,0);ctx2.globalAlpha=1;ctx2.globalCompositeOperation='source-over';if(hovSnapOk)ctx2.drawImage(hovSnap,0,0);
 if(o&&ids&&hovProj&&R.width===w&&R.height===h&&typeof window.AtlasCreaseEdgesVF==='function'){
  if(!hovSnapOk){if(!hovSnap)hovSnap=document.createElement('canvas');if(hovSnap.width!==w||hovSnap.height!==h){hovSnap.width=w;hovSnap.height=h;}const c=hovSnap.getContext('2d');c.clearRect(0,0,w,h);c.drawImage(canvas,0,0);hovSnapOk=true;}
  if(!hovEdges||hovEdges.o!==o||hovEdges.v!==o.v)hovEdges={o,v:o.v,e:window.AtlasCreaseEdgesVF(o.v,o.f)};
  const E=hovEdges.e,P=hovProj,dep=R.depth,bx=clip(),M=viewmatrix(),ZL=Math.hypot(M[2],M[6],M[10]),ZD=ZL>0?1/ZL:Infinity,pid=o.pickId,tolO=HOVER_TOL+1.5*2*scale/h+Math.min(Math.max(radius*5,1)*.00003,.0005)+(zRankOn?zRank(o)*Z_STEP_M:0),tolS=HOVER_OWN+2*scale/h;const ownKey=camKey+'|'+w+'|'+h+'|'+sheetOffsetY()+'|'+bx[0].join(',')+'|'+bx[1].join(',');if(!hovEdges.own||hovEdges.ownKey!==ownKey){hovEdges.own=hoverOwnDepth(o,P,w,h,bx,ZD,R);hovEdges.ownKey=ownKey;}const OD=hovEdges.own;
  const vis=(x,y,z)=>{x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=w||y>=h)return false;const k=y*w+x;if(ids[k]!==pid&&z+tolO<dep[k])return false;const lx=x-OD.x0,ly=y-OD.y0;if(lx<0||ly<0||lx>=OD.w||ly>=OD.h)return true;return z+tolS>=OD.d[ly*OD.w+lx];};
  const pa=new Path2D();for(let k=0;k+1<E.length;k+=2){const sg=hoverClip(o.v[E[k]],o.v[E[k+1]],bx,P,ZD);if(!sg)continue;const a=sg[0],b=sg[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(L<1e5))continue;const n=Math.max(1,Math.min(4000,Math.ceil(L)));let run=-1;
   for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,on=vis(x,y,a[2]+(b[2]-a[2])*t);if(on&&run<0){run=i;pa.moveTo(x,y);}else if(!on&&run>=0){const t1=(i-1)/n;pa.lineTo(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1);run=-1;}}
   if(run>=0)pa.lineTo(b[0],b[1]);}
  const dk=S().background==='dark',dp=h/Math.max(1,canvas.clientHeight);ctx2.lineCap='round';ctx2.lineJoin='round';ctx2.strokeStyle=hoverHalo(dk);ctx2.lineWidth=3.5*dp;ctx2.stroke(pa);ctx2.strokeStyle=hoverCol(dk);ctx2.lineWidth=1.5*dp;ctx2.stroke(pa);}
 ctx2.restore();}
canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;hovLast={x:e.clientX,y:e.clientY};clearTimeout(hovT);if(!hoverEnabled()){hovQ=null;if(hoverId)hoverSet(null);return;}if(e.buttons||pointers.size||interacting||toolMode){hovQ=null;if(hoverId)hoverSet(null);return;}hovQ=hovLast={x:e.clientX,y:e.clientY};hoverLater();});
function hoverLater(){clearTimeout(hovT);hovT=setTimeout(()=>{const q=hovQ;hovQ=null;if(q&&!pointers.size&&!interacting&&!toolMode&&hoverEnabled())hoverSet(hoverPick(q.x,q.y));},70);}
canvas.addEventListener('pointerleave',()=>{hovLast=null;hoverOff();});canvas.addEventListener('pointerdown',hoverOff);canvas.addEventListener('wheel',hoverOff,{passive:true});
function up(e){
 const p=pointers.get(e.pointerId);if(!p)return;
 pointers.delete(e.pointerId);interacting=pointers.size>0;resize();
 if(e.type!=='pointerup')hideOrbitMarker();
 else if(p.anchor&&orbitMarker&&!orbitMarker.hidden)orbitMarkerTimer=setTimeout(hideOrbitMarker,1000);
 if(p.primary&&!p.moved&&e.type==='pointerup')pick(e);
 gesture=gestureState();
 for(const p of pointers.values())p.moved=true;
}
canvas.addEventListener('pointerup',up);
canvas.addEventListener('pointercancel',up);
canvas.addEventListener('lostpointercapture',up);
canvas.addEventListener('wheel',e=>{
 if(e.metaKey||!e.cancelable)return;
 hideOrbitMarker();
 e.preventDefault();interacting=true;resize();clearTimeout(idleTimer);
 idleTimer=setTimeout(()=>{interacting=false;resize();},160);
 scale=Math.max(.015,Math.min(1e4,scale*Math.exp(Math.max(-350,Math.min(350,e.deltaY))*.0018)));
 request();
},{passive:false});
/* V11.1: клавиатура на холсте — стрелки вращают, Shift+стрелки сдвигают, + / − масштаб, Home — вписать; фокус холста виден. */
canvas.setAttribute('aria-label','Инженерная 3D-модель. Стрелки — вращение, Shift+стрелки — сдвиг, + и − — масштаб, Home — вписать. Мышь: левая кнопка — вращение, правая, средняя или Shift + левая — сдвиг, колесо — масштаб. Касание: один палец — сдвиг (с «Вращать» — вращение), два пальца — сдвиг и масштаб.');/* 1.1.1 A2: подпись — по обработчикам pointerdown/pointermove ниже; 1.1.1 долг (а): __FULL_ATLAS.sourceLinks — связи тела с листами (с восстановленными), для карточки; apiVersion 29 */
canvas.addEventListener('focus',()=>{if(canvas.matches(':focus-visible')){canvas.style.outline='3px solid '+sp('focus',S().background==='dark','#0b6b8a');canvas.style.outlineOffset='-3px';}});canvas.addEventListener('blur',()=>{canvas.style.outline='';canvas.style.outlineOffset='';});
canvas.addEventListener('keydown',e=>{const k=e.key,c=e.code,step=40;if(e.ctrlKey||e.metaKey||e.altKey)return;if(k==='Home')fit();else if(k==='+'||k==='='||c==='Equal'||c==='NumpadAdd')scale=Math.max(.015,scale*.85);else if(k==='-'||k==='_'||k==='−'||c==='Minus'||c==='NumpadSubtract')scale=Math.min(1e4,scale/.85);
 else if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){const dx=k==='ArrowLeft'?-step:k==='ArrowRight'?step:0,dy=k==='ArrowUp'?-step:k==='ArrowDown'?step:0;if(e.shiftKey||isPlanCamera())pan(dx,dy);else rotateOrbit(dx,-dy,selectedOrbitPoint());}
 else return;hideOrbitMarker();e.preventDefault();request();});
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();
 // Old GPU names belong to the lost context. Retire workers and JS references now,
 // before any allocation or deletion can be issued on the restored generation.
 loadGeneration++;optimizer.destroy();cache.clear();
 submitCapsGL.gpu=null;currentCapSection.last=null;
 gfxFx=null;gfxFxProg=null;gfxFxLoc=null;gfxFxBuf=null;
 aoR=null;aoP=null;aoBuf=null;aoWait=-1;aoWaitVer=-1;aoActive=false;aoErr='';
 shR=null;shP=null;shKey='';shCK='';shLast=null;shScene=null;shActive=false;shErr='';
 focR=null;focP=null;focBuf=null;
 $('error').style.display='block';$('error').textContent='Графический контекст потерян. Состояние вида сохранено; ожидание восстановления.';});canvas.addEventListener('webglcontextrestored',()=>{cache.clear();if(gl){
 AO_DT=!/[?&]aodt=0(?:&|$)/.test(location.search)?gl.getExtension('WEBGL_depth_texture'):null;
 FOC_FD=gl.getExtension('EXT_frag_depth');
 optimizer=new GraphicsOptimizer(gl);init();
 }sceneVersion++;$('error').style.display='none';prepareScene();});
window.addEventListener('pagehide',()=>{clearTimeout(hovT);hovQ=null;hovSnap=null;hovSnapOk=false;hovEdges=null;hovProj=null;fitTok++;if(pendingFocus)focusFinish('cancelled');disposed=true;loadGeneration++;AtlasPassports.clear();r24Rasterizer?.destroy();if(gl){freeCapBuffers();optimizer.destroy();gl.deleteProgram(program);gl.deleteProgram(lineProgram);}cache.clear();});window.addEventListener('pageshow',e=>{if(e.persisted){disposed=false;cache.clear();if(gl){optimizer=new GraphicsOptimizer(gl);init();}sceneVersion++;prepareScene();}});
const reviewApi={state:()=>({scope,...scState(),sceneCount:scene.length,visible:currentVisible().length,selection,az,el,scale,center,frame,drawMs,bufferCount:cache.size,bufferBytes:[...cache.values()].reduce((s,g)=>s+g.bytes,0),hidden:[...hidden],isolated,glError:gl?gl.getError():null,backend:gl?'WebGL':'Canvas3D_fallback',objectCount:D.objects.length}),setScope,selectId:id=>{const o=scene.find(o=>o.id===id);if(!o)throw Error('Not in scene: '+id);select(o.renderId);},showDrawing,fit,draw:()=>draw(),ids:()=>currentVisible().map(o=>o.id),pickAtCenter:()=>{const r=canvas.getBoundingClientRect();pick({clientX:r.left+r.width/2,clientY:r.top+r.height/2});}};for(const n of SC&&Array.isArray(SC.api_names)?SC.api_names:[])window[n]=reviewApi;
/* V12.3 E16: объект по id для интерфейса — без своих карт. */
let e16SceneSet=null,e16SceneKey='',e16ById=null;
function e16SceneHas(rid){const k=sceneVersion+':'+scene.length;if(!e16SceneSet||e16SceneKey!==k||e16SceneSet.src!==scene){e16SceneSet=new Set(scene.map(o=>o.renderId));e16SceneSet.src=scene;e16SceneKey=k;}return e16SceneSet.has(rid);}
function e16Find(id){if(id==null)return null;id=String(id);const r=D.byId.get(idAlias(id));if(r)return r;const s=scene.find(o=>o.id===id);if(s)return s;if(!e16ById){e16ById=new Map();for(const o of D.objects)if(!e16ById.has(o.id))e16ById.set(o.id,o);}return e16ById.get(id)||null;}
function e16Copy(o){const c={};for(const k of Object.keys(o)){if(k==='v'||k==='f'||k==='g'||k.charAt(0)==='_')continue;let x;try{x=o[k];}catch(e){continue;}if(typeof x==='function')continue;
 try{c[k]=x&&typeof x==='object'?(typeof structuredClone==='function'?structuredClone(x):JSON.parse(JSON.stringify(x))):x;}catch(e){}}c.chunk=o._chunk;c.inScene=e16SceneHas(o.renderId);return c;}
/* V12.3 E17: отменяемые события закрытия. */
function atlasCancelable(n,d){const ev=new CustomEvent(n,{detail:d,cancelable:true});document.dispatchEvent(ev);return !ev.defaultPrevented;}
window.__ATLAS={apiVersion:31,retry:()=>sceneRetry(),features:{frame:true,orbit:true,setCamera:true,parts:true,tintBatch:true,tintLayers:true,partTint:true,markMode:true,pickRect:true,sceneRetry:true,capture:true,revisionsApi:true,projectConfig:true,emptyWorld:true,hoverOptional:true,hover:true,whenReadyError:true,focusLoadError:true,focusRobust:true,focusCanvasReady:true,focusEventAll:true,canvasFocusSlice:true,occlusion:true,albumTreeFlag:true,textHook:true,scopeInfo:true,shellFromIndex:true,restoreViewPromise:true,sectionApi:true,isolateSet:true,focusPromise:true,fitIds:true,fitInsetsProvider:true,visibilityEvent:true,bounds:true,cameraEvent:true,highlight:true,selColorTokens:true,deselect:true,selectionChange:true,autoSelectOption:true,hashKeep:true,hashEvent:true,setHashParams:true,whenReadyLatest:true,visibleSet:true,hideApi:true,scopeMembers:true,refreshVisibility:true,scopeEvent:true,sceneReady:true,whenReady:true,rebarLinksStep:true,cancelableClose:true,objectGet:true,overlayLayers:true,overlayIsolateHide:true,labelsOverride:true},scope:()=>scope,level:()=>activeLevel,ready:()=>readyVersion===sceneVersion,keepVisibleDepth:()=>{preserveVisibleDepth();request();},setVisibleSet:(ids,o)=>{visibleSet=ids==null?null:new Set([...ids].map(id=>idAlias(id)).filter(id=>D.byId.has(id)));visibleSetKeep=!!(o&&o.keepOnScope);visibleSetV++;visibleCache=null;request();return visibleState().list.length;},visibleSetState:()=>visibleSet?{count:visibleSet.size,ids:[...visibleSet],keepOnScope:visibleSetKeep,visible:visibleState().list.length}:null,scopeMembers:sc=>scopeMemberIds(sc),hide:ids=>{const a=[...new Set([].concat(ids||[]))].filter(id=>D.byId.has(id)&&!hidden.has(id));if(!a.length)return 0;hideUndo.push(a);if(hideUndo.length>30)hideUndo.shift();for(const id of a)hidden.add(id);request();return a.length;},unhide:ids=>{if(ids==null){const n=hidden.size;hidden.clear();hideUndo=[];request();return n;}let n=0;for(const id of [].concat(ids))if(hidden.delete(id))n++;request();return n;},hiddenState:()=>({count:hidden.size,ids:[...hidden],undo:hideUndo.length}),setHashParams:o=>{const q=new URLSearchParams(location.hash.slice(1));for(const [k,v] of Object.entries(o||{})){if(v==null||v==='')q.delete(k);else q.set(k,String(v));}try{history.replaceState(null,'','#'+q);}catch(e){}return location.hash;},highlight:ids=>{hlSet=ids==null?null:new Set([].concat(ids).map(id=>idAlias(id)).filter(id=>D.byId.has(id)));if(hlSet&&!hlSet.size)hlSet=null;request();return hlSet?hlSet.size:0;},highlightState:()=>hlSet?{count:hlSet.size,ids:[...hlSet]}:null,focus:(id,opt)=>new Promise(res=>{const o=D.byId.get(idAlias(id));if(!o)return res('cancelled');focusElement(o,Object.assign({},opt,{res}));}),fitIds:(ids,opt)=>new Promise(res=>{opt=Object.assign({pad:1.35,reveal:'auto'},opt);const list=[...new Set([].concat(ids||[]))].map(id=>D.byId.get(idAlias(id))).filter(Boolean);if(!list.length)return res('cancelled');if(list.length===1&&!opt.insets)return focusElement(list[0],Object.assign({},opt,{res}));if(pendingFocus)focusFinish('cancelled');const tok=++fitTok,ids0=list.map(o=>o.renderId),done=st=>{res(st);atlasEmit('atlas:focus',{id:null,ids:ids0,status:st,focusDepth});};if(sceneErrVer===sceneVersion&&readyVersion!==sceneVersion)return done('cancelled');const run=()=>{if(tok!==fitTok||disposed)return done('cancelled');const vis=visibleState().ids,L2=list.filter(o=>o.g&&scene.includes(o)&&vis.has(o.renderId));if(!L2.length)return done('cancelled');if(opt.insets)fit(L2,{insets:opt.insets,pad:opt.pad});else{fit(L2);scale*=opt.pad;const f=sheetFraction();if(f>0)scale/=Math.max(.15,1-f);}const rv=opt.reveal===true||opt.reveal===false?opt.reveal:'auto',cut=()=>{const fw=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)];let d=0;for(const o of L2)for(let i=0;i<8;i++){const q=[i&1?o.bounds[1][0]:o.bounds[0][0],i&2?o.bounds[1][1]:o.bounds[0][1],i&4?o.bounds[1][2]:o.bounds[0][2]];d=Math.max(d,Math.abs(dot(fw,sub(q,center))));}focusDepth=d*1.05+.02;},fin=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(tok===fitTok?'done':'cancelled')));if(rv===true)cut();request();if(rv!=='auto')return fin();requestAnimationFrame(()=>{if(tok!==fitTok||disposed)return done('cancelled');if(L2.some(o=>!fitSeen(o))){cut();request();}fin();});};if(readyVersion===sceneVersion)run();else window.__ATLAS.whenReady().then(r=>r&&r.error?(tok===fitTok&&fitTok++,done('cancelled')):run());}),bounds:ids=>{const list=[].concat(ids||[]).map(id=>D.byId.get(idAlias(id))).filter(Boolean);if(!list.length)return null;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const o of list)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],o.bounds[0][k]);hi[k]=Math.max(hi[k],o.bounds[1][k]);}return [lo,hi];},isolate:(ids,o)=>isoApply(ids,!!(o&&o.fit),'api'),isolateState:()=>({on:isolated,ids:isolated?(isoSet?[...isoSet]:(selection?[selection]:[])):[]}),setSection:(o,opt)=>{if(o==null){secAPI=null;request();atlasEmit('atlas:section',secState());return true;}const v=secNorm(o,opt&&opt.keepOnScope);if(!v)return false;secAPI=v;request();atlasEmit('atlas:section',secState());return true;},sectionState:()=>secState(),partSelection:()=>{const p=selPart;if(!p||p.id!==selection)return null;const b=partBounds();return {id:p.id,part:p.key,index:p.k,count:p.count,t0:p.t0,t1:p.t1,v0:p.v0,v1:p.v1,title:p.part.t,rows:p.part.rows,bounds:b?[b[0].slice(),b[1].slice()]:null};},selectPart:(id,key)=>partApi(id,key),partStats:()=>partStats,focusPart:opt=>partFocus(opt),/* 1.2.2 K-H: orbit(dAz, dEl) — повернуть камеру вокруг центра кадра на углы (рад; ракурс сверху и снизу ограничен, как у мыши), для автоповорота «Демонстрации»; без аргументов — текущие углы {az, el}. setCamera({az, el, center, scale, radius}) — поставить заданные поля камеры (неверные пропускаются, пределы — как у restoreView), снимает срез глубины фокуса и отменяет ожидающую подгонку; ответ — камера {az, el, center, scale, radius} */orbit:(da,de)=>{da=Number(da)||0;de=Number(de)||0;if(da||de){az+=da;el=Math.max(-1.5,Math.min(Math.PI/2-1e-4,el+de));request();}return {az,el};},setCamera:o=>{const ok=Number.isFinite;if(o&&typeof o==='object'){if(ok(o.az))az=o.az;if(ok(o.el))el=Math.max(-1.5,Math.min(Math.PI/2-1e-4,o.el));if(Array.isArray(o.center)&&o.center.length===3&&o.center.every(v=>ok(v)&&Math.abs(v)<=1e6))center=o.center.slice();if(ok(o.scale))scale=Math.max(.015,Math.min(1e4,o.scale));if(ok(o.radius)&&o.radius>0&&o.radius<=1e5)radius=o.radius;fitTok++;focusDepth=0;request();}return {az,el,center:center.slice(),scale,radius};},labelsOverride:m=>{if(m!==undefined){r23Overlay.ov=m==='off'||m==='outside'?m:null;request();}return r23Overlay.ov||null;},capture:()=>r23Capture(),frame:()=>r28Frame(),setFitInsets:fn=>{fitProvInsets.f=typeof fn==='function'?fn:null;return !!fitProvInsets.f;},restoreView:v=>r23RestoreAsync(v),shellInfo:()=>(shellSets(),JSON.parse(JSON.stringify(shellInfo))),scopeInfo:()=>scopeInfoNow(),occlusion:(id,o)=>occlusionOf(id,o),isOccluded:id=>isOccludedOf(id),revisions:()=>revisionsApi(),emptyWorld:()=>emptyWorld(),projectId:()=>AP?AP.project_id||null:null,hover:()=>hoverId,hoverEnabled:()=>hoverEnabled(),setHover:b=>{b=!!b;try{V.set('hoverHighlight',b);}catch(e){}hoverApi=S().hoverHighlight===b?null:b;if(!hoverEnabled())hoverOff();return hoverEnabled();},whenReady:(o)=>readyNow()||new Promise(r=>readyWaiters.push({r,c:!!(o&&o.cancelOnChange)})),refreshVisibility:()=>{visibleCache=null;request();return visibleState().list.length;},setTint:(a,b)=>setTint(a,b),tintState:o=>{if(o!=null){const t=setTint.L&&setTint.L.get(String(o));return t?{owner:String(o),count:t.size,ids:[...t.keys()]}:null;}return tintMap?{count:tintMap.size,ids:[...tintMap.keys()],owners:setTint.L?[...setTint.L.keys()]:[]}:null;},muRebar:()=>muRebarData&&muRebarIds.length?muRebarData:null,rebarData:()=>muRebarData&&muRebarIds.length?muRebarData:null,showOverlay:(ids,o)=>showOverlay(ids,o),rebarPreview:{show:showRebarPreview,hide:clearRebarPreview,hostVisible:id=>visibleState().ids.has(id)},hideOverlay:l=>hideOverlay(l),overlayState:l=>overlayStateOf(l),muOverlayIds:x=>muOverlayIds(x),rebarLinkOf:id=>rebarLinkOf(id),rebarLinks:()=>window.ATLAS_REBAR_LINKS,rebarLinksState:()=>rebarLinksState,rebarOnDemand:()=>({state:odState,sections:odSections.slice(),bodies:(D.albumScopes.REBAR_OD||[]).length}),loadRebarOnDemand:()=>loadRebarOD().then(()=>odState),pickSurface:(x,y,o)=>pickSurface(x,y,o||{}),projectToScreen:p=>projectToScreen(p),setMeasurements:list=>{measurements=Array.isArray(list)?list.filter(x=>x&&Array.isArray(x.points)).map(x=>({points:x.points.map(p=>[+p[0],+p[1],+p[2]]),label:x.label==null?'':String(x.label)})):[];request();return measurements.length;},setMeasureCursor:c=>{measureCursor=c&&Array.isArray(c.point)?{point:c.point.map(Number),snap:c.snap||'face'}:null;request();},setToolMode:mode=>setToolMode(mode),pickRect:(x0,y0,x1,y1,o)=>pickRect(x0,y0,x1,y1,o),setPartTint:(id,m)=>setPartTint(id,m),partTintState:()=>setPartTint.m?[...setPartTint.m].map(([id,e])=>({id,parts:e.want.length,ready:!!e.ranges})):[],toolMode:()=>toolMode,measureStats:()=>measureStats,focusState:()=>({focusDepth,pending:!!pendingFocus,sheetFraction:sheetFraction()}),focusElement:id=>{const o=D.byId.get(id);if(o)focusElement(o);},placedGroups:()=>placedGroupList.map(g=>({id:g.id,label:g.label,count:g.count,packages:g.packages.slice(),renderIds:g.renderIds.slice(),conditionalElevations:g.conditionalElevations,conditionalPackages:g.conditionalPackages.slice(),context:g.context})),placedGroupOf:id=>placedGroupOf.get(id)?.id||null,state:()=>({...reviewApi.state(),release:'R24_1_QUICK_CONTROLS',ready:readyVersion===sceneVersion,sceneVersion,quality,loader:AtlasChunks.stats(),graphics:optimizer?.stats(),listDOM:$('list').querySelectorAll('.row').length,filtered:filteredItems.length,search:navigation.searchIndex.stats(),cache:navigation.filterCache.stats()}),scopes:()=>[...$('scopePicker').options].map(o=>o.value),setScope,select:(id,opt)=>{if(id==null||id==='')return deselectAll('api');const o=scene.find(o=>o.id===id||o.renderId===id)||D.objects.find(o=>o.renderId===id);if(!o){if(opt&&opt.quiet)return false;throw Error('Unknown ID');}select(o.renderId,!(opt&&opt.updateHash===false));return true;},deselect:()=>deselectAll('api'),selection:()=>selection||null,objects:()=>D.objects.map(o=>({id:o.id,renderId:o.renderId,role:o.role,page:o.page,chunk:o._chunk,triangles:o.triangleCount})),sceneObjects:()=>scene.filter(o=>!o.transientOverlay&&!muScopeGhost(o)).map(o=>({id:o.id,renderId:o.renderId,role:o.role})),get:id=>{const o=e16Find(id);return o?e16Copy(o):null;},has:id=>!!e16Find(id),inScene:id=>{const o=e16Find(id);return !!o&&e16SceneHas(o.renderId);},search:q=>navigation.search(q).map(i=>D.objects[i].renderId),fit,draw:()=>draw(),project:id=>{const o=D.byId.get(id);if(!o)return null;const p=o.bounds[0].map((x,k)=>(x+o.bounds[1][k])*.5),m=viewmatrix(),r=canvas.getBoundingClientRect();const v=k=>m[k]*p[0]+m[k+4]*p[1]+m[k+8]*p[2]+m[k+12];return {x:r.left+(v(0)+1)*r.width/2,y:r.top+(1-v(1))*r.height/2};},pick:(x,y)=>pick({clientX:x,clientY:y}),workerFailure:()=>optimizer?.batcher.worker?.dispatchEvent(new ErrorEvent('error',{message:'QA native worker error',cancelable:true})),loseContext:()=>gl?.getExtension('WEBGL_lose_context')?.loseContext(),restoreContext:()=>gl?.getExtension('WEBGL_lose_context')?.restoreContext()};
/* V11: редко нужные поля иерархии (evidence, self, sources, bounds узлов; byIndex, byKey) — в data/metadata-extra.js, по требованию. */
let metadataExtraPromise=null;function treeExtra(){if(!D.metadataExtra)return Promise.resolve(D.albumHierarchy);if(!metadataExtraPromise)metadataExtraPromise=new Promise((resolve,reject)=>{const done=async()=>{try{const x=await AtlasChunks.decode(window.ATLAS_METADATA_EXTRA_GZIP);delete window.ATLAS_METADATA_EXTRA_GZIP;const H=D.albumHierarchy;for(const [id,e] of Object.entries(x.nodes))if(H.nodes[id])Object.assign(H.nodes[id],e);H.byIndex=x.byIndex;H.byKey=x.byKey;if(Array.isArray(x.albumIndexSearch))x.albumIndexSearch.forEach((v,i)=>{if(v!=null&&D.albumIndex[i])D.albumIndex[i].search=v;});delete D.metadataExtra;resolve(H);}catch(err){metadataExtraPromise=null;reject(err);}};if(window.ATLAS_METADATA_EXTRA_GZIP){done();return;}const sc=document.createElement('script');sc.src=D.metadataExtra.file||'data/metadata-extra.js';sc.onload=done;sc.onerror=()=>{metadataExtraPromise=null;reject(Error('Не загружен '+sc.src));};document.head.append(sc);});return metadataExtraPromise;}
window.__FULL_ATLAS={counts:D.albumCounts,tree:()=>D.albumHierarchy,treeExtra,source:k=>showAlbumSource(k),sourceAvailability:()=>albumSources,sourceLinks:o=>albumLinks(o),originalProperties:id=>AtlasPassports.get(D.byId.get(id)),selected:()=>objSelected(),allWorld:function aw(){const n=D.objects.length,c=aw.c;if(c&&c.n===n)return c.a.slice();const a=D.objects.filter(o=>o.role==='album_world');aw.c={n,a};return a.slice();},muRebar:()=>muRebarData&&muRebarIds.length?muRebarData:null,geometry:id=>{const o=D.byId.get(id);return o?{v:o.v,f:o.f}:null;}};
const mu23Object=mu23Id?D.byId.get(mu23Id)||null:null;const mu23OriginalMeta=mu23Object?{bounds:mu23Object.bounds.map(v=>v.slice()),vertexCount:mu23Object.vertexCount,triangleCount:mu23Object.triangleCount}:null;
async function toggleMU23(){if(!mu23Object||!worldRevision)return;muSwitchButton.disabled=true;try{
 const deck=D.byId.get(worldReviewData.mu23.deck_replaced_render_id);if(!deck||deck.albumRecord.bucket!=='active')throw Error('Не найдено заменяемое тело');
 await AtlasChunks.ensure([mu23Object]);const revision=await worldRevision.toggle();const state=revision.active?revision.meta:mu23OriginalMeta;
 if(!revision.geometry)throw Error('Не удалось сохранить исходную геометрию');
 mu23Object.v=revision.geometry.v;mu23Object.f=revision.geometry.f;mu23Object.bounds=state.bounds.map(x=>x.slice());mu23Object.albumRecord.bounds=mu23Object.bounds;D.albumIndex[mu23Object.albumIndex].bounds=mu23Object.bounds;
 mu23Object.vertexCount=revision.active?revision.meta.vertices:mu23OriginalMeta.vertexCount;mu23Object.triangleCount=revision.active?revision.meta.triangles:mu23OriginalMeta.triangleCount;
 deck.albumRecord.physical=!revision.active;D.albumIndex[deck.albumIndex].physical=!revision.active;levelCountsCache=null;levelNavKey=null;
 if(revision.active&&selection===deck.renderId)selection=mu23Object.renderId;
 muSwitchButton.textContent=rvLabel(rvSw('mu23'),revision.active);cache.clear();r23BoxRef=null;if(scope==='WORLD_REVIEW')rebuildAlbum(true);else{sceneVersion++;prepareScene();if(selection===mu23Object.renderId)select(mu23Object.renderId,false);request();}
 document.dispatchEvent(new CustomEvent('atlas:geometrychanged',{detail:{renderId:mu23Object.renderId}}));
 }catch(e){console.error(e);$('scopeWarning').textContent=RVT('error_mu23','Переключение не выполнено · {message}',{message:e.message});}finally{muSwitchButton.disabled=false;}}
const muOriginalMeta=new Map(revisionGroups.filter(g=>{const ok=!!D.byId.get(g.old_render_id);if(!ok)console.warn('Ревизии: нет старого тела группы',g.old_render_id);return ok;}).map(g=>{const o=D.byId.get(g.old_render_id);return[g.old_render_id,{bounds:o.bounds.map(x=>x.slice()),vertices:o.vertexCount,triangles:o.triangleCount}];}));
async function toggleMUGroup(renderId=muGroupSelect.value){const g=revisionGroups.find(x=>x.old_render_id===renderId),o=D.byId.get(renderId);if(!g||!o)throw Error('Неизвестная группа');if(!worldRevision)throw Error('Нет модуля переключения');muGroupButton.disabled=true;let changed=false;try{
 await AtlasChunks.ensure([o]);const revision=await worldRevision.toggleMUGroup(renderId);changed=true;const meta=revision.active?{bounds:g.new_bounds,vertices:g.new_vertices,triangles:g.new_triangles}:muOriginalMeta.get(renderId);if(!revision.geometry||!meta)throw Error('Не загружена геометрия группы');
 o.v=revision.geometry.v;o.f=revision.geometry.f;o.bounds=meta.bounds.map(x=>x.slice());o.albumRecord.bounds=o.bounds;D.albumIndex[o.albumIndex].bounds=o.bounds;o.vertexCount=meta.vertices;o.triangleCount=meta.triangles;
 for(const id of g.disabled_old_ids){const body=D.byId.get(id);if(!body)throw Error('Отсутствует старый элемент '+id);if(body.albumRecord.bucket!=='active')continue;body.albumRecord.physical=!revision.active;D.albumIndex[body.albumIndex].physical=!revision.active;}levelCountsCache=null;levelNavKey=null;
 muGroupButton.textContent=rvLabel(RVC()?.group_button,revision.active);cache.clear();r23BoxRef=null;
 if(scope==='WORLD_REVIEW'){const review=(worldReviewData.review||[]).find(x=>x.package_no===reviewPackage);scene=scene.filter(x=>!worldRevision.disabled(x.renderId)&&!(revision.active&&x.renderId===renderId));if(!revision.active&&reviewOld.checked&&review?.oldIds.includes(renderId)&&!scene.includes(o))scene.push(o);if(worldRevision.disabled(selection)||revision.active&&selection===renderId)selection=review?.renderId||null;sceneVersion++;prepareScene();refreshList();if(selection)select(selection,false);request();}
 else if(isAlbumScope(scope)){const node=scope.startsWith('TREE:')?D.albumHierarchy.nodes[albumNodeId()]:null,allowed=new Set(node?D.albumHierarchy.order.slice(...node.span).map(i=>D.albumIndexToRender[i]):D.albumScopes[scope]||[]);scene=scene.filter(x=>!worldRevision.disabled(x.renderId));if(!revision.active){for(const id of g.disabled_old_ids){const body=D.byId.get(id);if(body&&allowed.has(id)&&((['HISTORY','HELPERS','WORLD_REVIEW'].includes(scope)||isPlacedScope(scope)||isMuRebarScope(scope)||isOdScope(scope))||matchesLevel(body))&&!scene.includes(body))scene.push(body);}}if(worldRevision.disabled(selection))selection=renderId;sceneVersion++;prepareScene();refreshList();if(selection)select(selection,false);request();}else{sceneVersion++;prepareScene();request();}
 document.dispatchEvent(new CustomEvent('atlas:geometrychanged',{detail:{renderId}}));
 }catch(e){if(changed){const rollback=await worldRevision.toggleMUGroup(renderId),meta=rollback.active?{bounds:g.new_bounds,vertices:g.new_vertices,triangles:g.new_triangles}:muOriginalMeta.get(renderId);o.v=rollback.geometry.v;o.f=rollback.geometry.f;o.bounds=meta.bounds.map(x=>x.slice());o.albumRecord.bounds=o.bounds;D.albumIndex[o.albumIndex].bounds=o.bounds;o.vertexCount=meta.vertices;o.triangleCount=meta.triangles;for(const id of g.disabled_old_ids){const body=D.byId.get(id);if(body&&body.albumRecord.bucket==='active'){body.albumRecord.physical=!rollback.active;D.albumIndex[body.albumIndex].physical=!rollback.active;}}levelCountsCache=null;levelNavKey=null;cache.clear();sceneVersion++;prepareScene();request();}console.error(e);$('scopeWarning').textContent=RVT('error_group','{source_mark}: переключение отменено · {message}',{source_mark:g.source_mark,message:e.message});}finally{muGroupButton.disabled=false;}}
const rvFail=e=>{console.warn(e);$('scopeWarning').textContent=e.message;};muGroupButton.onclick=()=>toggleMUGroup().catch(rvFail);muGroupSelect.onchange=()=>{const g=revisionGroups.find(x=>x.old_render_id===muGroupSelect.value);muGroupButton.textContent=rvLabel(RVC()?.group_button,!!worldRevision?.groupActive(g?.old_render_id));};
const slabBodies=worldReviewData?.slabs?.map(x=>D.byId.get(x.old_render_id))||[];
const slabOriginalMeta=new Map(slabBodies.filter(Boolean).map(o=>[o.renderId,{bounds:o.bounds.map(v=>v.slice()),vertexCount:o.vertexCount,triangleCount:o.triangleCount}]));
async function toggleSlabs(){if(!slabBodies.length||slabBodies.some(o=>!o))throw Error('Не найдены исходные тела');if(!worldRevision)throw Error('Нет модуля переключения');slabSwitchButton.disabled=true;let changed=false;
 try{await AtlasChunks.ensure(slabBodies);const revision=await worldRevision.toggleSlabs();changed=true;
  for(const record of worldReviewData.slabs){const o=D.byId.get(record.old_render_id),g=revision.geometries.get(record.old_render_id),meta=revision.active?{bounds:record.bounds,vertexCount:record.new_vertices,triangleCount:record.new_triangles}:slabOriginalMeta.get(record.old_render_id);
   if(!g||!meta)throw Error('Нет геометрии или паспорта '+record.old_render_id);o.v=g.v;o.f=g.f;o.bounds=meta.bounds.map(v=>v.slice());o.albumRecord.bounds=o.bounds;D.albumIndex[o.albumIndex].bounds=o.bounds;o.vertexCount=meta.vertexCount;o.triangleCount=meta.triangleCount;}
  slabSwitchButton.textContent=rvLabel(rvSw('slabs'),revision.active);cache.clear();r23BoxRef=null;
  if(scope==='WORLD_REVIEW')rebuildAlbum(true);else{sceneVersion++;prepareScene();if(selection&&slabOriginalMeta.has(selection))select(selection,false);request();}
  if(selection&&slabOriginalMeta.has(selection))document.dispatchEvent(new CustomEvent('atlas:geometrychanged',{detail:{renderId:selection}}));
 }catch(e){if(changed){const rollback=await worldRevision.toggleSlabs();for(const o of slabBodies){const g=rollback.geometries.get(o.renderId),record=worldReviewData.slabs.find(x=>x.old_render_id===o.renderId),meta=rollback.active?{bounds:record.bounds,vertexCount:record.new_vertices,triangleCount:record.new_triangles}:slabOriginalMeta.get(o.renderId);if(g&&meta){o.v=g.v;o.f=g.f;o.bounds=meta.bounds.map(v=>v.slice());o.albumRecord.bounds=o.bounds;D.albumIndex[o.albumIndex].bounds=o.bounds;o.vertexCount=meta.vertexCount;o.triangleCount=meta.triangleCount;}}cache.clear();sceneVersion++;prepareScene();request();}console.error(e);$('scopeWarning').textContent=RVT('error_slabs','Переключение отменено · {message}',{message:e.message});}finally{slabSwitchButton.disabled=false;}}
slabSwitchButton.onclick=()=>toggleSlabs().catch(rvFail);
reviewSelect.onchange=()=>{reviewPackage=Number(reviewSelect.value);if(scope==='WORLD_REVIEW')rebuildAlbum();else setScope('WORLD_REVIEW');};reviewOld.onchange=()=>{if(scope==='WORLD_REVIEW')rebuildAlbum(true);};muSwitchButton.onclick=()=>toggleMU23().catch(rvFail);
const worldRevApi={state:()=>({mu23:worldRevision?.state(),reviewPackage,scope,scene:scene.map(x=>x.renderId),ready:readyVersion===sceneVersion}),toggleMU23,toggleSlabs,toggleMUGroup,muGroups:()=>revisionGroups,setReviewPackage:n=>{const record=(worldReviewData?.review||[]).find(x=>x.package_no===Number(n));if(!record)throw Error('Неизвестный пакет');reviewSelect.value=String(n);reviewSelect.onchange();},reviewRecords:()=>worldReviewData?.review};
window.addEventListener('hashchange',()=>{const h=new URLSearchParams(location.hash.slice(1)),wanted=h.get('scope');if(!wanted){atlasEmit('atlas:hash',{scope,id:h.get('id'),level:activeLevel,params:Object.fromEntries(h),initial:false,handled:false});return;}if(wanted==='WORLD_REVIEW'&&!worldReviewData)return;const level=h.get('level')||'';const levelChanged=level!==activeLevel;activeLevel=level;if(wanted!==scope||levelChanged)setScope(wanted,false);const id=idAlias(h.get('id'));if(id){let o=scene.find(o=>o.id===id||o.renderId===id);if(!o&&id!==h.get('id')&&D.byId.has(id)){setScope('BUILDING',false);o=scene.find(o=>o.renderId===id);}if(o){select(o.renderId,false);focusElement(o);const pk=h.get('part');if(pk)window.__ATLAS.whenReady().then(()=>partApi(o.renderId,pk));}else hashPending={id,scope:wanted,part:h.get('part')};}atlasEmit('atlas:hash',{scope,id:h.get('id'),level:activeLevel,params:Object.fromEntries(h),initial:false,handled:true});});
$('quality').onchange=()=>{quality=$('quality').value;resize();};$('edges').onchange=request;$('sliceAxis').onchange=request;$('sliceValue').oninput=request;
$('zoomIn').onclick=()=>{scale=Math.max(.015,scale*.8);request();};$('zoomOut').onclick=()=>{scale=Math.min(1e4,scale/ .8);request();};
$('saveImage').onclick=()=>{draw();const a=document.createElement('a');a.download=filePrefix()+'_snapshot_'+scope.replace(/[^\w-]/g,'_')+'.png';a.href=canvas.toDataURL('image/png');a.click();};
$('menu').onclick=()=>{if(innerWidth>850){document.body.classList.toggle('nav-collapsed');}else{$('left').classList.toggle('open');$('right').classList.remove('open');}};
$('card').onclick=()=>{$('right').classList.toggle('open');if(innerWidth<=850)$('left').classList.remove('open');};
$('focusSelected').onclick=()=>{const o=objSelected();if(o&&!partFocus())focusElement(o);};
$('drawingImg').addEventListener('error',()=>{$('drawingCaption').textContent='Не удалось загрузить изображение. Откройте полный лист или проверьте распаковку архива.';});
let modalZoom=1;function resetDrawingView(){modalZoom=1;$('drawingImg').style.width='100%';$('drawingImg').style.maxWidth='1600px';$('modal').scrollTop=0;$('modal').scrollLeft=0;}
function openDrawingModal(){$('modal').classList.add('open');resetDrawingView();}
function zoomDrawing(delta){modalZoom=Math.max(.5,Math.min(4,modalZoom*delta));$('drawingImg').style.width=100*modalZoom+'%';$('drawingImg').style.maxWidth='none';}
$('drawingZoomIn').onclick=()=>zoomDrawing(1.25);$('drawingZoomOut').onclick=()=>zoomDrawing(.8);$('drawingReset').onclick=resetDrawingView;
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!atlasCancelable('atlas:escape',{modal:$('modal').classList.contains('open'),original:e}))return;if($('modal').classList.contains('open')){$('closeDrawing').click();}else{$('right').classList.remove('open');$('left').classList.remove('open');}}});
// R23 overlays are render aids only. They never become engineering objects.
var r23BoxV=-1;function r23SceneBox(){if(r23BoxRef!==scene||r23BoxV!==visibleSetV){r23BoxRef=scene;r23BoxV=visibleSetV;const src=visibleSet?scene.filter(o=>visibleSet.has(o.renderId)):scene,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const o of src)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],o.bounds[0][k]);hi[k]=Math.max(hi[k],o.bounds[1][k]);}r23Box=src.length?[lo,hi]:[[0,0,0],[1,1,1]];}return r23Box;}
function r23CenterOffset(){if(document.body.classList.contains('atlas-prototype'))return 0;if(innerWidth<=850||!$('right').classList.contains('open'))return 0;return -Math.min(.38,($('right').getBoundingClientRect().width+24)/Math.max(1,canvas.clientWidth));}
/* 1.0.15 E1-4: временный режим подписей labelsOverride('off'|'outside'|null) — поверх настройки «Подписи», не сохраняется (r23Overlay.ov). 'outside' при сечении-кубе: только подпись выбранного, над верхним краем проекции куба, с выноской к телу; места нет — подписи нет. */
function r23OutsideBox(b,project){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(let i=0;i<8;i++){const q=project([b[i&1?1:0][0],b[i&2?1:0][1],b[i&4?1:0][2]]);if(!Number.isFinite(q[0])||!Number.isFinite(q[1]))return null;x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}return {x0,y0,x1,y1};}
function r23Overlay(){
 const c=$('r23Overlay'),ctx=c.getContext('2d'),s=S(),dpr=r24OverlayRatio||Math.min(2,devicePixelRatio||1),w=canvas.clientWidth,h=canvas.clientHeight;if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);V.moving(interacting);V.sync();
 const m=viewmatrix(),box=clip(),project=p=>[w*(1+m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/2,h*(1-m[1]*p[0]-m[5]*p[1]-m[9]*p[2]-m[13])/2];
 const line=(a,b)=>{const x=project(a),y=project(b);ctx.moveTo(x[0],x[1]);ctx.lineTo(y[0],y[1]);};
 const axes=window.AtlasBuildingAxes,dark=s.background==='dark';
 const reserved=(axes?.avoid?.()||[]).map(([x,y,r,b])=>[x,y,r-x,b-y]);
 /* 1.1.1 K-C (D3): kind — вид подписи; подписи одного вида (кружки осей) между собой не сверяются — их разводит своя проверка по кругу, как в 1.1.0 (квадраты соседних кружков задевают углами) */
 const reserve=(x,y,width,height,kind)=>{
  if(reserved.some(([l,t,w,h,k])=>!(kind&&k===kind)&&x<l+w+6&&x+width+6>l&&y<t+h+4&&y+height+4>t))return false;
  reserved.push([x,y,width,height,kind]);return true;
 };
 const axisOptions={width:w,height:h,dark};
 let axisLabels=null;
 if(s.axes&&axes&&(scene.some(o=>o.role==='album_world')||(!scene.length&&emptyWorld()))){
  /* 1.1.1 K-C: через axes.draw с defer — обёртка объекта над draw (своя проекция, выключение осей) сохраняется; вернулась функция — подписи осей позже, в общей области */
  const lab=axes.draw(ctx,project,Object.assign({defer:true},axisOptions));if(typeof lab==='function')axisLabels=lab;
 }
 // Keep the selected label while moving; only skip optional grid/scene labels.
 const simplified=interacting&&s.adaptive;
 if(s.grid&&!simplified){const [lo,hi]=r23SceneBox(),span=Math.max(hi[0]-lo[0],hi[1]-lo[1],1),power=Math.pow(10,Math.floor(Math.log10(span/10))),step=[1,2,5,10].map(x=>x*power).find(x=>span/x<=16)||10*power,z=lo[2];ctx.strokeStyle=sp('grid',s.background==='dark',s.background==='dark'?'#68828d55':'#7694a044');ctx.lineWidth=.6;ctx.beginPath();for(let x=Math.ceil(lo[0]/step)*step;x<=hi[0]+step*.01;x+=step)line([x,lo[1],z],[x,hi[1],z]);for(let y=Math.ceil(lo[1]/step)*step;y<=hi[1]+step*.01;y+=step)line([lo[0],y,z],[hi[0],y,z]);ctx.stroke();ctx.fillStyle=sp('grid-text',s.background==='dark',s.background==='dark'?'#bfd3dd':'#537785');ctx.font='12px "Golos Text",system-ui';ctx.fillText('Сетка XY · шаг '+step.toLocaleString('ru-RU')+' м · Z '+z.toFixed(3),10,h-134);}
 const o=objSelected(),selectedVisible=!!o&&visible.includes(o);
 if(s.bounds&&o&&selectedVisible){const[a,b]=o.bounds,ps=Array.from({length:8},(_,i)=>[i&1?b[0]:a[0],i&2?b[1]:a[1],i&4?b[2]:a[2]]);ctx.strokeStyle=sp('bounds',S().background==='dark','#c98c3c');ctx.lineWidth=1;ctx.setLineDash([4,3]);ctx.beginPath();for(let i=0;i<8;i++)for(let k=0;k<3;k++)if(!(i&(1<<k)))line(ps[i],ps[i|(1<<k)]);ctx.stroke();ctx.setLineDash([]);}
 const lov=r23Overlay.ov||null,secB=lov==='outside'&&secAPI&&secAPI.box?box:null;
 const drawLabel=x=>{
   const p=x.bounds[0].map((v,k)=>(v+x.bounds[1][k])/2);if(p.some((v,k)=>v<box[0][k]||v>box[1][k]))return false;
   const [cx,cy]=project(p);if(cx<6||cx>w-6||cy<55||cy>h-38)return false;
   const selected=x===o,shown=selected&&typeof window.atlasDisplayName==='function'?(()=>{try{const t=window.atlasDisplayName(x);return typeof t==='string'&&t.trim()?t:null;}catch{return null;}})():null,label=String(shown||x.name||'Без названия').trim(),maxWidth=Math.min(selected?300:260,w-24),LH=selected?17:16,rc=selected?((window.ATLAS_REMARKS?.by_element||{})[x.renderId]||[]).length:0,rcText=rc?rc+' '+(rc%10===1&&rc%100!==11?'замечание':rc%10>=2&&rc%10<=4&&(rc%100<12||rc%100>14)?'замечания':'замечаний'):'';ctx.font=selected?'600 13px "Golos Text",system-ui':'12px "Golos Text",system-ui';
   const words=label.split(/\s+/),lines=[];let row='';for(const word of words){const next=row?row+' '+word:word;if(row&&ctx.measureText(next).width>maxWidth-16){lines.push(row);row=word;}else row=next;}if(row)lines.push(row);
   if(lines.length>3){lines.length=3;lines[2]+='…';}for(let i=0;i<lines.length;i++)while(ctx.measureText(lines[i]).width>maxWidth-16&&lines[i].length>1)lines[i]=lines[i].slice(0,-2)+'…';
   const rcW=rcText?(ctx.save(),ctx.font='500 12px "Golos Text",system-ui',ctx.measureText(rcText).width+22+(ctx.restore(),0)):0,tw=Math.min(maxWidth,Math.max(rcW,...lines.map(t=>ctx.measureText(t).width))+16),th=lines.length*LH+10+(rcText?22:0),ob=secB&&selected?r23OutsideBox(secB,project):null,left=Math.min(w-tw-4,Math.max(4,cx-tw/2)),preferred=ob?ob.y0-th-12:Math.max(50,cy-th-(selected?9:3));
   if(secB&&(!ob||preferred<50))return false;
   let top=preferred;
   if(!reserve(left,top,tw,th)){
    top=cy+9;
    if(secB||top+th>h-38||!reserve(left,top,tw,th))return false;
   }
   const rect=[left,top,tw,th];
   if(selected){const brand=getComputedStyle(document.documentElement).getPropertyValue('--brand').trim()||'#0B4F6C',tx=Math.min(left+tw-10,Math.max(left+10,cx));ctx.fillStyle=brand;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(left,top,tw,th,6);else ctx.rect(left,top,tw,th);ctx.fill();if(s.background==='dark'){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;ctx.stroke();}if(top+th<cy){ctx.beginPath();ctx.moveTo(tx-7,top+th);ctx.lineTo(tx+7,top+th);ctx.lineTo(tx,Math.min(cy-1,top+th+7));ctx.closePath();ctx.fill();}if(ob||top>cy){ctx.save();ctx.strokeStyle=brand;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(tx,top>cy?top:top+th);ctx.lineTo(cx,cy);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,3,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.fillStyle='#FFFFFF';lines.forEach((line,i)=>ctx.fillText(line,left+8,top+17+i*LH));if(rcText){const ry=top+10+lines.length*LH+2;ctx.font='500 12px "Golos Text",system-ui';ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(left+8,ry,rcW,18,9);else ctx.rect(left+8,ry,rcW,18);ctx.fill();ctx.fillStyle='#FFD58A';ctx.beginPath();ctx.arc(left+17,ry+9,3.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#FFFFFF';ctx.fillText(rcText,left+25,ry+13.5);}}else{ctx.fillStyle=sp('label-bg',s.background==='dark',s.background==='dark'?'rgba(23,48,64,.94)':'rgba(251,254,255,.95)');ctx.fillRect(...rect);ctx.strokeStyle=sp('label-line',s.background==='dark','#bdd0da');ctx.strokeRect(...rect);ctx.fillStyle=sp('label-fg',s.background==='dark',s.background==='dark'?'#e6f3fa':'#25495e');lines.forEach((line,i)=>ctx.fillText(line,left+8,top+16+i*LH));}return true;
 };
 const labelsOn=s.labels!=='off'&&lov!=='off';
 const measureLabels=drawMeasures(ctx,project,w,h,dark||document.body.classList.contains('ui-dark'));
 let painted=labelsOn&&selectedVisible&&drawLabel(o)?1:0;
 measureLabels?.(reserve);
 if(s.bounds&&selectedVisible){
  const [a,b]=o.bounds;
  ctx.font='600 12px "Golos Text",system-ui';
  for(let k=0;k<3;k++){
   const p=a.slice();p[k]=(a[k]+b[k])/2;
   const [x,y]=project(p);
   if(x<6||x>w-6||y<50||y>h-38)continue;
   const txt='XYZ'[k]+' '+((b[k]-a[k])*1000).toFixed(1)+' мм';
   const tw=Math.min(w-8,260,ctx.measureText(txt).width+12),left=Math.min(w-tw-4,Math.max(4,x-tw/2));
   const top=[y-21,y+4,y-46,y+29].find(t=>t>=29&&t+19<=h-38&&reserve(left,t,tw,19));
   if(top===undefined)continue;
   ctx.fillStyle=sp('label-bg',dark,dark?'rgba(23,48,64,.92)':'rgba(251,254,255,.92)');
   ctx.fillRect(left,top,tw,19);
   ctx.strokeStyle='#d29751';ctx.strokeRect(left,top,tw,19);
   ctx.fillStyle=sp('label-fg',dark,dark?'#e6f3fa':'#25495e');
   ctx.fillText(txt,left+6,top+13,tw-12);
  }
 }
 if(axisLabels)axisLabels([],reserve);
 if(labelsOn&&s.labels!=='selected'&&!simplified&&!secB){
  const cap=Math.min(500,visible.length);
  for(let i=0;i<cap&&painted<24;i++)if(visible[i]!==o&&drawLabel(visible[i]))painted++;
 }
}
function r23Diagnostics(){return {release:'R24_1_QUICK_CONTROLS',backend:gl?'WebGL':'Canvas',quality,adaptive:S().adaptive,scope,scene:scene.length,visible:currentVisible().length,selection,hidden:hidden.size,canvas:{width:canvas.width,height:canvas.height,cssWidth:canvas.clientWidth,cssHeight:canvas.clientHeight,megapixels:canvas.width*canvas.height/1e6,dpr:devicePixelRatio},lastCpuFrameMs:drawMs,frames:frame,graphics:optimizer?.stats()||null,canvasDepth:r24Rasterizer&&!r24LegacyCanvas?r24Rasterizer.stats():null,transport:AtlasChunks.stats(),search:navigation.searchIndex.stats(),antialiasActual:gl?.getContextAttributes()?.antialias??null,gfx:gfxState(),notGpuTime:true};}
let r24SnapshotBusy=false,r24OverlayRatio=0;
// Проектные слои снимка рисуют синхронно в CSS-пикселях относительно canvas сцены.
function paintSnapshotLayers(ctx,viewport){
 if(!viewport.width||!viewport.height)return;
 const layers=[];
 document.dispatchEvent(new CustomEvent('atlas:snapshotpaint',{detail:{viewport,add(drawLayer){if(typeof drawLayer==='function')layers.push(drawLayer);}}}));
 for(const drawLayer of layers){
  ctx.save();
  try{ctx.setTransform(ctx.canvas.width/viewport.width,0,0,ctx.canvas.height/viewport.height,0,0);drawLayer(ctx);}
  finally{ctx.restore();}
 }
}
function r23SaveImage(highResolution=false){
 if(readyVersion!==sceneVersion||r24SnapshotBusy){V.toast('Дождитесь подготовки вида / снимка');return;}const hires=highResolution===true;
 hoverOff();const previous={width:canvas.width,height:canvas.height,interacting};r24SnapshotBusy=true;
 const c=document.createElement('canvas');let blobRequested=false;
 try{
  if(hires){const q=AtlasGraphics24.exportSize(canvas.clientWidth,canvas.clientHeight,innerWidth<=850,r23MaxDimension);canvas.width=q.width;canvas.height=q.height;r24OverlayRatio=q.ratio;interacting=false;}
  draw();c.width=canvas.width;c.height=canvas.height;const ctx=c.getContext('2d');if(!ctx)throw Error('Не выделен буфер снимка');ctx.drawImage(canvas,0,0);ctx.drawImage($('r23Overlay'),0,0,c.width,c.height);
  const cr=canvas.getBoundingClientRect();paintSnapshotLayers(ctx,cr);
  if(S().xyz){const a=$('axisCanvas'),ar=a.getBoundingClientRect();ctx.drawImage(a,(ar.left-cr.left)*c.width/cr.width,(ar.top-cr.top)*c.height/cr.height,ar.width*c.width/cr.width,ar.height*c.height/cr.height);}
  blobRequested=true;c.toBlob(blob=>{r24SnapshotBusy=false;c.width=1;c.height=1;if(!blob){V.toast('Не удалось сохранить снимок');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.download=filePrefix()+'_snapshot_'+(hires?'HQ_':'')+scope.replace(/[^\w-]/g,'_')+'.png';a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');
 }catch(err){r24SnapshotBusy=false;c.width=1;c.height=1;V.toast('Снимок не создан: '+err.message);}
 finally{r24OverlayRatio=0;interacting=previous.interacting;if(hires){canvas.width=previous.width;canvas.height=previous.height;}request();}
}
function r23Capture(){const controlIds=Object.keys(SC&&SC.controls||{});const controls={};for(const id of controlIds){const e=document.getElementById(id);if(e)controls[id]=e.type==='checkbox'?e.checked:e.value;}return {schema:viewSchema(),base:AP&&AP.view&&AP.view.base||'',scope,level:activeLevel,controls,preferences:{...S()},transparentObjects:V.transparentIds(),camera:{az,el,center:center.slice(),scale,radius},selection,hidden:[...hidden],isolated,isolatedIds:isoSet?[...isoSet]:undefined,section:secAPI?secState().section:undefined,slice:{axis:$('sliceAxis').value,value:+$('sliceValue').value,flip:$('r23SliceFlip').checked}};}
async function r23RestoreAsync(v){r23Restore(v);if(scope!==v.scope)await new Promise(res=>{const h=e=>{if(e.detail&&e.detail.scope===v.scope){document.removeEventListener('atlas:scope',h);res();}};document.addEventListener('atlas:scope',h);setTimeout(()=>{document.removeEventListener('atlas:scope',h);res();},30000);});await window.__ATLAS.whenReady();if(scope===v.scope)r23Restore(Object.assign({},v,{__again:true}));return {scope,selection:selection||null,level:activeLevel};}
/* 1.0.15 E1-2: restoreView / r23Restore шлёт atlas:section (итоговое состояние), если сечение API (section, keepOnScope) после восстановления другое; сброс сечения сменой раздела внутри восстановления события не шлёт; второй проход restoreView (после загрузки раздела) повторного события не даёт. */
function r23Restore(v){const k0=secSig();r23Restore.q=(r23Restore.q||0)+1;let r;try{r=r23RestoreRun(v);}finally{r23Restore.q--;}if(secSig()!==k0)atlasEmit('atlas:section',secState());return r;}
function secSig(){const s=secState();return JSON.stringify([s.section,s.keepOnScope]);}
function r23RestoreRun(v){if(!v||v.schema!==viewSchema())throw Error('Неизвестный формат вида');const c=v.camera;if(!c||!Array.isArray(c.center)||c.center.length!==3||!c.center.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e6)||![c.az,c.el,c.scale,c.radius].every(Number.isFinite)||c.scale<.015||c.scale>1e4||c.radius<=0||c.radius>1e5)throw Error('Некорректная камера');const valid=Array.from($('scopePicker').options).map(x=>x.value);if(!valid.includes(v.scope)&&!(String(v.scope).startsWith('TREE:')&&D.albumHierarchy.nodes[v.scope.slice(5)])&&!isPlacedScope(v.scope)&&!isMuRebarScope(v.scope)&&!isOdScope(v.scope))throw Error('Неизвестный раздел');fitTok++;if(pendingFocus)focusFinish('cancelled');
 const allowed=Object.keys(r23Capture().controls),controls=v.controls&&typeof v.controls==='object'?v.controls:{};
 activeLevel=typeof v.level==='string'?v.level:'';if(!(v.__again&&scope===v.scope))setScope(v.scope,false);let changed=false;for(const[id,value]of Object.entries(controls)){if(!allowed.includes(id))continue;const e=document.getElementById(id);if(!e)continue;if(e.type==='checkbox'&&typeof value==='boolean'){changed=changed||e.checked!==value;e.checked=value;}else if(e.tagName==='SELECT'&&Array.from(e.options).some(x=>x.value===value)){changed=changed||e.value!==value;e.value=value;}}
 if(changed)rebuild(true);V.replaceTransparency((Array.isArray(v.transparentObjects)?v.transparentObjects:[]).slice(0,20000).filter(id=>typeof id==='string'&&D.byId.has(id)));if(v.preferences&&typeof v.preferences==='object')V.replace(v.preferences);({az,el,scale,radius}=c);center=c.center.slice();const ids=new Set(scene.map(o=>o.renderId));selection=ids.has(v.selection)?v.selection:selection;hidden=new VSet((Array.isArray(v.hidden)?v.hidden:[]).slice(0,20000).filter(id=>ids.has(id)));hideUndo=[];isoSet=Array.isArray(v.isolatedIds)&&v.isolatedIds.length?new Set(v.isolatedIds.filter(id=>ids.has(id))):null;if(isoSet&&!isoSet.size)isoSet=null;isoV++;isolated=!!v.isolated&&(!!selection||!!isoSet);secAPI=v.section?secNorm(v.section,typeof v.section.keepOnScope==='boolean'?v.section.keepOnScope:secAPI?.keep):null;if(v.slice&&['none','0','1','2'].includes(v.slice.axis)){$('sliceAxis').value=v.slice.axis;$('sliceValue').value=Math.max(0,Math.min(100,Number(v.slice.value)||0));$('r23SliceFlip').checked=!!v.slice.flip;}if(selection)select(selection,false);$('isolate').textContent=isolated?'Вернуть окружение':'Изолировать';request();return true;
}
const r23API={
 selectedId:()=>selection,isIsolated:()=>isolated,isSelectedHidden:()=>hidden.has(selection),
 change(key){quality=S().quality;if(key==='hoverHighlight'||key==='preferences'||key==='reset'){if(key!=='preferences')hoverApi=null;if(!hoverEnabled())hoverOff();}if(key==='reset'){$('edges').checked=false;$('sliceAxis').value='none';hidden.clear();isolated=false;hideUndo=[];}resize();},request,
 summary(){const b=r23SceneBox(),k=$('sliceAxis').value;return {hidden:hidden.size,visible:currentVisible().length,isolated,canUndo:hideUndo.length>0,slice:k==='none'?'Без отсечения':'XYZ'[+k]+' = '+(b[0][+k]+(b[1][+k]-b[0][+k])*(+$('sliceValue').value/100)).toFixed(3)+' м · '+($('r23SliceFlip').checked?'выше':'ниже')};},
 saveHiRes:()=>r23SaveImage(true),diagnostics:r23Diagnostics,diagnosticText(){const d=r23Diagnostics();return d.backend+' · '+d.quality+'\n'+d.canvas.width+' × '+d.canvas.height+' · '+d.canvas.megapixels.toFixed(2)+' Мп\nCPU кадра: '+d.lastCpuFrameMs.toFixed(1)+' мс (не FPS)\nВидимых элементов: '+d.visible+' / '+d.scene+(d.graphics?'\nВызовов рисования: '+d.graphics.drawCalls+'\nБуферы GPU: '+(d.graphics.gpuBytes/1048576).toFixed(1)+' МиБ':'')+'\nБлоков в памяти: '+d.transport.chunksResident+'\nРаспаковка индекса: '+d.transport.metadataDecodeMs.toFixed(0)+' мс'+(d.canvasDepth?'\nCanvas Z: '+(d.canvasDepth.frameArrayBytes/1048576).toFixed(1)+' МиБ (массивы кадра)':'')+'\nПаспортов в кэше (блоки): '+(d.transport.passports?.loadedChunks||0)+(d.graphics?'\nИндексирование: '+(d.graphics.indexed?'да':'резервный путь')+'\nПодготовка буферов: '+d.graphics.preparationMs.toFixed(0)+' мс\nБуфер выбора: '+d.graphics.pickPixels+' пикс.':'');},
 search(q,where){const rows=where==='building'?new Set([...D.albumScopes.BUILDING,...placedGroupOf.keys()]):new Set(scene.map(o=>o.renderId));return navigation.search(q).map(i=>D.objects[i]).filter(o=>rows.has(o.renderId)).map(o=>({renderId:o.renderId,id:o.id,name:o.name}));},
 jump(id){id=idAlias(id);const o=D.byId.get(id);if(!o)return;if(!scene.includes(o)){if(o.role!=='album_world')return;activeLevel='';const pg=placedGroupOf.get(o.renderId);setScope(pg?'PLACED:'+pg.id:o.albumRecord.bucket==='mu_rebar'?REBAR_SCOPE:o.albumRecord.bucket==='active'?'BUILDING':o.albumRecord.bucket==='history'?'HISTORY':'HELPERS');}hidden.delete(id);const group={rebar:'showRebar',facade:'showFacade',concrete:'showConcrete'}[V.classify(o)];if(group&&!S()[group])V.set(group,true);select(id);focusElement(o);request();},
 camera(name){const a={back:[-Math.PI/2,0],left:[Math.PI,0],bottom:[-Math.PI/2,-Math.PI/2]}[name];if(a){[az,el]=a;fit(currentVisible(),fitExList);}},
 undoHide(){const ids=hideUndo.pop();if(ids)for(const id of ids)hidden.delete(id);request();},capture:r23Capture,restoreView:r23Restore,restoreViewAsync:v=>r23RestoreAsync(v),
 terrainReference(v){const s=refSet();if(typeof v==='boolean'&&s){refSet.shown=v;visibleCache=null;request();}const ids=s?[...s]:[];return {id:ids[0]||null,ids,shown:!!refSet.shown,selected:ids.includes(selection),sourceUnchanged:true};},
 referenceBodies(v){return r23API.terrainReference(v);},
 retry(){if(optimizer){optimizer.batcher.destroy();optimizer.batcher=new MeshBatcher(optimizer.indexingCapable);optimizer.ready=false;optimizer.rangeSignatures.clear();}sceneVersion++;prepareScene();},draw,colors:o=>colour(o),alpha:(id)=>{const o=D.byId.get(id);return o?bodyDisplayAlpha(o,colour(o)[3],selection===id):null;}
};
window.__R24_1=r23API;window.__R24=r23API;window.__R23=r23API;V.attach(r23API);try{gfxUI();}catch(e){}$('saveImage').onclick=r23SaveImage;

/* 1.2.8: atlas:ready — не раньше DOMContentLoaded: отложенные модули ниже движка (atlas-viewlink, atlas-measure, карточка, панель…) подписываются при своём выполнении; на медленной сети движок успевал раньше — «Ссылка на вид» при холодном открытии не применялась (Codex 0222). DOMContentLoaded наступает после всех defer-скриптов. */
{const fire=()=>document.dispatchEvent(new Event('atlas:ready')),nv=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(document.readyState==='complete'||(nv&&nv.domContentLoadedEventStart>0))fire();else document.addEventListener('DOMContentLoaded',fire,{once:true});}
for(const [id,v] of Object.entries(SC&&SC.init||{})){const e=document.getElementById(id);if(e){if(e.type==='checkbox')e.checked=!!v;else e.value=v;}}resize();const hash=new URLSearchParams(location.hash.slice(1));for(const [k,h] of Object.entries(SC&&SC.hash||{})){const v=hash.get(k),e=document.getElementById(h.control);if(v==null||!e)continue;const ok=h.values?h.values.includes(v):h.set?(D[h.set]||[]).some(r=>r[h.key]===v)||(h.also||[]).includes(v):[...(e.options||[])].some(o=>o.value===v);if(ok)e.value=v;}const validScopes=[...new Set(['BUILDING',...(worldReviewData?['WORLD_REVIEW']:[]),...(SC&&Array.isArray(SC.valid_scopes)?SC.valid_scopes:[]),...Object.keys(D.albumScopes).filter(k=>!localScope(k)),...(AP&&Array.isArray(AP.scopes)?AP.scopes:[])])];setScope(validScopes.includes(hash.get('scope'))||hash.get('scope')?.startsWith('TREE:')||isPlacedScope(hash.get('scope'))||isMuRebarScope(hash.get('scope'))||isOdScope(hash.get('scope'))?hash.get('scope'):'BUILDING',false);if(hash.get('id')){const hid=idAlias(hash.get('id'));let o=scene.find(o=>o.id===hid||o.renderId===hid);if(!o&&hid!==hash.get('id')&&D.byId.has(hid)){setScope('BUILDING',false);o=scene.find(o=>o.renderId===hid);}if(o){select(o.renderId,false);focusElement(o);const pk=hash.get('part');if(pk)window.__ATLAS.whenReady().then(()=>partApi(o.renderId,pk));}else hashPending={id:hid,scope:hash.get('scope')||scope,part:hash.get('part')};}request();atlasEmit('atlas:hash',{scope,id:hash.get('id'),level:activeLevel,params:Object.fromEntries(hash),initial:true,handled:true});
})().catch(e=>{const d=document.getElementById('error');d.style.display='block';d.textContent='Ошибка: '+e.message;console.error(e);});

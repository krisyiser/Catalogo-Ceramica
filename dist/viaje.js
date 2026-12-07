'use strict';
const Recorrido=(()=>{
 const part=(es,en,a,b,phases)=>({es,en,a,b,phases});
 const eras=[
  {es:'Formativo',en:'Formative',a:-1150,b:0,c:'#b69afa',subs:[part('Temprano','Early',-1150,-1000,['Ojite']),part('Medio','Middle',-1000,-300,['Esteros A','Esteros B']),part('Tardío','Late',-300,0,['Arroyo Grande'])]},
  {es:'Protoclásico',en:'Protoclassic',a:0,b:350,c:'#80d5ed',subs:[part('Protoclásico','Protoclassic',0,350,['Tecolutla'])]},
  {es:'Clásico',en:'Classic',a:350,b:900,c:'#7fe4c6',subs:[part('Temprano','Early',350,600,['Cacahuatal']),part('Tardío','Late',600,900,['Isla A'])]},
  {es:'Epiclásico',en:'Epiclassic',a:900,b:1100,c:'#ffab73',subs:[part('Epiclásico','Epiclassic',900,1100,['Isla B'])]},
  {es:'Posclásico',en:'Postclassic',a:1100,b:1520,c:'#f5d370',subs:[part('Temprano','Early',1100,1300,['El Cristo']),part('Tardío','Late',1300,1520,['Cabezas'])]}
 ];
 const phaseRanges={'Esteros A':[-1000,-550],'Esteros B':[-550,-300]};
 const choice={'DAT-PAS06-112':'IMG-211','DAT-004':'IMG-020','DAT-PAS06-291':'IMG-210','DAT-PAS06-113':'IMG-209','DAT-PAS06-111':'IMG-208','DAT-003':'IMG-031','DAT-006':'IMG-038','DAT-007':'IMG-040','DAT-002':'IMG-195'};
 const visitors={'DAT-004':['Vaso trípode','Tripod vessel'],'DAT-003':['Carbón asociado','Associated charcoal'],'DAT-PAS06-111':['Cuello de vasija','Vessel neck'],'DAT-PAS06-112':['Vasija Rivera Rojo','Rivera Rojo vessel'],'DAT-PAS06-113':['Fragmentos Tajín Utility','Tajín Utility fragments'],'DAT-PAS06-291':['Perfiles Ortiz Utilitario','Ortiz Utilitario profiles'],'DAT-001':['Historia de la ciudad','City history'],'DAT-005':['Marco regional','Regional framework'],'DAT-006':['Subtipo Elaborado','Elaborado subtype'],'DAT-007':['Subtipo Pulido','Pulido subtype'],'DAT-002':['Circulación regional','Regional circulation']};
 let lang='es';try{lang=localStorage.getItem('atlas-tour-lang')==='en'?'en':'es'}catch{}
 let camera={scale:1,position:2.25},filter='all',query='',abort,observer,fold;
 const tr=(es,en)=>lang==='en'?en:es;
 const noun=r=>r[lang], en=()=>lang==='en';
 const yr=n=>Math.abs(n)+(n<0?tr(' a. C.',' BCE'):tr(' d. C.',' CE'));
 function span(a,b){return (a<0&&b>=0?yr(a):Math.abs(a))+'–'+yr(b)}
 const recordsFor=t=>dates.filter(d=>d.denominaciones.includes(t.id)||t.cronologías?.includes(d.id));
 const figureFor=t=>I[({'LAR-3b':'IMG-026','LAR-5e':'IMG-047','LAR-5i':'IMG-050','KRO-ELA':'IMG-038','WIL-TAJ':'IMG-209','PAS-VAL':'IMG-055'})[t.id]||t.imágenes_extraídas[0]];
 const timed=r=>r.inicio_dc!=null?[r.inicio_dc,r.fin_dc]:r.id==='DAT-003'?[420,500]:null;
 const dating=r=>r.id==='DAT-003'?tr('460 ± 40 d. C. · carbón','460 ± 40 CE · charcoal'):timed(r)?span(...timed(r)):r.fase;
 const relativeEra={'DAT-002':4,'DAT-006':2,'DAT-007':2};
 const dateName=r=>visitors[r.id][en()?1:0];
 function chrome(){
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
  document.documentElement.lang=lang;
  document.querySelector('.guide-link').setAttribute('aria-label',tr('Guía del visualizador','Viewer guide'));
  document.querySelector('nav').querySelectorAll('a').forEach((a,i)=>a.innerHTML=AtlasTouch.icon(['timeline','catalog','images','sources'][i])+'<span>'+(en()?['Time','Collection','Images','Sources']:['Tiempo','Colección','Imágenes','Fuentes'])[i]+(i===1?' <small class="nav-count">'+types.length+'</small>':'')+'</span>');
 }
 function html(){
  return '<div class="explorer" lang="'+lang+'"><div class="map-home"><div class="atlas-space" aria-hidden="true"><i class="space-haze"></i><i class="space-far"></i><i class="space-near"></i></div><div id="map-area"></div></div>'+
  '<dialog class="viewer-panel" aria-labelledby="panel-title"><div class="panel-head"><b id="panel-title"></b><button data-panel-back>'+tr('Volver','Back')+'</button><button data-panel-close aria-label="'+tr('Cerrar y volver al mapa','Close and return to map')+'">'+AtlasTouch.icon('close')+'</button></div><div class="panel-scroll">'+
  '<section id="wall" tabindex="-1"><div class="shelf-head"><div><div class="atlas-k">'+tr('Inventario ilustrado','Illustrated inventory')+'</div><h2>'+tr('Las 55 denominaciones','The 55 entries')+'</h2></div><label>'+tr('Buscar por nombre o rasgos','Search by name or features')+'<input type="search" id="wall-search" value="'+esc(query)+'" placeholder="'+tr('Ej. cajete, pulido, arena','E.g. bowl, polished, sand')+'"></label></div><div class="inventory-links"><a href="#catalogo">'+tr('Inventario histórico','Historical inventory')+'</a><a href="#lira">Lira López · 2018</a></div><p>'+tr('Tipos, variedades, formas y comparaciones del inventario histórico. Abre una ficha para ver de dónde viene su imagen.','Types, varieties, forms and comparisons in the historical inventory. Open any entry to see where its image comes from.')+'</p><div id="wall-tabs" class="wall-tabs"></div><p id="wall-count" role="status"></p><div id="tiles" class="museum-grid"></div></section>'+
  '<div id="module-page" class="page"></div></div></dialog>'+AtlasTouch.dialogs(tr)+'<dialog class="specimen-dialog" aria-labelledby="specimen-title"><div class="specimen-paper"><div class="drawer-content"></div></div></dialog></div>';
 }
 function chart(root,signal){
  const guide='<details class="map-guide"><summary>'+tr('Cómo leer las ramas','Reading the branches')+'</summary><p>'+tr('El eje sigue la tabla regional de Pascual Soto (2013, p. 17). Los periodos se ensanchan para dar espacio a las piezas. Los corchetes marcan intervalos publicados. Las ramas punteadas señalan asociaciones relativas o de contexto. La posición de una imagen sobre la pantalla sólo sirve para leerla.','The axis follows the regional table in Pascual Soto (2013, p. 17). Periods expand to fit the objects. Brackets mark published intervals. Dotted branches indicate relative or contextual associations. Image positions are arranged for readability.')+'</p>'+src('PAS-2013',17)+' · <a href="folios/PAS-2013_cronologia_p17.pdf" target="_blank" rel="noopener">'+tr('Ver la tabla original','View original table')+'</a></details><details class="map-guide"><summary>'+tr('Evidencias cronológicas','Chronological evidence')+' ('+dates.length+')</summary><div class="evidence-list">'+dates.map(r=>'<button data-evidence="'+r.id+'">'+esc(dateName(r))+' · '+esc(dating(r))+'</button>').join('')+'</div></details>';
  ContinuousTimeline(root,{eras,noun,tr,span,recordsFor,figureFor,relativeEra,phaseRanges,camera,guide,signal});
 }
 function wall(){
  const dated=types.filter(t=>recordsFor(t).length).length;
  document.querySelector('#wall-tabs').innerHTML=[['all',tr('Todas','All'),types.length],['dated',tr('Con fecha o fase','Dated or phased'),dated],['open',tr('Por fechar','Undated'),types.length-dated]].map(([id,label,n])=>'<button data-filter="'+id+'" aria-pressed="'+(filter===id)+'">'+label+' <b>'+n+'</b></button>').join('');
  const first=['LAR-3b','PAS-FIG','HER-RIV','LAR-5i','PAS-CAN','LAR-5e','HER-SJ','KRO-ELA'];const rank=t=>first.includes(t.id)?first.indexOf(t.id):99;
  const rows=types.filter(t=>(filter==='all'||(filter==='dated')===!!recordsFor(t).length)&&traitMatches(t,query)).sort((a,b)=>rank(a)-rank(b));
  document.querySelector('#wall-count').textContent=rows.length+' / '+types.length+' '+tr('denominaciones','entries');
  document.querySelector('#tiles').innerHTML=rows.map((t,i)=>{const im=figureFor(t), dated=!!recordsFor(t).length;return '<button class="museum-tile" style="--acc:'+eras[i%5].c+'" data-object="'+t.id+'" aria-haspopup="dialog"><span class="tile-art">'+(im?'<img loading="lazy" src="'+thumb(im)+'" alt="">':'<span>'+tr('Imagen pendiente','Image pending')+'</span>')+'</span><span class="tile-copy"><small>'+esc(t.id)+' · '+esc(t.rango)+'</small><strong>'+esc(t.denominación)+'</strong><em>'+ (dated?tr('Con fecha o fase','Dated or phased'):tr('Por fechar','Undated'))+'</em></span></button>'}).join('')||'<p>'+tr('No se encontraron coincidencias. Prueba un rasgo más general.','No matches. Try a broader feature.')+'</p>';
  observer?.disconnect();observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');observer.unobserve(e.target)}}),{rootMargin:'50px'});document.querySelectorAll('.museum-tile').forEach(e=>observer.observe(e));
 }
 function chronoCaption(record) {
  if (record.id==='DAT-003') return tr('Clásico · fecha del carbón asociado','Classic · associated charcoal date');
  if (record.id==='DAT-002') return tr('Posclásico temprano · asociación regional','Early Postclassic · regional association');
  if (record.id==='DAT-006'||record.id==='DAT-007') return tr('Clásico · asignación relativa','Classic · relative assignment');
  return eras.filter(e=>record.inicio_dc<e.b && record.fin_dc>e.a).map(noun).join(' / ');
 }
 function drawer(t,r,imageId,button){
  const d=document.querySelector('.specimen-dialog');
  const im=I[imageId] || (t?figureFor(t):I[choice[r.id]]);
  const related=(r?.denominaciones || []).map(id=>T[id]).filter(Boolean);
  // On a shared branch, the figure's catalogue associations identify which profile it illustrates.
  if (!t && im) {
   const illustrated=related.filter(type=>im.denominaciones.includes(type.id));
   t=illustrated.find(type=>type.rango.includes('variedad'))||illustrated[0];
  }
  const rr=t?recordsFor(t):r?[r]:[];
  const primary=D[button.dataset.origin] || r;
  const records=primary?[primary,...rr.filter(x=>x.id!==primary.id)]:rr;
  const heading=t?t.denominación:dateName(r);
  const icon=AtlasTouch.icon;
  const label=t?tr('Ficha de identificación','Identification record'):tr('Evidencia cronológica','Chronological evidence');
  const visual=im?'<figure class="visit-figure"><button class="open-lens" data-lens="'+esc(im.id)+'" aria-label="'+tr('Ampliar imagen','Enlarge image')+'"><img width="'+im.ancho_px+'" height="'+im.alto_px+'" src="'+esc(im.archivo)+'" alt="'+esc(im.descripción)+'"><span>'+icon('expand')+' '+tr('Ver de cerca','Look closer')+'</span></button><figcaption>'+esc(im.descripción)+' · '+src(im.fuente,im.página)+'</figcaption></figure>':
    t?'<p class="visit-pending">'+icon('sources')+tr('Imagen de referencia pendiente de cotejo.','Reference image awaiting verification.')+'</p>':'';
  const place=im?fieldPlace(im,tr):'';
  const whereabouts='<div><dt>'+tr('Procedencia del ejemplo ilustrado','Origin of the illustrated example')+'</dt><dd>'+esc(place||tr('Ejemplar sin identificar','Example not yet identified'))+'</dd></div>'+
    (t?'<div><dt>'+tr('Presencia documentada','Reported occurrence')+'</dt><dd>'+esc(t.ámbito)+'</dd></div>':'');
  const chron=records.length?records.map(x=>'<div><dt>'+esc(chronoCaption(x))+'</dt><dd><strong>'+esc(dating(x))+'</strong> · '+esc(x.fase)+'<br>'+esc(x.lugar)+' · '+src(x.fuente,x.página)+'</dd></div>').join(''):
    '<div><dt>'+tr('Periodo y temporalidad','Period and date range')+'</dt><dd>'+tr('Sin intervalo documentado para esta denominación en la línea de tiempo.','No date range is documented for this entry on the timeline.')+'</dd></div>';
  const sameExample=t && im && traitRows(t).find(row=>row.image===im.id && row.fields.date);
  const quickTime=sameExample?traitText(sameExample,tr).date:records.length===1?
    chronoCaption(records[0])+' · '+dating(records[0]):records.length?
    tr('Varios registros de fecha según el ejemplar','Dates vary by example'):tr('Sin fecha documentada para la denominación','No documented date for this entry');
  const quick='<dl class="id-quick"><div><dt>'+tr(sameExample?'Fecha del ejemplar':'Referencia temporal',sameExample?'Date of the example':'Dating evidence')+'</dt><dd>'+esc(quickTime)+'</dd></div>'+
    '<div><dt>'+tr(im?'Origen del ejemplo':'Ámbito documentado',im?'Example location':'Documented area')+'</dt><dd>'+esc(place||t?.ámbito||r?.lugar)+'</dd></div></dl>';
  const other=related.filter(type=>type.id!==t?.id);
  const moreImages=(t?.imágenes_extraídas||[]).filter(id=>id!==im?.id && I[id]);
  const otherViews=moreImages.length?'<details class="id-views"><summary>'+tr('Más imágenes para comparar','More images to compare')+' ('+moreImages.length+')</summary><div>'+
    moreImages.map(id=>{const fig=I[id];return '<button type="button" data-lens="'+esc(id)+'"><img loading="lazy" src="'+esc(thumb(fig))+'" alt=""><span>'+esc(fig.descripción)+'</span><small>'+esc(fieldPlace(fig,tr))+'</small></button>';}).join('')+'</div></details>':'';
  const relatedLinks=other.length?'<div class="id-related"><b>'+tr('La misma evidencia cronológica también se relaciona con','This dating evidence is also linked to')+'</b> '+other.map(type=>link('ficha/'+type.id,type.denominación)).join(' · ')+'</div>':'';
  const evidence=records.map(x=>'<div class="record-time"><b>'+esc(dating(x))+'</b><p>'+esc(x.nota)+'</p>'+link('fecha/'+x.id,tr('Abrir registro cronológico','Open dating record'))+'</div>').join('');
  const scholarship=(t?'<p>'+esc(t.contexto)+'</p><p>'+esc(t.estado_iconográfico)+'</p>'+src(t.fuente,t.página):'')+evidence+
    (im?table([[tr('Figura','Figure'),esc(im.figura)],[tr('Procedencia del ejemplar','Origin of the example'),esc(im.procedencia)],[tr('Escala','Scale'),esc(im.escala)],[tr('Fuente','Source'),src(im.fuente,im.página)],[tr('Derechos','Rights'),esc(im.derechos)]])+link('imagen/'+im.id,tr('Consultar la imagen original','View original figure')):'')+
    (t?link('ficha/'+t.id,tr('Ficha académica y todas las imágenes','Scholarly record and all images'),'btn'):'');
  d.querySelector('.drawer-content').innerHTML=
   '<div class="visit-tools"><button data-close aria-label="'+tr('Cerrar ficha','Close record')+'">'+icon('close')+'</button></div><div class="visit-head"><button class="sheet-grip" data-sheet aria-expanded="false" aria-label="'+tr('Expandir o contraer la ficha','Expand or collapse the sheet')+'"><i></i></button>'+
   '<div class="visit-bar"><span class="visit-label">'+icon('catalog')+label+'</span></div><h2 id="specimen-title">'+esc(heading)+'</h2>'+
   (t?'<p class="id-class">'+esc([t.rango,t.grupo,t.id].filter(Boolean).join(' · '))+'</p>':'')+'</div>'+
   visual+(t?firstFeature(t,tr):'')+quick+'<div class="visit-body">'+(t?traitProfile(t,tr):'')+otherViews+
   '<h3 class="id-heading">'+tr('Tiempo y lugar','Time and place')+'</h3><dl class="visit-facts id-context">'+chron+whereabouts+'</dl>'+relatedLinks+
   (t?comparisonPicker(t,tr)+readingKey(tr):'')+
   '<details class="visit-sources"><summary>'+icon('sources')+tr('Fuentes, escala y procedencia','Sources, scale and provenance')+'</summary><div>'+scholarship+'</div></details></div>';
  fold.open(button);
 }
 function leave(){abort?.abort();observer?.disconnect();document.body.classList.remove('drawer-open','room-open','lens-open')}
 function mount(){
  leave();abort=new AbortController();const opts={signal:abort.signal};
  const root=document.querySelector('.explorer'),dlg=root.querySelector('.specimen-dialog');
  fold=specimenFold(dlg,abort.signal);
  chart(root,abort.signal);wall();
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.filter){filter=d.filter;wall();root.querySelector('[data-filter="'+filter+'"]').focus({preventScroll:true})}
   if(d.object||d.evidence)drawer(T[d.object],D[d.evidence],d.image,b);
   if(b.hasAttribute('data-close'))fold.close();
  },opts);
  root.addEventListener('change',e=>{if(e.target.matches('select[data-compare]')) showTraitComparison(e.target,tr);},opts);
  AtlasTouch.bind(root,opts,tr,fold.close);
  root.querySelector('#wall-search').addEventListener('input',e=>{query=e.target.value;wall()},opts);
 }
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-wall')){if(location.hash!=='#coleccion'){location.hash='coleccion';return}document.querySelector('#wall')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('#wall')?.focus({preventScroll:true})}if(b.dataset.lang&&lang!==b.dataset.lang){lang=b.dataset.lang;try{localStorage.setItem('atlas-tour-lang',lang)}catch{}render(false,true);document.querySelector('[data-lang="'+lang+'"]').focus({preventScroll:true})}});
 return {html,mount,leave,chrome,tr};
})();

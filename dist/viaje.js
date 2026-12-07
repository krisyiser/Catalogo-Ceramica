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
  '<section id="wall" tabindex="-1"><div class="shelf-head"><div><div class="atlas-k">'+tr('Inventario ilustrado','Illustrated inventory')+'</div><h2>'+tr('Las 55 denominaciones','The 55 entries')+'</h2></div><label>'+tr('Buscar una denominación','Find an entry')+'<input type="search" id="wall-search" value="'+esc(query)+'" placeholder="'+tr('Nombre, clave o autor','Name, ID or author')+'"></label></div><div class="inventory-links"><a href="#catalogo">'+tr('Inventario histórico','Historical inventory')+'</a><a href="#lira">Lira López · 2018</a></div><p>'+tr('Tipos, variedades, formas y comparaciones del inventario histórico. Abre una ficha para ver de dónde viene su imagen.','Types, varieties, forms and comparisons in the historical inventory. Open any entry to see where its image comes from.')+'</p><div id="wall-tabs" class="wall-tabs"></div><p id="wall-count" role="status"></p><div id="tiles" class="museum-grid"></div></section>'+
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
  const rows=types.filter(t=>(filter==='all'||(filter==='dated')===!!recordsFor(t).length)&&norm([t.denominación,t.id,F[t.fuente]?.autor,t.rango].join(' ')).includes(norm(query))).sort((a,b)=>rank(a)-rank(b));
  document.querySelector('#wall-count').textContent=rows.length+' / '+types.length+' '+tr('denominaciones','entries');
  document.querySelector('#tiles').innerHTML=rows.map((t,i)=>{const im=figureFor(t), dated=!!recordsFor(t).length;return '<button class="museum-tile" style="--acc:'+eras[i%5].c+'" data-object="'+t.id+'" aria-haspopup="dialog"><span class="tile-art">'+(im?'<img loading="lazy" src="'+thumb(im)+'" alt="">':'<span>'+tr('Imagen pendiente','Image pending')+'</span>')+'</span><span class="tile-copy"><small>'+esc(t.id)+' · '+esc(t.rango)+'</small><strong>'+esc(t.denominación)+'</strong><em>'+ (dated?tr('Con fecha o fase','Dated or phased'):tr('Por fechar','Undated'))+'</em></span></button>'}).join('')||'<p>'+tr('No se encontraron coincidencias. Prueba otro nombre.','No matches. Try another name.')+'</p>';
  observer?.disconnect();observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');observer.unobserve(e.target)}}),{rootMargin:'50px'});document.querySelectorAll('.museum-tile').forEach(e=>observer.observe(e));
 }
 function drawer(t,r,imageId,button){
  const d=document.querySelector('.specimen-dialog'),im=I[imageId]||(t?figureFor(t):I[choice[r.id]]);
  const rr=t?recordsFor(t):[r];const heading=t?t.denominación:dateName(r);
  const primary = rr.find(x => x.id === button.dataset.origin) || rr[0];
  const [question, hint] = fieldPrompt(im,t,tr);
  const icon = AtlasTouch.icon;
  const places = fieldPlace(im,tr);
  const label = im?.id === 'IMG-211' ? tr('Dibujo de reconstrucción','Reconstruction drawing')
   : ['Serafín','Isla de Sacrificios'].includes(places) ? tr('Ejemplo regional','Regional example')
   : im && /fotograf/i.test(im.descripción) ? tr('Fotografía de la pieza','Object photograph')
   : !im && !t ? tr('Historia de la región','Regional history') : tr('Explora la cerámica','Explore pottery');
  const visual = im
   ? '<figure class="visit-figure"><button class="open-lens" data-lens="'+esc(im.id)+'" aria-label="'+tr('Ampliar imagen','Enlarge image')+'"><img width="'+im.ancho_px+'" height="'+im.alto_px+'" src="'+esc(im.archivo)+'" alt="'+esc(im.descripción)+'"><span>'+icon('expand')+' '+tr('Ver de cerca','Look closer')+'</span></button></figure>'
   : t ? '<p class="visit-pending">'+icon('sources')+tr('Conocemos este nombre por los libros. Aún buscamos una imagen confirmada.','We know this name from books. We are still looking for a confirmed image.')+'</p>' : '';
  const challenge = '<aside class="visit-challenge"><p class="visit-kicker">'+icon('images')+tr(im?'Misión de observación':'Misión de palabras',im?'Look closely':'Word detective')+'</p><p class="visit-question">'+esc(question)+'</p><details><summary>'+tr('Descubrir la pista','Reveal the hint')+'</summary><p>'+esc(hint)+'</p></details></aside>';
  const scholarship = (t?'<p>'+esc(t.estado_iconográfico)+'</p>'+src(t.fuente,t.página):'')+
   rr.map(x=>'<div class="record-time"><b>'+esc(dating(x))+'</b><p>'+esc(x.fase)+' · '+esc(x.lugar)+'</p><p>'+esc(x.nota)+'</p>'+src(x.fuente,x.página)+' · '+link('fecha/'+x.id,tr('Registro cronológico','Dating record'))+'</div>').join('')+
   (!t?'<div class="rowlinks">'+chips(r.denominaciones,T,'ficha','denominación')+'</div>':'')+
   (im?table([[tr('Figura','Figure'),esc(im.figura)],[tr('Procedencia del ejemplar','Origin of the example'),esc(im.procedencia)],[tr('Escala','Scale'),esc(im.escala)],[tr('Fuente','Source'),src(im.fuente,im.página)],[tr('Derechos','Rights'),esc(im.derechos)]])+link('imagen/'+im.id,tr('Consultar la imagen original','View original figure')):'')+
   (t?link('ficha/'+t.id,tr('Ficha académica completa','Full scholarly record'),'btn'):'')+(en()?'<p class="meta">Source records retain the original Spanish terminology.</p>':'');
  d.querySelector('.drawer-content').innerHTML=
   '<div class="visit-tools"><button data-close aria-label="'+tr('Cerrar ficha','Close record')+'">'+icon('close')+'</button></div><div class="visit-head"><button class="sheet-grip" data-sheet aria-expanded="false" aria-label="'+tr('Expandir o contraer la ficha','Expand or collapse the sheet')+'"><i></i></button>'+
   '<div class="visit-bar"><span class="visit-label">'+icon('catalog')+label+'</span></div><h2 id="specimen-title">'+esc(heading)+'</h2></div>'+
   visual+'<div class="visit-body">'+(im||t?challenge:'')+'<dl class="visit-facts">'+(im?'<div><dt>'+tr('¿De dónde viene este ejemplo?','Where is this example from?')+'</dt><dd>'+esc(places)+'</dd></div>':'')+
   '<div><dt>'+tr('¿De qué época hablamos?','What period are we exploring?')+'</dt><dd>'+esc(fieldTime(primary,dating,tr))+'</dd></div></dl>'+
   '<details class="visit-sources"><summary>'+icon('sources')+tr('Fuentes y detalles de la pieza','Sources and object details')+'</summary><div>'+scholarship+'</div></details></div>';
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
  AtlasTouch.bind(root,opts,tr,fold.close);
  root.querySelector('#wall-search').addEventListener('input',e=>{query=e.target.value;wall()},opts);
 }
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-wall')){if(location.hash!=='#coleccion'){location.hash='coleccion';return}document.querySelector('#wall')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('#wall')?.focus({preventScroll:true})}if(b.dataset.lang&&lang!==b.dataset.lang){lang=b.dataset.lang;try{localStorage.setItem('atlas-tour-lang',lang)}catch{}render(false,true);document.querySelector('[data-lang="'+lang+'"]').focus({preventScroll:true})}});
 return {html,mount,leave,chrome,tr};
})();

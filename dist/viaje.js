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
 const order=['DAT-PAS06-112','DAT-004','DAT-PAS06-291','DAT-PAS06-111','DAT-PAS06-113','DAT-003','DAT-001','DAT-005','DAT-007','DAT-006','DAT-002'];
 let lang='es';try{lang=localStorage.getItem('atlas-tour-lang')==='en'?'en':'es'}catch{}
 let depth=0,era=2,sub=0,deck=0,filter='all',query='',abort,observer,opener;
 const tr=(es,en)=>lang==='en'?en:es;
 const noun=r=>r[lang], en=()=>lang==='en';
 const yr=n=>Math.abs(n)+(n<0?tr(' a. C.',' BCE'):tr(' d. C.',' CE'));
 function span(a,b){return (a<0&&b>=0?yr(a):Math.abs(a))+'–'+yr(b)}
 const recordsFor=t=>dates.filter(d=>d.denominaciones.includes(t.id)||t.cronologías?.includes(d.id));
 const figureFor=t=>I[({'LAR-3b':'IMG-026','LAR-5e':'IMG-047','LAR-5i':'IMG-050','KRO-ELA':'IMG-038','WIL-TAJ':'IMG-209','PAS-VAL':'IMG-055'})[t.id]||t.imágenes_extraídas[0]];
 const timed=r=>r.inicio_dc!=null?[r.inicio_dc,r.fin_dc]:r.id==='DAT-003'?[420,500]:null;
 const dating=r=>r.id==='DAT-003'?tr('460 ± 40 d. C. · carbón','460 ± 40 CE · charcoal'):timed(r)?span(...timed(r)):r.fase;
 const relativeEra={'DAT-002':4,'DAT-006':2,'DAT-007':2};
 const fits=r=>{if(!depth)return true;const v=depth===1?eras[era]:eras[era].subs[sub];const t=timed(r);if(t)return t[0]<v.b&&t[1]>v.a;if(relativeEra[r.id]!==era)return false;if(depth===1)return true;return r.id==='DAT-006'?sub===1:r.id==='DAT-002'?sub===0:false};
 const dateName=r=>visitors[r.id][en()?1:0];
 function chrome(){
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
  const h=document.querySelector('#portada-titulo');h.innerHTML=tr('El Tajín <em>en el tiempo</em>','El Tajín <em>through time</em>');
  document.querySelector('#hero-sub').textContent=tr('Viaja por sus épocas y descubre la cerámica que dejaron sus habitantes.','Travel through the ages and explore the ceramics people left behind.');
  document.querySelector('#hero-go').textContent=tr('Explorar el tiempo','Explore time');document.querySelector('#hero-all').textContent=tr('Ver las 55 cerámicas','See all 55 entries');
  document.querySelector('nav').querySelectorAll('a').forEach((a,i)=>a.innerHTML=AtlasTouch.icon(['timeline','catalog','images','sources'][i])+'<span>'+(en()?['Timeline','Catalogue','Images','Sources']:['Cronología','Catálogo','Imágenes','Fuentes'])[i]+'</span>');
  document.querySelector('.exp-copy').lang=lang;
 }
 function html(){
  return '<div class="explorer" lang="'+lang+'"><div class="explorer-title"><div><div class="atlas-k">'+tr('Atlas cronológico','Chronological atlas')+'</div><h2>'+tr('La línea del tiempo','The timeline')+'</h2></div><button class="wall-jump" data-wall>'+tr('Colección','Collection')+' <b>55</b></button></div><div class="map-home"><div id="map-area"></div></div>'+
  '<section id="wall" tabindex="-1"><div class="shelf-head"><div><div class="atlas-k">'+tr('Inventario ilustrado','Illustrated inventory')+'</div><h2>'+tr('Las 55 cerámicas','The 55 ceramics')+'</h2></div><label>'+tr('Buscar una denominación','Find an entry')+'<input type="search" id="wall-search" value="'+esc(query)+'" placeholder="'+tr('Nombre, clave o autor','Name, ID or author')+'"></label></div><p>'+tr('Tipos, variedades, formas y comparaciones del inventario histórico. Abre una ficha para ver de dónde viene su imagen.','Types, varieties, forms and comparisons in the historical inventory. Open any entry to see where its image comes from.')+'</p><div id="wall-tabs" class="wall-tabs"></div><p id="wall-count" role="status"></p><div id="tiles" class="museum-grid"></div></section>'+
  AtlasTouch.dialogs(tr)+'<dialog class="specimen-dialog" aria-labelledby="specimen-title"><div class="drawer-content"></div></dialog></div>';
 }
 function card(r){
  const im=I[choice[r.id]];return '<button class="sky-card" data-evidence="'+r.id+'" aria-haspopup="dialog">'+(im?'<span class="sky-img"><img src="'+thumb(im)+'" alt=""></span>':'<span class="sky-context" aria-hidden="true">◎</span>')+'<span><small>'+esc(dating(r))+'</small><strong>'+esc(dateName(r))+'</strong></span><i aria-hidden="true">+</i></button>';
 }
 function phaseRow(){
  const a=eras[era],children=depth===2?[a.subs[sub]]:a.subs;
  return '<div class="local-lane"><span>'+tr('Fases locales','Local phases')+'</span><div>'+children.flatMap(s=>s.phases.map(p=>'<span class="phase-tag"><b>'+p+'</b> '+span(...(phaseRanges[p]||[s.a,s.b]))+'</span>')).join('')+'</div></div>';
 }
 function chart(){
  const group=eras[era], section=group.subs[sub], items=depth===0?eras:depth===1?group.subs:[section], seen=order.map(id=>D[id]).filter(fits);
  deck=Math.max(0,Math.min(deck,Math.max(0,seen.length-3)));
  const slice=seen.slice(deck,deck+3), evidence=seen.length?seen.map(r=>'<button data-evidence="'+r.id+'">'+esc(dateName(r))+' <small>'+esc(dating(r))+'</small></button>').join(''):'';
  const band=items.map((r,i)=>'<button style="--pigment:'+(depth?group.c:r.c)+'" data-band="'+i+'" '+(depth===2?'aria-label="'+esc(tr('Examinar las fases locales','Inspect local phases'))+'"':'')+'><span class="prism"><span class="facet face"><b>'+esc(noun(r))+'</b><small>'+span(r.a,r.b)+'</small></span><i class="facet lip" aria-hidden="true"></i><i class="facet flank" aria-hidden="true"></i></span></button>').join('');
  const focus=depth===0?tr('Periodos de El Tajín · Pascual Soto, 2013','Periods of El Tajín · Pascual Soto, 2013'):depth===1?noun(group):noun(group)+' / '+noun(section);
  // Project published intervals onto the visible cells. Overview cells are equally wide.
  const x=y=>{if(y<=items[0].a)return 1;if(y>=items.at(-1).b)return 999;const i=items.findIndex(v=>y>=v.a&&y<v.b);return (i+(y-items[i].a)/(items[i].b-items[i].a))*1000/items.length};
  const connectors=slice.map((r,i)=>{const range=timed(r);if(!range)return '';const l=x(range[0]),h=x(range[1]),to=(l+h)/2,from=(i+.5)*1000/slice.length,k=29+7*i;return '<g style="--inkline:'+['#7fe4c6','#f9c375','#aaa2ff'][i]+'"><path class="trace" d="M'+from+' 0 C'+from+' 20 '+to+' 10 '+to+' '+k+'"/><path class="spark" pathLength="100" d="M'+from+' 0 C'+from+' 20 '+to+' 10 '+to+' '+k+'"/><path d="M'+l+' 55 V'+k+' H'+h+' V55"/><circle cx="'+to+'" cy="'+k+'" r="3"/></g>'}).join('');
  const related=types.filter(t=>recordsFor(t).some(fits));
  const strip=related.length?'<div class="linked-strip"><span>'+tr('Cerámicas vinculadas','Linked ceramics')+' · '+related.length+'</span><div class="linked-track">'+related.map(t=>'<button data-object="'+t.id+'">'+esc(t.denominación)+'</button>').join('')+'</div></div>':'';
  document.querySelector('#map-area').innerHTML='<section class="time-map"><div class="glass-aura" aria-hidden="true"></div><div class="map-bar"><div class="path-label"><span></span>'+esc(focus)+'</div><div class="zoom"><button data-zoom="-1" '+(!depth?'disabled':'')+' aria-label="'+tr('Alejar','Zoom out')+'">−</button><span>'+['1×','2×','4×'][depth]+'</span><button data-zoom="1" '+(depth===2?'disabled':'')+' aria-label="'+(depth?tr('Acercar','Zoom in'):tr('Acercar al periodo ','Zoom in on ')+noun(group))+'">+</button></div><button class="map-enlarge" data-room aria-label="'+tr('Expandir mapa','Expand map')+'">'+AtlasTouch.icon('expand')+'</button></div>'+
  '<div class="map-instruction">'+tr('Desliza para viajar. Separa dos dedos sobre un periodo para acercarte.','Swipe to travel. Spread two fingers over a period to zoom in.')+'</div>'+
  '<div class="map-scroll" tabindex="0" aria-label="'+tr('Eje cronológico horizontal','Horizontal time axis')+'"><div class="map-field" style="--cells:'+items.length+'"><div class="constellation" style="--n:'+Math.max(1,slice.length)+'">'+(slice.map(card).join('')||'<p class="desert">'+tr('El corpus aún no vincula una cerámica con este intervalo.','No ceramic entry in the corpus is dated to this interval yet.')+'</p>')+'</div><svg viewBox="0 0 1000 55" preserveAspectRatio="none" class="traces" aria-hidden="true">'+connectors+'</svg><div class="period-axis">'+band+'</div></div></div>'+
  (depth?phaseRow():'<div class="map-key">'+tr('Periodos generales de El Tajín · selecciona uno para ver sus subdivisiones','General periods of El Tajín · select one to see its subdivisions')+'</div>')+
  strip+'<div class="map-foot"><div><button data-back '+(!depth?'disabled':'')+'>'+tr('Vista general','Overview')+'</button>'+(depth?'<button data-near="-1" '+(era===0&&(!sub||depth===1)?'disabled':'')+'>'+tr('Anterior','Previous')+'</button><button data-near="1" '+(era===4&&(depth===1||sub===group.subs.length-1)?'disabled':'')+'>'+tr('Siguiente','Next')+'</button>':'')+'</div><div>'+ (seen.length>3?'<button data-deck="-1" '+(!deck?'disabled':'')+' aria-label="'+tr('Ramas anteriores','Previous branches')+'">‹</button><span>'+ (deck+1)+'–'+(deck+slice.length)+' / '+seen.length+'</span><button data-deck="1" '+(deck+3>=seen.length?'disabled':'')+' aria-label="'+tr('Más ramas','More branches')+'">›</button>':'')+'</div></div></section>'+
  '<details class="map-guide"><summary>'+tr('Periodos, fases y fechas: cómo leer el mapa','How to read periods, phases and dates')+'</summary><p>'+tr('El eje sigue la tabla regional de Pascual Soto (2013, p. 17). En ella, Cacahuatal es una fase local del Clásico temprano, Isla A corresponde al Clásico tardío e Isla B al Epiclásico. Otras regiones mesoamericanas usan límites diferentes.','The axis follows Pascual Soto’s regional table (2013, p. 17). Cacahuatal is a local Early Classic phase, Isla A belongs to the Late Classic and Isla B to the Epiclassic. Other Mesoamerican regions use different boundaries.')+'</p><p>'+tr('Los tramos se amplían para facilitar la lectura. Los extremos de cada rama marcan el intervalo publicado que cabe en la vista. Una asociación relativa conserva sus palabras originales y aparece sin rama numérica. El carbón fecha un contexto.','Segments expand for readability. Branch endpoints mark the published range within the visible window. Relative associations keep their original wording and have no numerical branch. Charcoal dates a context.')+'</p>'+src('PAS-2013',17)+' · <a href="folios/PAS-2013_cronologia_p17.pdf" target="_blank" rel="noopener">'+tr('Ver la tabla original','View the original table')+'</a></details>'+
  (evidence?'<details class="map-guide"><summary>'+tr('Evidencias de esta vista','Evidence in this view')+' ('+seen.length+')</summary><div class="evidence-list">'+evidence+'</div></details>':'');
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
 function drawer(t,r){
  const d=document.querySelector('.specimen-dialog'),im=t?figureFor(t):I[choice[r.id]];
  const rr=t?recordsFor(t):[r];const heading=t?t.denominación:dateName(r);
  d.querySelector('.drawer-content').innerHTML='<button class="sheet-grip" data-sheet aria-expanded="false" aria-label="'+tr('Expandir o contraer la ficha','Expand or collapse the sheet')+'"><i></i></button><div class="drawer-top"><span class="overline">'+tr('Cuaderno de campo','Field notes')+'</span><button data-close>'+tr('Cerrar','Close')+' ×</button></div><h2 id="specimen-title">'+esc(heading)+'</h2>'+
   (im?'<figure class="drawer-plate"><button class="open-lens" data-lens="'+im.id+'" aria-label="'+tr('Ampliar imagen','Enlarge image')+'"><img src="'+esc(im.archivo)+'" alt="'+esc(im.descripción)+'"><span>'+AtlasTouch.icon('expand')+' '+tr('Ampliar','Enlarge')+'</span></button><figcaption>'+esc(im.procedencia)+'</figcaption></figure>':'')+
   (!rr.length?'<p class="period-pill">'+tr('Por fechar · sin intervalo acreditado','Undated · no documented interval')+'</p>':'')+
   (t?'<p>'+esc(t.estado_iconográfico)+'</p>'+src(t.fuente,t.página):'')+
   rr.map(x=>'<div class="record-time"><b>'+esc(dating(x))+'</b><p>'+esc(x.fase)+' · '+esc(x.lugar)+'</p><p>'+esc(x.nota)+'</p>'+src(x.fuente,x.página)+' · '+link('fecha/'+x.id,tr('Registro cronológico','Dating record'))+'</div>').join('')+
   (!t?'<div class="rowlinks">'+chips(r.denominaciones,T,'ficha','denominación')+'</div>':'')+(im?'<details class="drawer-notes"><summary>'+tr('Escala, procedencia y créditos','Scale, origin and credits')+'</summary>'+table([[tr('Escala','Scale'),esc(im.escala)],[tr('Fuente','Source'),src(im.fuente,im.página)],[tr('Derechos','Rights'),esc(im.derechos)]])+link('imagen/'+im.id,tr('Ver figura original','View original figure'))+'</details>':'')+
   (t?link('ficha/'+t.id,tr('Ficha académica completa','Full scholarly record'),'btn'):'')+(en()?'<p class="meta">Scholarly records retain the original Spanish terminology.</p>':'');
  d.classList.remove('sheet-tall');d.showModal();document.body.classList.add('drawer-open');d.querySelector('[data-close]').focus();d.scrollTop=0;
 }
 function leave(){abort?.abort();observer?.disconnect();document.body.classList.remove('drawer-open','room-open','lens-open')}
 function mount(){
  leave();abort=new AbortController();const opts={signal:abort.signal};
  chart();wall();const root=document.querySelector('.explorer'),dlg=root.querySelector('.specimen-dialog');
  function refresh(selector){chart();if(selector)root.querySelector(selector)?.focus({preventScroll:true})}
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.band!==undefined){if(!depth){era=+d.band;sub=0;depth=1}else if(depth===1){sub=+d.band;depth=2}else{root.querySelector('.local-lane')?.scrollIntoView({block:'nearest'});return}deck=0;refresh('.period-axis button')}
   if(d.zoom){depth=Math.min(2,Math.max(0,depth+(+d.zoom)));deck=0;refresh('.zoom button:not(:disabled)')}
   if(b.hasAttribute('data-back')){depth=0;deck=0;refresh('.period-axis button')}
   if(d.near){const step=+d.near;if(depth===1){era+=step;sub=0}else{sub+=step;if(sub<0){era--;sub=eras[era].subs.length-1}else if(sub>=eras[era].subs.length){era++;sub=0}}deck=0;refresh('.period-axis button')}
   if(d.deck){deck+=3*(+d.deck);refresh('.map-foot button[data-deck]:not(:disabled)')}
   if(d.filter){filter=d.filter;wall();root.querySelector('[data-filter="'+filter+'"]').focus({preventScroll:true})}
   if(d.object||d.evidence){opener=b;drawer(T[d.object],D[d.evidence])}
   if(b.hasAttribute('data-close'))dlg.close();
  },opts);
  AtlasTouch.bind(root,opts,tr,({direction,index,clientX})=>{
   const old=depth;const next=Math.min(2,Math.max(0,depth+direction));if(next===depth)return;
   const parent=depth===2?sub:era;
   if(direction>0){if(depth===0){era=index;sub=0}else{sub=index}}
   depth=next;deck=0;chart();
   const sc=root.querySelector('.map-scroll'),bands=[...root.querySelectorAll('[data-band]')];
   const target=direction<0?bands[parent]:bands[old===0?sub:0];
   if(target){const b=target.getBoundingClientRect();sc.scrollLeft+=b.left+b.width/2-clientX}
  },eras.map(p=>({name:noun(p),color:p.c})),index=>{era=index;depth=1;sub=0;deck=0;chart()});
  root.querySelector('#wall-search').addEventListener('input',e=>{query=e.target.value;wall()},opts);
  dlg.addEventListener('close',()=>{document.body.classList.remove('drawer-open');opener?.focus({preventScroll:true})},opts);
  dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}},opts);
 }
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-wall')){if(location.hash!=='#coleccion'){location.hash='coleccion';return}document.querySelector('#wall')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('#wall')?.focus({preventScroll:true})}if(b.dataset.lang){lang=b.dataset.lang;try{localStorage.setItem('atlas-tour-lang',lang)}catch{}render(false);document.querySelector('[data-lang="'+lang+'"]').focus({preventScroll:true})}});
 return {html,mount,leave,chrome};
})();

'use strict';
const db=window.ATLAS, types=db.denominaciones, images=db.imágenes, sources=db.fuentes, dates=db.cronologías, lira=db.tipos_por_autor_2018.filas;
const byId=rows=>Object.fromEntries(rows.map(x=>[x.id,x])), T=byId(types), I=byId(images), F=byId(sources), L=byId(lira), D=byId(dates);
const app=document.querySelector('#app'), title='Atlas cerámico de El Tajín';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v??'').toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const link=(route,label,cls='')=>'<a class="'+cls+'" href="#'+esc(route)+'">'+esc(label)+'</a>';
const external=(u,label)=>/^https?:\/\//i.test(u||'')?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':'';
const src=(id,p)=>F[id]?link('fuente/'+id,F[id].autor+' ('+F[id].año+')'+(p!=null?', p. '+p:'')):esc(id);
const chips=(ids,map,route,key)=>(ids||[]).filter(id=>map[id]).map(id=>link(route+'/'+id,map[id][key]||id,'chip')).join(' ');
const thumb=a=>'mini/'+a.archivo.split('/').pop().replace(/\.[^.]+$/,'.webp');
const pic=(a,alt='')=>a?'<img loading="lazy" decoding="async" src="'+esc(thumb(a))+'" alt="'+esc(alt)+'">':'<span class="placeholder">Imagen pendiente</span>';
const table=items=>'<dl class="facts">'+items.filter(x=>x[1]!==null&&x[1]!==undefined&&x[1]!=='').map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+v+'</dd>').join('')+'</dl>';
function details(v){
 if(v==null||v==='')return 'Sin dato';
 if(Array.isArray(v))return v.map(details).join(' · ');
 if(typeof v==='object')return '<dl class="rec">'+Object.entries(v).map(([k,x])=>'<dt>'+esc(k.replaceAll('_',' '))+'</dt><dd>'+details(x)+'</dd>').join('')+'</dl>';
 if(I[v])return link('imagen/'+v,v);
 if(T[v])return link('ficha/'+v,v);
 if(F[v])return link('fuente/'+v,v);
 if(D[v])return link('fecha/'+v,v);
 return external(v,v)||esc(v);
}
const extra=(r,omit)=>{const obj=Object.fromEntries(Object.entries(r).filter(([k])=>!omit.includes(k)));return Object.keys(obj).length?'<details><summary>Datos adicionales del registro</summary>'+details(obj)+'</details>':''};
const intro=(eye,h,p)=>'<p class="eyebrow">'+esc(eye)+'</p><h2>'+esc(h)+'</h2>'+(p?'<p class="lead">'+esc(p)+'</p>':'');
const plainCard=(route,label,small,a,note='')=>'<a class="card" href="#'+esc(route)+'"><div class="thumb">'+pic(a)+'</div><div class="cardcopy"><small>'+esc(small)+'</small><strong>'+esc(label)+'</strong>'+(note?'<span class="meta">'+esc(note)+'</span>':'')+'</div></a>';
const gallery=ids=>'<div class="cards">'+[...new Set(ids||[])].filter(id=>I[id]).map(id=>imageCard(I[id])).join('')+'</div>';
const imageCard=a=>plainCard('imagen/'+a.id,a.descripción,a.id+' · '+a.fuente,a);
const shortTitle={'DAT-001':'Florecimiento de El Tajín','DAT-004':'Vasos, figurillas y candeleros','DAT-005':'Protoclásico','DAT-PAS06-111':'Cuello de vasija Rivera Rojo','DAT-PAS06-112':'Reconstrucción de vasija Rivera Rojo','DAT-PAS06-113':'Fragmentos Tajín Utility','DAT-PAS06-291':'Ortiz Utilitario','DAT-003':'Carbón asociado a cerámica','DAT-002':'Cerámicas de circulación regional','DAT-006':'Subtipo Elaborado','DAT-007':'Subtipo Pulido'};
const times=r=>r.inicio_dc!=null?r.inicio_dc+'–'+r.fin_dc+' d. C.':r.id==='DAT-003'?'460 ± 40 d. C. · muestra de carbón':r.fase;
const kind=r=>r.id==='DAT-001'?'site':r.id==='DAT-005'?'region':'piece';
const meaning={'DAT-001':'Lira López sitúa en este intervalo el florecimiento y abandono de El Tajín. La fecha se refiere a la ciudad.','DAT-005':'Pascual Soto usa este intervalo para situar el Protoclásico en la costa del Golfo. Sirve de referencia para leer el resto de la secuencia.','DAT-003':'El carbón de Morgadal Grande aporta una fecha al contexto en el que apareció la cerámica.','DAT-PAS06-111':'Un fragmento del cuello permite reconocer la parte superior de una vasija. Pascual Soto lo sitúa en la fase Cacahuatal de Morgadal Grande.','DAT-PAS06-113':'Estos fragmentos proceden de Morgadal Grande. Su clasificación lleva el nombre Tajín Utility, que por sí solo no indica el lugar del hallazgo.','DAT-PAS06-112':'El dibujo reconstructivo muestra la silueta de una vasija de Morgadal Grande. El intervalo publicado abarca dos fases locales.','DAT-PAS06-291':'Los fragmentos de Morgadal Grande documentan la cerámica Ortiz Utilitario en la fase Isla B.','DAT-004':'Los ejemplares de Cerro Grande y Morgadal Grande permiten comparar distintas formas cerámicas de la fase Cacahuatal.'};
function datePanel(r,full=false){
 const figs=r.imágenes||[], ids=r.denominaciones||[];
 const preview=!full && I[figs[0]];
 const visual=preview?'<a class="date-preview" href="#imagen/'+preview.id+'"><img src="'+esc(thumb(preview))+'" alt="'+esc(preview.descripción)+'"><span>Ver figura '+esc(preview.figura)+'</span></a>':'';
 return '<article class="panel">'+visual+'<div class="dates">'+esc(times(r))+'</div><h3>'+esc(shortTitle[r.id]||r.fase)+'</h3><p>'+esc(meaning[r.id]||r.nota)+'</p>'+table([['Lugar',esc(r.lugar)],['Fase',esc(r.fase)],['Fuente',src(r.fuente,r.página)]])+'<div class="rowlinks">'+chips(ids,T,'ficha','denominación')+'</div>'+(full?'<p>'+esc(r.alcance)+'</p><p>'+esc(r.nota)+'</p>'+gallery(figs):link('fecha/'+r.id,'Ver evidencia y fichas relacionadas','subtle'))+'</article>';
}
let scope='todo', selected='DAT-PAS06-111';
function timeline(){
 const all=dates.filter(r=>scope==='todo'||(scope==='local'?r.lugar==='El Tajín':r.lugar!=='El Tajín'));
 const absolute=all.filter(r=>r.inicio_dc!=null).sort((a,b)=>a.inicio_dc-b.inicio_dc||a.fin_dc-b.fin_dc),other=all.filter(r=>r.inicio_dc==null);
 if(!absolute.some(x=>x.id===selected))selected=absolute[0]?.id;
 return intro('Explorar el tiempo','Línea del tiempo','Selecciona una franja para descubrir qué se fechó, dónde se encontró y quién lo publicó.')+'<div class="tabs" aria-label="Filtrar cronología">'+[['todo','Todos los lugares'],['local','El Tajín'],['regional','Contextos regionales']].map(([id,s])=>'<button class="pill" data-scope="'+id+'" aria-pressed="'+(scope===id)+'">'+s+'</button>').join('')+'</div><div class="legend"><span><b style="background:var(--clay)"></b>Ejemplares ilustrados</span><span><b style="background:var(--dark)"></b>Historia del sitio</span><span><b style="background:var(--blue)"></b>Periodo regional</span></div><div class="board"><div class="scroll" tabindex="0" role="region" aria-label="Escala cronológica, desplazamiento horizontal"><div class="timeline"><div class="axis"><span>Años d. C.</span><div class="ticks">'+[0,200,400,600,800,1000,1200].map(x=>'<span>'+x+'</span>').join('')+'</div></div>'+absolute.map(r=>'<button class="chartrow '+(selected===r.id?'sel':'')+'" aria-pressed="'+(selected===r.id)+'" data-date="'+r.id+'" aria-label="'+esc(shortTitle[r.id]+', '+times(r))+'"><span class="chartlabel">'+esc(shortTitle[r.id])+'</span><span class="track"><span class="bar '+kind(r)+'" style="left:'+r.inicio_dc/12+'%;width:'+(r.fin_dc-r.inicio_dc)/12+'%"></span></span></button>').join('')+'</div></div><div id="selection" aria-live="polite">'+(selected?datePanel(D[selected]):'')+'</div></div>'+(other.length?'<h3 class="sectionhead">Fases y fechas de contexto</h3><p class="quiet">Estas fuentes indican una fase sin límites numéricos o la fecha de una muestra asociada.</p><div class="relativegrid">'+other.map(r=>'<article class="relative"><div class="dates">'+esc(times(r))+'</div><h3>'+link('fecha/'+r.id,shortTitle[r.id])+'</h3><p>'+esc(r.lugar)+'</p>'+src(r.fuente,r.página)+'</article>').join('')+'</div>':'')+'<aside class="notice"><strong>¿Y las cerámicas sin fecha?</strong> Puedes explorarlas en el '+link('catalogo/sin-fecha','catálogo de entradas sin fecha')+'. Cada ficha conserva el alcance de la evidencia publicada.</aside>';
}
const state={catalogo:{q:'',group:'todo',status:'todo',range:'todo',dating:'todo'},imagenes:{q:'',group:'todo'},fuentes:{q:''},lira:{q:'',status:'todo'}};
const selector=(key,label,values,value)=>'<label>'+label+'<select data-field="'+key+'">'+values.map(([id,name])=>'<option value="'+esc(id)+'" '+(value===id?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>';
const term=(r,q)=>norm(r).includes(norm(q)), searchBox=s=>'<label>Buscar<input type="search" data-field="q" placeholder="Nombre, lugar o autor" value="'+esc(s.q)+'"></label>';
const sourceOptions=[['todo','Todas las fuentes'],...sources.map(f=>[f.id,f.autor+' · '+f.año+' · '+f.id])];
const statusOpts=[['todo','Todos los registros'],['si','Con imagen'],['no','Imagen pendiente']];
function listPage(mode){
 const s=state[mode], cat=mode==='catalogo', li=mode==='lira', im=mode==='imagenes';
 const copy=cat?['Clasificación cerámica','Catálogo de cerámica','Las 55 denominaciones reúnen tipos, variedades, formas y comparaciones regionales. Abre una ficha para conocer su evidencia.']:li?['Clasificación por autor','Los 32 tipos de Lira López','Cuadro 1 de 2018, página 260. La procedencia junto a cada imagen identifica el lugar del ejemplar utilizado.']:im?['Banco documental','Imágenes arqueológicas','Fotografías, dibujos y perfiles. Abre una imagen para ampliarla y consultar su escala, procedencia y crédito.']:['Consulta académica','Fuentes y bibliografía','Consulta las publicaciones, el estado de cada documento y sus registros vinculados.'];
 return intro(...copy)+(cat||li?'<div class="tabs">'+link('catalogo','Inventario histórico',cat?'btn':'pill')+link('lira','Lira López · 2018',li?'btn':'pill')+'</div>':'')+'<div class="filters">'+searchBox(s)+(cat||im?selector('group','Fuente documental',sourceOptions.filter(([id])=>id==='todo'||(cat?types:images).some(x=>x.fuente===id)),s.group):'')+(cat?selector('range','Rango',[['todo','Todos los rangos'],...[...new Set(types.map(x=>x.rango))].sort().map(x=>[x,x])],s.range):'')+(cat?selector('dating','Cronología',[['todo','Con y sin cronología'],['si','Con fecha o fase'],['no','Sin fecha vinculada']],s.dating):'')+(cat||li?selector('status','Cobertura visual',statusOpts,s.status):'')+'<button class="smallbtn" data-clear>Limpiar filtros</button></div><div id="results"></div>';
}
function updateResults(mode){
 const s=state[mode],cat=mode==='catalogo',li=mode==='lira',im=mode==='imagenes';
 const rows=(cat?types:li?lira:im?images:sources).filter(r=>{
  if(s.group&&s.group!=='todo'&&s.group!==r.fuente)return false;
  if(cat&&s.range!=='todo'&&s.range!==r.rango)return false;
  if(cat&&s.dating!=='todo'){
   const dated=dates.some(d=>d.denominaciones?.includes(r.id)||r.cronologías?.includes(d.id));
   if(dated!==(s.dating==='si'))return false;
  }
  const has=li?Boolean(r.ejemplo):Boolean(r.imágenes_extraídas?.length);
  if(s.status&&s.status!=='todo'&&has!==(s.status==='si'))return false;
  return term([r.id,r.denominación,r.nombre,r.descripción,r.título,r.autor,r.año,r.rango,r.clave,r.ámbito,r.contexto,r.procedencia,r.procedencia_del_ejemplo,F[r.fuente]?.autor,r.fuente].join(' '),s.q);
 });
 const content=rows.map(r=>cat?plainCard('ficha/'+r.id,r.denominación,r.rango+' · '+r.id,I[r.imágenes_extraídas[0]],F[r.fuente]?.autor):li?plainCard('tipo/'+r.id,r.nombre,'Clave '+r.clave,I[r.ejemplo],r.ejemplo?'Ejemplo documentado':'Ejemplo pendiente'):im?imageCard(r):'<article class="source"><p class="eyebrow">'+esc(r.id)+' · '+esc(r.año)+'</p><h3>'+link('fuente/'+r.id,r.título)+'</h3><p>'+esc(r.autor)+'</p></article>').join('');
 document.querySelector('#results').innerHTML='<p class="count" role="status">'+rows.length+' '+(rows.length===1?'registro':'registros')+'</p>'+(rows.length?'<div class="'+(mode==='fuentes'?'':'cards')+'">'+content+'</div>':'<p>Prueba con otro nombre, lugar o autor, o limpia los filtros.</p>');
}
function typePage(r){
 const chron=dates.filter(d=>d.denominaciones?.includes(r.id)||r.cronologías?.includes(d.id));
 const rel=db.relaciones.filter(x=>x.origen===r.id||x.destino===r.id);
 const ids=r.imágenes_extraídas||[];
 return link('catalogo','Volver al catálogo','back')+intro(r.rango+' · '+r.id,r.denominación,r.ámbito)+table([['Clasificación',esc(r.grupo)],['Contexto',esc(r.contexto)],['Fuente',src(r.fuente,r.página)],['Evidencia',esc(r.estado_iconográfico)]])+
 '<h3 class="sectionhead">Cronología documentada</h3>'+(chron.length?chron.map(x=>'<p>'+link('fecha/'+x.id,times(x))+' · '+esc(x.lugar)+' · '+src(x.fuente,x.página)+'</p>').join(''):'<p>El corpus aún no vincula esta denominación con una fecha o fase específica.</p>')+
 '<h3 class="sectionhead">Ejemplos ilustrados</h3>'+(ids.length?gallery(ids):'<p>Imagen pendiente de identificación documental.</p>')+
 (rel.length?'<h3 class="sectionhead">Relaciones entre clasificaciones</h3>'+rel.map(x=>{const dest=x.origen===r.id?x.destino:x.origen;return '<article class="relative"><strong>'+esc(x.relación)+'</strong> · '+(T[dest]?link('ficha/'+dest,T[dest].denominación):esc(dest))+'<p>'+esc(x.nota)+'</p>'+src(x.fuente,x.página)+'</article>'}).join(''):'')+
 extra(r,['id','denominación','rango','ámbito','grupo','contexto','fuente','página','estado_iconográfico','imágenes_extraídas','cronologías']);
}
function liraPage(r){
 return link('lira','Volver al cuadro de Lira López','back')+intro('Lira López · clave '+r.clave,r.nombre,'Clasificación publicada en 2018.')+table([['Fuente',src('LIR-PET',260)],['Cuadro','1'],['Procedencia del ejemplo',esc(r.procedencia_del_ejemplo)]])+
 (r.nota?'<p>'+esc(r.nota)+'</p>':'')+(I[r.ejemplo]?gallery([r.ejemplo]):'<p class="notice">La identificación de un ejemplar ilustrado sigue pendiente para esta clave.</p>')+
 extra(r,['id','nombre','clave','ejemplo','procedencia_del_ejemplo','nota']);
}
function imagePage(r){
 const files=[r,...r.archivos_complementarios||[]];
 return link('imagenes','Volver al banco de imágenes','back')+intro('Registro iconográfico · '+r.id,r.descripción,r.procedencia)+
 files.map((a,i)=>'<figure class="art"><a href="'+esc(a.archivo)+'" target="_blank" rel="noopener"><img src="'+esc(a.archivo)+'" alt="'+esc(a.contenido||r.descripción)+(i?' · vista complementaria '+i:'')+'"></a><figcaption>'+esc(a.contenido||(i?'Vista complementaria '+i:'Ejemplar publicado'))+' · '+esc(a.ancho_px)+' × '+esc(a.alto_px)+' px · <a href="'+esc(a.archivo)+'" target="_blank" rel="noopener">Abrir a resolución original</a></figcaption></figure>').join('')+
 table([['Fuente',src(r.fuente,r.página)],['Figura o lámina',esc(r.figura)],['Escala',esc(r.escala)],['Procedencia',esc(r.procedencia)],['Crédito',esc(r.crédito)],['Derechos',esc(r.derechos)],['Nota',esc(r.nota)]])+
 '<div class="rowlinks">'+chips([...new Set([...(r.denominaciones||[]),...types.filter(t=>t.imágenes_extraídas.includes(r.id)).map(t=>t.id)])],T,'ficha','denominación')+'</div>'+
 extra(r,['id','archivo','archivos_complementarios','denominaciones','fuente','página','figura','escala','procedencia','crédito','derechos','nota','descripción']);
}
const localDocs={'PAS-2006':['folios/PAS-2006_folios_cotejados.pdf','Consultar los folios cotejados'],'LIR-1990':['folios/LIR-1990_indice.pdf','Consultar el índice digitalizado']};
function sourcePage(f){
 const tt=types.filter(x=>x.fuente===f.id),ii=images.filter(x=>x.fuente===f.id),dd=dates.filter(x=>x.fuente===f.id),local=localDocs[f.id];
 return link('fuentes','Volver a las fuentes','back')+intro(f.id+' · '+f.año,f.título,f.autor)+table([['Documento',esc(f.estado)],['Nota',esc(f.nota)],['Derechos',esc(f.derechos)]])+
 '<div class="rowlinks">'+[external(f.url,'Consultar fuente'),f.pdf!==f.url?external(f.pdf,'PDF del editor'):null,local?'<a href="'+local[0]+'" target="_blank" rel="noopener">'+local[1]+'</a>':'',external(f.licencia_url,'Ver licencia')].filter(Boolean).join(' ')+'</div>'+
 (tt.length?'<h3 class="sectionhead">Denominaciones</h3><div class="rowlinks">'+chips(tt.map(x=>x.id),T,'ficha','denominación')+'</div>':'')+
 (dd.length?'<h3 class="sectionhead">Fechas y fases</h3>'+dd.map(x=>'<p>'+link('fecha/'+x.id,times(x)+' · '+shortTitle[x.id])+'</p>').join(''):'')+
 (ii.length?'<h3 class="sectionhead">Imágenes de esta fuente</h3>'+gallery(ii.map(x=>x.id)):'')+
 extra(f,['id','año','título','autor','estado','nota','url','pdf','licencia_url','derechos','archivo_pdf','sha256_pdf']);
}
function method(){
 return intro('Guía de lectura','Cómo leer el Atlas','Puedes empezar por una fecha, por la forma de una vasija o por el trabajo de un autor.')+
 '<div class="method"><section><h3>Una pieza, dos preguntas</h3><p>¿Qué ves y dónde apareció? El dibujo de Bandas Ásperas permite observar la decoración de la superficie. En la ficha puedes consultar la escala y hasta qué punto conocemos el lugar del hallazgo.</p>'+link('imagen/IMG-026','Observar Bandas Ásperas')+'</section>'+
 '<section><h3>Qué significa una franja</h3><p>Su posición y longitud indican el intervalo que publicó un autor. Un intervalo puede fechar un ejemplar, una fase regional o un episodio de la historia del sitio. Los colores y la ficha de cada franja distinguen estos usos. Las fases sin extremos en años se leen debajo del eje.</p>'+link('cronologia','Explorar las fechas')+'</section>'+
 '<section><h3>Cómo se cuentan las cerámicas</h3><p>El inventario histórico reúne 55 denominaciones. Hay 31 con el rango de tipo y 29 de ellas cuentan con imagen. Al incluir variedades, formas y referencias regionales, 50 denominaciones tienen un ejemplo. El cuadro independiente de Lira López de 2018 tiene 32 tipos y 28 ejemplos identificados. Una figura puede ilustrar varias entradas.</p>'+link('lira','Consultar el cuadro de 2018')+'</section>'+
 '<section><h3>Pequeño glosario</h3>'+table([['Tipo','Categoría con la que un autor agrupa cerámicas que comparten rasgos.'],['Variedad','División que distingue diferencias dentro de un tipo.'],['Engobe','Capa de arcilla fina aplicada a la superficie de una pieza.'],['Pasta','Material que forma el cuerpo de la vasija.'],['Perfil','Dibujo de la sección y el contorno de un recipiente.'],['Procedencia','Lugar y, cuando se conoce, contexto arqueológico donde apareció la pieza.'],['Fase','Periodo definido por un investigador para una secuencia local o regional.']])+'</section>'+
 '<section><h3>Reutilizar y citar</h3><p>Los identificadores enlazan las fichas, imágenes, cronologías y fuentes. Para citar una figura, conserva autor, obra, página, figura, procedencia y escala. Cada registro indica las condiciones conocidas de reproducción.</p><a class="btn" download="Atlas_El_Tajin_corpus.json" href="corpus.json">Descargar datos del corpus</a></section></div>';
}
const views={ficha:[T,typePage],tipo:[L,liraPage],imagen:[I,imagePage],fuente:[F,sourcePage],fecha:[D,r=>link('cronologia','Volver a la línea del tiempo','back')+intro('Evidencia cronológica',r.fase,'')+datePanel(r,true)]};
let current='inicio';
function render(move=true){
 const [route,id]=(location.hash.slice(1)||'inicio').split('/');current=route; if(route==='catalogo'&&id==='sin-fecha'){Object.assign(state.catalogo,{q:'',range:'todo',status:'todo',group:'todo',dating:'no'})}
 document.querySelector('#portada').hidden=route!=='inicio';
 const info=views[route], record=info?.[0][id];
 let body=route==='inicio'||route==='cronologia'?timeline():state[route]?listPage(route):route==='metodo'?method():record?info[1](record):intro('Consulta','Ficha no encontrada','Revisa el identificador o vuelve al catálogo.')+link('catalogo','Abrir catálogo');
 app.innerHTML='<section class="page '+(info?'detail':'')+'">'+body+'</section>';
 if(state[route])updateResults(route);
 const group=({inicio:'cronologia',fecha:'cronologia',ficha:'catalogo',tipo:'catalogo',lira:'catalogo',imagen:'imagenes',fuente:'fuentes'})[route]||route;
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+group)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=route==='inicio'?title:(record?.denominación||record?.descripción||record?.nombre||record?.título||app.querySelector('h2')?.textContent||'Ficha')+' · '+title;
 if(move){window.scrollTo(0,0);document.querySelector('main').focus({preventScroll:true})}
}
app.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.dataset.scope){scope=el.dataset.scope;render(false);app.querySelector('[data-scope="'+scope+'"]').focus({preventScroll:true})}
 if(el.dataset.date){selected=el.dataset.date;app.querySelectorAll('[data-date]').forEach(b=>{const yes=b.dataset.date===selected;b.classList.toggle('sel',yes);b.setAttribute('aria-pressed',String(yes))});document.querySelector('#selection').innerHTML=datePanel(D[selected])}
 if(el.hasAttribute('data-clear')){for(const k of Object.keys(state[current]))state[current][k]=k==='q'?'':'todo';render(false);app.querySelector('input').focus({preventScroll:true})}
});
function filter(e){const k=e.target.dataset.field;if(k&&state[current]){state[current][k]=e.target.value;updateResults(current)}}
app.addEventListener('input',filter);app.addEventListener('change',filter);
window.addEventListener('hashchange',()=>render());render(false);

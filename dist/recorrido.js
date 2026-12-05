'use strict';
const Recorrido=(()=>{
 const entry=(date,types=[],image=null,label=null)=>({date,types,image,label});
 const years=[
  {name:'Protoclásico · Tecolutla a Cacahuatal',hue:'arcilla',span:'Desde 0 d. C.',items:[entry('DAT-PAS06-112',['HER-RIV','HER-TOT'],'IMG-211','Rivera Rojo Utilitario'),entry('DAT-005',[],null,'Protoclásico · Costa del Golfo')]},
  {name:'Cacahuatal',hue:'jade',span:'350–600 d. C.',items:[entry('DAT-004',['PAS-VAS'],'IMG-020'),entry('DAT-004',['PAS-CAN'],'IMG-021'),entry('DAT-004',['PAS-FIG'],'IMG-019'),entry('DAT-PAS06-111',['HER-RIV','HER-TOT'],'IMG-208','Cuello de vasija Totonoxtle'),entry('DAT-003',['PAS-VAL','PAS-SRO'],'IMG-031','Valenzuela Pulido · Santa Rosa')]},
  {name:'Cacahuatal a Isla A',hue:'indigo',span:'350–900 d. C.',items:[entry('DAT-PAS06-113',['WIL-TAJ'],'IMG-209')]},
  {name:'Clásico tardío a Posclásico temprano',hue:'oro',span:'800–1150 d. C.',items:[entry('DAT-001',[],null,'Florecimiento de El Tajín')]},
  {name:'Isla B',hue:'arcilla',span:'900–1100 d. C.',items:[entry('DAT-PAS06-291',['HER-ORT'],'IMG-210')]}
 ];
 const relative=[
  {name:'Clásico medio o temprano',hue:'jade',span:'Fase relativa · El Tajín',items:[entry('DAT-007',['KRO-PUL'],'IMG-040')]},
  {name:'Clásico tardío',hue:'arcilla',span:'Fase relativa · El Tajín',items:[entry('DAT-006',['KRO-ELA'],'IMG-038')]},
  {name:'Posclásico temprano',hue:'oro',span:'Asociación regional',items:[entry('DAT-002',['LAR-5c'],'IMG-195'),entry('DAT-002',['LAR-5g'],'IMG-199'),entry('DAT-002',['LAR-5d'],'IMG-196')]}
 ];
 const themes={arcilla:['#a2492c','#f2d4bd'],jade:['#28604e','#cbe2d7'],indigo:['#465682','#dbe0ef'],oro:['#78591b','#efdfb4']};
 const offsets={years:0,relative:0};
 let mode='years', observer,resize,abort,previous,frame;
 const groups=()=>mode==='years'?years:relative;
 const titleFor=a=>a.label||T[a.types[0]].denominación;
 const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
 function branch(a,i,j){
  const r=D[a.date],im=I[a.image];
  const picHtml=im?'<span class="specimen-thumb"><img src="'+esc(thumb(im))+'" alt=""></span>':'<span class="context-icon" aria-hidden="true">◎</span>';
  const caption=a.date==='DAT-PAS06-112'?'0–600 d. C. · Totonoxtle':a.date==='DAT-005'?'Periodo regional · 0–350 d. C.':a.date==='DAT-003'?'Contexto · 460 ± 40 d. C.':!im?'Historia del sitio':a.types.length>1&&a.types.includes('HER-TOT')?'Variedad Totonoxtle':T[a.types[0]]?.rango||r.alcance;
  return '<div class="shoot '+(j%2?'low':'high')+'"><button class="branch-card" data-piece="'+i+'-'+j+'" aria-haspopup="dialog">'+picHtml+'<span class="branch-text"><small>'+esc(caption)+'</small><strong>'+esc(titleFor(a))+'</strong></span><b class="expand-sign" aria-hidden="true">+</b></button><i class="twig" aria-hidden="true"></i></div>';
 }
 function station(g,i){
  let cols='';
  for(let j=0;j<g.items.length;j+=2)cols+='<div class="shoot-pair">'+branch(g.items[j],i,j)+(g.items[j+1]?branch(g.items[j+1],i,j+1):'')+'</div>';
  return '<section class="station" data-station="'+i+'" style="--tone:'+themes[g.hue][0]+';--wash:'+themes[g.hue][1]+'"><div class="station-title"><b>'+esc(g.span)+'</b><h3>'+esc(g.name)+'</h3></div><div class="branch-field">'+cols+'</div></section>';
 }
 function html(){
  const list=groups();
  return '<div class="journey"><div class="journey-heading"><div><p class="overline"><i></i> Recorrido interactivo</p><h2>Línea del tiempo</h2></div><div class="switch" role="group" aria-label="Secuencia cronológica">'+[['years','Intervalos fechados'],['relative','Fases relativas']].map(([id,s])=>'<button data-mode="'+id+'" aria-pressed="'+(mode===id)+'">'+s+'</button>').join('')+'</div></div>'+
  '<p class="tour-intro">Avanza por los periodos y toca las ramas para descubrir cada cerámica.</p>'+
  '<div class="ribbon-shell"><div class="ribbon-scroll" tabindex="0" aria-label="Línea horizontal. Usa las teclas de dirección para avanzar por el recorrido."><div class="ribbon">'+list.map(station).join('')+'</div></div></div>'+
  '<div class="tour-transport"><div class="where"><span class="live-dot"></span><span id="tour-place" aria-live="polite"></span></div><label class="scrub-label">Posición del recorrido<input aria-label="Desplazarse por la línea del tiempo" type="range" class="scrub" min="0" max="1000" value="0"></label><div class="travel-buttons"><button data-step="-1">Anterior</button><button data-step="1">Avanzar</button></div></div>'+
  '<details class="tour-help"><summary>Cómo interpretar los periodos</summary><p>La distancia entre ramas deja espacio para las imágenes. Lee los años indicados para comparar duraciones. Las secuencias de autores y localidades distintas pueden solaparse. El marco regional del Protoclásico (0–350 d. C.) y la muestra de carbón (460 ± 40 d. C.) tienen fichas propias. En «Fases relativas» se muestran asociaciones sin límites numéricos publicados en el corpus.</p></details>'+
  '<aside class="catalog-banner"><span class="banner-symbol" aria-hidden="true"></span><div><h3>El catálogo de cerámica</h3><p>Explora las 55 denominaciones, incluidas las '+link('catalogo/sin-fecha','41 sin fecha vinculada')+'.</p></div>'+link('catalogo','Abrir el catálogo','btn')+'</aside>'+
  '<dialog class="specimen-dialog" aria-labelledby="specimen-title"><div class="drawer-content"></div></dialog></div>';
 }
 function leave(){
  observer?.disconnect();resize?.disconnect();abort?.abort();cancelAnimationFrame(frame);
  document.body.classList.remove('drawer-open');
 }
 function mount(){
  leave();abort=new AbortController();
  const opts={signal:abort.signal},root=document.querySelector('.journey'),sc=root.querySelector('.ribbon-scroll'),stations=[...root.querySelectorAll('.station')],scrub=root.querySelector('.scrub'),dialog=root.querySelector('dialog');
  const max=()=>Math.max(0,sc.scrollWidth-sc.clientWidth);
  function update(){
   const x=sc.scrollLeft, m=max();let idx=0;
   const pos=sc.getBoundingClientRect().left;
   stations.forEach((s,i)=>{if(s.getBoundingClientRect().left-pos<=Math.min(105,sc.clientWidth*.2))idx=i});
   if(m>0&&x>=m-2)idx=stations.length-1;
   offsets[mode]=x;scrub.value=m?Math.round(x*1000/m):0;scrub.disabled=m<2;scrub.style.setProperty('--travel',scrub.value/10+'%');
   const status=(idx+1)+' / '+stations.length+' · '+groups()[idx].name;
   if(root.querySelector('#tour-place').textContent!==status)root.querySelector('#tour-place').textContent=status;
   scrub.setAttribute('aria-valuetext',status);
   root.querySelector('[data-step="-1"]').disabled=x<2;root.querySelector('[data-step="1"]').disabled=x>=m-2;
  }
  function go(delta){
   // On a narrow display, visit every pair of branches, including long phases.
   const x=sc.scrollLeft, origin=sc.getBoundingClientRect().left;
   const stops=[0,...[...sc.querySelectorAll('.shoot-pair')].map(el=>Math.max(0,Math.min(max(),x+el.getBoundingClientRect().left-origin-18))),max()].sort((a,b)=>a-b);
   const target=delta>0?stops.find(k=>k>x+4):stops.filter(k=>k<x-4).pop();
   sc.scrollTo({left:target??(delta>0?max():0),behavior:motion()});
  }
  observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target)}},{root:sc,threshold:.18});
  root.querySelectorAll('.shoot').forEach(el=>observer.observe(el));
  resize=new ResizeObserver(update);resize.observe(sc);
  sc.addEventListener('scroll',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)},{...opts,passive:true});
  sc.addEventListener('keydown',e=>{if(e.target!==sc)return;const actions={ArrowRight:()=>go(1),ArrowLeft:()=>go(-1),Home:()=>sc.scrollTo({left:0,behavior:motion()}),End:()=>sc.scrollTo({left:max(),behavior:motion()})};if(actions[e.key]){e.preventDefault();actions[e.key]()}},opts);
  let drag;
  sc.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button'))return;drag={x:e.clientX,left:sc.scrollLeft};sc.setPointerCapture(e.pointerId);sc.classList.add('grabbing')},opts);
  sc.addEventListener('pointermove',e=>{if(drag)sc.scrollLeft=drag.left+drag.x-e.clientX},opts);
  sc.addEventListener('lostpointercapture',()=>{drag=null;sc.classList.remove('grabbing')},opts);
  scrub.addEventListener('input',()=>{sc.scrollLeft=max()*Number(scrub.value)/1000;update()},opts);
  root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.mode){if(b.dataset.mode===mode)return;mode=b.dataset.mode;render(false);document.querySelector('[data-mode="'+mode+'"]').focus({preventScroll:true})}
   if(b.dataset.step)go(Number(b.dataset.step));
   if(b.dataset.piece){const [i,j]=b.dataset.piece.split('-').map(Number);previous=b;show(groups()[i].items[j],dialog);dialog.showModal();document.body.classList.add('drawer-open');dialog.querySelector('[data-close]').focus({preventScroll:true})}
   if(b.hasAttribute('data-close'))dialog.close();
  },opts);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}},opts);
  dialog.addEventListener('close',()=>{document.body.classList.remove('drawer-open');previous?.focus({preventScroll:true})},opts);
  sc.scrollLeft=offsets[mode];update();
 }
 function show(a,dialog){
  const r=D[a.date],img=I[a.image],ex=a.types.map(id=>T[id]).filter(Boolean);
  const visual=img?'<figure class="drawer-plate"><a href="#imagen/'+img.id+'"><img src="'+esc(img.archivo)+'" alt="'+esc(img.descripción)+'"></a><figcaption>'+esc(img.descripción)+'</figcaption></figure>':'';
  dialog.querySelector('.drawer-content').innerHTML='<div class="drawer-top"><span class="overline">'+(img?'Ficha de cerámica':'Ficha de contexto')+'</span><button data-close>Cerrar ×</button></div>'+
   '<h2 id="specimen-title">'+esc(titleFor(a))+'</h2><p class="period-pill">'+esc(times(r))+'</p>'+visual+
   '<p class="drawer-lead">'+esc(meaning[r.id]||r.nota)+'</p>'+table([['Fase',esc(r.fase)],['Lugar',esc(r.lugar)],['Fuente de la fecha',src(r.fuente,r.página)]])+
   (img?'<details class="drawer-notes"><summary>Procedencia, escala y créditos</summary>'+table([['Procedencia del ejemplar',esc(img.procedencia)],['Escala',esc(img.escala)],['Publicación',src(img.fuente,img.página)],['Figura',esc(img.figura)],['Derechos',esc(img.derechos)]])+link('imagen/'+img.id,'Consultar la imagen original')+'</details>':'')+
   (ex.length?'<div class="drawer-related"><strong>En el catálogo</strong><div class="rowlinks">'+chips(a.types,T,'ficha','denominación')+'</div></div>':'')+link('fecha/'+r.id,'Abrir el registro cronológico','btn');
  dialog.scrollTop=0;
 }
 return {html,mount,leave};
})();

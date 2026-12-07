'use strict';
function ContinuousTimeline(root, options){
 const {eras,noun,tr,span,recordsFor,figureFor,relativeEra,phaseRanges,camera,guide,signal}=options;
 const map=root.querySelector('#map-area'), on={signal};
 const bound=(n,min,max)=>Math.min(max,Math.max(min,n));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const ratio=(a,b,s)=>bound((s-a)/(b-a),0,1);
 function unfoldPrint(node,progress){
  const fold=ratio(.55,1,progress);
  const open=fold*fold*(3-2*fold);
  node.style.setProperty('--unfold',open);
  node.style.setProperty('--caption',ratio(.72,.98,progress));
  node.style.pointerEvents=open>.2?'auto':'none';
  return open;
 }
 const undated=types.filter(t=>!recordsFor(t).length).sort((a,b)=>a.denominación.localeCompare(b.denominación,'es'));
 const name=t=>esc(t.denominación);
 const markup=(msg,eng)=>esc(tr(msg,eng));
 const labelYear=(year)=>{if(year<=eras[0].a)return 0;if(year>=eras.at(-1).b)return eras.length;const i=eras.findIndex(e=>year<e.b);return i+(year-eras[i].a)/(eras[i].b-eras[i].a)};
 // For relative evidence the attachment identifies a named period, with no year coordinate.
 const branchRecords=dates.filter(r=>r.denominaciones.length);
 const photoByRecord={'DAT-PAS06-111':'IMG-208','DAT-PAS06-112':'IMG-211','DAT-PAS06-113':'IMG-209','DAT-PAS06-291':'IMG-210','DAT-003':'IMG-031'};
 const regionalImages={'LAR-5c':'IMG-195','LAR-5d':'IMG-196','LAR-5g':'IMG-199'};
 const clusters=branchRecords.map(r=>{
  const interval=r.inicio_dc!=null?[labelYear(r.inicio_dc),labelYear(r.fin_dc)]:null;
  const period=interval?Math.floor(interval[0]):r.id==='DAT-003'?2:relativeEra[r.id];
  const phase=r.id==='DAT-003'?'Cacahuatal':r.id==='DAT-002'?'El Cristo':r.id==='DAT-006'?'Isla A':null;
  const section=phase&&eras[period].subs.find(s=>s.phases.includes(phase));
  const origin=interval?(interval[0]+interval[1])/2:section?labelYear((section.a+section.b)/2):period+.5;
  return {r,interval,period,origin};
 }).sort((a,b)=>a.period-b.period||a.origin-b.origin||a.r.id.localeCompare(b.r.id));
 const leaves=[];
 for(const c of clusters)for(const id of c.r.denominaciones){
  const t=T[id],image=I[photoByRecord[c.r.id]||regionalImages[id]]||figureFor(t);
  const shared=image&&leaves.find(l=>l.c===c&&l.image?.id===image.id);
  if(shared)shared.entries.push(t);else leaves.push({c,entries:[t],image});
 }
 const spans=[], ends=[0];
 eras.forEach((e,i)=>{
  const children=leaves.filter(l=>l.c.period===i);
  const cols=Math.ceil(children.length/2);
  const w=Math.max(children.length?320:260,cols*186+58);
  spans.push(w);ends.push(ends.at(-1)+w);
  children.forEach((l,n)=>{l.side=n%2===0?-1:1;l.place=i+(Math.floor(n/2)+.5)/cols});
 });
 const total=ends.at(-1);
 const project=u=>u>=eras.length?total:ends[Math.floor(u)]+(u%1)*spans[Math.floor(u)];
 const unproject=x=>{const n=bound(x,0,total);const i=spans.findIndex((_,j)=>n<ends[j+1]);return i<0?eras.length:i+(n-ends[i])/spans[i]};
 
 const art=(im)=>im?'<img src="'+esc(thumb(im))+'" alt="" decoding="async" draggable="false">':'<span>'+markup('Imagen pendiente','Image pending')+'</span>';
 const leafHTML=leaves.map(({c,entries,image,side})=>{
  const tag=c.r.id==='DAT-003'?tr('Carbón asociado','Associated charcoal'):c.r.id==='DAT-002'?tr('Asociación regional','Regional association'):c.r.fase;
  const target=entries.length>1?'data-evidence="'+c.r.id+'"':'data-object="'+entries[0].id+'"';
  const caption=entries.map(name).join(' · ');
  return '<button class="river-leaf '+(side<0?'upper':'lower')+'" '+target+' data-entries="'+entries.map(t=>t.id).join(' ')+'" data-origin="'+c.r.id+'" data-image="'+(image?.id||'')+'" aria-haspopup="dialog" style="--ink:'+eras[c.period].c+'"><span class="twig-art">'+art(image)+'</span><span class="twig-caption"><strong>'+caption+'</strong><small>'+esc(tag)+'</small></span></button>';
 }).join('');
 const segmentHTML=eras.map((e,i)=>'<div class="epoch" style="--ink:'+e.c+'"><button class="epoch-name" data-era="'+i+'"><span><b>'+esc(noun(e))+'</b><small>'+span(e.a,e.b)+'</small></span></button><div class="subscale">'+e.subs.map(s=>'<span style="left:'+100*(s.a-e.a)/(e.b-e.a)+'%;width:'+100*(s.b-s.a)/(e.b-e.a)+'%"><b>'+esc(noun(s))+'</b></span>').join('')+'</div><div class="phase-scale">'+e.subs.flatMap(s=>s.phases.map(f=>{const [a,b]=phaseRanges[f]||[s.a,s.b];return '<span style="left:'+100*(a-e.a)/(e.b-e.a)+'%;width:'+100*(b-a)/(e.b-e.a)+'%"><b>'+esc(f)+'</b></span>'})).join('')+'</div></div>').join('');
 const sprout='<svg class="archive-sprout" viewBox="0 0 32 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M1 0 C20 0 32 9 32 24"/></svg>';
 const neutral=undated.map(t=>{
  const image=figureFor(t);
  return '<button type="button" data-object="'+t.id+'" aria-haspopup="dialog"><span class="archive-leaf"><span class="archive-mount">'+sprout+'<span class="archive-print'+(image?'':' pending')+'">'+art(image)+'</span></span><span class="archive-name">'+name(t)+'</span></span></button>';
 }).join('');
 const inventoryName=markup('Sin fecha documentada','Without documented dates');
 const inventoryTag=markup('Inventario','Inventory')+' · A–Z';
 const inventory='<section class="register" aria-labelledby="inventory-title"><svg class="register-fork" viewBox="0 0 96 48" preserveAspectRatio="none" aria-hidden="true"><path d="M4 47 C44 47 36 1 88 1 H96"/></svg><div class="register-root"><div class="register-label">'+inventoryTag+'</div><h2 id="inventory-title">'+inventoryName+'</h2><span class="register-count">'+undated.length+' '+markup('denominaciones','entries')+'</span></div><div class="register-row">'+neutral+'</div></section>';
 const periodName=markup('Periodos de El Tajín','Periods of El Tajín');
 map.innerHTML='<section class="time-map river"><div class="view-heading"><div class="place-label">VERACRUZ · MÉXICO</div><h1>El Tajín <em>'+markup('en el tiempo','through time')+'</em></h1></div>'+
 '<div class="river-bar"><div><b>'+periodName+'</b><span> · Pascual Soto, 2013</span></div><div class="zoom"><button data-scale="-1" aria-label="'+markup('Alejar','Zoom out')+'">−</button><output>1×</output><button data-scale="1" aria-label="'+markup('Acercar','Zoom in')+'">+</button></div></div>'+
 '<div class="river-hint">'+markup('Desliza por los periodos y sigue la rama punteada hasta el inventario A–Z.','Swipe through the periods and follow the dotted branch to the A–Z inventory.')+'</div>'+
 '<div class="map-scroll river-scroll" tabindex="0" role="region" aria-label="'+markup('Recorrido por los periodos y el inventario','Timeline and inventory journey')+'"><div class="river-world"><svg class="river-lines" aria-hidden="true"></svg>'+segmentHTML+leafHTML+'<p class="empty-era">'+markup('Sin ejemplares fechados en este periodo','No dated specimens for this period')+'</p>'+inventory+'</div></div>'+
 '<div class="river-nav"><select aria-label="'+markup('Ir a una sección del recorrido','Go to a section')+'"><optgroup label="'+periodName+'">'+eras.map((e,i)=>'<option value="'+i+'">'+esc(noun(e))+'</option>').join('')+'</optgroup><optgroup label="'+inventoryTag+'"><option value="inventory">'+inventoryTag+'</option></optgroup></select><input type="range" min="0" max="1000" step="1" aria-label="'+markup('Desplazar el recorrido completo','Pan the entire journey')+'"><span class="extent"></span><button class="tilt-toggle" type="button" aria-pressed="false" hidden>'+markup('Inclinar','Tilt')+'</button><span class="tilt-status" role="status"></span></div></section>'+guide;
 const sc=map.querySelector('.river-scroll'),world=sc.firstElementChild, svg=world.querySelector('svg');
 const readout=map.querySelector('.zoom output'),slider=map.querySelector('input[type=range]'),select=map.querySelector('.river-nav select');
 const zoomButtons=map.querySelectorAll('[data-scale]');
 const segments=[...world.querySelectorAll('.epoch')],nodes=[...world.querySelectorAll('.river-leaf')];
 const inventoryItems=[...world.querySelectorAll('.register-row button')];
 const inventoryLead=.65;
 const step=z=>142*(.72+.28*z);
 const firstPiece=Math.min(...leaves.map(l=>project(l.place)));
 const leadSpace=z=>Math.max(0,lastWidth/2-firstPiece*z);
 // Both branches share a camera. Inventory positions count alphabetical entries beyond the axis.
 function screenX(position,z){
  return leadSpace(z)+(position<=eras.length?project(position)*z:total*z+(position-eras.length)*step(z));
 }
 function positionAt(pixel,z){
  pixel-=leadSpace(z);
  return pixel<total*z?unproject(pixel/z):eras.length+(pixel-total*z)/step(z);
 }
 const itemPosition=i=>eras.length+inventoryLead+i+.5;
 const registers=inventoryItems.map((node,i)=>({node,position:itemPosition(i)}));
 const worldEnd=eras.length+inventoryLead+registers.length;
 const barTitle=map.querySelector('.river-bar b'),barSource=barTitle.nextElementSibling;
 const extent=map.querySelector('.extent');
 let inventoryActive=null,visibleEntry=-1;
 world.querySelector('.register-row').addEventListener('keydown',event=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
  const current=inventoryItems.indexOf(event.target);
  if(current<0)return;
  event.preventDefault();
  if(current===0&&event.key==='ArrowLeft'){
   segments.at(-1).querySelector('button').focus({preventScroll:true});
   animate(scale,screenX(eras.length-.5,scale)-sc.clientWidth/2);
   return;
  }
  const next=event.key==='End'?registers.length-1:event.key==='Home'?0:bound(current+(event.key==='ArrowRight'?1:-1),0,registers.length-1);
  inventoryItems[next].focus({preventScroll:true});
  sc.scrollLeft=screenX(itemPosition(next),scale)-sc.clientWidth/2;
  paint();
 },on);
 const ns='http://www.w3.org/2000/svg';
 function path(parent,cls){const el=document.createElementNS(ns,'path');el.setAttribute('class',cls);parent.append(el);return el}
 leaves.forEach((l,i)=>{
  const g=document.createElementNS(ns,'g');g.style.setProperty('--ink',eras[l.c.period].c);svg.append(g);
  l.stem=path(g,l.c.interval?'stem':'stem relative');l.stem.setAttribute('pathLength','100');
  l.mask=document.createElementNS(ns,'mask');l.mask.id='twig-mask-'+i;l.mask.setAttribute('maskUnits','userSpaceOnUse');svg.append(l.mask);
  l.reveal=path(l.mask,'stroke-reveal');l.reveal.setAttribute('pathLength','100');l.stem.setAttribute('mask','url(#'+l.mask.id+')');
  l.tip=path(g,'growing-tip');l.tip.setAttribute('pathLength','100');
  l.node=nodes[i];
 });
 clusters.filter(c=>c.interval).forEach(c=>{c.bracket=path(svg,'interval-bracket');c.bracket.style.setProperty('--ink',eras[c.period].c)});
 const drawGrains=branchParticles(sc,[
  ...leaves.map(record=>({record,path:record.stem,color:eras[record.c.period].c})),
  ...registers.map(record=>({record,path:record.node.querySelector('.archive-sprout path'),color:'#ddc393'}))
 ],reduce,signal);
 let scale=camera.scale,animation=0,scrollFrame=0,coasting=false,branchEntrance=1;
 let lastWidth=0,lastHeight=0,pointers=new Map(),pinch=null,drag=null,blockClick=false;
 const min=.75,max=4;
 const center=()=>positionAt(sc.scrollLeft+sc.clientWidth/2,scale);
 function measureLabels(){leaves.forEach(l=>{l.captionHeight=l.node.querySelector('.twig-caption').offsetHeight})}
 let tiltX=0,tiltY=0;
 function connectBranch(leaf){
  const {ox,rootY,x,tipY,bend}=leaf.geometry;
  const startX=ox+6*tiltX,startY=rootY+4*tiltY;
  const endX=x-1.5*tiltX,endY=tipY-tiltY;
  const d='M '+startX+' '+startY+' C '+startX+' '+(startY+bend*.63)+' '+endX+' '+(endY-bend*.6)+' '+endX+' '+endY;
  for(const path of [leaf.stem,leaf.reveal,leaf.tip])path.setAttribute('d',d);
 }
 function layout(){
  const h=sc.clientHeight,mid=h*.5,subAlpha=ratio(1.05,1.75,scale),phaseAlpha=ratio(1.95,2.85,scale);
  const thick=46+20*subAlpha+18*phaseAlpha;
  // Leave enough scrollable room to center either end piece.
  const lead=leadSpace(scale),end=screenX(worldEnd,scale);
  world.style.marginLeft=lead+'px';
  world.style.width=Math.max(end-lead,screenX(registers.at(-1).position,scale)-lead+sc.clientWidth/2)+'px';
  world.querySelector('.register').style.width=(end-lead-total*scale)+'px';
  world.style.setProperty('--axis-end',total*scale+'px');
  world.style.setProperty('--archive-step',step(scale)+'px');
  world.style.setProperty('--archive-lead',inventoryLead*step(scale)+'px');
  world.style.setProperty('--archive-rise',bound(h*.13,27,70)+'px');
  world.style.setProperty('--rail-top',(mid-thick/2)+'px');world.style.setProperty('--rail-size',thick+'px');
  world.style.setProperty('--sub-h',20*subAlpha+'px');world.style.setProperty('--phase-h',18*phaseAlpha+'px');
  world.style.setProperty('--sub-a',subAlpha);world.style.setProperty('--phase-a',phaseAlpha);
  segments.forEach((el,i)=>{
   const start=ends[i]*scale;
   el.style.left=start+'px';el.style.width=spans[i]*scale+'px';
   el.style.setProperty('--facet-origin',start+'px');
  });
  world.querySelector('.empty-era').style.left=(spans[0]*scale/2)+'px';
  const halfSpace=(h-thick)/2,preferredGap=bound((h-thick)*.19,19,76);
  leaves.forEach(l=>{
   const gap=bound(halfSpace-l.captionHeight-40,4,preferredGap);
   const side=l.side,y=mid+side*thick/2,tip=y+side*gap;
   const x=project(l.place)*scale,origin=l.c.interval?(project(l.c.interval[0])+project(l.c.interval[1]))/2:project(l.c.origin);
   const ox=origin*scale,root=y+(l.c.interval?side*5:0);
   l.x=x+lead;l.node.style.left=x+'px';l.node.style.top=tip+'px';
   const available=halfSpace-gap-l.captionHeight-14;
   l.node.style.setProperty('--node-size',Math.max(30,Math.min(available,78+16*(scale-1)))+'px');
   l.geometry={ox,rootY:root,x,tipY:tip,bend:side*gap};
   connectBranch(l);
   l.mask.setAttribute('x',Math.min(ox,x)-10);l.mask.setAttribute('y',Math.min(root,tip)-10);
   l.mask.setAttribute('width',Math.abs(ox-x)+20);l.mask.setAttribute('height',Math.abs(root-tip)+20);
  });
  clusters.forEach(c=>{if(!c.bracket)return;
   const a=project(c.interval[0])*scale,b=project(c.interval[1])*scale;
   const sides=new Set(leaves.filter(l=>l.c===c).map(l=>l.side));
   c.bracket.setAttribute('d',[...sides].map(side=>{const y=mid+side*thick/2;return 'M '+a+' '+y+' v '+(side*5)+' H '+b+' v '+(-side*5)}).join(' '));
  });
  readout.textContent=+scale.toFixed(2)+'×';zoomButtons[0].disabled=scale<=min+.001;zoomButtons[1].disabled=scale>=max-.001;
 }
 const space=root.querySelector('.atlas-space');
 const haze=space.querySelector('.space-haze'),farDust=space.querySelector('.space-far'),nearDust=space.querySelector('.space-near');
 let lastDrift;
 function paintDepth(left){
  const drift=reduce.matches?0:left;
  if(drift===lastDrift)return;
  lastDrift=drift;
  // Each repeat is a seamless texture. Only the three decorative planes move.
  farDust.style.transform='translateX('+(-(drift*.045)%397)+'px)';
  nearDust.style.transform='translateX('+(-(drift*.19)%613)+'px)';
  haze.style.transform='translate('+(-Math.sin(drift/1600)*28)+'px,'+(Math.sin(drift/2200)*9)+'px)';
  world.style.transform=reduce.matches?'none':'translateY('+(2.5*Math.sin(drift/210))+'px)';
 }
 function paint(){
  const left=sc.scrollLeft,width=sc.clientWidth,right=left+width;
  paintDepth(left);
  const light=left+width*.44-leadSpace(scale)-75;
  world.style.setProperty('--rail-light',light+'px');
  leaves.forEach(l=>{
   // The same camera position always produces the same frame, even mid-gesture.
   const depth=Math.min(l.x-left,right-l.x);
   const reach=Math.min(width*.43,205,l.x,screenX(eras.length,scale)-l.x);
   const progress=reduce.matches?1:ratio(l.side<0?0:9,reach,depth)*branchEntrance;
   if(progress===l.progress)return;
   l.progress=progress;
   const stem=ratio(0,.55,progress);
   const open=unfoldPrint(l.node,progress);
   l.reveal.style.strokeDashoffset=100*(1-stem);
   l.tip.style.strokeDashoffset=-99.98*stem;
   l.tip.style.opacity=ratio(0,.08,progress)*(1-open);
  });
  if(sc.clientWidth===lastWidth)camera.position=center();camera.scale=scale;
  const end=screenX(worldEnd,scale);
  for(const entry of registers){
   const x=screenX(entry.position,scale);
   const reach=Math.min(width*.30,150,end-x-1);
   const progress=reduce.matches?1:ratio(-30,reach,Math.min(x-left,right-x));
   if(progress===entry.progress)continue;
   entry.progress=progress;
   entry.node.style.setProperty('--stem',ratio(0,.55,progress));
   unfoldPrint(entry.node,progress);
  }
  const atInventory=center()>=eras.length;
  if(atInventory!==inventoryActive){
   inventoryActive=atInventory;
   barTitle.textContent=atInventory?inventoryTag:periodName;
   if(!atInventory){barSource.textContent=' · Pascual Soto, 2013';visibleEntry=-1;}
   extent.textContent=atInventory?'A–Z':markup('1520 d. C.','1520 CE');
  }
  const i=bound(Math.floor(center()),0,eras.length-1);
  select.value=atInventory?'inventory':String(i);
  slider.value=1000*left/Math.max(1,sc.scrollWidth-width);
  const entry=bound(Math.floor(center()-eras.length-inventoryLead),0,undated.length-1);
  if(atInventory && visibleEntry!==entry){
   visibleEntry=entry;
   barSource.textContent=' · '+(entry+1)+' / '+undated.length;
  }
  slider.setAttribute('aria-valuetext',atInventory?inventoryTag+' · '+undated[entry].denominación:noun(eras[i]));
  drawGrains();
 }
 const hint=map.querySelector('.river-hint'),staticHint=hint.textContent;
 function motionPreference(){
  if(reduce.matches&&coasting)stopMotion();
  hint.textContent=reduce.matches||!navigator.maxTouchPoints?staticHint:tr('Desliza rápido para avanzar. Toca para frenar y centrar la pieza más cercana.','Swipe quickly to coast. Tap to stop and center the nearest piece.');
  paint();
 }
 reduce.addEventListener('change',motionPreference,on);
 sc.addEventListener('focusin',event=>{
  const inventoryEntry=registers[inventoryItems.indexOf(event.target)];
  if(inventoryEntry && inventoryEntry.progress<1 && event.target.matches(':focus-visible')){
   sc.scrollLeft=screenX(inventoryEntry.position,scale)-sc.clientWidth/2;paint();return;
  }
  const item=event.target.closest('.river-leaf');
  if(!item?.matches(':focus-visible'))return;
  const leaf=leaves[nodes.indexOf(item)];
  if(leaf.progress<1){sc.scrollLeft=leaf.x-sc.clientWidth/2;paint()}
 },on);
 function scaleAt(next,anchor,local){scale=bound(next,min,max);layout();sc.scrollLeft=screenX(anchor,scale)-local;paint()}
 function stopMotion(){cancelAnimationFrame(animation);animation=0;coasting=false}
 function centerNearest(){
  const half=sc.clientWidth/2,middle=sc.scrollLeft+half;
  let offset=null,nearest;
  function consider(x,node){
   const dx=x-middle;
   if(Math.abs(dx)<=half && (offset===null||Math.abs(dx)<Math.abs(offset))){offset=dx;nearest=node}
  }
  leaves.forEach(l=>consider(l.x,l.node));
  registers.forEach(r=>consider(screenX(r.position,scale),r.node));
  if(!nearest)return;
  function lightRim(){
   if(reduce.matches)return;
   const frame=nearest.querySelector('.twig-art,.archive-print');
   frame.animate([
    {outline:'1px solid transparent',outlineOffset:'1px'},
    {outline:'2px solid #ffdaa4',outlineOffset:'3px',offset:.30},
    {outline:'1px solid transparent',outlineOffset:'9px'}
   ],{duration:580,easing:'ease-out'});
  }
  if(Math.abs(offset)<.5){lightRim();return}
  const goal=bound(sc.scrollLeft+offset,0,sc.scrollWidth-sc.clientWidth);
  if(reduce.matches){sc.scrollLeft=goal;paint();return}
  animate(scale,goal,bound(180+Math.abs(offset)*.55,180,340),lightRim);
 }
 function coast(speed){
  if(reduce.matches||Math.abs(speed)<.35){centerNearest();return}
  const velocity=bound(speed,-5.5,5.5),start=performance.now(),left=sc.scrollLeft;
  const limit=sc.scrollWidth-sc.clientWidth,decay=390;
  if((velocity<0&&left<=0)||(velocity>0&&left>=limit)){centerNearest();return}
  coasting=true;
  function frame(now){
   const remaining=Math.exp(-Math.max(0,now-start)/decay);
   const position=left+velocity*decay*(1-remaining);
   sc.scrollLeft=bound(position,0,limit);paint();
   if(position<=0||position>=limit||Math.abs(velocity)*remaining<.035){stopMotion();centerNearest()}
   else animation=requestAnimationFrame(frame);
  }
  animation=requestAnimationFrame(frame);
 }
 // Measure the release, not the entire swipe. Holding a finger still parks the view.
 function sample(samples,x,time){
  samples.push({x,time});
  while(samples.length>1&&samples[0].time<time-110)samples.shift();
 }
 function animate(toScale,toLeft,duration=480,onFinish){
  stopMotion();const oldScale=scale,oldLeft=sc.scrollLeft,start=performance.now();
  function frame(now){const t=reduce.matches?1:bound((now-start)/duration,0,1),ease=t*t*(3-2*t);
   if(toScale!==oldScale){scale=oldScale+(toScale-oldScale)*ease;layout()}
   sc.scrollLeft=oldLeft+(toLeft-oldLeft)*ease;paint();
   if(t<1)animation=requestAnimationFrame(frame);else{animation=0;onFinish?.()}
  }
  animation=requestAnimationFrame(frame);
 }
 function zoomTo(target,local){target=bound(target,min,max);const anchor=positionAt(sc.scrollLeft+local,scale);animate(target,screenX(anchor,target)-local)}
 const localX=e=>bound(e.clientX-sc.getBoundingClientRect().left,0,sc.clientWidth);
 map.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.scale){const levels=[min,1,1.65,2.6,max],dir=Number(b.dataset.scale);const target=dir>0?levels.find(v=>v>scale+.02):levels.slice().reverse().find(v=>v<scale-.02);if(target)zoomTo(target,sc.clientWidth/2)}
  if(b.dataset.era!==undefined){
   const i=+b.dataset.era;
   const local=e.detail?localX(e):bound(screenX(i+.5,scale)-sc.scrollLeft,0,sc.clientWidth);
   zoomTo(scale<1.7?1.9:scale<3?3.3:1,local);
  }
 },on);
 select.addEventListener('change',()=>{const pos=select.value==="inventory"?itemPosition(0):Number(select.value)+.5;animate(scale,screenX(pos,scale)-sc.clientWidth/2)},on);
 slider.addEventListener('input',()=>{stopMotion();sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)*slider.value/1000;paint()},on);
 sc.addEventListener('scroll',()=>{if(scrollFrame)return;scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;paint()})},{...on,passive:true});
 // Pointer capture keeps the camera on the same coordinate throughout a pinch or a drag.
 function pair(){const [a,b]=pointers.values();return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2}}
 sc.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const braking=coasting,x=localX(e);
  stopMotion();pointers.set(e.pointerId,{x,y:e.clientY});
  if(pointers.size===1){
   blockClick=braking;
   if(braking)e.preventDefault();
   drag={x,left:sc.scrollLeft,moved:false,braking,samples:e.pointerType==='touch'?[{x,time:e.timeStamp}]:null};
   return;
  }
  if(pointers.size===2){const p=pair();pinch={scale,dist:p.dist,anchor:positionAt(sc.scrollLeft+p.x,scale)};drag=null;for(const id of pointers.keys())sc.setPointerCapture(id);blockClick=true}
 },on);
 sc.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:localX(e),y:e.clientY});
  if(pinch&&pointers.size>=2){const p=pair();scaleAt(pinch.scale*p.dist/pinch.dist,pinch.anchor,p.x);return}
  if(!drag)return;const x=localX(e),delta=x-drag.x;
  if(drag.samples)sample(drag.samples,x,e.timeStamp);
  if(Math.abs(delta)>4&&!drag.moved){drag.moved=true;blockClick=true;sc.setPointerCapture(e.pointerId);sc.classList.add('dragging')}
  if(drag.moved){sc.scrollLeft=drag.left-delta;paint()}
 },on);
 function release(e){
  if(e.type==='lostpointercapture'&&e.target!==sc)return;
  if(!pointers.delete(e.pointerId))return;
  if(e.type==='pointerup'&&!pointers.size&&drag?.moved&&drag.samples){
   sample(drag.samples,localX(e),e.timeStamp);
   const first=drag.samples[0],last=drag.samples.at(-1);
   coast(last.time>first.time?(first.x-last.x)/(last.time-first.time):0);
  }else if(e.type==='pointerup'&&!pointers.size&&drag?.braking&&drag.samples){
   centerNearest();
  }
  pinch=null;sc.classList.remove('dragging');
  if(pointers.size===1){const a=[...pointers.values()][0];drag={x:a.x,left:sc.scrollLeft,moved:true}}else drag=null;
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])sc.addEventListener(evt,release,on);
 sc.addEventListener('pointerleave',e=>{if(!sc.hasPointerCapture(e.pointerId))release(e)},on);
 sc.addEventListener('click',e=>{if(e.detail&&blockClick){e.preventDefault();e.stopImmediatePropagation()}},{...on,capture:true});
 document.addEventListener('pointerdown',e=>{if(coasting&&!sc.contains(e.target))stopMotion()},{...on,capture:true});
 document.addEventListener('keydown',()=>{if(coasting)stopMotion()},{...on,capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMotion()},on);
 window.addEventListener('hashchange',stopMotion,on);
 sc.addEventListener('wheel',e=>{
  if(coasting)stopMotion();
  if(e.ctrlKey||e.metaKey){e.preventDefault();stopMotion();const local=localX(e);scaleAt(scale*Math.exp(-e.deltaY*.008),positionAt(sc.scrollLeft+local,scale),local)}
  else if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();stopMotion();sc.scrollLeft+=e.deltaY*(e.deltaMode===1?16:1);paint()}
 },{...on,passive:false});
 document.fonts.ready.then(()=>{if(!signal.aborted){measureLabels();layout();paint()}});
 const observer=new ResizeObserver(()=>{
  if(sc.clientWidth===lastWidth&&sc.clientHeight===lastHeight)return;
  const position=camera.position;lastWidth=sc.clientWidth;lastHeight=sc.clientHeight;stopMotion();measureLabels();layout();sc.scrollLeft=screenX(position,scale)-lastWidth/2;paint();
 });
 const initial=camera.position;lastWidth=sc.clientWidth;lastHeight=sc.clientHeight;measureLabels();layout();sc.scrollLeft=screenX(initial,scale)-sc.clientWidth/2;motionPreference();observer.observe(sc);
 bindAtlasTilt(root,camera,reduce,signal,tr,(x,y)=>{
  tiltX=x;tiltY=y;
  root.style.setProperty('--tilt-x',x.toFixed(4));root.style.setProperty('--tilt-y',y.toFixed(4));
  leaves.forEach(connectBranch);
  drawGrains();
 });
 if(!camera.introSeen){
  camera.introSeen=true;
  if(['','#inicio','#contenido','#cronologia'].includes(location.hash)){
   formTimeline(sc,segments,eras.map(e=>e.c),reduce,signal,value=>{
    if(value===branchEntrance)return;
    branchEntrance=value;
    world.style.setProperty('--branch-entrance',value);
    paint();
   });
  }
 }
 signal.addEventListener('abort',()=>{observer.disconnect();stopMotion();cancelAnimationFrame(scrollFrame)},{once:true});
}

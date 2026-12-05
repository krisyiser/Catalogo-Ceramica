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
 const inventory='<section class="register" aria-labelledby="inventory-title"><div class="register-root"><div class="register-label">'+markup('Inventario','Inventory')+' · A–Z</div><h2 id="inventory-title">'+markup('Sin fecha documentada','Without documented dates')+'</h2><span class="register-count">'+undated.length+' '+markup('denominaciones','entries')+'</span></div><div class="register-scroll" tabindex="0" role="region" aria-labelledby="inventory-title">'+neutral+'</div></section>';
 map.innerHTML='<section class="time-map river"><div class="view-heading"><div class="place-label">VERACRUZ · MÉXICO</div><h1>El Tajín <em>'+markup('en el tiempo','through time')+'</em></h1></div>'+
 '<div class="river-bar"><div><b>'+markup('Periodos de El Tajín','Periods of El Tajín')+'</b><span> · Pascual Soto, 2013</span></div><div class="zoom"><button data-scale="-1" aria-label="'+markup('Alejar','Zoom out')+'">−</button><output>1×</output><button data-scale="1" aria-label="'+markup('Acercar','Zoom in')+'">+</button></div></div>'+
 '<div class="river-hint">'+markup('Desliza para seguir las ramas. Separa dos dedos para descubrir las fases.','Swipe along the branches. Spread two fingers to reveal the phases.')+'</div>'+
 '<div class="map-scroll river-scroll" tabindex="0" role="region" aria-label="'+markup('Línea del tiempo interactiva','Interactive timeline')+'"><div class="river-world"><svg class="river-lines" aria-hidden="true"></svg>'+segmentHTML+leafHTML+'<p class="empty-era">'+markup('Sin ejemplares fechados en este periodo','No dated specimens for this period')+'</p></div></div>'+
 '<div class="river-nav"><select aria-label="'+markup('Ir a un periodo','Go to period')+'">'+eras.map((e,i)=>'<option value="'+i+'">'+esc(noun(e))+'</option>').join('')+'</select><input type="range" min="0" max="1000" step="1" aria-label="'+markup('Desplazar la línea del tiempo','Pan the timeline')+'"><span class="extent">'+markup('1520 d. C.','1520 CE')+'</span></div>'+
 inventory+'</section>'+guide;
 const sc=map.querySelector('.river-scroll'),world=sc.firstElementChild, svg=world.querySelector('svg');
 const readout=map.querySelector('.zoom output'),slider=map.querySelector('input[type=range]'),select=map.querySelector('.river-nav select');
 const zoomButtons=map.querySelectorAll('[data-scale]');
 const segments=[...world.querySelectorAll('.epoch')],nodes=[...world.querySelectorAll('.river-leaf')];
 const inventoryTrack=map.querySelector('.register-scroll');
 const inventoryItems=[...inventoryTrack.children];
 const mounts=inventoryItems.map(node=>({node,mount:node.querySelector('.archive-mount')}));
 function paintInventory(){
  const width=inventoryTrack.clientWidth,left=inventoryTrack.scrollLeft,end=inventoryTrack.scrollWidth;
  if(!width)return;
  for(const entry of mounts){
   const x=entry.center-left;
   const reach=Math.min(width*.40,170,entry.center,end-entry.center);
   const progress=reduce.matches?1:ratio(0,Math.max(1,reach),Math.min(x,width-x));
   if(progress===entry.progress)continue;
   entry.progress=progress;
   entry.node.style.setProperty('--stem',ratio(0,.55,progress));
   unfoldPrint(entry.node,progress);
  }
 }
 function measureInventory(){
  const origin=inventoryTrack.getBoundingClientRect().left-inventoryTrack.scrollLeft;
  for(const entry of mounts){
   const rect=entry.mount.getBoundingClientRect();
   entry.center=rect.left+rect.width/2-origin;
  }
  paintInventory();
 }
 const inventoryResize=new ResizeObserver(measureInventory);
 inventoryResize.observe(inventoryTrack);
 measureInventory();
 inventoryTrack.addEventListener('scroll',paintInventory,{...on,passive:true});
 reduce.addEventListener('change',paintInventory,on);
 signal.addEventListener('abort',()=>inventoryResize.disconnect(),{once:true});
 inventoryTrack.addEventListener('focusin',event=>{
  const entry=mounts[inventoryItems.indexOf(event.target)];
  if(entry && entry.progress<1 && event.target.matches(':focus-visible')){
   inventoryTrack.scrollLeft=entry.center-inventoryTrack.clientWidth/2;
   paintInventory();
  }
 },on);
 let mousePan=null,ignoreMouseClick=false;
 inventoryTrack.addEventListener('dragstart',event=>event.preventDefault(),on);
 inventoryTrack.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse'&&event.button===0){mousePan={x:event.clientX,left:inventoryTrack.scrollLeft};ignoreMouseClick=false}
 },on);
 inventoryTrack.addEventListener('pointermove',event=>{
  if(!mousePan||event.pointerType!=='mouse')return;
  const dx=event.clientX-mousePan.x;
  if(Math.abs(dx)<5&&!ignoreMouseClick)return;
  if(!ignoreMouseClick){inventoryTrack.setPointerCapture(event.pointerId);inventoryTrack.classList.add('is-panning');ignoreMouseClick=true}
  inventoryTrack.scrollLeft=mousePan.left-dx;
 },on);
 function finishPan(){mousePan=null;inventoryTrack.classList.remove('is-panning')}
 inventoryTrack.addEventListener('pointerup',finishPan,on);
 inventoryTrack.addEventListener('pointercancel',finishPan,on);
 inventoryTrack.addEventListener('pointerleave',event=>{if(!inventoryTrack.hasPointerCapture(event.pointerId))finishPan()},on);
 inventoryTrack.addEventListener('click',event=>{
  if(ignoreMouseClick&&event.detail){ignoreMouseClick=false;event.preventDefault();event.stopImmediatePropagation()}
 },{...on,capture:true});
 inventoryTrack.addEventListener('wheel',event=>{
  if(event.ctrlKey||event.metaKey||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
  const before=inventoryTrack.scrollLeft;
  inventoryTrack.scrollLeft+=event.deltaY*(event.deltaMode===1?16:1);
  if(inventoryTrack.scrollLeft!==before)event.preventDefault();
 },{...on,passive:false});
 inventoryTrack.addEventListener('keydown',event=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
  event.preventDefault();
  const index=inventoryItems.indexOf(document.activeElement);
  const first=Math.floor(inventoryTrack.scrollLeft/inventoryItems[0].offsetWidth);
  const cursor=index<0?first:index;
  const next=event.key==='End'?inventoryItems.length-1:event.key==='Home'?0:bound(cursor+(event.key==='ArrowRight'?1:-1),0,inventoryItems.length-1);
  inventoryItems[next].focus({preventScroll:true});
  inventoryTrack.scrollTo({left:mounts[next].center-inventoryTrack.clientWidth/2,behavior:reduce.matches?'instant':'smooth'});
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
 let scale=camera.scale,animation=0,scrollFrame=0;
 let lastWidth=0,lastHeight=0,pointers=new Map(),pinch=null,drag=null,blockClick=0;
 const min=.75,max=4;
 const center=()=>unproject((sc.scrollLeft+sc.clientWidth/2)/scale);
 function measureLabels(){leaves.forEach(l=>{l.captionHeight=l.node.querySelector('.twig-caption').offsetHeight})}
 function layout(){
  const h=sc.clientHeight,mid=h*.5,subAlpha=ratio(1.05,1.75,scale),phaseAlpha=ratio(1.95,2.85,scale);
  const thick=46+20*subAlpha+18*phaseAlpha;
  world.style.width=(total*scale)+'px';
  world.style.setProperty('--rail-top',(mid-thick/2)+'px');world.style.setProperty('--rail-size',thick+'px');
  world.style.setProperty('--sub-h',20*subAlpha+'px');world.style.setProperty('--phase-h',18*phaseAlpha+'px');
  world.style.setProperty('--sub-a',subAlpha);world.style.setProperty('--phase-a',phaseAlpha);
  segments.forEach((el,i)=>{el.style.left=ends[i]*scale+'px';el.style.width=spans[i]*scale+'px'});
  world.querySelector('.empty-era').style.left=(spans[0]*scale/2)+'px';
  const gap=bound((h-thick)*.19,19,76);
  leaves.forEach(l=>{
   const side=l.side,y=mid+side*thick/2,tip=y+side*gap;
   const x=project(l.place)*scale,origin=l.c.interval?(project(l.c.interval[0])+project(l.c.interval[1]))/2:project(l.c.origin);
   const ox=origin*scale,root=y+(l.c.interval?side*5:0);
   l.x=x;l.node.style.left=x+'px';l.node.style.top=tip+'px';
   const available=(h-thick)/2-gap-l.captionHeight-14;
   l.node.style.setProperty('--node-size',Math.max(30,Math.min(available,78+16*(scale-1)))+'px');
   const d='M '+ox+' '+root+' C '+ox+' '+(root+side*gap*.63)+' '+x+' '+(tip-side*gap*.6)+' '+x+' '+tip;
   l.stem.setAttribute('d',d);l.reveal.setAttribute('d',d);l.tip.setAttribute('d',d);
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
 function paint(){
  const left=sc.scrollLeft,width=sc.clientWidth,right=left+width;
  leaves.forEach(l=>{
   // The same camera position always produces the same frame, even mid-gesture.
   const depth=Math.min(l.x-left,right-l.x);
   const reach=Math.min(width*.43,205,l.x,total*scale-l.x);
   const progress=reduce.matches?1:ratio(l.side<0?0:9,reach,depth);
   if(progress===l.progress)return;
   l.progress=progress;
   const stem=ratio(0,.55,progress);
   const open=unfoldPrint(l.node,progress);
   l.reveal.style.strokeDashoffset=100*(1-stem);
   l.tip.style.strokeDashoffset=-99.98*stem;
   l.tip.style.opacity=ratio(0,.08,progress)*(1-open);
  });
  if(sc.clientWidth===lastWidth)camera.position=center();camera.scale=scale;
  const i=bound(Math.floor(camera.position),0,eras.length-1);select.value=String(i);slider.value=1000*left/Math.max(1,sc.scrollWidth-width);
  slider.setAttribute('aria-valuetext',noun(eras[i]));
 }
 reduce.addEventListener('change',paint,on);
 sc.addEventListener('focusin',event=>{
  const item=event.target.closest('.river-leaf');
  if(!item?.matches(':focus-visible'))return;
  const leaf=leaves[nodes.indexOf(item)];
  if(leaf.progress<1){sc.scrollLeft=leaf.x-sc.clientWidth/2;paint()}
 },on);
 function scaleAt(next,anchor,local){scale=bound(next,min,max);layout();sc.scrollLeft=anchor*scale-local;paint()}
 function stopMotion(){cancelAnimationFrame(animation);animation=0}
 function animate(toScale,toLeft){
  stopMotion();const oldScale=scale,oldLeft=sc.scrollLeft,start=performance.now();
  function frame(now){const t=reduce.matches?1:bound((now-start)/480,0,1),ease=t*t*(3-2*t);
   scale=oldScale+(toScale-oldScale)*ease;layout();sc.scrollLeft=oldLeft+(toLeft-oldLeft)*ease;paint();
   if(t<1)animation=requestAnimationFrame(frame);else animation=0;
  }
  animation=requestAnimationFrame(frame);
 }
 function zoomTo(target,local){target=bound(target,min,max);const anchor=(sc.scrollLeft+local)/scale;animate(target,anchor*target-local)}
 const localX=e=>bound(e.clientX-sc.getBoundingClientRect().left,0,sc.clientWidth);
 map.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.scale){const levels=[min,1,1.65,2.6,max],dir=Number(b.dataset.scale);const target=dir>0?levels.find(v=>v>scale+.02):levels.slice().reverse().find(v=>v<scale-.02);if(target)zoomTo(target,sc.clientWidth/2)}
  if(b.dataset.era!==undefined){
   const i=+b.dataset.era;
   const local=e.detail?localX(e):bound(project(i+.5)*scale-sc.scrollLeft,0,sc.clientWidth);
   zoomTo(scale<1.7?1.9:scale<3?3.3:1,local);
  }
 },on);
 select.addEventListener('change',()=>{const i=+select.value;animate(scale,project(i+.5)*scale-sc.clientWidth/2)},on);
 slider.addEventListener('input',()=>{stopMotion();sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)*slider.value/1000;paint()},on);
 sc.addEventListener('scroll',()=>{if(scrollFrame)return;scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;paint()})},{...on,passive:true});
 // Pointer capture keeps the camera on the same coordinate throughout a pinch or a drag.
 function pair(){const [a,b]=pointers.values();return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2}}
 sc.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;stopMotion();pointers.set(e.pointerId,{x:localX(e),y:e.clientY});
  if(pointers.size===1){drag={x:localX(e),left:sc.scrollLeft,moved:false};return}
  if(pointers.size===2){const p=pair();pinch={scale,dist:p.dist,anchor:(sc.scrollLeft+p.x)/scale};drag=null;for(const id of pointers.keys())sc.setPointerCapture(id);blockClick=Infinity}
 },on);
 sc.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:localX(e),y:e.clientY});
  if(pinch&&pointers.size>=2){const p=pair();scaleAt(pinch.scale*p.dist/pinch.dist,pinch.anchor,p.x);return}
  if(!drag)return;const delta=localX(e)-drag.x;
  if(Math.abs(delta)>4&&!drag.moved){drag.moved=true;sc.setPointerCapture(e.pointerId);sc.classList.add('dragging')}
  if(drag.moved){sc.scrollLeft=drag.left-delta;paint()}
 },on);
 function release(e){
  if(e.type==='lostpointercapture'&&e.target!==sc)return;
  if(!pointers.delete(e.pointerId))return;
  if(pinch||drag?.moved)blockClick=performance.now()+280;
  pinch=null;sc.classList.remove('dragging');
  if(pointers.size===1){const a=[...pointers.values()][0];drag={x:a.x,left:sc.scrollLeft,moved:true}}else drag=null;
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])sc.addEventListener(evt,release,on);
 sc.addEventListener('pointerleave',e=>{if(!sc.hasPointerCapture(e.pointerId))release(e)},on);
 sc.addEventListener('click',e=>{if(e.detail&&performance.now()<blockClick){e.preventDefault();e.stopImmediatePropagation()}},{...on,capture:true});
 sc.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey){e.preventDefault();stopMotion();const local=localX(e);scaleAt(scale*Math.exp(-e.deltaY*.008),(sc.scrollLeft+local)/scale,local)}
  else if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();stopMotion();sc.scrollLeft+=e.deltaY*(e.deltaMode===1?16:1);paint()}
 },{...on,passive:false});
 document.fonts.ready.then(()=>{if(!signal.aborted){measureInventory();measureLabels();layout();paint()}});
 const observer=new ResizeObserver(()=>{
  if(sc.clientWidth===lastWidth&&sc.clientHeight===lastHeight)return;
  const position=camera.position;lastWidth=sc.clientWidth;lastHeight=sc.clientHeight;stopMotion();measureLabels();layout();sc.scrollLeft=project(position)*scale-lastWidth/2;paint();
 });
 const initial=camera.position;lastWidth=sc.clientWidth;lastHeight=sc.clientHeight;measureLabels();layout();sc.scrollLeft=project(initial)*scale-sc.clientWidth/2;paint();observer.observe(sc);
 signal.addEventListener('abort',()=>{observer.disconnect();stopMotion();cancelAnimationFrame(scrollFrame)},{once:true});
}

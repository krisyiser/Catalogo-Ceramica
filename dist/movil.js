'use strict';
const AtlasTouch=(()=>{
 const paths={
  timeline:'<path d="M3 14h18M6 14V7m6 7v5m6-5V8"/><circle cx="6" cy="6" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="18" cy="7" r="2"/>',
  catalog:'<path d="M5 5h14l-2 4c3 4 2 9-2 11H9c-4-2-5-7-2-11zM6 8h12m-9 4 3 3 3-3"/>',
  images:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-4 4 5"/>',
  sources:'<path d="M4 5q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1zM12 6v14"/>',
  expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>'
 };
 function icon(name){return '<svg class="touch-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'}
 function dialogs(tr){
  return '<dialog class="image-room" aria-labelledby="lens-title"><header class="lens-top"><strong id="lens-title"></strong><button data-lens-close>'+icon('close')+tr('Cerrar','Close')+'</button></header><div class="lens-stage"><img alt="" draggable="false"></div><div class="lens-controls"><button data-lens-minus aria-label="'+tr('Alejar imagen','Zoom out')+'">−</button><button data-lens-reset aria-label="'+tr('Restablecer imagen','Reset image')+'">1×</button><button data-lens-plus aria-label="'+tr('Acercar imagen','Zoom in')+'">+</button></div><p class="lens-hint">'+tr('Separa dos dedos para ampliar. Arrastra para ver el detalle.','Pinch to zoom. Drag to inspect a detail.')+'</p></dialog>';
 }
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 const dist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
 function bind(root,opts,tr,closeSheet){
  const sheet=root.querySelector('.specimen-dialog'),lens=root.querySelector('.image-room');
  let baseY=null,gripMoved=false;
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-sheet')){if(gripMoved){gripMoved=false;return}sheet.classList.toggle('sheet-tall');b.setAttribute('aria-expanded',String(sheet.classList.contains('sheet-tall')))}
  },opts);
  root.addEventListener('pointerdown',e=>{const grip=e.target.closest('.sheet-grip');if(!grip)return;gripMoved=false;baseY=e.clientY;grip.setPointerCapture(e.pointerId)},opts);
  root.addEventListener('pointermove',e=>{if(baseY==null||!e.target.closest('.sheet-grip'))return;sheet.style.setProperty('--sheet-drag',clamp((e.clientY-baseY)*.35,-14,60)+'px')},opts);
  root.addEventListener('pointerup',e=>{if(baseY==null)return;const delta=e.clientY-baseY;baseY=null;sheet.style.removeProperty('--sheet-drag');if(Math.abs(delta)<26)return;gripMoved=true;
   if(delta>0&&!sheet.classList.contains('sheet-tall')){closeSheet();return}
   sheet.classList.toggle('sheet-tall',delta<0);sheet.querySelector('.sheet-grip')?.setAttribute('aria-expanded',String(delta<0));
  },opts);
  root.addEventListener('pointercancel',()=>{baseY=null;sheet.style.removeProperty('--sheet-drag')},opts);
  imageViewer(root,lens,tr,opts);
 }
 function imageViewer(root,lens,tr,opts){
  const stage=lens.querySelector('.lens-stage'),img=stage.querySelector('img'),display=lens.querySelector('[data-lens-reset]'),pointers=new Map();
  let scale=1,dx=0,dy=0,gesture=null,opener=null,lastTap=0,tapPoint=null;
  function paint(){
   const b=stage.getBoundingClientRect(),halfX=Math.max(0,(img.offsetWidth*scale-b.width)/2),halfY=Math.max(0,(img.offsetHeight*scale-b.height)/2);
   dx=clamp(dx,-halfX,halfX);dy=clamp(dy,-halfY,halfY);img.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')';
   display.textContent=Number(scale.toFixed(1))+'×';lens.querySelector('[data-lens-minus]').disabled=scale<=1;lens.querySelector('[data-lens-plus]').disabled=scale>=6;
  }
  function point(p){const b=stage.getBoundingClientRect();return {x:p.clientX-b.left-b.width/2,y:p.clientY-b.top-b.height/2}}
  function setScale(n,x=0,y=0){const next=clamp(n,1,6);dx=x-(x-dx)*next/scale;dy=y-(y-dy)*next/scale;scale=next;paint()}
  function startGesture(){const [a,b]=pointers.values();if(!a){gesture=null;return}const pa=point(a),pb=b?point(b):pa;gesture={x:(pa.x+pb.x)/2,y:(pa.y+pb.y)/2,d:b?Math.max(1,dist(a,b)):1,scale,dx,dy}}
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
   if(b.dataset.lens){const row=I[b.dataset.lens];if(!row)return;const file=b.dataset.view>0?row.archivos_complementarios?.[Number(b.dataset.view)-1]:row;if(!file)return;opener=b;scale=1;dx=dy=0;lastTap=0;lens.querySelector('#lens-title').textContent=row.descripción;img.src=file.archivo;img.alt=file.contenido||row.descripción;lens.showModal();document.body.classList.add('lens-open');paint();lens.querySelector('[data-lens-close]').focus({preventScroll:true})}
   if(!lens.open)return;if(b.hasAttribute('data-lens-close'))lens.close();
   if(b.hasAttribute('data-lens-plus'))setScale(scale*1.5);
   if(b.hasAttribute('data-lens-minus'))setScale(scale/1.5);
   if(b.hasAttribute('data-lens-reset'))setScale(1);
  },opts);
  stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);tapPoint=pointers.size===1?point(e):null;startGesture()},opts);
  stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!gesture)return;pointers.set(e.pointerId,e);const [a,b]=pointers.values(),pa=point(a),pb=b?point(b):pa;
   scale=b?clamp(gesture.scale*dist(a,b)/gesture.d,1,6):gesture.scale;
   dx=(pa.x+pb.x)/2-(gesture.x-gesture.dx)*scale/gesture.scale;dy=(pa.y+pb.y)/2-(gesture.y-gesture.dy)*scale/gesture.scale;paint();
   if(tapPoint&&Math.hypot(pa.x-tapPoint.x,pa.y-tapPoint.y)>9)tapPoint=null;
  },opts);
  function release(e){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);
   if(!pointers.size&&tapPoint&&e.type==='pointerup'){const now=performance.now();if(lastTap&&now-lastTap<300){setScale(scale>1.1?1:2.5,tapPoint.x,tapPoint.y);lastTap=0}else lastTap=now}
   tapPoint=null;startGesture();
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,release,opts);
  img.addEventListener('load',paint,opts);
  const resize=new ResizeObserver(()=>{if(lens.open)paint()});resize.observe(stage);opts.signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
  lens.addEventListener('close',()=>{pointers.clear();gesture=null;document.body.classList.remove('lens-open');opener?.focus({preventScroll:true})},opts);
 }
 return {icon,dialogs,bind};
})();

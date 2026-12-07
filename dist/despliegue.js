'use strict';

// Each arriving shard uncovers a tile of the live, scrollable record underneath.
function specimenParticles(dialog, paper, thumb) {
  if (!thumb?.complete || !thumb.naturalWidth) return null;
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  if (!ctx) return null;
  canvas.className = 'specimen-grains';
  canvas.setAttribute('aria-hidden', 'true');
  const view = dialog.getBoundingClientRect(), end = paper.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(view.width*dpr);
  canvas.height = Math.round(view.height*dpr);
  ctx.scale(dpr,dpr);
  ctx.translate(-view.left,-view.top);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg'), mask = document.createElementNS(ns,'clipPath');
  svg.setAttribute('class','specimen-mask');
  svg.setAttribute('aria-hidden','true');
  mask.id = 'specimen-grain-mask';
  mask.setAttribute('clipPathUnits','objectBoundingBox');
  svg.append(mask);
  dialog.append(svg,canvas);
  paper.style.clipPath = 'url(#'+mask.id+')';

  function contain(rect) {
    const fit = Math.min(rect.width/thumb.naturalWidth,rect.height/thumb.naturalHeight);
    const w = thumb.naturalWidth*fit,h = thumb.naturalHeight*fit;
    return {x:rect.x+(rect.width-w)/2,y:rect.y+(rect.height-h)/2,w,h};
  }
  const src = contain(thumb.getBoundingClientRect());
  const photo = paper.querySelector('.open-lens img');
  const hero = photo?.getBoundingClientRect();
  const dest = hero?.width && hero.top >= end.top && hero.bottom <= end.bottom ? contain(hero) : null;
  const clamp = x => Math.max(0,Math.min(1,x));
  const smooth = x => { const v=clamp(x);return v*v*(3-2*v); };
  const cols = 8, rows = Math.min(15,Math.max(5,Math.round(cols*end.height/end.width)));
  const cells = [];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const clip = document.createElementNS(ns,'rect');
    const u=(i+.5)/cols,v=(j+.5)/rows,seed=((j*cols+i+.5)*.618033989)%1;
    clip.setAttribute('x',i/cols);clip.setAttribute('y',j/rows);
    clip.setAttribute('width',1/cols+.0006);clip.setAttribute('height',0);
    mask.append(clip);
    cells.push({u,v,seed,clip,last:-1,delay:.04+.13*seed,
      arrival:.39+.22*Math.hypot(u-.5,v-.45)+.15*seed});
  }
  const grains = [];
  const nx = 12, ny = Math.min(20,Math.max(4,Math.round(nx*src.h/src.w)));
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    grains.push({u:i/nx,v:j/ny,seed:((j*nx+i+.5)*.754877666)%1});
  }
  function draw(t) {
    ctx.clearRect(view.x,view.y,view.width,view.height);
    for(const c of cells){
      const travel=smooth((t-c.delay)/(c.arrival-c.delay));
      const reveal=smooth((t-c.arrival+.035)/.24);
      if (reveal !== c.last) {
        const width = reveal * (1 / cols + .0006);
        const height = reveal * (1 / rows + .0006);
        c.clip.setAttribute('x', c.u - width / 2);
        c.clip.setAttribute('y', c.v - height / 2);
        c.clip.setAttribute('width', width);
        c.clip.setAttribute('height', height);
        c.clip.setAttribute('rx', width * (1 - reveal) / 2);
        c.last = reveal;
      }
      if(t<=c.delay||reveal>=1)continue;
      const ax=src.x+c.u*src.w,ay=src.y+c.v*src.h;
      const arch=Math.sin(Math.PI*travel),bend=(c.seed-.5)*52;
      const x=ax+(end.x+c.u*end.width-ax)*travel+bend*arch;
      const y=ay+(end.y+c.v*end.height-ay)*travel-arch*(14+24*c.seed);
      const size=2+4*arch;
      ctx.globalAlpha=(1-reveal)*smooth((t-c.delay)/.07);
      ctx.drawImage(thumb,c.u*(thumb.naturalWidth-1),c.v*(thumb.naturalHeight-1),1,1,x-size/2,y-size/2,size,size);
      ctx.fillStyle=c.seed>.7?'#ffde9c':'#e6c99b';
      ctx.fillRect(x-size/2,y-size/2,size,.9);
    }
    const handoff=smooth((t-.79)/.18);
    if(dest)photo.style.opacity=handoff;
    for(const g of grains){
      const travel=smooth((t-.12*g.seed)/(.72+.10*g.seed));
      const arc=Math.sin(Math.PI*travel),u=g.u+.5/nx,v=g.v+.5/ny;
      const ax=src.x+u*src.w,ay=src.y+v*src.h;
      const target=dest||{x:end.x,y:end.y,w:end.width,h:end.height};
      const x=ax+(target.x+u*target.w-ax)*travel+arc*(u-.5)*95;
      const y=ay+(target.y+v*target.h-ay)*travel+arc*(v-.5)*76;
      const w=(src.w+(target.w-src.w)*travel)/nx*(1-.48*arc);
      const h=(src.h+(target.h-src.h)*travel)/ny*(1-.48*arc);
      ctx.globalAlpha=dest?1-handoff:1-smooth((t-.22)/.43);
      if(ctx.globalAlpha>0)ctx.drawImage(thumb,g.u*thumb.naturalWidth,g.v*thumb.naturalHeight,
        thumb.naturalWidth/nx,thumb.naturalHeight/ny,x-w/2,y-h/2,w+.12,h+.12);
    }
    ctx.globalAlpha=1;
  }
  return {draw,remove(){
    canvas.remove();svg.remove();paper.style.removeProperty('clip-path');
    if(dest)photo.style.removeProperty('opacity');
  }};
}

function specimenFold(dialog, signal) {
  const paper = dialog.querySelector('.specimen-paper');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let trigger, flight, moving, closing = false;
  let animations = [];
  let frame = 0;

  function clear() {
    cancelAnimationFrame(frame);
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations = [];
    flight?.remove();
    flight = null;
    moving?.classList.remove('fold-source');
    moving = null;
  }

  function settle() {
    clear();
    if (closing && dialog.open) dialog.close();
    closing = false;
  }

  function play(back) {
    const mount = trigger?.querySelector('.twig-art,.archive-print,.tile-art') || trigger;
    if (!mount?.isConnected || reduced.matches || !paper.animate) return settle();
    const start = mount.getBoundingClientRect();
    const end = paper.getBoundingClientRect();
    if (!start.width || !start.height || !end.width || !end.height) return settle();
    const thumb = mount.querySelector('img');
    flight = specimenParticles(dialog,paper,thumb);
    const timing = {duration: flight ? 820 : 560, easing: 'cubic-bezier(.28,.04,.18,1)', fill: 'both'};
    const folded = 'translate(' + (start.left - end.left) + 'px,' + (start.top - end.top) +
      'px) scale(' + start.width / end.width + ',' + start.height / end.height + ')';
    const hinge = start.top + start.height / 2 < end.top + end.height / 2 ? 1 : -1;
    const inset = hinge > 0 ? 'inset(0 0 48% 0 round 18px)' : 'inset(48% 0 0 0 round 18px)';
    const sheet = paper.animate(flight ? [{opacity:0},{opacity:1,offset:.5},{opacity:1}] : [
      {transform: folded, clipPath: 'inset(0 round 24px)', opacity: 0},
      {offset: .38, transform: 'translate(' + (start.left - end.left) * .22 + 'px,' +
        (start.top - end.top) * .22 + 'px) perspective(1000px) rotateX(' + hinge * 27 +
        'deg) scale(.78,.64)', clipPath: inset, opacity: .96},
      {transform: 'none', clipPath: 'inset(0 round 18px)', opacity: 1}
    ], timing);
    animations.push(sheet, dialog.animate([{backgroundColor:'transparent'}, {backgroundColor:'rgba(8,23,31,.54)'}], timing));

    if (flight) {
      moving = thumb;
      thumb.classList.add('fold-source');
    }
    if (back) {
      for (const animation of animations) {
        animation.currentTime = timing.duration;
        animation.updatePlaybackRate(-1.45);
      }
    }
    if(flight){
      const tick=()=>{
        flight.draw(Math.max(0,Math.min(1,(sheet.currentTime??0)/timing.duration)));
        frame=requestAnimationFrame(tick);
      };
      tick();
    }
    sheet.onfinish = settle;
  }

  function close() {
    if (!dialog.open || closing) return;
    closing = true;
    if (animations.length) {
      animations.forEach(a => a.reverse());
    } else {
      play(true);
    }
  }

  function open(button) {
    clear();
    closing = false;
    trigger = button;
    const anchor = button.getBoundingClientRect();
    paper.style.setProperty('--anchor-x', (anchor.left + anchor.width / 2) + 'px');
    dialog.classList.remove('sheet-tall');
    dialog.showModal();
    paper.scrollTop = 0;
    document.body.classList.add('drawer-open');
    dialog.querySelector('[data-close]').focus({preventScroll:true});
    play(false);
  }
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); }, {signal});
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); }, {signal});
  dialog.addEventListener('close', () => {
    clear();
    closing = false;
    document.body.classList.remove('drawer-open');
    trigger?.focus({preventScroll:true});
  }, {signal});
  reduced.addEventListener('change', () => { if (animations.length) settle(); }, {signal});
  window.addEventListener('resize', () => { if (animations.length) settle(); }, {signal});
  signal.addEventListener('abort', clear, {once:true});
  return {open, close};
}

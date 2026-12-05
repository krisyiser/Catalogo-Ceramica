'use strict';

// The destination of each grain is sampled from the actual visible period bands.
function formTimeline(sc, segments, colors, reduced, signal, revealBranches){
 const bounds=sc.getBoundingClientRect(),width=sc.clientWidth,height=sc.clientHeight;
 const bands=segments.map((node,i)=>{
  const r=node.getBoundingClientRect();
  return {node,color:colors[i],left:r.left-bounds.left,right:r.right-bounds.left,top:r.top-bounds.top,height:r.height};
 }).filter(b=>b.right>0&&b.left<width);
 if(!bands.length||!height||document.hidden||reduced.matches)return;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const dpr=Math.min(devicePixelRatio||1,1.75);
 canvas.className='rail-dust';
 canvas.setAttribute('aria-hidden','true');
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 Object.assign(canvas.style,{left:sc.scrollLeft+'px',width:width+'px',height:height+'px'});
 ctx.scale(dpr,dpr);
 sc.append(canvas);

 const clamp=n=>Math.max(0,Math.min(1,n));
 const grains=[];
 const spacing=Math.max(6,Math.sqrt(width*bands[0].height/1100));
 for(const band of bands){
  const left=Math.max(0,band.left),right=Math.min(width,band.right);
  for(let row=0;row<Math.floor(band.height/spacing);row++){
   for(let x=left+spacing*(row%2 ? .75 : .25);x<right;x+=spacing){
    const y=band.top+(row+.5)*spacing;
    const side=Math.random()<.5?-1:1;
    const phase=Math.random()*Math.PI*2;
    const bright=Math.random();
    grains.push({x,y,dx:(Math.random()-.5)*width*.88,
     dy:side*(.1+.36*Math.random())*height,bend:Math.cos(phase)*width*.1,
     start:.10*Math.random()+.055*x/width,land:.45+.28*x/width+.07*Math.random(),
     size:spacing*(.18+Math.random()*.31),angle:phase,glint:bright>.954,
     color:bright>.88?'#ffdf9d':bright>.68?'#d3fff0':band.color});
   }
  }
 }
 const controls=new AbortController(),options={signal:controls.signal,capture:true};
 let raf=0;
 function finish(){
  cancelAnimationFrame(raf);controls.abort();canvas.remove();
  for(const b of bands)b.node.style.removeProperty('clip-path');
  revealBranches(1);
 }
 for(const event of ['pointerdown','wheel','keydown','focusin','input'])document.addEventListener(event,finish,options);
 window.addEventListener('hashchange',finish,options);
 document.addEventListener('visibilitychange',finish,options);
 reduced.addEventListener('change',finish,options);
 signal.addEventListener('abort',finish,{once:true,signal:controls.signal});
 const initialLeft=sc.scrollLeft;
 sc.addEventListener('scroll',()=>{if(Math.abs(sc.scrollLeft-initialLeft)>1)finish()},options);
 const start=performance.now();
 function draw(now){
  const t=clamp((now-start)/2200);
  if(t>=1||width!==sc.clientWidth||Math.abs(height-sc.clientHeight)>4){finish();return}
  ctx.clearRect(0,0,width,height);
  const front=clamp((t-.53)/.32)*width;
  for(const b of bands){
   const cut=t<.53?100:100*clamp((b.right-front)/(b.right-b.left));
   b.node.style.clipPath='inset(0 '+cut+'% 0 0)';
  }
  for(const p of grains){
   const f=clamp((t-p.start)/(p.land-p.start));
   const remaining=(1-f)*(1-f)*(1+2*f);
   const arc=Math.sin(Math.PI*f);
   const x=p.x+p.dx*remaining+p.bend*arc;
   const y=p.y+p.dy*remaining+arc*Math.sin(p.angle+f*3)*height*.085;
   const opacity=clamp((t-p.start)*9)*(1-clamp((front-p.x)/30));
   if(opacity<=0)continue;
   const size=p.size*(.48+.52*f);
   if(p.glint&&arc>.08){
    // A few bright grains leave a short trace along their curved flight.
    ctx.globalAlpha=opacity*.48*arc;
    ctx.strokeStyle=p.color;ctx.lineWidth=1.1;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+clampTail((p.lastX??x)-x),y+clampTail((p.lastY??y)-y));ctx.stroke();
    ctx.fillStyle='#fff3d5';
    ctx.fillRect(x-size*2.8,y-.55,size*5.6,1.1);
    ctx.fillRect(x-.55,y-size*2.1,1.1,size*4.2);
   }
   p.lastX=x;p.lastY=y;
   ctx.globalAlpha=opacity;ctx.fillStyle=p.color;
   ctx.save();ctx.translate(x,y);ctx.rotate(remaining*p.angle);
   ctx.fillRect(-size,-size*.65,size*2,size*1.3);ctx.restore();
  }
  // A narrow band of light follows the join between the mosaic and the solid rail.
  if(t>.53&&t<.87){
   const band=bands[0],glow=ctx.createLinearGradient(front-30,0,front+12,0);
   glow.addColorStop(0,'transparent');glow.addColorStop(.7,'#fff3c6');glow.addColorStop(1,'transparent');
   ctx.globalAlpha=.6*Math.sin(Math.PI*clamp((t-.53)/.34));
   ctx.fillStyle=glow;ctx.fillRect(front-30,band.top,42,band.height);
  }
  ctx.globalAlpha=1;
  revealBranches(clamp((t-.67)/.30));
  raf=requestAnimationFrame(draw);
 }
 function clampTail(delta){return Math.max(-18,Math.min(18,delta*2.4))}
 draw(start);
}

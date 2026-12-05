'use strict';

function specimenFold(dialog, signal) {
  const paper = dialog.querySelector('.specimen-paper');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let trigger, flight, moving, closing = false;
  let animations = [];

  function clear() {
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations = [];
    flight?.remove();
    flight = null;
    moving?.classList.remove('fold-source');
    moving = null;
    paper.classList.remove('fold-illustration');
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
    const timing = {duration: 560, easing: 'cubic-bezier(.28,.04,.18,1)', fill: 'both'};
    const folded = 'translate(' + (start.left - end.left) + 'px,' + (start.top - end.top) +
      'px) scale(' + start.width / end.width + ',' + start.height / end.height + ')';
    const hinge = start.top + start.height / 2 < end.top + end.height / 2 ? 1 : -1;
    const inset = hinge > 0 ? 'inset(0 0 48% 0 round 18px)' : 'inset(48% 0 0 0 round 18px)';
    const thumb = mount.querySelector('img');
    const dest = paper.querySelector('.open-lens img')?.getBoundingClientRect();
    const sheet = paper.animate([
      {transform: folded, clipPath: 'inset(0 round 24px)', opacity: 0},
      {offset: .38, transform: 'translate(' + (start.left - end.left) * .22 + 'px,' +
        (start.top - end.top) * .22 + 'px) perspective(1000px) rotateX(' + hinge * 27 +
        'deg) scale(.78,.64)', clipPath: inset, opacity: .96},
      {transform: 'none', clipPath: 'inset(0 round 18px)', opacity: 1}
    ], timing);
    animations.push(sheet, dialog.animate([{backgroundColor:'transparent'}, {backgroundColor:'rgba(8,23,31,.54)'}], timing));

    if (thumb && dest?.width && dest.bottom > end.top && dest.top < end.bottom) {
      const src = thumb.getBoundingClientRect();
      // The moving print stays above both surfaces, including native modal layers.
      flight = document.createElement('img');
      flight.className = 'fold-print';
      flight.alt = '';
      flight.src = thumb.currentSrc || thumb.src;
      dialog.append(flight);
      moving = thumb;
      thumb.classList.add('fold-source');
      paper.classList.add('fold-illustration');
      const box = r => ({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
      animations.push(flight.animate([box(src), box(dest)], timing));
    }
    if (back) {
      for (const animation of animations) {
        animation.currentTime = timing.duration;
        animation.updatePlaybackRate(-1.45);
      }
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
  signal.addEventListener('abort', clear, {once:true});
  return {open, close};
}

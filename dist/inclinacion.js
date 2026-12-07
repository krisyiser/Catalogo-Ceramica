'use strict';

// Orientation controls the relative placement of the scenery only. The scroll camera owns selection.
function bindAtlasTilt(root, camera, reduced, signal, tr, draw) {
  const button = root.querySelector('.tilt-toggle');
  const Sensor = window.DeviceOrientationEvent;
  if (!window.isSecureContext || !Sensor || !navigator.maxTouchPoints) return;
  const notice = root.querySelector('.tilt-status');
  const options = {signal};
  let listening = false, pending = false, received = false, suspended = false;
  let reference, x = 0, y = 0, targetX = 0, targetY = 0;
  let frame = 0, previous = 0, timeout = 0, noticeTimeout = 0;

  function message(text) {
    clearTimeout(noticeTimeout);
    notice.textContent = text;
    noticeTimeout = setTimeout(() => { notice.textContent = ''; }, 4500);
  }
  function smooth(now) {
    frame = 0;
    const weight = 1 - Math.exp(-Math.min(now - previous, 64) / 100);
    previous = now;
    x += (targetX - x) * weight;
    y += (targetY - y) * weight;
    const settled = Math.max(Math.abs(x - targetX), Math.abs(y - targetY)) < .008;
    if (settled) { x = targetX; y = targetY; }
    draw(x,y);
    if (!settled) frame = requestAnimationFrame(smooth);
  }
  function reset(immediate) {
    cancelAnimationFrame(frame);
    frame = 0;
    reference = null;
    if (immediate && (x || y)) { x = y = 0; draw(0,0); }
  }
  function sample(event) {
    if (suspended || !Number.isFinite(event.beta) || !Number.isFinite(event.gamma)) return;
    if (!received) {
      received = true;
      clearTimeout(timeout);
      button.setAttribute('aria-pressed','true');
      notice.textContent = '';
    }
    const rad = Math.PI / 180;
    const b = event.beta * rad, g = event.gamma * rad;
    const a = (screen.orientation?.angle ?? window.orientation ?? 0) * rad;
    const lateral = Math.sin(g) * Math.cos(b), vertical = Math.sin(b);
    const gx = lateral * Math.cos(a) + vertical * Math.sin(a);
    const gy = vertical * Math.cos(a) - lateral * Math.sin(a);
    const gz = Math.cos(g) * Math.cos(b);
    if (!reference) reference = {gx, gy, gz};
    const pitch = Math.atan2(gy * reference.gz - gz * reference.gy, gy * reference.gy + gz * reference.gz);
    const clamp = v => Math.max(-1, Math.min(1, v));
    targetX = clamp((gx - reference.gx) / .32);
    targetY = clamp(pitch / .35);
    if (!frame && Math.max(Math.abs(targetX-x), Math.abs(targetY-y)) > .012) {
      previous = performance.now();
      frame = requestAnimationFrame(smooth);
    }
  }
  function stop() {
    window.removeEventListener('deviceorientation',sample);
    clearTimeout(timeout);
    listening = received = false;
    button.setAttribute('aria-pressed','false');
    reset(true);
  }
  function start() {
    if (listening || reduced.matches || signal.aborted) return;
    listening = true;
    window.addEventListener('deviceorientation',sample,{passive:true,signal});
  }
  function preference() {
    button.hidden = reduced.matches;
    if (reduced.matches) { stop(); notice.textContent=''; }
    else if (camera.tiltWanted !== false && (!Sensor.requestPermission || camera.tiltGranted)) start();
  }
  button.addEventListener('click',async () => {
    if (pending) return;
    if (received) { camera.tiltWanted = false; stop(); return; }
    pending = true;
    try {
      if (Sensor.requestPermission && !camera.tiltGranted) {
        const result = await Sensor.requestPermission();
        if (signal.aborted || reduced.matches) return;
        if (result !== 'granted') throw new Error('permission');
        camera.tiltGranted = true;
      }
      camera.tiltWanted = true;
      start();
      clearTimeout(timeout);
      message(tr('Inclina un poco el celular.','Tilt your phone slightly.'));
      timeout = setTimeout(() => {
        if (!received) { stop(); message(tr('Este navegador no recibe datos de inclinación.','This browser is not receiving tilt data.')); }
      },3500);
    } catch {
      if (!signal.aborted) message(tr('Para usar la inclinación, permite el acceso al movimiento en tu navegador.','Allow motion access in your browser to use tilt.'));
    } finally { pending = false; }
  },options);
  function pauseForReading() {
    suspended = document.hidden || !!root.querySelector('dialog[open]');
    reset(false); // Freeze the thumbnail during the flight to the sheet and on return.
  }
  const dialogs = new MutationObserver(pauseForReading);
  root.querySelectorAll('dialog').forEach(d => dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
  pauseForReading();
  document.addEventListener('visibilitychange',pauseForReading,options);
  const rotate = () => reset(true);
  screen.orientation?.addEventListener('change',rotate,options);
  window.addEventListener('orientationchange',rotate,options);
  reduced.addEventListener('change',preference,options);
  signal.addEventListener('abort',() => {
    dialogs.disconnect(); cancelAnimationFrame(frame); clearTimeout(timeout); clearTimeout(noticeTimeout);
  },{once:true});
  preference();
}

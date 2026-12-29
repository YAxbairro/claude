// One finger does everything: tap the ground to go there, or drag anywhere to
// steer like a joystick. Keyboard (arrows/WASD + space) works on a computer.
export type Tap = { x: number; y: number };
export function createInput(el: HTMLElement, joy: HTMLElement, knob: HTMLElement) {
  const s = { x: 0, y: 0, on: false, jump: false, act: false, tap: null as Tap | null, turn: 0, last: performance.now() };
  const keys = new Set<string>();
  let id = -1, x0 = 0, y0 = 0, moved = false; const others = new Map<number, number>();
  const R = 62;
  const kb = () => { if (id >= 0) return; const k = (a: string, b: string) => (keys.has(a) || keys.has(b) ? 1 : 0); s.x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); s.y = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'); s.on = !!(s.x || s.y); if (s.on) s.last = performance.now(); };
  const kd = (e: KeyboardEvent) => { if (/Arrow|Space/.test(e.code)) e.preventDefault(); keys.add(e.code); if (e.code === 'Space') s.jump = true; if (e.code === 'Enter' || e.code === 'KeyE') s.act = true; kb(); };
  const ku = (e: KeyboardEvent) => { keys.delete(e.code); kb(); };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  el.addEventListener('pointerdown', (e) => {
    s.last = performance.now();
    if (id >= 0) { others.set(e.pointerId, e.clientX); return; }
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; moved = false; try { el.setPointerCapture(id); } catch { /* synthetic event */ }
  });
  el.addEventListener('pointermove', (e) => {
    if (others.has(e.pointerId)) { s.turn -= (e.clientX - others.get(e.pointerId)!) * 0.008; others.set(e.pointerId, e.clientX); return; }
    if (e.pointerId !== id) return;
    let dx = e.clientX - x0, dy = e.clientY - y0; const d = Math.hypot(dx, dy);
    if (!moved && d < 16) return;
    if (!moved) { moved = true; joy.style.left = x0 + 'px'; joy.style.top = y0 + 'px'; joy.classList.add('on'); }
    if (d > R) { // the base follows the finger, so it never runs out of room
      x0 += dx * (1 - R / d); y0 += dy * (1 - R / d); joy.style.left = x0 + 'px'; joy.style.top = y0 + 'px'; dx *= R / d; dy *= R / d;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    s.x = dx / R; s.y = -dy / R; s.on = true; s.last = performance.now();
  });
  const end = (e: PointerEvent) => {
    others.delete(e.pointerId);
    if (e.pointerId !== id) return;
    id = -1; joy.classList.remove('on'); s.x = s.y = 0; s.on = false;
    if (!moved && e.type === 'pointerup') s.tap = { x: e.clientX, y: e.clientY };
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  return { s, reset: () => { id = -1; keys.clear(); s.x = s.y = 0; s.on = false; s.tap = null; joy.classList.remove('on'); }, dispose: () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); } };
}

export function mountSlides(root) {
  if (!root) return () => {};
  const panels = [...root.querySelectorAll('.panel')];
  const buttons = [...root.querySelectorAll('[data-slide]')];
  const controller = new AbortController();
  const on = (type, handler) => root.addEventListener(type, handler, {signal:controller.signal});
  let active = 0, start;
  function show(index, direction) {
    const next = (index + panels.length) % panels.length;
    if (active === next) return;
    root.style.setProperty('--enter', direction > 0 ? '26px' : '-26px');
    panels[active].hidden = true;
    buttons[active].setAttribute('aria-pressed', 'false');
    active = next;
    panels[active].hidden = false;
    buttons[active].setAttribute('aria-pressed', 'true');
  }
  on('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const delta = Number(button.dataset.step) || Number(button.dataset.slide) - active;
    show(active + delta, delta);
  });
  on('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const delta = e.key === 'ArrowLeft' ? -1 : 1;
    show(active + delta, delta);
    buttons[active].focus({preventScroll:true});
  });
  on('touchstart', e => {
    start = e.touches.length === 1 && !e.target.closest('a,button') ? e.touches[0] : null;
  });
  on('touchcancel', () => { start = null; });
  on('touchend', e => {
    if (!start) return;
    const dx = start.clientX - e.changedTouches[0].clientX;
    const dy = start.clientY - e.changedTouches[0].clientY;
    start = null;
    if (Math.abs(dx) < 42 || Math.abs(dx) < 1.6 * Math.abs(dy)) return;
    show(active + Math.sign(dx), dx);
  });
  return () => controller.abort();
}

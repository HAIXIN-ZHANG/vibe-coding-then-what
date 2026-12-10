type Axis = { value: number; velocity: number };
type Pose = { rect: DOMRect; clip: readonly number[] };
type Drag = {
  id: number; startX: number; startY: number; offsetX: number; offsetY: number;
  lastX: number; lastY: number; lastAt: number; velocityX: number; velocityY: number;
};

const opening = { response: .42, damping: .86 };
const closing = { response: .36, damping: 1 };
const projectionSeconds = .14;
const dismissDistance = 130;
const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value));
const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;
const axis = (): Axis => ({ value: 0, velocity: 0 });

function step(axis: Axis, target: number, seconds: number, spring: typeof opening) {
  const frequency = 2 * Math.PI / spring.response;
  const count = Math.max(1, Math.ceil(seconds / .008));
  const delta = seconds / count;
  for (let i = 0; i < count; i++) {
    const acceleration = (target - axis.value) * frequency ** 2 - 2 * spring.damping * frequency * axis.velocity;
    axis.velocity += acceleration * delta;
    axis.value += axis.velocity * delta;
  }
}

function measure(art: SVGSVGElement, viewport: DOMRect): Pose {
  const rect = art.getBoundingClientRect();
  return { rect, clip: [
    clamp((viewport.top - rect.top) / rect.height),
    clamp((rect.right - viewport.right) / rect.width),
    clamp((rect.bottom - viewport.bottom) / rect.height),
    clamp((viewport.left - rect.left) / rect.width),
  ] };
}

export function chapterFigureMotion(
  dialog: HTMLDialogElement, viewport: HTMLElement, inline: SVGSVGElement,
  enlarged: SVGSVGElement, flight: HTMLElement,
) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const progress = axis();
  const x = axis();
  const y = axis();
  let from: Pose | undefined;
  let to: Pose | undefined;
  let goal: 0 | 1 = 1;
  let frame = 0;
  let last = 0;
  let drag: Drag | undefined;

  function dragSurface() {
    dialog.toggleAttribute('data-figure-drag-art', viewport.scrollHeight <= viewport.clientHeight + 1);
  }

  function stopFrame() {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
  }

  function clearFlight() {
    delete dialog.dataset.figureMotion;
    dialog.style.removeProperty('--figure-panel-opacity');
    dialog.style.removeProperty('--figure-backdrop-opacity');
    dialog.style.removeProperty('--figure-drag-offset');
    flight.removeAttribute('style');
    flight.replaceChildren();
    from = to = undefined;
  }

  function finish(target: 0 | 1) {
    stopFrame();
    if (drag && dialog.hasPointerCapture(drag.id)) dialog.releasePointerCapture(drag.id);
    drag = undefined;
    progress.value = target;
    progress.velocity = x.value = x.velocity = y.value = y.velocity = 0;
    clearFlight();
    if (target === 0 && dialog.open) dialog.close();
  }

  function prepare() {
    if (from && to) return true;
    const source = measure(inline, new DOMRect(0, 0, window.innerWidth, window.innerHeight));
    const destination = measure(enlarged, viewport.getBoundingClientRect());
    if (!source.rect.width || !source.rect.height || source.clip[0] + source.clip[2] >= 1 ||
        !destination.rect.width || !destination.rect.height) return false;

    from = source;
    to = destination;
    flight.replaceChildren(enlarged.cloneNode(true));
    flight.style.inlineSize = `${destination.rect.width}px`;
    return true;
  }

  function draw(phase: 'opening' | 'closing' | 'dragging') {
    if (!from || !to) return;
    dialog.dataset.figureMotion = phase;
    const destination = to;
    const p = progress.value;
    const dampBackdrop = 1 - clamp(Math.abs(y.value) / 420, .75);
    const size = lerp(from.rect.width, to.rect.width, p) / to.rect.width;
    const left = lerp(from.rect.left, to.rect.left, p) + x.value;
    const top = lerp(from.rect.top, to.rect.top, p) + y.value;
    flight.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${size})`;
    flight.style.clipPath = `inset(${from.clip.map((value, i) => `${lerp(value, destination.clip[i], clamp(p)) * 100}%`).join(' ')})`;
    dialog.style.setProperty('--figure-panel-opacity', String(clamp((p - .55) / .45) * dampBackdrop));
    dialog.style.setProperty('--figure-backdrop-opacity', String(.6 * clamp(p) * dampBackdrop));
    dialog.style.setProperty('--figure-drag-offset', `translate3d(${x.value}px, ${y.value}px, 0)`);
  }

  function animate(target: 0 | 1) {
    goal = target;
    stopFrame();
    if (preference.matches || !prepare()) {
      finish(target);
      return;
    }

    const spring = target ? opening : closing;
    const phase = target ? 'opening' : 'closing';
    last = performance.now();
    draw(phase);
    function update(now: number) {
      const delta = clamp((now - last) / 1000, .05);
      last = now;
      step(progress, target, delta, spring);
      step(x, 0, delta, closing);
      step(y, 0, delta, closing);
      if (Math.abs(progress.value - target) < .002 && Math.abs(progress.velocity) < .02 &&
          Math.abs(x.value) + Math.abs(y.value) < .75 && Math.abs(x.velocity) + Math.abs(y.velocity) < 4) {
        finish(target);
        return;
      }
      draw(phase);
      frame = window.requestAnimationFrame(update);
    }
    frame = window.requestAnimationFrame(update);
  }

  function move(event: PointerEvent, active: Drag) {
    const delta = event.timeStamp - active.lastAt;
    if (delta > 0 && (event.clientX !== active.lastX || event.clientY !== active.lastY)) {
      active.velocityX = (event.clientX - active.lastX) * 1000 / Math.max(delta, 8);
      active.velocityY = (event.clientY - active.lastY) * 1000 / Math.max(delta, 8);
      active.lastX = event.clientX;
      active.lastY = event.clientY;
      active.lastAt = event.timeStamp;
    }
    x.value = active.offsetX + event.clientX - active.startX;
    const down = event.clientY - active.startY;
    y.value = active.offsetY + (down < 0 ? down * .35 : down);
  }

  function interruption() {
    if (frame || drag) finish(drag ? 1 : goal);
    if (dialog.open) dragSurface();
  }
  preference.addEventListener('change', interruption);
  window.addEventListener('resize', interruption);
  dragSurface();

  return {
    open() { animate(1); },
    close() {
      if (goal === 0 && !drag) return;
      if (drag && dialog.hasPointerCapture(drag.id)) dialog.releasePointerCapture(drag.id);
      drag = undefined;
      animate(0);
    },
    settleOpen() { goal = 1; finish(1); },
    syncDragSurface: dragSurface,
    pointerDown(event: PointerEvent) {
      if (drag || event.button !== 0 || !event.isPrimary || !(event.target instanceof Element) ||
          event.target.closest('button')) return;
      const actions = event.target.closest('.chapter-figure-dialog-actions');
      const artwork = viewport.contains(event.target) && !dialog.hasAttribute('data-zoomed') &&
        dialog.hasAttribute('data-figure-drag-art');
      const moving = dialog.hasAttribute('data-figure-motion') && event.target === dialog;
      const bounds = moving ? flight.getBoundingClientRect() : null;
      const catching = bounds && event.clientX >= bounds.left && event.clientX <= bounds.right &&
        event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (!actions && !artwork && !catching) return;
      // Once the figure owns the drag, do not start browser text selection or drag and drop.
      event.preventDefault();
      stopFrame();
      drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY,
        offsetX: x.value, offsetY: y.value, lastX: event.clientX, lastY: event.clientY,
        lastAt: event.timeStamp, velocityX: 0, velocityY: 0 };
      dialog.setPointerCapture(event.pointerId);
    },
    pointerMove(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return;
      move(event, drag);
      if (!preference.matches && prepare()) draw('dragging');
    },
    pointerEnd(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return;
      const cancelled = event.type !== 'pointerup';
      if (!cancelled) move(event, drag);
      const moving = !cancelled && event.timeStamp - drag.lastAt < 70;
      x.velocity = moving ? drag.velocityX : 0;
      y.velocity = moving ? drag.velocityY : 0;
      const displacement = y.value + y.velocity * projectionSeconds;
      drag = undefined;
      animate(!cancelled && displacement > dismissDistance ? 0 : 1);
    },
    destroy() {
      stopFrame();
      clearFlight();
      delete dialog.dataset.figureDragArt;
      preference.removeEventListener('change', interruption);
      window.removeEventListener('resize', interruption);
    },
  };
}

type Point = { x: number; y: number };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const center = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export function enableGestures(stage: HTMLElement, zoom: HTMLButtonElement, navigate: (step: number) => void) {
  const pointers = new Map<number, Point>();
  let start: Point;
  let moved = false;
  let pinched = false;
  let scale = 1;
  let x = 0;
  let y = 0;

  // Mantiene el punto bajo los dedos y limita el desplazamiento al borde de la captura.
  function transform(factor: number, from = { x: 0, y: 0 }, to = from) {
    const image = stage.querySelector("img");
    const previous = scale;
    scale = Math.min(5, Math.max(1, scale * factor));
    const limit = (value: number, size: number, viewport: number) => {
      const bound = Math.max(0, (size * scale - viewport) / 2);
      return Math.max(-bound, Math.min(bound, value));
    };
    if (image) {
      x = limit(to.x + (x - from.x) * scale / previous, image.offsetWidth, stage.clientWidth);
      y = limit(to.y + (y - from.y) * scale / previous, image.offsetHeight, stage.clientHeight);
      image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    } else {
      x = y = 0;
    }
    stage.toggleAttribute("data-zoomed", scale > 1);
    zoom.setAttribute("aria-pressed", String(scale > 1));
    zoom.setAttribute("aria-label", scale > 1 ? "Restablecer zoom" : "Ampliar imagen");
  }

  function point(event: MouseEvent) {
    const rect = stage.getBoundingClientRect();
    return { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 };
  }

  function reset() {
    pointers.clear();
    transform(1 / scale);
  }

  zoom.addEventListener("click", () => scale > 1 ? reset() : transform(2));
  stage.addEventListener("click", event => {
    if (!moved && event.target instanceof HTMLImageElement) {
      if (scale > 1) reset();
      else transform(2, point(event));
    }
  });

  stage.addEventListener("pointerdown", event => {
    if (event.button !== 0 || pointers.size >= 2) return;
    if (!pointers.size) {
      start = point(event);
      moved = pinched = false;
    } else {
      moved = pinched = true;
    }
    pointers.set(event.pointerId, point(event));
    (event.target as Element).setPointerCapture(event.pointerId);
  });

  stage.addEventListener("pointermove", event => {
    const old = pointers.get(event.pointerId);
    if (!old) return;
    const next = point(event);
    pointers.set(event.pointerId, next);
    if (distance(start, next) > 5) moved = true;
    if (pointers.size === 2) {
      const other = Array.from(pointers.values()).find(p => p !== next)!;
      transform(distance(next, other) / Math.max(1, distance(old, other)), center(old, other), center(next, other));
    } else if (scale > 1) {
      transform(1, old, next);
    }
  });

  stage.addEventListener("pointerup", event => {
    if (!pointers.delete(event.pointerId) || pinched || scale > 1) return;
    const end = point(event);
    const dx = end.x - start.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.y - start.y)) {
      moved = true;
      navigate(dx < 0 ? 1 : -1);
    }
  });
  stage.addEventListener("pointercancel", () => pointers.clear());
  new ResizeObserver(() => transform(1)).observe(stage);
  return { reset, moved: () => moved, scaleBy: (factor: number) => transform(factor) };
}

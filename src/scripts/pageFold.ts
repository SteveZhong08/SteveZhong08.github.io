// The crease is the perpendicular bisector of the corner and the pointer.
// Reflecting the paper across it keeps the lifted corner under the finger.
export function pageFold(turn: HTMLElement) {
  const front = turn.querySelector<HTMLElement>(".front")!;
  const back = turn.querySelector<HTMLElement>(".back")!;
  const crease = turn.querySelector<HTMLElement>(".crease")!;
  let side = 1;
  let top = false;
  let slope = 0;
  let progress = 0;
  let aspect = 1;
  let frame = 0;

  function clear() {
    cancelAnimationFrame(frame);
    turn.hidden = true;
    turn.style.removeProperty("--paper");
    turn.style.backgroundImage = "";
  }

  function draw() {
    const tilt = side * (top ? -slope : slope);
    const angle = Math.atan(tilt);
    const depth = progress * (1 + slope / aspect);
    const outer = side === 1 ? 100 : 0;
    const inner = 100 - outer;
    const near = outer - side * depth * 100;
    const x = top ? near : near + (100 * tilt) / aspect;
    const y = x - (100 * tilt) / aspect;
    front.style.clipPath = `polygon(${inner}% 0,${x}% 0,${y}% 100%,${inner}% 100%)`;
    back.style.clipPath = `polygon(${x}% 0,${outer}% 0,${outer}% 100%,${y}% 100%)`;
    const tx = x * (1 + Math.cos(2 * angle));
    const ty = x * Math.sin(2 * angle) * aspect;
    back.style.transform = `translate(${tx}%,${ty}%) rotate(${2 * angle}rad) scaleX(-1)`;
    crease.style.transform = `translateX(${x}%) rotate(${angle}rad) scaleX(${side}) translate(-50%,-25%)`;
    crease.style.opacity = String(
      Math.min(1, progress * 16, (1 - progress) * 10),
    );
  }

  function start(
    paper: string,
    underneath: string,
    direction: number,
    upper = false,
  ) {
    clear();
    side = direction;
    top = upper;
    slope = Math.tan((7 * Math.PI) / 180);
    progress = 0;
    turn.style.backgroundImage = `url("${underneath}")`;
    turn.style.setProperty("--paper", `url("${paper}")`);
    turn.hidden = false;
    aspect = turn.offsetWidth / turn.offsetHeight;
    draw();
  }

  function drag(distance: number, lift: number, width: number) {
    // Limit very steep folds when the pointer moves almost vertically.
    slope = Math.min(0.9, Math.max(0, lift) / Math.max(distance, 1));
    const depth = (Math.max(0, distance) * (1 + slope * slope)) / 2;
    progress = Math.min(1, depth / (width * (1 + slope / aspect)));
    draw();
  }

  function animate(target: number, duration: number) {
    cancelAnimationFrame(frame);
    const from = progress;
    const started = performance.now();
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - started) / duration));
      if (t === 1 && (target === 0 || target === 1)) return clear();
      // Ease in from rest for automatic turns, or ease out from a live drag.
      const ease = from === 0 ? t * t * (3 - 2 * t) : 1 - (1 - t) ** 3;
      progress = from + (target - from) * ease;
      draw();
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function settle(complete: boolean, duration: number) {
    animate(complete ? 1 : 0, duration);
  }

  function peek() {
    slope = 0.8;
    animate(0.052, 290);
  }

  // Recover the tip's position even if the user grabs it mid-peel.
  function grab(width: number) {
    cancelAnimationFrame(frame);
    const depth = progress * width * (1 + slope / aspect);
    const pull = (2 * depth) / (1 + slope * slope);
    return { pull, lift: pull * slope };
  }

  return { start, drag, settle, peek, grab, clear };
}

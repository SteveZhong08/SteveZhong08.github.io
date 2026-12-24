// Keep the highlight aligned after font loading, resizing and section changes.
const nav = document.querySelector<HTMLElement>("header nav")!;
const marker = nav.querySelector<HTMLElement>(".nav-marker")!;
function positionMarker() {
  const link = nav.querySelector<HTMLElement>("a.active");
  if (!link || !link.offsetWidth) {
    nav.classList.toggle("has-marker", false);
    return;
  }
  marker.style.transform = `translateX(${link.offsetLeft}px)`;
  marker.style.width = link.offsetWidth + "px";
  nav.classList.toggle("has-marker", true);
}
new ResizeObserver(positionMarker).observe(nav);
const activeLinkObserver = new MutationObserver(positionMarker);
nav
  .querySelectorAll("a")
  .forEach((link) =>
    activeLinkObserver.observe(link, { attributeFilter: ["class"] }),
  );
positionMarker();

const motion = matchMedia("(prefers-reduced-motion: no-preference)");

function countUp(stats: Element) {
  const numbers = Array.from(stats.querySelectorAll("strong"), (node) => ({
    node,
    total: Number(node.dataset.total),
  }));
  const start = performance.now();
  function tick(now: number) {
    const progress =
      motion.matches && stats.classList.contains("entered")
        ? Math.min(1, Math.max(0, (now - start) / 1050))
        : 1;
    for (const { node, total } of numbers) {
      node.textContent = String(Math.round(total * (1 - (1 - progress) ** 3)));
    }
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if (motion.matches && "IntersectionObserver" in window) {
  // Remember only entrances that actually played, even across a tab refresh.
  const storageKey = "portfolio:entrances:" + location.pathname;
  const seen = new Set<string>();
  try {
    for (const key of JSON.parse(sessionStorage.getItem(storageKey) ?? "[]"))
      seen.add(key);
  } catch {
    // Storage may be unavailable. In-memory tracking still works.
  }
  window.addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify([...seen]));
    } catch {
      // Leave the current page's tracking intact.
    }
  });

  const about = document.querySelector("#about");
  if (about && !seen.has("intro")) {
    about.classList.add("intro-enter");
    seen.add("intro");
  }

  // Trigger after part of each element is in view. Stagger rows that arrive
  // in separate frames, as well as cards that come into view together.
  function observe(group: string, selector: string, threshold: number) {
    const keys = new WeakMap<Element, string>();
    const observer = new IntersectionObserver(
      (entries) => {
        const siblings = new Map<Element, number>();
        for (const entry of entries) {
          const element = entry.target as HTMLElement | SVGSVGElement;
          if (element.classList.contains("entered")) {
            // A hidden drawer would otherwise restart CSS animations on reopen.
            if (!entry.isIntersecting) {
              observer.unobserve(element);
              element.classList.remove("reveal", "entered");
            }
            continue;
          }
          if (entry.intersectionRatio < threshold) continue;
          seen.add(keys.get(element)!);
          const parent = element.parentElement!;
          const index = element.matches(".time-row, .breakdown a")
            ? Array.from(parent.querySelectorAll(":scope > a")).indexOf(element)
            : (siblings.get(parent) ?? 0);
          siblings.set(parent, index + 1);
          element.style.setProperty(
            "--stagger",
            Math.min(index * 95, 475) + "ms",
          );
          element.classList.add("entered");
          if (element.matches(".stats")) countUp(element);
        }
      },
      { threshold: [0, threshold] },
    );
    document.querySelectorAll(selector).forEach((target, index) => {
      const key = group + index;
      if (seen.has(key)) return;
      keys.set(target, key);
      target.classList.add("reveal");
      observer.observe(target);
    });
  }
  observe(
    "section",
    "section > h2, .shortcuts a, .degree-card, .credential, .time-row, .stats, .breakdown a, .topics a, .focus a",
    0.35,
  );
  observe("card", ".project, .snapshot .chips", 0.22);
  observe("preview", ".preview", 0.55);
  observe("graph", ".radial", 0.3);
  observe(
    "view",
    ".drawer-body > [data-page], .gallery figure, .explorer .selection",
    0.01,
  );
}

for (const card of document.querySelectorAll<HTMLElement>(".project")) {
  card.onpointermove = (event) => {
    if (!motion.matches || event.pointerType !== "mouse") return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.style.setProperty("--tilt-x", -y * 7 + "deg");
    card.style.setProperty("--tilt-y", x * 8 + "deg");
  };
  card.onpointerleave = () => {
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
  };
}
export {};

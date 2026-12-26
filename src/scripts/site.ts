const header = document.querySelector("header")!;
const menu = document.querySelector<HTMLButtonElement>(".menu")!;
const back = document.querySelector<HTMLAnchorElement>(".back-top")!;
const drawer = document.querySelector<HTMLDialogElement>("#drawer");
const lightbox = document.querySelector<HTMLDialogElement>(".lightbox")!;
const sections = Array.from(document.querySelectorAll("section"));
const home = !!drawer;

for (const button of document.querySelectorAll<HTMLButtonElement>(".more-list")) {
  const list = document.getElementById(button.getAttribute("aria-controls")!)!;
  const extra = list.querySelectorAll<HTMLElement>(":scope > [data-extra]");
  const show = (expanded: boolean) => {
    extra.forEach((item) => (item.hidden = !expanded));
    button.setAttribute("aria-expanded", String(expanded));
    button.querySelector("span")!.textContent =
      (expanded ? button.dataset.collapse : button.dataset.expand)!;
  };
  show(false);
  button.hidden = false;
  button.onclick = (event) => {
    const expand = button.getAttribute("aria-expanded") === "false";
    show(expand);
    if (expand) {
      const first = extra[0];
      if (event.detail === 0) (first.querySelector("a") ?? first).focus();
      first.scrollIntoView({ block: "nearest" });
    } else button.scrollIntoView({ block: "nearest" });
    updateNav();
  };
}

function toggleMenu(open: boolean) {
  document.body.classList.toggle("menu-open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
  document.querySelector("main")!.inert = open;
}
menu.onclick = () => toggleMenu(!document.body.classList.contains("menu-open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
    toggleMenu(false);
    menu.focus();
  }
});
window
  .matchMedia("(min-width:1200px)")
  .addEventListener("change", () => toggleMenu(false));

function updateNav() {
  back.hidden = scrollY < 250;
  if (!home) return;
  const bottom = scrollY + innerHeight >= document.body.scrollHeight - 3;
  const id = bottom
    ? "interests"
    : sections.filter((s) => s.getBoundingClientRect().top <= 145).at(-1)?.id;
  header
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle("active", (a as HTMLAnchorElement).hash === "#" + id),
    );
}
addEventListener("scroll", updateNav, { passive: true });
updateNav();

const body = drawer?.querySelector<HTMLElement>(".drawer-body");
const collectionBack =
  drawer?.querySelector<HTMLButtonElement>(".collection-back");
const positions = new Map<
  number,
  { scroll: number; focus: HTMLElement | null }
>();
function remember() {
  const depth = history.state?.depth || 0;
  positions.set(depth, {
    scroll: drawer?.open ? body!.scrollTop : scrollY,
    focus: document.activeElement as HTMLElement,
  });
}
function render(restore = false) {
  if (!drawer || !body) return;
  body.querySelectorAll("video").forEach((video) => video.pause());
  const hash = location.hash;
  const graph = hash.startsWith("#skill-graph");
  const stories = Array.from(
    body.querySelectorAll<HTMLElement>(":scope > [data-page]"),
  );
  const story = stories.find(({ dataset }) => {
    if (dataset.collection) return hash === "#all-projects";
    if (dataset.certId) return hash === "#cert=" + dataset.certId;
    if (dataset.roleId)
      return (
        hash === "#role=" + dataset.roleId || hash === "#" + dataset.roleId
      );
    if (dataset.interestId) return hash === "#interest=" + dataset.interestId;
    return hash === "#project=" + dataset.id;
  });
  const depth = history.state?.depth || 0;
  const previous = restore && drawer.open ? positions.get(depth) : null;
  if (graph || story) {
    collectionBack!.hidden =
      !story?.dataset.id || history.state?.collectionDepth == null;
    stories.forEach((p) => (p.hidden = p !== story));
    body.querySelector<HTMLElement>(".explorer")!.hidden = !graph;
    drawer.querySelector("#drawer-title")!.textContent =
      story?.dataset.collection ||
      story?.querySelector("h1")?.textContent ||
      "Skill Graph";
    const permanent = drawer.querySelector<HTMLAnchorElement>(".permalink")!;
    if (story) permanent.href = story.dataset.page!;
    if (!drawer.open) drawer.showModal();
    if (graph) document.dispatchEvent(new Event("graph-open"));
    body.scrollTop = previous?.scroll || 0;
    (
      previous?.focus ||
      drawer.querySelector<HTMLButtonElement>("button:not([hidden])")!
    ).focus({ preventScroll: true });
    return;
  }
  if (drawer.open) drawer.close();
  if (hash === "#resume")
    document.getElementById("experience")?.scrollIntoView();
  if (previous) {
    scrollTo({ top: previous.scroll, behavior: "instant" });
    previous.focus?.focus({ preventScroll: true });
  }
}
function openHash(hash: string) {
  remember();
  const depth = (history.state?.depth || 0) + 1;
  positions.delete(depth);
  // Keep the collection as the return point while browsing adjacent projects.
  const collectionDepth =
    location.hash === "#all-projects"
      ? depth - 1
      : history.state?.collectionDepth;
  history.pushState({ depth, collectionDepth }, "", hash);
  render();
}
function closeDrawer() {
  if (history.state?.depth) history.back();
  else {
    history.replaceState(
      {},
      "",
      location.hash.startsWith("#project=") || location.hash === "#all-projects"
        ? "#projects"
        : location.hash.startsWith("#skill-graph")
          ? "#skills"
          : location.hash.startsWith("#cert=")
            ? "#certifications"
            : location.hash.startsWith("#interest=")
              ? "#interests"
              : "#experience",
    );
    render();
    document.querySelector(location.hash)?.scrollIntoView();
  }
}
if (drawer) {
  collectionBack!.onclick = () => {
    const { collectionDepth, depth } = history.state;
    history.go(collectionDepth - depth);
  };
  drawer.querySelector<HTMLButtonElement>(".close")!.onclick = closeDrawer;
  drawer.oncancel = (e) => {
    e.preventDefault();
    closeDrawer();
  };
  drawer.onclick = (e) => {
    if (e.target === drawer) closeDrawer();
  };
  window.addEventListener("popstate", () => render(true));
  document.addEventListener("DOMContentLoaded", () => render());
}
lightbox.onclick = () => lightbox.close();
document.addEventListener("click", (event) => {
  const target = event.target as Element;
  if (
    document.body.classList.contains("menu-open") &&
    !menu.contains(target) &&
    (!header.contains(target) || target.closest("a"))
  )
    toggleMenu(false);
  const image = target.closest(".enlarge")?.querySelector("img");
  if (image) {
    const full = lightbox.querySelector("img")!;
    full.src = image.src;
    full.alt = image.alt;
    full.classList.toggle("pencil", image.classList.contains("pencil"));
    lightbox.showModal();
  }
  const link = target.closest("a");
  if (
    !home ||
    !link ||
    event.ctrlKey ||
    event.shiftKey ||
    event.metaKey ||
    event.altKey ||
    event.defaultPrevented
  )
    return;
  if (link.hasAttribute("data-graph")) {
    event.preventDefault();
    openHash("#skill-graph" + link.search);
  } else if (link.hasAttribute("data-collection")) {
    event.preventDefault();
    openHash("#all-projects");
  } else if (link.dataset.project) {
    event.preventDefault();
    openHash("#project=" + link.dataset.project);
  } else if (link.dataset.role) {
    event.preventDefault();
    openHash("#role=" + link.dataset.role);
  } else if (link.dataset.interest || link.dataset.cert) {
    event.preventDefault();
    const hash = link.dataset.cert
      ? "#cert=" + link.dataset.cert
      : "#interest=" + link.dataset.interest;
    if (link.closest(".interest-nav, .credential-nav")) {
      if (location.hash === hash) return;
      // Switching tabs keeps Close pointed at the original page or project.
      history.replaceState(history.state, "", hash);
      render();
      body
        ?.querySelector<HTMLElement>(".story:not([hidden]) [aria-current]")
        ?.focus({ preventScroll: true });
    } else {
      openHash(hash);
    }
  } else if (link.hash && document.getElementById(link.hash.slice(1))) {
    if (drawer?.open) drawer.close();
  }
});
export {};

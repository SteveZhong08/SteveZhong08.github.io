import { levelSegments, skillRadius } from "../data/skillDisplay";
import type { Skill } from "../data/skills";
type Work = {
  key: string;
  id: string;
  name: string;
  href: string;
  skills: string[];
};

function init(root: HTMLElement) {
  const {
    skills,
    work,
    courses,
  }: {
    skills: Skill[];
    work: Work[];
    courses: { id: string; name: string; skill: string; href: string }[];
  } = JSON.parse(root.dataset.records!);
  const modal = root.closest("dialog");
  let rated = skills.some((s) => s.level > 0);
  const usage = (s: Skill) =>
    work.filter((w) => w.skills.includes(s.name)).length;
  const barValue = (s: Skill) => (rated ? s.level : usage(s));
  const maxUses = Math.max(1, ...skills.map(usage));
  const standalone = modal?.querySelector<HTMLAnchorElement>(".permalink");
  const svg = root.querySelector<SVGSVGElement>(".radial")!;
  const nodes = Array.from(svg.querySelectorAll<SVGGElement>("[data-node]"));
  const edges = svg.querySelectorAll("path");
  const tip = root.querySelector<HTMLElement>(".node-tip")!;
  const toggle = root.querySelector<HTMLButtonElement>(".toggle-filters")!;
  const filters = root.querySelector<HTMLElement>("#work-filters")!;
  const applied = root.querySelector<HTMLElement>(".applied")!;
  toggle.onclick = () => {
    filters.hidden = !filters.hidden;
    toggle.setAttribute("aria-expanded", String(!filters.hidden));
  };
  const search = root.querySelector("input")!;
  const selection = root.querySelector<HTMLElement>(".selection")!;
  const overview = root.querySelector<HTMLElement>(".overview")!;
  const clear = root.querySelector<HTMLButtonElement>(".clear")!;
  const alt = root.querySelector<HTMLElement>(".alternates")!;
  const buttons = root.querySelectorAll<HTMLButtonElement>("[data-filter]");
  let state = new URLSearchParams();
  const initialSize = svg.viewBox.baseVal.width;
  let size = initialSize,
    x = 0,
    y = 0;
  function viewport() {
    tip.hidden = true;
    svg.setAttribute(
      "viewBox",
      [x - size / 2, y - size / 2, size, size].join(" "),
    );
  }
  function zoom(factor: number, dx = 0, dy = 0) {
    const old = size;
    size = factor
      ? Math.min(initialSize * 1.4, Math.max(110, size / factor))
      : initialSize;
    x = factor ? x + dx * (old - size) : 0;
    y = factor ? y + dy * (old - size) : 0;
    viewport();
  }
  svg.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.shiftKey && !document.activeElement?.closest("svg"))
        return;
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      zoom(
        e.deltaY < 0 ? 1.14 : 1 / 1.14,
        (e.clientX - rect.left) / rect.width - 0.5,
        (e.clientY - rect.top) / rect.height - 0.5,
      );
    },
    { passive: false },
  );
  const pointers = new Map<number, { x: number; y: number }>();
  let moved = false;
  const distance = () => {
    const [a, b] = Array.from(pointers.values());
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  svg.onpointerdown = (e) => {
    tip.hidden = true;
    if (!pointers.size) moved = false;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  svg.onpointermove = (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    svg.setPointerCapture(e.pointerId);
    const old = pointers.size === 2 ? distance() : 0;
    p.x = e.clientX;
    p.y = e.clientY;
    if (old) zoom(distance() / old);
    else {
      x -= (dx * size) / svg.clientWidth;
      y -= (dy * size) / svg.clientWidth;
      viewport();
    }
  };
  window.addEventListener("pointerup", (e) => pointers.delete(e.pointerId));
  svg.onpointercancel = (e) => pointers.delete(e.pointerId);
  root
    .querySelectorAll<HTMLButtonElement>("[data-zoom]")
    .forEach((b) => (b.onclick = () => zoom(Number(b.dataset.zoom))));

  function add<K extends keyof HTMLElementTagNameMap>(
    parent: HTMLElement,
    tag: K,
    text: string,
    cls = "",
  ) {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = cls;
    parent.append(el);
    return el;
  }
  function choose(key: string, value: string) {
    if (key !== "skill" && key !== "view") state.delete("skill");
    if (state.get(key) === value || (key === "view" && value === "Graph"))
      state.delete(key);
    else state.set(key, value);
    render();
  }
  function pickSkill(s: Skill, parent: HTMLElement, cls = "") {
    const b = add(parent, "button", s.name, cls);
    b.classList.toggle("selected", s.name === state.get("skill"));
    b.onclick = () => choose("skill", s.name);
    return b;
  }
  function related(w: Work) {
    const link = add(selection, "a", w.name + " →");
    link.href = w.href;
    if (w.key === "project") link.dataset.project = w.id;
    else link.dataset.role = w.id;
  }
  function render() {
    tip.hidden = true;
    const view = state.get("view") || "Graph";
    const query = (state.get("q") || "").toLowerCase().trim();
    const matches = work.filter((w) => w.name.toLowerCase().includes(query));
    const selectedWork = work.filter((w) => state.get(w.key) === w.id);
    const selected = skills.find((s) => s.name === state.get("skill"));
    const filtered = skills.filter(
      (s) =>
        (!state.has("discipline") ||
          s.discipline === state.get("discipline")) &&
        (!state.has("level") ||
          Math.floor(s.level) === Number(state.get("level"))) &&
        selectedWork.every((w) => w.skills.includes(s.name)) &&
        (!query ||
          s.name.toLowerCase().includes(query) ||
          matches.some((w) => w.skills.includes(s.name))),
    );
    const active = new Set(filtered.map((s) => s.name));
    const groups = new Set(filtered.map((s) => s.discipline));
    const branches = new Set(filtered.map((s) => s.branch));
    const params = state.size ? "?" + state : "";
    const dest = modal ? "#skill-graph" + params : location.pathname + params;
    history.replaceState(history.state, "", dest);
    if (standalone)
      standalone.href =
        root.querySelector<HTMLAnchorElement>(".breakdown a")!.pathname +
        params;
    applied.replaceChildren();
    let activeFilters = 0;
    buttons.forEach((b) => {
      const key = b.dataset.filter!;
      const pressed = (key === "view" ? view : state.get(key)) === b.value;
      b.setAttribute("aria-pressed", String(pressed));
      if (pressed && filters.contains(b)) {
        activeFilters++;
        const chip = add(applied, "button", b.textContent!.trim() + " ×");
        chip.setAttribute(
          "aria-label",
          "Remove " + b.textContent!.trim() + " filter",
        );
        chip.onclick = () => choose(key, b.value);
      }
    });
    toggle.querySelector("span")!.textContent = activeFilters
      ? "(" + activeFilters + ")"
      : "";
    applied.hidden = !activeFilters;
    nodes.forEach((node, i) => {
      const name = node.dataset.node!;
      const on = active.has(name) || groups.has(name) || branches.has(name);
      const inPath =
        !!selected &&
        [selected.name, selected.branch, selected.discipline].includes(name);
      node.classList.toggle("muted", !on && !inPath);
      edges[i].classList.toggle("muted", !on && !inPath);
      edges[i].classList.toggle("highlight", inPath);
      node.classList.toggle("highlight", inPath);
      node.classList.toggle("selected", selected?.name === name);
      node.setAttribute(
        "aria-pressed",
        String(selected?.name === name || state.get("discipline") === name),
      );
      node.setAttribute("tabindex", on ? "0" : "-1");
    });
    alt.hidden = view === "Graph";
    svg.parentElement!.hidden = !alt.hidden;
    alt.replaceChildren();
    if (!alt.hidden) {
      if (view === "Bars" && !rated)
        add(alt, "p", "Number of projects and roles using each skill");
      if (!filtered.length) add(alt, "p", "No skills match these filters.");
      for (const group of groups) {
        const list = filtered.filter((s) => s.discipline === group);
        add(alt, "h3", group).style.color = list[0].color;
        if (view === "Bars") {
          for (const s of list.sort((a, b) => barValue(b) - barValue(a))) {
            const row = pickSkill(s, alt, "bar");
            const bar = add(row, "i", "");
            const value = barValue(s);
            bar.style.width =
              value || !rated
                ? (value / (rated ? 5 : maxUses)) * 100 + "%"
                : "100%";
            if (value || !rated) bar.style.background = s.color;
            else bar.style.border = "1px dashed " + s.color;
            add(row, "small", value || !rated ? String(value) : "N/A");
          }
        } else {
          for (const branch of new Set(list.map((s) => s.branch))) {
            if (!active.has(branch)) add(alt, "strong", branch);
            for (const s of list.filter((s) => s.branch === branch))
              pickSkill(s, alt, s.branch === s.name ? "" : "leaf");
          }
        }
      }
    }
    const hasFilters = Array.from(state.keys()).some((k) => k !== "view");
    overview.hidden = hasFilters;
    clear.hidden = !hasFilters;
    selection.replaceChildren();
    if (!hasFilters) return;
    if (selected) {
      add(
        selection,
        "span",
        selected.discipline + " · " + selected.branch,
        "label",
      );
      add(selection, "h3", selected.name);
      if (rated)
        add(
          selection,
          "p",
          selected.level ? "Level " + selected.level + " / 5" : "Unrated",
        );
      add(selection, "p", selected.description);
      const uses = work.filter((w) => w.skills.includes(selected.name));
      const projects = uses.filter((w) => w.key === "project").length;
      const roles = uses.length - projects;
      if (uses.length)
        add(
          selection,
          "p",
          projects +
            " project" +
            (projects === 1 ? "" : "s") +
            " · " +
            roles +
            " role" +
            (roles === 1 ? "" : "s"),
        );
      uses.forEach(related);
      for (const course of courses) {
        if (course.skill !== selected.name) continue;
        const link = add(selection, "a", course.name + " →");
        link.href = course.href;
        link.dataset.cert = course.id;
      }
      const children = skills.filter(
        (s) => s.branch === selected.name && s.name !== selected.name,
      );
      children.forEach((s) => pickSkill(s, selection));
    } else {
      add(
        selection,
        "span",
        selectedWork.length ? "Related work" : "Selection",
        "label",
      );
      add(
        selection,
        "h3",
        state.get("discipline") || selectedWork[0]?.name || "Matching skills",
      );
      selectedWork.forEach(related);
      if (query)
        matches.filter((w) => !selectedWork.includes(w)).forEach(related);
      add(
        selection,
        "p",
        filtered.length
          ? filtered.length + " of " + skills.length + " skills"
          : "No matching skills. Try clearing a filter.",
      );
      filtered.forEach((s) => pickSkill(s, selection));
    }
  }
  buttons.forEach(
    (b) => (b.onclick = () => choose(b.dataset.filter!, b.value)),
  );
  root.querySelectorAll<HTMLAnchorElement>(".breakdown a").forEach(
    (link) =>
      (link.onclick = (e) => {
        e.preventDefault();
        choose(
          "discipline",
          new URL(link.href).searchParams.get("discipline")!,
        );
      }),
  );
  nodes.forEach((node) => {
    function showTip() {
      if (pointers.size) return;
      const { node: name, group, branch } = node.dataset;
      const bounds = svg.getBoundingClientRect();
      const circle = node.querySelector("circle")!.getBoundingClientRect();
      const label = branch && name !== branch ? branch : group;
      const skill = skills.find((s) => s.name === name);
      const count = work.filter((w) => w.skills.includes(name!)).length;
      tip.textContent =
        name === group
          ? name!
          : label +
            " · " +
            name +
            (skill?.level ? " · " + skill.level + "/5" : "") +
            " · " +
            count +
            (count === 1 ? " use" : " uses");
      tip.hidden = false;
      const left =
        circle.left - bounds.left + (circle.width - tip.offsetWidth) / 2;
      tip.style.left =
        Math.max(6, Math.min(left, bounds.width - tip.offsetWidth - 6)) + "px";
      let top = circle.top - bounds.top - tip.offsetHeight - 10;
      if (top < 6) top = circle.bottom - bounds.top + 10;
      tip.style.top = top + "px";
    }
    node.onpointerenter = showTip;
    node.onfocus = showTip;
    node.onblur = node.onpointerleave = () => {
      tip.hidden = true;
    };
    const pick = () => {
      choose(node.dataset.kind!, node.dataset.node!);
      if (
        selection.getBoundingClientRect().top >=
        svg.getBoundingClientRect().bottom
      )
        selection.scrollIntoView({ block: "nearest" });
    };
    node.onclick = () => {
      if (!moved) pick();
    };
    node.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pick();
      }
    };
  });
  if (import.meta.env.DEV) {
    root.addEventListener("preview-ratings", (event) => {
      const levels = (event as CustomEvent<FormData>).detail;
      for (const skill of skills) skill.level = Number(levels.get(skill.name));
      rated = skills.some((s) => s.level > 0);
      if (!rated) state.delete("level");
      root.querySelectorAll<HTMLElement>("[data-rated]").forEach((el) => {
        el.hidden = !rated;
      });

      // Keep the existing SVG so zoom, pan and keyboard focus survive edits.
      for (const node of nodes) {
        if (node.dataset.kind !== "skill") continue;
        const skill = skills.find((s) => s.name === node.dataset.node)!;
        const circle = node.querySelector("circle")!;
        const label = node.querySelector("text")!;
        const radius = skillRadius(skill.level, rated, skills.length > 100);
        const hollow = rated && !skill.level;
        circle.setAttribute("r", String(radius));
        circle.setAttribute("fill", hollow ? "white" : skill.color);
        circle.setAttribute("stroke", hollow ? skill.color : "white");
        circle.setAttribute("stroke-width", hollow ? "2.4" : "1.2");
        const sign = label.getAttribute("text-anchor") === "end" ? -1 : 1;
        label.setAttribute("x", String(sign * (radius + 5)));
      }
      const stacks = [...overview.querySelectorAll<HTMLElement>(".stack")];
      const groups = stacks.map((stack) =>
        skills
          .filter((s) => s.discipline === stack.dataset.discipline)
          .map((s) => s.level),
      );
      const max = Math.max(...groups.map((group) => group.length));
      stacks.forEach((stack, i) => {
        const segments = levelSegments(groups[i], rated, max);
        stack.querySelectorAll("i").forEach((el, j) => {
          const segment = segments[j];
          el.hidden = !segment.count;
          el.style.width = segment.width;
          el.style.opacity = String(segment.opacity);
          el.title = segment.title;
        });
      });
      render();
    });
  }
  function dissolveSearch() {
    if (
      !search.value &&
      state.has("q") &&
      matchMedia("(prefers-reduced-motion: no-preference)").matches
    )
      search.animate([{ opacity: 0.55 }, { opacity: 1 }], {
        duration: 220,
        easing: "ease-out",
      });
  }
  search.oninput = () => {
    dissolveSearch();
    state.delete("skill");
    if (search.value) state.set("q", search.value);
    else state.delete("q");
    render();
  };
  clear.onclick = () => {
    search.value = "";
    dissolveSearch();
    const view = state.get("view");
    state = new URLSearchParams();
    if (view) state.set("view", view);
    render();
  };
  function open() {
    state = new URLSearchParams(
      modal ? location.hash.split("?")[1] : location.search,
    );
    search.value = state.get("q") || "";
    zoom(0);
    render();
  }
  if (modal) document.addEventListener("graph-open", open);
  else open();
}
document.querySelectorAll<HTMLElement>(".explorer").forEach(init);

const links = document.querySelectorAll<HTMLAnchorElement>(
  ".focus [data-skills]",
);
const nodes = document.querySelectorAll<SVGElement>(
  "#skill-overview [data-preview-node]",
);
const legend = document.querySelectorAll<HTMLElement>(
  ".preview [data-discipline]",
);
let hovered: HTMLAnchorElement | undefined;
let focused: HTMLAnchorElement | undefined;

function preview() {
  const link = hovered ?? focused;
  const selected = new Set<string>(JSON.parse(link?.dataset.skills ?? "[]"));
  const visible = new Set(selected);
  const matches = new Map<string, string[]>();

  // Keep the paths back to the center lit, but count only directly used skills.
  for (const { dataset } of nodes) {
    const { previewNode, kind, branch, group } = dataset;
    if (
      kind !== "skill" ||
      !group ||
      !branch ||
      !previewNode ||
      !selected.has(previewNode)
    )
      continue;
    visible.add(branch);
    visible.add(group);
    const names = matches.get(group) ?? [];
    names.push(previewNode);
    matches.set(group, names);
  }
  for (const node of nodes) {
    node.classList.toggle(
      "unrelated",
      selected.size > 0 && !visible.has(node.dataset.previewNode!),
    );
  }
  for (const row of legend) {
    const names = matches.get(row.dataset.discipline!) ?? [];
    row.classList.toggle("related", names.length > 0);
    row.querySelector("small")!.replaceChildren(
      ...names.map((name) => {
        const example = document.createElement("i");
        example.textContent = name;
        return example;
      }),
    );
    const count = row.querySelector("b")!;
    if (selected.size) count.dataset.matches = String(names.length);
    else delete count.dataset.matches;
  }
}

for (const link of links) {
  link.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    hovered = link;
    preview();
  });
  link.addEventListener("pointerleave", () => {
    hovered = undefined;
    preview();
  });
  link.addEventListener("focus", () => {
    if (!link.matches(":focus-visible")) return;
    focused = link;
    preview();
  });
  link.addEventListener("blur", () => {
    focused = undefined;
    preview();
  });
}

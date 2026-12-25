const interests = document.querySelectorAll<HTMLAnchorElement>(
  ".focus [data-skills]",
);
const nodes = document.querySelectorAll<SVGElement>(
  "#skill-overview [data-preview-node]",
);
const legend = document.querySelectorAll<HTMLAnchorElement>(
  ".preview [data-discipline]",
);
const interestCount = document.querySelector<HTMLElement>(
  "[data-interest-count]",
)!;
const skillsByInterest = new Map(
  Array.from(
    interests,
    (link) =>
      [link, new Set<string>(JSON.parse(link.dataset.skills!))] as const,
  ),
);
const featuredSkills = new Set(
  [...skillsByInterest.values()].flatMap((s) => [...s]),
);
const skillsByDiscipline = new Map<string, Set<string>>();
for (const { dataset } of nodes) {
  const { kind, group, previewNode } = dataset;
  if (kind !== "skill" || !group || !previewNode) continue;
  const names = skillsByDiscipline.get(group) ?? new Set<string>();
  names.add(previewNode);
  skillsByDiscipline.set(group, names);
}
let hovered: HTMLAnchorElement | undefined;
let focused: HTMLAnchorElement | undefined;

function preview() {
  const link = hovered ?? focused;
  const discipline = link?.dataset.discipline;
  const selected = discipline
    ? skillsByDiscipline.get(discipline)
    : link && skillsByInterest.get(link);
  const visible = new Set(selected);
  const matches = new Map<string, string[]>();

  let count = 0;
  for (const [interest, skills] of skillsByInterest) {
    const related =
      !!discipline && [...skills].some((name) => selected?.has(name));
    interest.classList.toggle("is-match", related);
    if (related) count++;
  }
  interestCount.textContent = discipline
    ? count === 1
      ? "1 match"
      : count
        ? `${count} matches`
        : "No matches"
    : "";

  // Keep the paths back to the center lit, but count only directly used skills.
  for (const { dataset } of nodes) {
    const { previewNode, kind, branch, group } = dataset;
    if (
      kind !== "skill" ||
      !group ||
      !branch ||
      !previewNode ||
      !selected?.has(previewNode)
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
      visible.size > 0 && !visible.has(node.dataset.previewNode!),
    );
  }
  for (const row of legend) {
    const names = matches.get(row.dataset.discipline!) ?? [];
    row.classList.toggle("is-match", names.length > 0);
    row.querySelector("small")!.replaceChildren(
      ...names
        .filter((name) => featuredSkills.has(name))
        .map((name) => {
          const example = document.createElement("i");
          example.textContent = name;
          return example;
        }),
    );
    const count = row.querySelector("b")!;
    if (!discipline && selected?.size)
      count.dataset.matches = String(names.length);
    else delete count.dataset.matches;
  }
}

for (const link of [...interests, ...legend]) {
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

import { skillByName, skills } from "./skills";
import { roles, interests } from "./profile";
import { projectIds } from "./portfolioPages.json";

export type Project = {
  id: string;
  title: string;
  date: string;
  period?: string;
  contribution?: string;
  context: string;
  summary: string;
  featured?: boolean;
  featuredOrder?: number;
  video?: string;
  model?: string;
  modelTitle?: string;
  modelNote?: string;
  skills: string[];
  interests: string[];
  roles?: string[];
  cover?: { file: string; caption: string };
  paper?: { file: string; title: string };
  report?: string;
  media: {
    file: string;
    caption: string;
    hoverCover?: boolean;
    group?: string;
    pencil?: boolean;
    view?: string;
    credit?: string;
    source?: string;
  }[];
  architecture?: {
    image: string;
    caption: string;
    steps: { title: string; description: string }[];
  };
  draft?: boolean;
};
const entries = import.meta.glob<{
  frontmatter: Project;
  Content: import("astro").MarkdownInstance<Project>["Content"];
}>("../projects/*.md", { eager: true });
// Projects outside the PDF follow the printed chapters in their usual order.
const printOrder = new Map(projectIds.map((id, index) => [id, index]));
export const projects = Object.values(entries)
  .filter(({ frontmatter }) => !frontmatter.draft)
  .map(({ frontmatter, Content }) => ({ ...frontmatter, Content }))
  .sort(
    (a, b) =>
      (printOrder.get(a.id) ?? Infinity) - (printOrder.get(b.id) ?? Infinity) ||
      Number(!!b.featured) - Number(!!a.featured) ||
      (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity) ||
      b.date.localeCompare(a.date),
  );

for (const project of projects) {
  for (const id of project.roles ?? []) {
    if (!roles.some((role) => role.id === id))
      throw new Error("Unknown role: " + id);
  }
}
for (const item of [...projects, ...roles]) {
  for (const name of item.skills)
    if (!skillByName.has(name)) throw new Error("Unknown skill: " + name);
  for (const id of item.interests)
    if (!interests.some((i) => i.id === id))
      throw new Error("Unknown interest: " + id);
}
// Count each project or role once, even when several skills from a discipline are used.
const work = [...projects, ...roles];
function usage(name: string) {
  const matches = work.filter((item) => item.skills.includes(name));
  const projectCount = matches.filter((item) => "date" in item).length;
  return {
    total: matches.length,
    projects: projectCount,
    roles: matches.length - projectCount,
  };
}
export const skillUsage = new Map(skills.map((s) => [s.name, usage(s.name)]));
export function disciplineUses(name: string) {
  return work.filter((item) =>
    item.skills.some((skill) => skillByName.get(skill)?.discipline === name),
  ).length;
}
export const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
export const collectionURL = base + "projects.html";
export const projectURL = (id: string) => base + "projects/" + id + ".html";
export const roleURL = (id: string) => base + "experience/" + id + ".html";
export const interestURL = (id: string) => base + "interests/" + id + ".html";
export const topics = interests.map((topic) => {
  const work = projects.filter((p) => p.interests.includes(topic.id));
  const jobs = roles.filter((r) => r.interests.includes(topic.id));
  const names = new Set([...work, ...jobs].flatMap((item) => item.skills));
  return {
    ...topic,
    work,
    jobs,
    skills: skills.filter((s) => names.has(s.name)).map((s) => s.name),
  };
});
export const graphURL = (key = "", value = "") =>
  base +
  "skills.html" +
  (key ? "?" + new URLSearchParams({ [key]: value }) : "");

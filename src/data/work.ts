import { skillByName } from "./skills";
import { roles, interests } from "./profile";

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
  modelNote?: string;
  skills: string[];
  interests: string[];
  roles?: string[];
  media: { file: string; caption: string; group?: string; pencil?: boolean }[];
  draft?: boolean;
};
const entries = import.meta.glob<{
  frontmatter: Project;
  Content: import("astro").MarkdownInstance<Project>["Content"];
}>("../projects/*.md", { eager: true });
export const projects = Object.values(entries)
  .filter(({ frontmatter }) => !frontmatter.draft)
  .map(({ frontmatter, Content }) => ({ ...frontmatter, Content }))
  .sort(
    (a, b) =>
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
export const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
export const collectionURL = base + "projects.html";
export const projectURL = (id: string) => base + "projects/" + id + ".html";
export const roleURL = (id: string) => base + "experience/" + id + ".html";
export const interestURL = (id: string) => base + "interests/" + id + ".html";
export const topics = interests.map((topic) => ({
  ...topic,
  work: projects.filter((p) => p.interests.includes(topic.id)),
  jobs: roles.filter((r) => r.interests.includes(topic.id)),
}));
export const graphURL = (key = "", value = "") =>
  base +
  "skills.html" +
  (key ? "?" + new URLSearchParams({ [key]: value }) : "");

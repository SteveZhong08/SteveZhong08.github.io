import savedRatings from "./ratings.json";
import { skillNotes } from "./skillNotes";

const groups: Record<string, Record<string, string[]>> = {
  Mechanical: {
    CAD: [
      "SOLIDWORKS",
      "Onshape",
      "Assembly modeling",
      "Parametric modeling",
      "Engineering drawings",
      "GD&T",
      "Fits and tolerances",
    ],
    Fabrication: [
      "FDM printing",
      "Slicer setup",
      "Waterjet cutting",
      "Laser cutting",
      "Calipers",
      "Prototyping",
    ],
    Mechanisms: [
      "Statics",
      "Moment calculations",
      "Material selection",
      "Propulsion",
      "Sprocket drives",
      "Shafts and keys",
    ],
  },
  Electrical: { "Circuit wiring": ["Arduino", "ESP32", "Breadboarding"] },
  Software: {
    Programming: ["Python", "MATLAB", "R", "Debugging", "PyMOL", "Excel"],
    "Machine learning": [
      "Classification",
      "Model evaluation",
      "Feature selection",
      "Missing data imputation",
    ],
  },
  Systems: {
    Testing: ["Design comparison", "Performance testing", "Clearance checks"],
    CFD: ["STAR-CCM+", "Meshing"],
  },
  Other: {
    "Data analysis": ["Statistics", "Visualization", "Bootstrap resampling"],
    Communication: [
      "Mentoring",
      "Teaching",
      "Problem solving",
      "Technical writing",
      "Team leadership",
    ],
  },
};

const colors = ["#c95418", "#b38b00", "#1c70ba", "#7b49b9", "#288c5a"];
// Optional self-ratings from 1 to 5. Omit a skill to leave it unrated.
const ratings: Record<string, number> = savedRatings;
for (const [name, level] of Object.entries(ratings)) {
  if (level < 1 || level > 5 || !Number.isInteger(level * 2))
    throw new Error("Invalid rating for " + name);
}
export const disciplines = Object.keys(groups).map((name, i) => ({
  name,
  color: colors[i],
  branches: groups[name],
}));
export const skills = disciplines
  .flatMap(({ name: discipline, color, branches }) =>
    Object.entries(branches).flatMap(([branch, leaves]) =>
      [branch, ...leaves].map((name) => ({ name, discipline, color, branch })),
    ),
  )
  .map((skill) => {
    const description = skillNotes[skill.name];
    if (!description)
      throw new Error("Missing skill description: " + skill.name);
    return { ...skill, description, level: ratings[skill.name] ?? 0 };
  });
export const rated = skills.some((skill) => skill.level > 0);
export type Skill = (typeof skills)[number];
export const skillByName = new Map(skills.map((s) => [s.name, s]));

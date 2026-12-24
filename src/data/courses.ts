// Course code, course name, and whether to include it in Relevant coursework.
type Course = [code: string, name: string, relevant?: boolean];
export const terms: { title: string; status: string; courses: Course[] }[] = [
  {
    title: "Fall 2026",
    status: "Completed",
    courses: [
      ["ME 1670", "Introduction to Engineering Graphics", true],
      ["COE 2001", "Statics", true],
      ["MATH 1553", "Introduction to Linear Algebra", true],
      ["CHEM 1310", "Principles of General Chemistry for Engineers", true],
      ["HTS 1081", "Engineering in History"],
      ["APPH 1040", "Scientific Foundations of Health"],
    ],
  },
  {
    title: "Spring 2027",
    status: "Registered",
    courses: [
      ["ME 2202", "Dynamics of Rigid Bodies", true],
      ["COE 3001", "Mechanics of Deformable Bodies", true],
      ["CS 1371", "Computing for Engineers", true],
      ["MATH 2552", "Differential Equations", true],
      ["VIP 2601", "Vertically Integrated Project · Hypersonics", true],
      ["ENGL 1102", "English Composition II"],
      [
        "MUSI 3630",
        "The History of Jazz, the Roots and Evolution of an American Musical Art Form",
      ],
    ],
  },
  {
    title: "NC State University",
    status: "Transfer credit",
    courses: [["MATH 2551", "Multivariable Calculus", true]],
  },
  {
    title: "Advanced Placement",
    status: "Exam credit",
    courses: [
      ["MATH 1551", "Differential Calculus", true],
      ["MATH 1552", "Integral Calculus", true],
      ["PHYS 2211", "Introductory Physics I", true],
      ["PHYS 2212", "Introductory Physics II", true],
      ["CHIN 2001", "Intermediate Chinese I"],
      ["CHIN 2002", "Intermediate Chinese II"],
      ["CHIN 3XXX", "Chinese Elective"],
      ["ECON 2105", "Principles of Macroeconomics"],
      ["ECON 2106", "Principles of Microeconomics"],
      ["ENGL 1101", "English Composition I"],
      ["HIST 2111", "United States to 1877"],
    ],
  },
];

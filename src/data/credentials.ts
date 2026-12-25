import { base } from "./work";

export type Credential = {
  id: string;
  name: string;
  issuer: string;
  status: string;
  description: string;
  skill?: string;
  logo: string;
  file?: string;
  // Left edge of the certificate in the supplied Coursera screenshot.
  proofX?: number;
  demo?: boolean;
};

export const credentialURL = (id: string) =>
  base + "certifications/" + id + ".html";

export const cswa = {
  id: "cswa",
  name: "Certified SOLIDWORKS Associate (CSWA)",
  issuer: "Dassault Systèmes",
  logo: "images/solidworks.png",
  status: "SOLIDWORKS certification",
  description:
    "I use SOLIDWORKS to model individual parts, define how they fit together in assemblies and create dimensioned drawings.",
  skill: "SOLIDWORKS",
};

const mathWorksLogo = "images/mathworks.png";

const samples: Credential[] = [
  {
    id: "sample-cswp",
    issuer: "Dassault Systèmes",
    name: "Certified SOLIDWORKS Professional (CSWP)",
    logo: cswa.logo,
    status: "Sample only",
    description:
      "Preview of a professional CAD certification. No credential has been issued here.",
    demo: true,
  },
  {
    id: "sample-simulink",
    issuer: "MathWorks",
    name: "Simulink Onramp",
    logo: mathWorksLogo,
    status: "Sample only",
    description:
      "Preview of a Simulink course entry. This example does not represent a completed course.",
    demo: true,
  },
];

export const credentials: Credential[] = [
  cswa,
  {
    id: "applied-cfd",
    name: "Applied Computational Fluid Dynamics",
    issuer: "Siemens",
    status: "Coursera · Completed November 2026",
    description:
      "Computational fluid dynamics (CFD) and the use of numerical models to study fluid flow.",
    proofX: 36,
    logo: "images/siemens.svg",
    skill: "CFD",
  },
  {
    id: "matlab-programming",
    name: "Programming in MATLAB",
    issuer: "MathWorks",
    status: "Learning path completed",
    description:
      "Programming in MATLAB builds on the fundamentals of writing scripts, working with data and organizing code into functions.",
    logo: mathWorksLogo,
  },
  {
    id: "matlab-onramp",
    name: "MATLAB Onramp",
    issuer: "MathWorks",
    status: "Course completed",
    description:
      "An introduction to MATLAB through hands-on exercises with arrays, calculations and plots.",
    logo: mathWorksLogo,
  },
  {
    id: "export-compliance",
    name: "Export Compliance (EC)",
    issuer: "CITI Program",
    status: "Issued September 2026 · Expires September 2029",
    description:
      "Training in export compliance for research and the handling of technical information.",
    logo: "images/citi-program.svg",
  },
  {
    id: "r-programming",
    name: "Data Analysis with R Programming",
    issuer: "Google",
    status: "Coursera · Completed December 2024",
    description:
      "Working with data in R, from preparing datasets to visualizing the results.",
    proofX: 613,
    logo: "images/google.png",
  },
  {
    id: "data-science",
    name: "Data Science Foundations: Tools, Careers & Real-World Applications",
    issuer: "IBM",
    status: "Coursera · Completed August 2023",
    description:
      "An introduction to data science tools and the ways practitioners use them to answer questions with data.",
    proofX: 1189,
    logo: "images/ibm.svg",
  },
  ...(import.meta.env.DEV ? samples : []),
];

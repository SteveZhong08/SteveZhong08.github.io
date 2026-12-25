import { base } from "./work";

export type Credential = {
  id: string;
  name: string;
  shortName?: string;
  product?: string;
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
  shortName: "CSWA",
  name: "Certified SOLIDWORKS Associate (CSWA)",
  issuer: "Dassault Systèmes",
  logo: "images/solidworks.png",
  status: "SOLIDWORKS certification",
  description:
    "I use SOLIDWORKS to model individual parts, define how they fit together in assemblies and create dimensioned drawings.",
  skill: "SOLIDWORKS",
};

const mathWorksLogo = "images/mathworks.png";

// Put the highest qualification first. Samples only appear in local detail tabs.
// Once earned, replace the sample details and remove demo to promote the card and hero badge.
const entries: Credential[] = [
  {
    id: "sample-cswp",
    shortName: "CSWP",
    issuer: cswa.issuer,
    name: "Certified SOLIDWORKS Professional (CSWP)",
    logo: cswa.logo,
    status: "Sample only",
    description:
      "Preview of a professional CAD certification. No credential has been issued here.",
    demo: true,
  },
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
    product: "MATLAB",
    status: "Learning path completed",
    description:
      "Programming in MATLAB builds on the fundamentals of writing scripts, working with data and organizing code into functions.",
    logo: mathWorksLogo,
  },
  {
    id: "matlab-onramp",
    name: "MATLAB Onramp",
    issuer: "MathWorks",
    product: "MATLAB",
    status: "Course completed",
    description:
      "An introduction to MATLAB through hands-on exercises with arrays, calculations and plots.",
    logo: mathWorksLogo,
  },
  {
    id: "sample-simulink",
    issuer: "MathWorks",
    product: "Simulink",
    name: "Simulink Onramp",
    logo: mathWorksLogo,
    status: "Sample only",
    description:
      "Preview of a Simulink course entry. This example does not represent a completed course.",
    demo: true,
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
];

export const credentials = entries.filter(
  (cert) => !cert.demo || import.meta.env.DEV,
);
export const issuerCredentials = (issuer: string) =>
  credentials
    .filter((cert) => cert.issuer === issuer)
    .sort((a, b) => Number(!!a.demo) - Number(!!b.demo));

export const featuredSolidworks = issuerCredentials(cswa.issuer)[0];

export const credentialCards = [
  ...new Set(
    credentials.filter((cert) => !cert.demo).map((cert) => cert.issuer),
  ),
].map((issuer) => {
  const completed = issuerCredentials(issuer).filter((cert) => !cert.demo);
  const primary = completed[0];
  const products = [
    ...new Set(completed.map((cert) => cert.product).filter(Boolean)),
  ];
  return {
    primary,
    title: products.length ? products.join(" & ") + " Courses" : primary.name,
    action:
      completed.length > 1
        ? "View " +
          completed.length +
          (products.length ? " courses" : " certifications")
        : primary.proofX !== undefined || primary.file
          ? "View certificate"
          : "View details",
  };
});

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
};

export const credentialURL = (id: string) =>
  base + "certifications/" + id + ".html";

export const cswa = {
  id: "cswa",
  shortName: "CSWA",
  name: "Certified SOLIDWORKS Associate (CSWA)",
  issuer: "Dassault Systèmes",
  logo: "images/solidworks.png",
  status: "Mechanical design · Associate",
  description:
    "I used SOLIDWORKS to model the 124 links in each rescue robot track, check the fit of the lamp shells and design the rotating disk in TiMED.",
  skill: "SOLIDWORKS",
};

const mathWorksLogo = "images/mathworks.png";

// List the highest earned qualification first within each issuer.
export const credentials: Credential[] = [
  cswa,
  {
    id: "applied-cfd",
    name: "Applied Computational Fluid Dynamics",
    issuer: "Siemens",
    status: "Coursera · Completed November 2026",
    description:
      "I studied how a computational mesh divides a fluid region into cells for numerical analysis. On the Yellow Jacket Space Program team, I practiced preparing pump geometry and generating meshes in STAR-CCM+.",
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
      "I used scripts to repeat calculations on data and organized reusable steps into MATLAB functions.",
    skill: "MATLAB",
    logo: mathWorksLogo,
  },
  {
    id: "matlab-onramp",
    name: "MATLAB Onramp",
    issuer: "MathWorks",
    product: "MATLAB",
    status: "Course completed",
    description:
      "I worked with arrays, performed calculations and plotted the results in MATLAB.",
    skill: "MATLAB",
    logo: mathWorksLogo,
  },
  {
    id: "export-compliance",
    name: "Export Compliance (EC)",
    issuer: "CITI Program",
    status: "Issued September 2026 · Expires September 2029",
    description:
      "This course covered how export controls affect the way researchers handle and share technical information.",
    logo: "images/citi-program.svg",
  },
  {
    id: "r-programming",
    name: "Data Analysis with R Programming",
    issuer: "Google",
    status: "Coursera · Completed December 2024",
    description:
      "I practiced preparing data for analysis in R and using plots to communicate the results.",
    skill: "R",
    proofX: 613,
    logo: "images/google.png",
  },
  {
    id: "data-science",
    name: "Data Science Foundations: Tools, Careers & Real-World Applications",
    issuer: "IBM",
    status: "Coursera · Completed August 2023",
    description:
      "I studied how data scientists turn a research question into a choice of data, analysis tools and methods.",
    proofX: 1189,
    logo: "images/ibm.svg",
  },
];

export const issuerCredentials = (issuer: string) =>
  credentials.filter((cert) => cert.issuer === issuer);

export const featuredSolidworks = issuerCredentials(cswa.issuer)[0];

export const credentialCards = [
  ...new Set(credentials.map((cert) => cert.issuer)),
].map((issuer) => {
  const completed = issuerCredentials(issuer);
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

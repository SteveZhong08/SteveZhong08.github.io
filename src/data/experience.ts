import { profile, roles } from "./profile";

export function teamStart(role: { start: string; memberStart?: string }) {
  return role.memberStart ?? role.start;
}

export const experiences = [
  {
    id: "education",
    name: profile.school,
    title: profile.degree,
    location: "Atlanta, GA",
    start: profile.start,
    end: profile.graduation,
    logo: "images/georgia-tech.png",
    summary: "",
    details: [],
    skills: ["Engineering drawings", "Statics", "SOLIDWORKS", "CAD"],
  },
  ...[...roles].sort((a, b) => teamStart(b).localeCompare(teamStart(a))),
];

export function label(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function range(role: (typeof experiences)[number]) {
  const expected = role.id === "education" ? "Expected " : "";
  return (
    label(role.start) +
    " – " +
    (role.end ? expected + label(role.end) : "Present")
  );
}

// End dates are inclusive. Month-only records run through the end of that month.
export function endTime(date: string, today: number) {
  if (!date) return today;
  const [year, month, day] = date.split("-").map(Number);
  return day ? Date.UTC(year, month - 1, day + 1) : Date.UTC(year, month, 1);
}

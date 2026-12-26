export const levelLabels = [
  "Unrated",
  "Aware",
  "Beginner",
  "Proficient",
  "Advanced",
  "Expert",
];

// Keep the local preview and the published graph on the same scale.
export function skillRadius(
  level: number,
  rated: boolean,
  dense: boolean,
  mini = false,
) {
  if (!rated) return mini ? 12 : dense ? 5 : 8;
  if (mini) return 9 + level * 2.1;
  return dense ? 3.5 + level * 0.7 : 6 + level * 1.55;
}

export function levelSegments(levels: number[], rated: boolean, max: number) {
  return [4, 3, 2, 1, 0].map((n) => {
    const count = levels.filter(
      (level) => Math.min(Math.floor(level), 4) === n,
    ).length;
    return {
      count,
      width: (count / max) * 100 + "%",
      opacity: rated ? 0.2 + n * 0.2 : 0.75,
      title:
        count + " " + (n ? "at level " + n + (n === 4 ? "–5" : "") : "unrated"),
    };
  });
}

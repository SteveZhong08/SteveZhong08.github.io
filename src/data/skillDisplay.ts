export const levelLabels = [
  "Unrated",
  "Learning",
  "Familiar",
  "Intermediate",
  "Proficient",
  "Advanced",
];
export const levelOrder = [5, 4, 3, 2, 1, 0];
export const levelLabel = (level: number) => levelLabels[Math.round(level)];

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
  return levelOrder.map((n) => {
    const count = levels.filter((level) => Math.round(level) === n).length;
    return {
      count,
      width: (count / max) * 100 + "%",
      opacity: rated ? 0.2 + n * 0.16 : 0.75,
      title: count + " · " + levelLabel(n),
    };
  });
}

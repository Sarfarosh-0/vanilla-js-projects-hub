export type ProjectSortKey = "default" | "az" | "difficulty";

export const PROJECT_SORT_OPTIONS: ReadonlyArray<{
  value: ProjectSortKey;
  label: string;
}> = [
  { value: "default", label: "Default" },
  { value: "az", label: "A-Z" },
  { value: "difficulty", label: "Difficulty" },
];

const DIFFICULTY_RANK: Record<string, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};
const UNKNOWN_DIFFICULTY_RANK = 3;

function compareNames(a: { name: string }, b: { name: string }): number {
  return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
}

/** Returns a sorted copy; the input array is never mutated. */
export function sortProjects<T extends { name: string; difficulty: string }>(
  projects: readonly T[],
  sort: ProjectSortKey,
): T[] {
  const sorted = [...projects];
  if (sort === "az") {
    sorted.sort(compareNames);
  } else if (sort === "difficulty") {
    sorted.sort((a, b) => {
      const rankA = DIFFICULTY_RANK[a.difficulty] ?? UNKNOWN_DIFFICULTY_RANK;
      const rankB = DIFFICULTY_RANK[b.difficulty] ?? UNKNOWN_DIFFICULTY_RANK;
      return rankA - rankB || compareNames(a, b);
    });
  }
  return sorted;
}

import type { Project } from "../../../scripts/lib/projects.mts";
import {
  DIFFICULTIES,
  countTags,
  formatTag,
  titleCaseDifficulty,
} from "../../../scripts/lib/projectMeta.mts";

// Home-page featured order, overriding the shared list without touching root scripts.
export const FEATURED_PROJECT_FOLDERS = [
  "snake-game",
  "void-runner",
  "expense-tracker",
  "typing-speed-test",
  "habit-tracker",
  "random-number-generator",
] as const;

function orderHomeProjects(projects: Project[]): Project[] {
  const byFolder = new Map(
    projects.map((project) => [project.folder, project]),
  );
  const featured = FEATURED_PROJECT_FOLDERS.map((folder) =>
    byFolder.get(folder),
  ).filter((project): project is Project => Boolean(project));
  const featuredSet = new Set(featured.map((project) => project.folder));
  return [
    ...featured,
    ...projects.filter((project) => !featuredSet.has(project.folder)),
  ];
}

export interface HomeProject {
  folder: string;
  name: string;
  description: string;
  author: string;
  difficulty: string;
  difficultyLabel: string;
  tags: string[];
  tagLabels: string[];
  requiresApiKey: boolean;
  thumbnail: string;
  demoUrl: string;
  codeUrl: string;
  searchText: string;
}

export interface HomeFilterOption {
  value: string;
  label: string;
  count: number;
}

export interface HomeData {
  projects: HomeProject[];
  difficulties: HomeFilterOption[];
  tags: HomeFilterOption[];
  featuredCount: number;
}

/** Lowercased blob used by the home page search box. */
export function buildSearchText(project: {
  name: string;
  description: string;
  folder: string;
  difficulty: string;
  tags: readonly string[];
}): string {
  return [
    project.name,
    project.description,
    project.folder,
    project.difficulty,
    ...project.tags,
  ]
    .join(" ")
    .toLowerCase();
}

/** Converts repository projects into the serializable home page payload. */
export function buildHomeData(projects: Project[]): HomeData {
  const orderedProjects = orderHomeProjects(projects);
  const cards: HomeProject[] = orderedProjects.map((project) => ({
    folder: project.folder,
    name: project.name,
    description: project.description,
    author: project.author,
    difficulty: project.difficulty,
    difficultyLabel: titleCaseDifficulty(project.difficulty),
    tags: project.tags,
    tagLabels: project.tags.map(formatTag),
    requiresApiKey: project.requiresApiKey,
    thumbnail: project.thumbnail,
    demoUrl: project.demoUrl,
    codeUrl: project.codeUrl,
    searchText: buildSearchText(project),
  }));

  const difficultyCounts = new Map<string, number>(
    DIFFICULTIES.map((difficulty) => [difficulty, 0]),
  );
  for (const project of orderedProjects) {
    if (difficultyCounts.has(project.difficulty)) {
      difficultyCounts.set(
        project.difficulty,
        (difficultyCounts.get(project.difficulty) ?? 0) + 1,
      );
    }
  }

  // Difficulty categories with no projects would be dead chips, so omit them.
  const difficulties = DIFFICULTIES.filter(
    (difficulty) => (difficultyCounts.get(difficulty) ?? 0) > 0,
  ).map((difficulty) => ({
    value: difficulty,
    label: titleCaseDifficulty(difficulty),
    count: difficultyCounts.get(difficulty) ?? 0,
  }));

  const tags = countTags(orderedProjects).map(({ tag, count }) => ({
    value: tag,
    label: formatTag(tag),
    count,
  }));

  return {
    projects: cards,
    difficulties,
    tags,
    featuredCount: Math.min(FEATURED_PROJECT_FOLDERS.length, cards.length),
  };
}

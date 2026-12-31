import { describe, expect, it } from "vitest";
import type { Project } from "../../../scripts/lib/projects.mts";
import { buildHomeData, FEATURED_PROJECT_FOLDERS } from "./homeData";

function makeProject(folder: string): Project {
  return {
    folder,
    name: folder,
    description: "",
    author: "",
    difficulty: "beginner",
    tags: [],
    requiresApiKey: false,
    thumbnail: "",
    demoUrl: "",
    codeUrl: "",
  };
}

describe("homeData", () => {
  it("puts the six featured projects first in the requested order", () => {
    const input = [
      "alpha",
      "random-number-generator",
      "habit-tracker",
      "typing-speed-test",
      "expense-tracker",
      "void-runner",
      "snake-game",
      "zeta",
    ].map(makeProject);

    const data = buildHomeData(input);

    expect(FEATURED_PROJECT_FOLDERS).toEqual([
      "snake-game",
      "void-runner",
      "expense-tracker",
      "typing-speed-test",
      "habit-tracker",
      "random-number-generator",
    ]);
    expect(data.featuredCount).toBe(6);
    expect(data.projects.slice(0, 6).map((project) => project.folder)).toEqual(
      FEATURED_PROJECT_FOLDERS,
    );
    expect(data.projects.slice(6).map((project) => project.folder)).toEqual([
      "alpha",
      "zeta",
    ]);
  });
});

import { describe, expect, it } from "vitest";
import { sortProjects } from "./projectSort";

const projects = [
  { name: "Weather App", difficulty: "intermediate" },
  { name: "calculator", difficulty: "beginner" },
  { name: "Todo App", difficulty: "mystery" },
  { name: "Analog Clock", difficulty: "advanced" },
  { name: "BMI Calculator", difficulty: "beginner" },
];

describe("sortProjects", () => {
  it("keeps the default order without mutating the input", () => {
    const input = [...projects];
    const sorted = sortProjects(input, "default");

    expect(sorted).toEqual(projects);
    expect(sorted).not.toBe(input);
    expect(input).toEqual(projects);
  });

  it("sorts A-Z case-insensitively", () => {
    expect(sortProjects(projects, "az").map((project) => project.name)).toEqual(
      [
        "Analog Clock",
        "BMI Calculator",
        "calculator",
        "Todo App",
        "Weather App",
      ],
    );
  });

  it("sorts by difficulty then name with unknown last", () => {
    expect(
      sortProjects(projects, "difficulty").map((project) => project.name),
    ).toEqual([
      "BMI Calculator",
      "calculator",
      "Weather App",
      "Analog Clock",
      "Todo App",
    ]);
  });

  it("does not reorder the original array", () => {
    sortProjects(projects, "az");
    expect(projects.map((project) => project.name)).toEqual([
      "Weather App",
      "calculator",
      "Todo App",
      "Analog Clock",
      "BMI Calculator",
    ]);
  });
});

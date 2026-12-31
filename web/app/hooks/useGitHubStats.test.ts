import { afterEach, expect, it, vi } from "vitest";

vi.mock("react", () => ({
  useEffect: (effect: () => void | (() => void)) => {
    effect();
  },
  useSyncExternalStore: (
    _subscribe: (listener: () => void) => () => void,
    getSnapshot: () => unknown,
  ) => getSnapshot(),
}));

import { useGitHubStats, useStarCount } from "./useGitHubStats";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("ends star loading when the GitHub API returns 403", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
  vi.spyOn(console, "warn").mockImplementation(() => {});

  expect(useStarCount(true)).toEqual({ loaded: false, count: null });

  await vi.waitFor(() => {
    expect(useStarCount(true)).toEqual({ loaded: true, count: null });
  });

  expect(useGitHubStats()).toMatchObject({
    loading: false,
    cards: {
      stars: { hidden: true, loading: false, value: null },
    },
  });
});

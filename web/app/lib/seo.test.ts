import { describe, expect, it } from "vitest";
import type { MetaDescriptor } from "react-router";
import {
  NOT_FOUND_DESCRIPTION,
  NOT_FOUND_TITLE,
  OG_IMAGE_ALT,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_TYPE,
  OG_IMAGE_URL,
  OG_IMAGE_WIDTH,
  buildNotFoundMeta,
  buildPageMeta,
} from "./seo";
import {
  NOT_FOUND_DESCRIPTION as STATIC_DESCRIPTION,
  NOT_FOUND_TITLE as STATIC_TITLE,
  transform404Html,
} from "../../scripts/build-404.mts";

type Descriptor = Record<string, unknown>;

function findDescriptor(
  descriptors: readonly MetaDescriptor[],
  key: string,
  value: string,
): Descriptor | undefined {
  return descriptors.find(
    (descriptor) => (descriptor as Descriptor)[key] === value,
  ) as Descriptor | undefined;
}

describe("seo", () => {
  it("builds page metadata with the new default Open Graph image", () => {
    const descriptors = buildPageMeta({
      title: "Leaderboard — Vanilla JS Projects Hub",
      description: "Leaderboard description",
      canonicalPath: "leaderboard/",
    });

    expect(OG_IMAGE_URL).toBe(
      "https://sarfarosh-0.github.io/vanilla-js-projects-hub/og-image-v2.png",
    );
    expect(OG_IMAGE_TYPE).toBe("image/png");
    expect(OG_IMAGE_WIDTH).toBe("1200");
    expect(OG_IMAGE_HEIGHT).toBe("630");
    expect(OG_IMAGE_ALT).toBe(
      "Vanilla JS Projects Hub — learn, build, and contribute with open-source JavaScript projects",
    );

    expect(findDescriptor(descriptors, "property", "og:image")?.content).toBe(
      OG_IMAGE_URL,
    );
    expect(
      findDescriptor(descriptors, "property", "og:image:type")?.content,
    ).toBe("image/png");
    expect(
      findDescriptor(descriptors, "property", "og:image:width")?.content,
    ).toBe("1200");
    expect(
      findDescriptor(descriptors, "property", "og:image:height")?.content,
    ).toBe("630");
    expect(
      findDescriptor(descriptors, "property", "og:image:alt")?.content,
    ).toBe(OG_IMAGE_ALT);
    expect(findDescriptor(descriptors, "name", "twitter:card")?.content).toBe(
      "summary_large_image",
    );
    expect(findDescriptor(descriptors, "property", "og:url")?.content).toBe(
      "https://sarfarosh-0.github.io/vanilla-js-projects-hub/leaderboard/",
    );
    expect(findDescriptor(descriptors, "rel", "canonical")?.href).toBe(
      "https://sarfarosh-0.github.io/vanilla-js-projects-hub/leaderboard/",
    );
  });

  it("builds Not Found metadata with noindex and no canonical or social tags", () => {
    const descriptors = buildNotFoundMeta();
    expect(descriptors).toHaveLength(3);
    expect(descriptors[0]).toEqual({ title: NOT_FOUND_TITLE });
    expect(descriptors[1]).toEqual({
      name: "description",
      content: NOT_FOUND_DESCRIPTION,
    });
    expect(descriptors[2]).toEqual({ name: "robots", content: "noindex" });
    expect(findDescriptor(descriptors, "rel", "canonical")).toBeUndefined();
    expect(findDescriptor(descriptors, "property", "og:url")).toBeUndefined();
    expect(
      descriptors.some(
        (descriptor) => "script:ld+json" in (descriptor as Descriptor),
      ),
    ).toBe(false);
  });

  it("keeps the static 404 strings aligned with route metadata", () => {
    expect(STATIC_TITLE).toBe(NOT_FOUND_TITLE);
    expect(STATIC_DESCRIPTION).toBe(NOT_FOUND_DESCRIPTION);
  });
});

const HOME_SHELL = `<!DOCTYPE html><html lang="en"><head><meta charSet="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>Vanilla JS Projects Hub — Learn, Build, Contribute</title><meta name="description" content="Browse 27 open-source vanilla JavaScript projects."/><link rel="canonical" href="https://sarfarosh-0.github.io/vanilla-js-projects-hub/"/><meta property="og:title" content="27 Free Vanilla JavaScript Projects to Learn &amp; Build"/><meta property="og:url" content="https://sarfarosh-0.github.io/vanilla-js-projects-hub/"/><meta name="twitter:title" content="27 Free Vanilla JavaScript Projects to Learn &amp; Build"/><script type="application/ld+json">{"@type":"ItemList","numberOfItems":27}</script><meta name="theme-color" content="#FFFFFF"/><link rel="icon" type="image/svg+xml" href="/vanilla-js-projects-hub/favicon.svg"/><link rel="manifest" href="/vanilla-js-projects-hub/site.webmanifest"/><link rel="preload" href="/vanilla-js-projects-hub/assets/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin="anonymous"/><script>window.__theme = true;</script><link rel="stylesheet" href="/vanilla-js-projects-hub/assets/root.css"/></head><body><div id="app"></div><script type="module" src="/vanilla-js-projects-hub/assets/entry.client.js"></script></body></html>`;

describe("static 404 transform", () => {
  it("replaces home metadata and removes canonical, social tags, and JSON-LD", () => {
    const result = transform404Html(HOME_SHELL);

    expect(result).toContain(`<title>${NOT_FOUND_TITLE}</title>`);
    expect(result).toContain(
      `<meta name="description" content="${NOT_FOUND_DESCRIPTION}"/>`,
    );
    expect(result).toContain('<meta name="robots" content="noindex"/>');

    expect(result).not.toContain('rel="canonical"');
    expect(result).not.toContain("og:");
    expect(result).not.toContain("twitter:");
    expect(result).not.toContain("application/ld+json");
    expect(result).not.toContain("Learn, Build, Contribute");
    expect(result).not.toContain("Browse 27 open-source");
  });

  it("preserves charset, viewport, theme script, styles, scripts, icons, and font preload", () => {
    const result = transform404Html(HOME_SHELL);

    expect(result).toContain('<meta charSet="UTF-8"/>');
    expect(result).toContain(
      '<meta name="viewport" content="width=device-width, initial-scale=1.0"/>',
    );
    expect(result).toContain('<meta name="theme-color" content="#FFFFFF"/>');
    expect(result).toContain("<script>window.__theme = true;</script>");
    expect(result).toContain(
      '<link rel="stylesheet" href="/vanilla-js-projects-hub/assets/root.css"/>',
    );
    expect(result).toContain(
      '<script type="module" src="/vanilla-js-projects-hub/assets/entry.client.js"></script>',
    );
    expect(result).toContain('href="/vanilla-js-projects-hub/favicon.svg"');
    expect(result).toContain(
      'href="/vanilla-js-projects-hub/site.webmanifest"',
    );
    expect(result).toContain(
      'href="/vanilla-js-projects-hub/assets/Geist-Variable.woff2"',
    );
  });

  it("works on a bare SPA shell without home metadata and is idempotent", () => {
    const shell =
      '<!DOCTYPE html><html lang="en"><head><meta charSet="UTF-8"/><script>theme()</script><link rel="stylesheet" href="/root.css"/></head><body><script type="module" src="/entry.js"></script></body></html>';
    const once = transform404Html(shell);
    const twice = transform404Html(once);

    expect(once).toContain(`<title>${NOT_FOUND_TITLE}</title>`);
    expect(once).toContain('<meta name="robots" content="noindex"/>');
    expect(twice.match(/<title>/g)).toHaveLength(1);
    expect(twice.match(/name="robots"/g)).toHaveLength(1);
    expect(twice).toBe(once);
  });

  it("rejects input that is missing the head or app shell assets", () => {
    expect(() => transform404Html("<html></html>")).toThrow(/missing <\/head>/);
    expect(() =>
      transform404Html("<html><head></head><body></body></html>"),
    ).toThrow(/missing scripts or styles/);
  });
});

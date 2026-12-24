/**
 * Progressive enhancement for the project grid.
 *
 * Without JavaScript everything still works: the markup ships every project
 * card, and the filter bar is hidden (see `html:not(.js)` rules in style.css).
 * This script only narrows the list that is already in the document.
 */
(function () {
  "use strict";

  /* -------------------------------------------------------------------------
     Theme toggle
     The inline <head> script has already picked the palette before first
     paint. Here we keep the button state in sync, persist explicit choices,
     and keep following the operating system until one is made.
     ------------------------------------------------------------------------- */
  var THEME_KEY = "vanilla-hub:theme";
  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  var darkQuery =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");

  function readStoredTheme() {
    try {
      var value = window.localStorage.getItem(THEME_KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function applyTheme(theme) {
    var isDark = theme === "dark";
    root.setAttribute("data-theme", isDark ? "dark" : "light");

    if (themeToggle) {
      var label = isDark ? "Switch to light theme" : "Switch to dark theme";
      themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label);
    }

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", isDark ? "#10150f" : "#315b3d");
    }
  }

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var nextTheme =
        root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);

      try {
        window.localStorage.setItem(THEME_KEY, nextTheme);
      } catch (error) {
        /* The choice still applies to this page view. */
      }
    });
  }

  if (darkQuery) {
    var handleSystemTheme = function (event) {
      if (!readStoredTheme()) {
        applyTheme(event.matches ? "dark" : "light");
      }
    };

    if (darkQuery.addEventListener) {
      darkQuery.addEventListener("change", handleSystemTheme);
    } else if (darkQuery.addListener) {
      darkQuery.addListener(handleSystemTheme);
    }
  }

  var navToggle = document.getElementById("nav-toggle");
  var primaryNav = document.getElementById("primary-nav");
  var menuToggle = document.querySelector(".menu-toggle");
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".main-nav .nav-link"),
  );

  function setActiveNav(activeLink) {
    navLinks.forEach(function (item) {
      var isCurrent = item === activeLink;
      item.classList.toggle("is-active", isCurrent);
      if (isCurrent) {
        var inPageLink = (item.getAttribute("href") || "").charAt(0) === "#";
        item.setAttribute("aria-current", inPageLink ? "location" : "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function closeMobileNav() {
    if (navToggle && navToggle.checked) {
      navToggle.checked = false;
    }
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setActiveNav(link);
      closeMobileNav();
    });
  });

  if (navToggle && primaryNav) {
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.checked) {
        closeMobileNav();
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!navToggle.checked) {
        return;
      }
      var target = event.target;
      if (
        primaryNav.contains(target) ||
        target === navToggle ||
        (menuToggle && menuToggle.contains(target))
      ) {
        return;
      }
      closeMobileNav();
    });

    var desktopQuery =
      window.matchMedia && window.matchMedia("(min-width: 901px)");
    if (desktopQuery) {
      var handleDesktopChange = function (event) {
        if (event.matches) {
          closeMobileNav();
        }
      };
      if (desktopQuery.addEventListener) {
        desktopQuery.addEventListener("change", handleDesktopChange);
      } else if (desktopQuery.addListener) {
        desktopQuery.addListener(handleDesktopChange);
      }
    }
  }

  var sectionLinks = navLinks.filter(function (link) {
    var href = link.getAttribute("href") || "";
    return href.charAt(0) === "#" && document.getElementById(href.slice(1));
  });

  if (sectionLinks.length > 0) {
    var siteHeader = document.querySelector(".site-header");
    var navTicking = false;

    var updateActiveSection = function () {
      navTicking = false;
      var offset = (siteHeader ? siteHeader.offsetHeight : 0) + 24;
      var activeLink = sectionLinks[0];

      sectionLinks.forEach(function (link) {
        var section = document.getElementById(
          (link.getAttribute("href") || "").slice(1),
        );
        if (section && section.getBoundingClientRect().top <= offset) {
          activeLink = link;
        }
      });

      setActiveNav(activeLink);
    };

    var handleNavScroll = function () {
      if (navTicking) {
        return;
      }
      navTicking = true;
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(updateActiveSection);
      } else {
        updateActiveSection();
      }
    };

    window.addEventListener("scroll", handleNavScroll, { passive: true });
    window.addEventListener("resize", handleNavScroll);
    updateActiveSection();
  }

  var grid = document.querySelector("[data-project-grid]");
  if (!grid) {
    return;
  }

  var cards = Array.prototype.slice.call(
    grid.querySelectorAll("[data-project-card]"),
  );
  if (cards.length === 0) {
    return;
  }

  var difficultyButtons = Array.prototype.slice.call(
    document.querySelectorAll('[data-filter="difficulty"]'),
  );
  var tagButtons = Array.prototype.slice.call(
    document.querySelectorAll('[data-filter="tag"]'),
  );
  var searchInput = document.getElementById("project-search");
  var searchClearButton = document.querySelector("[data-search-clear]");
  var activeFilters = document.querySelector("[data-active-filters]");
  var activeFilterList = document.querySelector("[data-active-filter-list]");
  var clearFilterButtons = Array.prototype.slice.call(
    document.querySelectorAll("[data-clear-filters]"),
  );
  var filterBarClearButton = document.querySelector(
    ".filters [data-clear-filters]",
  );
  var viewAllButton = document.querySelector("[data-view-all]");
  var status = document.getElementById("filter-status");
  var emptyState = document.querySelector("[data-empty-state]");
  var moreFilter = document.querySelector(".more-filter");
  var moreLabel = document.querySelector("[data-more-label]");

  var featuredCount = cards.filter(function (card) {
    return !card.classList.contains("is-extra");
  }).length;

  var state = {
    difficulty: "",
    tag: "",
    query: "",
    expanded: false,
  };

  function matches(card) {
    if (
      state.difficulty &&
      card.getAttribute("data-difficulty") !== state.difficulty
    ) {
      return false;
    }

    if (state.tag) {
      var tags = (card.getAttribute("data-tags") || "").split(" ");
      if (tags.indexOf(state.tag) === -1) {
        return false;
      }
    }

    if (
      state.query &&
      (card.getAttribute("data-search") || "").indexOf(state.query) === -1
    ) {
      return false;
    }

    return true;
  }

  function isFiltering() {
    return Boolean(state.difficulty || state.tag || state.query);
  }

  function setPressed(buttons, attribute, activeValue) {
    buttons.forEach(function (button) {
      var active = button.getAttribute(attribute) === activeValue;
      button.setAttribute("aria-pressed", active ? "true" : "false");
      button.classList.toggle("is-active", active);
    });
  }

  function updateMoreLabel() {
    if (!moreLabel) {
      return;
    }
    var activeItem =
      moreFilter && moreFilter.querySelector('.more-item[aria-pressed="true"]');
    moreLabel.textContent = activeItem
      ? activeItem.firstChild.textContent.trim()
      : "More";
    if (moreFilter) {
      moreFilter.classList.toggle("has-active", Boolean(activeItem));
    }
  }

  function labelForButton(button) {
    if (!button) {
      return "";
    }
    var clone = button.cloneNode(true);
    var count = clone.querySelector(".chip-count");
    if (count) {
      count.remove();
    }
    return clone.textContent.trim();
  }

  function findFilterButton(type, value) {
    var buttons = type === "difficulty" ? difficultyButtons : tagButtons;
    for (var i = 0; i < buttons.length; i += 1) {
      if (buttons[i].getAttribute("data-value") === value) {
        return buttons[i];
      }
    }
    return null;
  }

  function removeActiveFilter(item) {
    if (item.type === "difficulty") {
      state.difficulty = "";
    } else if (item.type === "tag") {
      state.tag = "";
    } else if (item.type === "query") {
      state.query = "";
      if (searchInput) {
        searchInput.value = "";
      }
    }

    render();

    if (item.type === "query") {
      if (searchInput) {
        searchInput.focus();
      }
      return;
    }

    var target = findFilterButton(item.type, item.value);
    if (target && target.getClientRects().length > 0) {
      target.focus();
    } else if (searchInput) {
      searchInput.focus();
    }
  }

  function renderActiveFilters() {
    if (!activeFilters || !activeFilterList) {
      return;
    }

    var items = [];

    if (state.difficulty) {
      items.push({
        type: "difficulty",
        value: state.difficulty,
        label:
          labelForButton(findFilterButton("difficulty", state.difficulty)) ||
          state.difficulty,
      });
    }

    if (state.tag) {
      items.push({
        type: "tag",
        value: state.tag,
        label: labelForButton(findFilterButton("tag", state.tag)) || state.tag,
      });
    }

    if (state.query) {
      items.push({
        type: "query",
        value: state.query,
        label:
          '"' +
          (searchInput ? searchInput.value.trim() || state.query : state.query) +
          '"',
      });
    }

    activeFilterList.textContent = "";

    items.forEach(function (item) {
      var listItem = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "active-filter-chip";
      button.setAttribute("aria-label", "Remove filter: " + item.label);

      var text = document.createElement("span");
      text.textContent = item.label;
      button.appendChild(text);

      var icon = document.createElement("span");
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "\u00D7";
      button.appendChild(icon);

      button.addEventListener("click", function () {
        removeActiveFilter(item);
      });

      listItem.appendChild(button);
      activeFilterList.appendChild(listItem);
    });

    activeFilters.hidden = items.length === 0;
  }

  function render() {
    var filtering = isFiltering();
    var shown = 0;

    grid.classList.toggle("is-filtering", filtering);
    grid.classList.toggle("is-expanded", state.expanded && !filtering);

    cards.forEach(function (card, index) {
      var visible =
        matches(card) && (filtering || state.expanded || index < featuredCount);
      card.hidden = !visible;
      if (visible) {
        shown += 1;
      }
    });

    if (emptyState) {
      emptyState.hidden = shown !== 0;
    }

    if (status) {
      var totalLabel =
        cards.length + (cards.length === 1 ? " project." : " projects.");

      if (filtering) {
        status.textContent = "Showing " + shown + " of " + totalLabel;
      } else if (state.expanded || cards.length <= featuredCount) {
        status.textContent = "Showing all " + totalLabel;
      } else {
        status.textContent =
          "Showing " +
          shown +
          " featured " +
          (shown === 1 ? "project" : "projects") +
          " of " +
          cards.length +
          ".";
      }
    }

    if (searchClearButton) {
      searchClearButton.hidden = !searchInput || searchInput.value.length === 0;
    }

    if (viewAllButton) {
      viewAllButton.hidden = filtering || cards.length <= featuredCount;
      viewAllButton.setAttribute(
        "aria-expanded",
        grid.classList.contains("is-expanded") ? "true" : "false",
      );
    }

    setPressed(difficultyButtons, "data-value", state.difficulty);
    setPressed(tagButtons, "data-value", state.tag);
    if (filterBarClearButton) {
      filterBarClearButton.classList.toggle("is-visible", filtering);
    }
    updateMoreLabel();
    renderActiveFilters();
  }

  function clearFilters() {
    state.difficulty = "";
    state.tag = "";
    state.query = "";
    state.expanded = true;

    if (searchInput) {
      searchInput.value = "";
    }
    if (moreFilter) {
      moreFilter.open = false;
    }

    render();

    if (searchInput) {
      searchInput.focus();
    }
  }

  difficultyButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      state.difficulty = button.getAttribute("data-value") || "";
      render();
    });
  });

  tagButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-value") || "";
      state.tag = state.tag === value ? "" : value;
      if (moreFilter) {
        moreFilter.open = false;
      }
      render();
    });
  });

  clearFilterButtons.forEach(function (button) {
    button.addEventListener("click", clearFilters);
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      state.query = searchInput.value.trim().toLowerCase();
      render();
    });
  }

  if (searchClearButton && searchInput) {
    searchClearButton.addEventListener("click", function () {
      searchInput.value = "";
      state.query = "";
      render();
      searchInput.focus();
    });
  }

  if (viewAllButton) {
    viewAllButton.addEventListener("click", function () {
      state.expanded = !state.expanded;
      render();
      if (!state.expanded) {
        var heading = document.getElementById("projects");
        if (heading && heading.getBoundingClientRect().top < 0) {
          heading.scrollIntoView({ block: "start" });
        }
      }
    });
  }

  // Close the "More" menu on outside click or Escape, like a normal menu.
  document.addEventListener("click", function (event) {
    if (moreFilter && moreFilter.open && !moreFilter.contains(event.target)) {
      moreFilter.open = false;
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && moreFilter && moreFilter.open) {
      moreFilter.open = false;
      var summary = moreFilter.querySelector("summary");
      if (summary) {
        summary.focus();
      }
    }
  });

  /* -------------------------------------------------------------------------
     Live GitHub stats
     The markup ships loading skeletons; these public API reads replace them
     with the repository's real star, commit, and contributor counts. Stats
     that cannot be loaded are hidden and explained with a short note.
     ------------------------------------------------------------------------- */
  var GITHUB_REPO = "Sarfarosh-0/vanilla-js-projects-hub";
  var STATS_CACHE_KEY = "vanilla-hub:github-stats";
  var STATS_CACHE_MS = 10 * 60 * 1000;
  var STAT_KEYS = ["stars", "commits", "contributors"];
  var STAT_ELEMENT_IDS = {
    stars: "statStars",
    commits: "statCommits",
    contributors: "statContributors",
  };

  function hasStatValue(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  function isCompleteStats(data) {
    if (!data || typeof data !== "object") return false;
    return STAT_KEYS.every(function (key) {
      return hasStatValue(data[key]);
    });
  }

  function readStatsCache() {
    try {
      var raw = sessionStorage.getItem(STATS_CACHE_KEY);
      if (!raw) return null;

      var cached = JSON.parse(raw);
      if (
        !cached ||
        typeof cached.savedAt !== "number" ||
        Date.now() - cached.savedAt > STATS_CACHE_MS ||
        !isCompleteStats(cached.data)
      ) {
        return null;
      }

      return cached.data;
    } catch (error) {
      return null;
    }
  }

  function writeStatsCache(data) {
    try {
      sessionStorage.setItem(
        STATS_CACHE_KEY,
        JSON.stringify({ savedAt: Date.now(), data: data }),
      );
    } catch (error) {
      // Storage can be unavailable (for example in private mode).
    }
  }

  function formatStat(value) {
    if (!hasStatValue(value)) return null;
    return value.toLocaleString("en");
  }

  function fetchGitHub(url) {
    return fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("GitHub request failed (" + response.status + ")");
      }
      return response;
    });
  }

  function countFromLink(linkHeader, fallbackCount) {
    if (!linkHeader) return fallbackCount;

    var match = linkHeader.match(/[?&]page=(\d+)>;\s*rel="last"/);
    return match ? Number(match[1]) : fallbackCount;
  }

  function fetchStarStat() {
    return fetchGitHub("https://api.github.com/repos/" + GITHUB_REPO)
      .then(function (response) {
        return response.json();
      })
      .then(function (repo) {
        return { stars: repo.stargazers_count };
      })
      .catch(function () {
        return {};
      });
  }

  function fetchCommitStat() {
    return fetchGitHub(
      "https://api.github.com/repos/" + GITHUB_REPO + "/commits?per_page=1",
    )
      .then(function (response) {
        return response.json().then(function (page) {
          return {
            commits: countFromLink(
              response.headers.get("Link"),
              Array.isArray(page) ? page.length : 0,
            ),
          };
        });
      })
      .catch(function () {
        return {};
      });
  }

  function fetchContributorStat() {
    return fetchGitHub(
      "https://api.github.com/repos/" +
        GITHUB_REPO +
        "/contributors?per_page=1&anon=0",
    )
      .then(function (response) {
        return response.json().then(function (page) {
          return {
            contributors: countFromLink(
              response.headers.get("Link"),
              Array.isArray(page) ? page.length : 0,
            ),
          };
        });
      })
      .catch(function () {
        return {};
      });
  }

  function renderStats(stats) {
    var complete = true;

    STAT_KEYS.forEach(function (key) {
      var valueEl = document.getElementById(STAT_ELEMENT_IDS[key]);
      if (!valueEl) return;

      var card = valueEl.closest
        ? valueEl.closest("[data-stat-card]")
        : valueEl.parentNode;
      var formatted = formatStat(stats ? stats[key] : null);

      if (formatted) {
        valueEl.textContent = formatted;
        valueEl.classList.remove("stat-loading");
        valueEl.removeAttribute("aria-busy");
        if (card) card.hidden = false;
      } else {
        complete = false;
        if (card) card.hidden = true;
      }
    });

    var note = document.querySelector("[data-stats-note]");
    if (note) {
      note.hidden = complete;
    }
  }

  function loadGitHubStats() {
    var hasStatMarkup = STAT_KEYS.some(function (key) {
      return document.getElementById(STAT_ELEMENT_IDS[key]);
    });

    if (!hasStatMarkup) return;

    var cached = readStatsCache();
    if (cached) {
      renderStats(cached);
      return;
    }

    Promise.all([fetchStarStat(), fetchCommitStat(), fetchContributorStat()]).then(
      function (results) {
        var stats = {};

        results.forEach(function (result) {
          STAT_KEYS.forEach(function (key) {
            if (hasStatValue(result[key])) {
              stats[key] = result[key];
            }
          });
        });

        if (isCompleteStats(stats)) {
          writeStatsCache(stats);
        } else if (window.console && console.warn) {
          console.warn("Some live GitHub stats were unavailable.");
        }

        renderStats(stats);
      },
    );
  }

  /* -------------------------------------------------------------------------
     Back to top
     The control stays out of the tab order and hidden until the visitor has
     scrolled past the hero, then returns them to the top and focuses the brand.
     ------------------------------------------------------------------------- */
  var backToTop = document.querySelector("[data-back-to-top]");

  if (backToTop) {
    var backToTopTicking = false;

    var updateBackToTop = function () {
      backToTopTicking = false;
      var scrolled =
        (window.pageYOffset || document.documentElement.scrollTop) > 600;
      backToTop.classList.toggle("is-visible", scrolled);
    };

    var requestBackToTopUpdate = function () {
      if (backToTopTicking) return;
      backToTopTicking = true;
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(updateBackToTop);
      } else {
        updateBackToTop();
      }
    };

    window.addEventListener("scroll", requestBackToTopUpdate, {
      passive: true,
    });
    window.addEventListener("resize", requestBackToTopUpdate);
    updateBackToTop();

    backToTop.addEventListener("click", function () {
      var reduceMotion =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if ("scrollBehavior" in document.documentElement.style) {
        window.scrollTo({
          top: 0,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      } else {
        window.scrollTo(0, 0);
      }

      var topLink =
        document.querySelector(".brand") ||
        document.querySelector(".skip-link");
      if (topLink) {
        try {
          topLink.focus({ preventScroll: true });
        } catch (error) {
          topLink.focus();
        }
      }
    });
  }

  loadGitHubStats();

  render();
})();

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildRoadmapCard,
  getCardStatus,
  isRoadmapReadme,
  roadmapCardImagePath,
  roadmapSlug,
  titleFontSize,
  titleMaxLines,
  unsupportedGlyphs,
} from "./card.ts";

const NOW = new Date("2026-12-04T15:00:00Z");
const utc = (day: string) => new Date(`${day}T00:00:00Z`);

test("completed wins and shows month, day and year", () => {
  assert.deepEqual(
    getCardStatus(
      { completed: utc("2026-10-27"), roadmap: "major", status: "Final" },
      NOW,
    ),
    { state: "completed", label: "Completed", detail: "Oct 27, 2026" },
  );
});

test("a future estimate shows quarter and year", () => {
  assert.deepEqual(
    getCardStatus(
      { "estimated-completion": utc("2027-03-31"), roadmap: "major" },
      NOW,
    ),
    { state: "expected", label: "Expected", detail: "Q1 2027" },
  );
});

test("an estimate dated today still counts as expected", () => {
  assert.deepEqual(
    getCardStatus({ "estimated-completion": utc("2026-12-04") }, NOW),
    {
      state: "expected",
      label: "Expected",
      detail: "Q4 2026",
    },
  );
});

test("an estimate dated yesterday on the roadmap is in development", () => {
  assert.deepEqual(
    getCardStatus(
      { "estimated-completion": utc("2026-12-03"), roadmap: "major" },
      NOW,
    ),
    { state: "in-development", label: "In development" },
  );
});

test("a roadmap item with no dates is in development", () => {
  assert.deepEqual(getCardStatus({ roadmap: "minor", status: "Draft" }, NOW), {
    state: "in-development",
    label: "In development",
  });
});

test("an item off the roadmap shows its proposal status", () => {
  assert.deepEqual(getCardStatus({ status: "Draft" }, NOW), {
    state: "proposal",
    label: "Draft",
  });
  assert.deepEqual(getCardStatus({ status: "Final (Core)" }, NOW), {
    state: "proposal",
    label: "Final",
  });
  assert.deepEqual(getCardStatus({}, NOW), {
    state: "proposal",
    label: "Proposal",
  });
  assert.deepEqual(
    getCardStatus(
      { "estimated-completion": utc("2025-09-30"), status: "Draft" },
      NOW,
    ),
    { state: "proposal", label: "Draft" },
  );
});

// AEP-1 documents Draft, Last Call, Accepted, Final, Active, Abandoned, Rejected and Superseded.
test("the proposal label keeps the whole status without its parenthetical", () => {
  const label = (status: string) => getCardStatus({ status }, NOW).label;
  assert.equal(label("Final (Core)"), "Final");
  assert.equal(label("Final (core)"), "Final");
  assert.equal(label("Draft"), "Draft");
  assert.equal(label("Last Call"), "Last Call");
  assert.equal(label("  Draft  "), "Draft");
  assert.equal(label(""), "Proposal");
  assert.equal(label("(Core)"), "Proposal");
});

test("a date parsed in local time lands in the right quarter", () => {
  const status = getCardStatus(
    { "estimated-completion": new Date(2027, 7, 15), roadmap: "major" },
    NOW,
  );
  assert.equal(status.detail, "Q3 2027");
});

test("title size steps down with length", () => {
  assert.equal(titleFontSize("x".repeat(24)), 92);
  assert.equal(titleFontSize("x".repeat(25)), 84);
  assert.equal(titleFontSize("x".repeat(40)), 84);
  assert.equal(titleFontSize("x".repeat(41)), 68);
  assert.equal(titleFontSize("x".repeat(80)), 68);
  assert.equal(titleFontSize("x".repeat(81)), 56);
});

test("each title size carries the number of lines that fit", () => {
  assert.equal(titleMaxLines("x".repeat(24)), 2);
  assert.equal(titleMaxLines("x".repeat(25)), 2);
  assert.equal(titleMaxLines("x".repeat(40)), 2);
  assert.equal(titleMaxLines("x".repeat(41)), 3);
  assert.equal(titleMaxLines("x".repeat(80)), 3);
  assert.equal(titleMaxLines("x".repeat(81)), 3);
});

test("README entries are recognized and mapped to slugs", () => {
  assert.equal(isRoadmapReadme("aep-97/readme"), true);
  assert.equal(isRoadmapReadme("aep-97/README"), true);
  assert.equal(isRoadmapReadme("aep-82/implementation"), false);
  assert.equal(isRoadmapReadme("aep-79/doc/00-executive-summary"), false);
  assert.equal(isRoadmapReadme("aep-79/doc/readme"), false);
  assert.equal(roadmapSlug("aep-97/readme"), "aep-97");
});

test("a full card is assembled from frontmatter", () => {
  const card = buildRoadmapCard(
    "aep-97",
    {
      title: "Quantum Proofing Akash",
      category: "Core",
      roadmap: "major",
      "estimated-completion": utc("2027-03-31"),
    },
    NOW,
  );
  assert.equal(card.slug, "aep-97");
  assert.equal(card.eyebrow, "Roadmap · AEP-97");
  assert.equal(card.title, "Quantum Proofing Akash");
  assert.equal(card.titleFontSize, 92);
  assert.equal(card.titleMaxLines, 2);
  assert.equal(card.category, "Core");
  assert.equal(
    card.alt,
    "Quantum Proofing Akash. Akash roadmap item AEP-97. Expected Q1 2027.",
  );
  assert.match(card.version, /^[0-9a-f]{8}$/);
  assert.equal(
    roadmapCardImagePath(card),
    `/meta-images/roadmap/aep-97.webp?v=${card.version}`,
  );
});

test("missing fields fall back instead of leaving blanks", () => {
  assert.equal(buildRoadmapCard("aep-1", {}, NOW).title, "AEP-1");
  assert.equal(buildRoadmapCard("aep-1", { title: "   " }, NOW).title, "AEP-1");
  assert.equal(
    "category" in buildRoadmapCard("aep-1", { category: "" }, NOW),
    false,
  );
});

test("a very long title is shortened at a word boundary", () => {
  const long = "Decentralized Provider Attestation ".repeat(6).trim();
  const { title, titleFontSize: size } = buildRoadmapCard(
    "aep-200",
    { title: long },
    NOW,
  );
  assert.ok(title.length <= 96);
  assert.ok(title.endsWith("…"));
  assert.doesNotMatch(title, /\s…$/);
  assert.ok(long.startsWith(title.slice(0, -1)));
  assert.equal(size, 56);
});

test("a long title with no late space is cut at the length limit", () => {
  const noSpace = buildRoadmapCard("aep-200", { title: "x".repeat(200) }, NOW);
  assert.equal(noSpace.title.length, 96);
  assert.ok(noSpace.title.endsWith("…"));

  const earlySpace = buildRoadmapCard(
    "aep-200",
    { title: `AEP: ${"x".repeat(150)}` },
    NOW,
  );
  assert.equal(earlySpace.title.length, 96);
  assert.ok(earlySpace.title.startsWith("AEP: "));
  assert.ok(earlySpace.title.endsWith("…"));
});

test("the version changes only when the card would look different", () => {
  const base = {
    title: "Compute Offers",
    category: "Core",
    roadmap: "major" as const,
  };
  const open = buildRoadmapCard("aep-90", base, NOW);
  const later = buildRoadmapCard(
    "aep-90",
    base,
    new Date("2027-02-01T00:00:00Z"),
  );
  const done = buildRoadmapCard(
    "aep-90",
    { ...base, completed: utc("2027-01-15") },
    NOW,
  );
  assert.equal(open.version, later.version);
  assert.notEqual(open.version, done.version);
});

test("characters the card font cannot draw are reported", () => {
  assert.deepEqual(
    unsupportedGlyphs("Console: Async Actions & Notification Center"),
    [],
  );
  assert.deepEqual(unsupportedGlyphs("“Quoted” – dash…"), []);
  assert.deepEqual(unsupportedGlyphs("Akash → Solana 日本"), ["→", "日", "本"]);
});

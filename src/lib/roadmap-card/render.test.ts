import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { buildRoadmapCard } from "./card.ts";
import { renderRoadmapCard } from "./render.ts";

const NOW = new Date("2026-12-04T15:00:00Z");
const utc = (day: string) => new Date(`${day}T00:00:00Z`);

// Mean brightness (0 to 255) of a small region of the rendered card.
async function brightness(
  image: Buffer,
  left: number,
  top: number,
  width: number,
  height: number,
) {
  const pixels = await sharp(image)
    .extract({ left, top, width, height })
    .greyscale()
    .raw()
    .toBuffer();
  return pixels.reduce((sum, value) => sum + value, 0) / pixels.length;
}
async function maxBrightness(
  image: Buffer,
  left: number,
  top: number,
  width: number,
  height: number,
) {
  const pixels = await sharp(image)
    .extract({ left, top, width, height })
    .greyscale()
    .raw()
    .toBuffer();
  return Math.max(...pixels);
}

const expected = buildRoadmapCard(
  "aep-97",
  {
    title: "Quantum Proofing Akash",
    category: "Core",
    roadmap: "major",
    "estimated-completion": utc("2027-03-31"),
  },
  NOW,
);
const completed = buildRoadmapCard(
  "aep-94",
  {
    title: "Console: Organizations and Projects",
    category: "Interface",
    roadmap: "major",
    completed: utc("2026-10-27"),
  },
  NOW,
);

test("renders a 1200x630 WebP of a sensible size", async () => {
  const image = await renderRoadmapCard(expected);
  const meta = await sharp(image).metadata();
  assert.equal(meta.format, "webp");
  assert.equal(meta.width, 1200);
  assert.equal(meta.height, 630);
  assert.ok(
    image.length > 20_000 && image.length < 150_000,
    `unexpected size ${image.length}`,
  );
});

// The status chip always sits at the bottom left: x from 66, y from 496 to 564.
test("the completed chip is filled white and the expected chip is not", async () => {
  assert.ok(
    (await brightness(await renderRoadmapCard(completed), 74, 502, 4, 4)) > 230,
  );
  assert.ok(
    (await brightness(await renderRoadmapCard(expected), 74, 502, 4, 4)) < 100,
  );
});

test("the top right wordmark and the top left mark are drawn", async () => {
  const image = await renderRoadmapCard(expected);
  assert.ok((await maxBrightness(image, 66, 56, 138, 121)) > 230);
  assert.ok((await maxBrightness(image, 998, 62, 140, 40)) > 230);
});

test("a card with no category and no fields still renders", async () => {
  const meta = await sharp(
    await renderRoadmapCard(buildRoadmapCard("aep-1", {}, NOW)),
  ).metadata();
  assert.equal(meta.width, 1200);
});

// The chip row ends at y=564, and below it only the background may be drawn. A title that wraps
// to more lines than its size allows keeps the text block under the header and pushes the chip
// row down, so the status chip is the first thing to leave the card. The first three titles cover
// two lines at 68px, three lines at 68px and a shortened title at 56px. The two all-caps titles
// wrap to three lines at 84px and to five lines at 68px unless the title is clamped.
const longTitles = [
  "Console Split: Managed Platform and Self-Custodial Air",
  "Hardware Verification for Confidential Compute Providers on Akash Network",
  "Decentralized Provider Attestation ".repeat(6).trim(),
  "AKASH MAINNET UPGRADE: COSMOS SDK V0.53",
  "DECENTRALIZED INFRASTRUCTURE INTEROPERABILITY AUTHENTICATION CONFIGURATION",
];
for (const title of longTitles) {
  test(`the chip row stays in place under "${title}"`, async () => {
    const image = await renderRoadmapCard(
      buildRoadmapCard("aep-200", { title, roadmap: "major" }, NOW),
    );
    assert.ok(
      (await maxBrightness(image, 60, 566, 640, 64)) < 110,
      "something is drawn below the chip row",
    );
    assert.ok(
      (await maxBrightness(image, 66, 496, 260, 68)) > 230,
      "the status chip is not in its place",
    );
  });
}

// The content ends at x=1138. A word wider than the card must break before it reaches the edge.
test("a long unbroken word stays inside the right padding", async () => {
  const image = await renderRoadmapCard(
    buildRoadmapCard(
      "aep-200",
      { title: "ConfidentialComputeAttestation", roadmap: "major" },
      NOW,
    ),
  );
  assert.ok((await maxBrightness(image, 1142, 180, 58, 380)) < 110);
});

// Turns the frontmatter of a roadmap item into the data for its social card: the title and its
// size, the status chip, the alt text and a version hash. render.ts draws the card from this data.
// The images are emitted by src/pages/meta-images/roadmap/[slug].webp.ts and used in the meta tags
// of src/pages/roadmap/[slug]/index.astro. To look at one card, run `npm run dev` and open
// /meta-images/roadmap/aep-N.webp. To run the tests, run this command from the repo root:
// node --experimental-strip-types --test src/lib/roadmap-card/*.test.ts
// Node runs these files directly, so they use relative imports that end in .ts.
// The title size tiers also set how many lines a title may take, which keeps the chip row on the
// card. Bump CARD_TEMPLATE_VERSION whenever the layout changes.
import { createHash } from "node:crypto";

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;
export const MAX_TITLE_LENGTH = 96;
export const BUILD_TIME = new Date();

// Bump whenever the card layout changes so cached images are refreshed.
const CARD_TEMPLATE_VERSION = 1;

export type CardState =
  | "completed"
  | "expected"
  | "in-development"
  | "proposal";

export interface CardStatus {
  state: CardState;
  label: string;
  detail?: string;
}

export interface RoadmapCardInput {
  title?: string;
  status?: string;
  category?: string;
  roadmap?: "major" | "minor";
  completed?: Date;
  "estimated-completion"?: Date;
}

export interface RoadmapCard {
  slug: string;
  eyebrow: string;
  title: string;
  titleFontSize: number;
  titleMaxLines: number;
  status: CardStatus;
  category?: string;
  alt: string;
  version: string;
}

export function isRoadmapReadme(id: string): boolean {
  const parts = id.split("/");
  return parts.length === 2 && parts[1].toLowerCase() === "readme";
}

export function roadmapSlug(id: string): string {
  return id.split("/")[0];
}

export function getCardStatus(input: RoadmapCardInput, now: Date): CardStatus {
  const completed = input.completed;
  if (completed) {
    const detail = completed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
    return { state: "completed", label: "Completed", detail };
  }

  const estimate = input["estimated-completion"];
  const startOfToday = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  if (estimate && estimate.getTime() >= startOfToday) {
    const quarter = Math.floor(estimate.getUTCMonth() / 3) + 1;
    return {
      state: "expected",
      label: "Expected",
      detail: `Q${quarter} ${estimate.getUTCFullYear()}`,
    };
  }

  if (input.roadmap) {
    return { state: "in-development", label: "In development" };
  }

  // A status such as "Final (Core)" reads "Final" on the chip.
  const proposal = input.status?.replace(/\([^()]*\)\s*$/, "").trim();
  return { state: "proposal", label: proposal || "Proposal" };
}

interface TitleTier {
  maxLength: number;
  fontSize: number;
  maxLines: number;
}

// The title may be at most 225px tall, the room between the header and the chip row. At a line
// height of 1.02 that holds two lines at 92px and 84px, and three lines at 68px and 56px.
// render.ts clamps the title to its tier's line limit, so the size and the limit live together.
const TITLE_TIERS: TitleTier[] = [
  { maxLength: 24, fontSize: 92, maxLines: 2 },
  { maxLength: 40, fontSize: 84, maxLines: 2 },
  { maxLength: 80, fontSize: 68, maxLines: 3 },
  { maxLength: Infinity, fontSize: 56, maxLines: 3 },
];

function titleTier(title: string): TitleTier {
  return TITLE_TIERS.find(
    (tier) => title.length <= tier.maxLength,
  ) as TitleTier;
}

export function titleFontSize(title: string): number {
  return titleTier(title).fontSize;
}

export function titleMaxLines(title: string): number {
  return titleTier(title).maxLines;
}

// A shortened title is cut at its last space only when that space comes late enough to keep about
// half of the title. Otherwise one long token would leave only a few characters, such as "AEP:…".
const MIN_WORD_CUT_INDEX = 48;

function shortenTitle(title: string): string {
  if (title.length <= MAX_TITLE_LENGTH) return title;
  const head = title.slice(0, MAX_TITLE_LENGTH - 1);
  const lastSpace = head.lastIndexOf(" ");
  const cut = lastSpace >= MIN_WORD_CUT_INDEX ? head.slice(0, lastSpace) : head;
  return `${cut.trimEnd()}…`;
}

export function buildRoadmapCard(
  slug: string,
  input: RoadmapCardInput,
  now: Date,
): RoadmapCard {
  const aep = slug.toUpperCase();
  const title = shortenTitle(input.title?.trim() || aep);
  const status = getCardStatus(input, now);
  const category = input.category?.trim();
  const statusText = status.detail
    ? `${status.label} ${status.detail}`
    : status.label;
  const version = createHash("sha256")
    .update(
      JSON.stringify([
        CARD_TEMPLATE_VERSION,
        title,
        status.label,
        status.detail ?? "",
        category ?? "",
      ]),
    )
    .digest("hex")
    .slice(0, 8);

  return {
    slug,
    eyebrow: `Roadmap · ${aep}`,
    title,
    titleFontSize: titleFontSize(title),
    titleMaxLines: titleMaxLines(title),
    status,
    ...(category ? { category } : {}),
    alt: `${title}. Akash roadmap item ${aep}. ${statusText}.`,
    version,
  };
}

export function roadmapCardImagePath(card: RoadmapCard): string {
  return `/meta-images/roadmap/${card.slug}.webp?v=${card.version}`;
}

// This table mirrors the latin unicode-range of @fontsource/geist and @fontsource/geist-mono 5.3.0.
// It is an upper bound: a few code points inside it, such as U+2011, have no glyph in the fonts,
// so the check can miss them. Update the table whenever the fonts change.
const SUPPORTED_RANGES: Array<[number, number]> = [
  [0x0000, 0x00ff],
  [0x0131, 0x0131],
  [0x0152, 0x0153],
  [0x02bb, 0x02bc],
  [0x02c6, 0x02c6],
  [0x02da, 0x02da],
  [0x02dc, 0x02dc],
  [0x0304, 0x0304],
  [0x0308, 0x0308],
  [0x0329, 0x0329],
  [0x2000, 0x206f],
  [0x20ac, 0x20ac],
  [0x2122, 0x2122],
  [0x2191, 0x2191],
  [0x2193, 0x2193],
  [0x2212, 0x2212],
  [0x2215, 0x2215],
  [0xfeff, 0xfeff],
  [0xfffd, 0xfffd],
];

export function unsupportedGlyphs(text: string): string[] {
  const found = new Set<string>();
  for (const char of text) {
    const code = char.codePointAt(0) as number;
    if (!SUPPORTED_RANGES.some(([lo, hi]) => code >= lo && code <= hi))
      found.add(char);
  }
  return [...found];
}

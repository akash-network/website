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

  const firstWord = input.status?.trim().split(/\s+/)[0];
  return { state: "proposal", label: firstWord || "Proposal" };
}

export function titleFontSize(title: string): number {
  if (title.length <= 24) return 92;
  if (title.length <= 40) return 84;
  if (title.length <= 80) return 68;
  return 56;
}

function shortenTitle(title: string): string {
  if (title.length <= MAX_TITLE_LENGTH) return title;
  const head = title.slice(0, MAX_TITLE_LENGTH - 1);
  const lastSpace = head.lastIndexOf(" ");
  const cut = lastSpace > 0 ? head.slice(0, lastSpace) : head;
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
    status,
    ...(category ? { category } : {}),
    alt: `${title}. Akash roadmap item ${aep}. ${statusText}.`,
    version,
  };
}

export function roadmapCardImagePath(card: RoadmapCard): string {
  return `/meta-images/roadmap/${card.slug}.webp?v=${card.version}`;
}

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

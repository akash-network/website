// Draws a roadmap card from the data that card.ts builds: Satori lays the card out as SVG and sharp
// turns that into a 1200x630 WebP. Satori cannot use the site's variable font, so the fonts are the
// static WOFF files of @fontsource/geist and @fontsource/geist-mono. Every file is read through
// package resolution or from a path joined to process.cwd(), because paths built from
// import.meta.url break inside `astro build`. texture.jpg is a generated stand-in for the
// designer's texture.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import satori from "satori";
import sharp from "sharp";
import type { RoadmapCard } from "./card.ts";
import { CARD_HEIGHT, CARD_WIDTH } from "./card.ts";

const require = createRequire(import.meta.url);
const readFont = (specifier: string) =>
  readFileSync(require.resolve(specifier));

const fonts = [
  {
    name: "Geist",
    weight: 500 as const,
    style: "normal" as const,
    data: readFont("@fontsource/geist/files/geist-latin-500-normal.woff"),
  },
  {
    name: "Geist",
    weight: 700 as const,
    style: "normal" as const,
    data: readFont("@fontsource/geist/files/geist-latin-700-normal.woff"),
  },
  {
    name: "Geist Mono",
    weight: 500 as const,
    style: "normal" as const,
    data: readFont(
      "@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff",
    ),
  },
];

const texture = `data:image/jpeg;base64,${readFileSync(path.join(process.cwd(), "src/lib/roadmap-card/texture.jpg")).toString("base64")}`;

const logoPaths = [
  ...readFileSync(
    path.join(process.cwd(), "src/assets/akash-logo.svg"),
    "utf8",
  ).matchAll(/<path\b[^>]*?\sd="([^"]+)"/g),
].map((match) => match[1]);
// The logo is 3 paths for the mark followed by 5 paths for the wordmark.
if (logoPaths.length !== 8) {
  throw new Error(
    `src/assets/akash-logo.svg has ${logoPaths.length} paths where the roadmap card expects 8 (3 for the mark and 5 for the wordmark). Update the split in src/lib/roadmap-card/render.ts.`,
  );
}
const markPaths = logoPaths.slice(0, 3);
const wordPaths = logoPaths.slice(3);

const h = (
  type: string,
  style: Record<string, unknown>,
  children?: unknown,
  props: Record<string, unknown> = {},
) => ({
  type,
  props: { ...props, style, children },
});

const svg = (
  width: number,
  vbW: number,
  vbH: number,
  viewBox: string,
  paths: string[],
  style = {},
) =>
  h(
    "svg",
    style,
    paths.map((d) => ({ type: "path", props: { d } })),
    {
      width,
      height: Math.round((width * vbH) / vbW),
      viewBox,
      fill: "currentColor",
    },
  );

function cardTree(card: RoadmapCard) {
  const done = card.status.state === "completed";
  const chipBase = {
    display: "flex",
    alignItems: "center",
    gap: 14,
    height: 68,
    boxSizing: "border-box",
    padding: "0 26px",
    borderRadius: 10,
    fontFamily: "Geist Mono",
    fontSize: 28,
    fontWeight: 500,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
  };
  const chipLook = done
    ? { background: "#FFFFFF", color: "#0A0A0A", border: "2px solid #FFFFFF" }
    : {
        background: "rgba(255,255,255,0.05)",
        color: "#FFFFFF",
        border: "2px solid rgba(255,255,255,0.5)",
      };
  const dot =
    card.status.state === "proposal"
      ? []
      : [
          h("span", {
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: done ? "#16A34A" : "#FFB454",
            flexShrink: 0,
          }),
        ];
  const statusChip = h("div", { ...chipBase, ...chipLook }, [
    ...dot,
    h("span", {}, card.status.label),
    ...(card.status.detail
      ? [h("span", { opacity: 0.45 }, "/"), h("span", {}, card.status.detail)]
      : []),
  ]);
  const categoryChip = card.category
    ? [
        h(
          "div",
          {
            ...chipBase,
            background: "transparent",
            color: "rgba(255,255,255,0.7)",
            border: "2px solid rgba(255,255,255,0.2)",
          },
          card.category,
        ),
      ]
    : [];

  const header = h(
    "div",
    {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    [
      svg(138, 185, 162, "0 0 185 162", markPaths),
      svg(140, 576, 164, "212 0 576 164", wordPaths, { marginTop: 6 }),
    ],
  );
  const eyebrow = h(
    "div",
    {
      fontSize: 26,
      fontWeight: 500,
      letterSpacing: "0.3em",
      textTransform: "uppercase",
      lineHeight: 1,
    },
    card.eyebrow,
  );
  // textWrap: "balance" applies only when the element holds plain text. lineClamp needs
  // display: "block". It keeps a title that wraps past its tier's line limit from pushing the chip
  // row off the card, and wordBreak keeps a long unbroken word inside the right padding.
  const title = h(
    "h1",
    {
      display: "block",
      margin: 0,
      fontSize: card.titleFontSize,
      fontWeight: 700,
      letterSpacing: "-0.028em",
      lineHeight: 1.02,
      textWrap: "balance",
      lineClamp: card.titleMaxLines,
      wordBreak: "break-word",
    },
    card.title,
  );
  const chips = h(
    "div",
    { display: "flex", alignItems: "center", gap: 16, marginTop: 8 },
    [statusChip, ...categoryChip],
  );

  return h(
    "div",
    {
      position: "relative",
      display: "flex",
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      background: "#232323",
      color: "#FFFFFF",
      fontFamily: "Geist",
    },
    [
      h(
        "img",
        {
          position: "absolute",
          left: 0,
          top: 0,
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
        },
        undefined,
        { src: texture, width: CARD_WIDTH, height: CARD_HEIGHT },
      ),
      h(
        "div",
        {
          position: "relative",
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
          boxSizing: "border-box",
          padding: "56px 62px 66px 66px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        },
        [
          header,
          h("div", { display: "flex", flexDirection: "column", gap: 30 }, [
            eyebrow,
            title,
            chips,
          ]),
        ],
      ),
    ],
  );
}

export async function renderRoadmapCard(card: RoadmapCard): Promise<Buffer> {
  const markup = await satori(cardTree(card) as Parameters<typeof satori>[0], {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts,
  });
  return sharp(Buffer.from(markup)).webp({ quality: 80 }).toBuffer();
}

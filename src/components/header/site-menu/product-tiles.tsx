import type { CSSProperties, ReactNode } from "react";

interface ProductTile {
  key: "inference" | "deploy" | "provide" | "forwards" | "markets";
  name: string;
  title: string;
  description: string;
  /** Second link, written as the end of the description. */
  descriptionLink?: { label: string; ariaLabel: string; href: string };
  /** Omitted for the tile that opens the "Two ways to provide" chooser. */
  href?: string;
}

// Same products and copy as the homepage Get Started tiles.
const PRODUCT_TILES: ProductTile[] = [
  {
    key: "deploy",
    name: "Akash Console",
    title: "Run any container",
    description: "Pick a bid and deploy.",
    descriptionLink: {
      label: "See how",
      ariaLabel: "See how Akash Console works",
      href: "/deploy/",
    },
    href: "https://console.akash.network",
  },
  {
    key: "inference",
    name: "AkashML",
    title: "Run open models",
    description: "Through an OpenAI-compatible API.",
    href: "https://akashml.com",
  },
  {
    key: "provide",
    name: "Akash Providers",
    title: "Provide compute",
    description: "A single GPU or a full data center.",
  },
  {
    key: "forwards",
    name: "Akash Forwards",
    title: "Agree GPU rates ahead",
    description: "A forward market, coming soon.",
    href: "https://forwards.akash.network/",
  },
  {
    key: "markets",
    name: "Akash Markets",
    title: "Buy and sell GPU time",
    description: "A compute market, in preview.",
    href: "https://markets.akash.network/",
  },
];

/** Tile visuals, rendered by product-tile-art.astro and passed in as slots. */
export type ProductTileArt = Record<ProductTile["key"], ReactNode>;

// The ::after stretches the title's link over the whole tile.
const LINK_CLASSNAME =
  "text-left text-sm font-medium leading-snug text-foreground outline-none after:absolute after:inset-0 after:rounded-2xl hover:no-underline focus-visible:after:ring-2 focus-visible:after:ring-foreground focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-background";

export default function ProductTiles({
  art,
  onProvideCompute,
}: {
  art: ProductTileArt;
  onProvideCompute: () => void;
}) {
  return (
    <ul className="grid grid-cols-5 gap-4">
      {PRODUCT_TILES.map((tile, index) => {
        const label = (
          <>
            <span className="sr-only">{tile.name}: </span>
            {tile.title}
          </>
        );
        return (
          <li
            key={tile.key}
            className="group relative duration-500 ease-out animate-in fade-in-0 slide-in-from-top-6 [animation-delay:var(--tile-delay)] [animation-fill-mode:both] motion-reduce:animate-none"
            style={{ "--tile-delay": `${120 + index * 45}ms` } as CSSProperties}
          >
            {art[tile.key]}
            <div className="mt-3">
              {tile.href ? (
                <a
                  href={tile.href}
                  target="_blank"
                  rel="noreferrer"
                  className={LINK_CLASSNAME}
                >
                  {label}
                </a>
              ) : (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={onProvideCompute}
                  className={LINK_CLASSNAME}
                >
                  {label}
                </button>
              )}
              <p className="text-[13px] leading-snug text-para [text-wrap:balance]">
                {tile.description}
                {tile.descriptionLink && (
                  <>
                    {" "}
                    <a
                      href={tile.descriptionLink.href}
                      aria-label={tile.descriptionLink.ariaLabel}
                      className="relative z-10 whitespace-nowrap text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
                    >
                      {tile.descriptionLink.label}
                    </a>
                    .
                  </>
                )}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

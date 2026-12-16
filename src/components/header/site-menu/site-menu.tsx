import { socialLinks } from "@/lib/constants";
import { isExternalHref } from "@/lib/provider-options";
import { ArrowUpRight, Grip, X } from "lucide-react";
import { useState } from "react";

import { BecomeProviderDialog } from "@/components/ecosystem-pages/providers-page/BecomeProviderDialog";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DiscordIcon, GithubIcon, TwitterIcon, YoutubeIcon } from "../icons";
import ProductTiles, { type ProductTileArt } from "./product-tiles";
import ThemeToggleGroup from "./theme-toggle-group";

const DEVELOPER_RESOURCES = [
  {
    key: "quick-start",
    label: "Quick start",
    href: "/docs/getting-started/quick-start/",
  },
  {
    key: "ai-agents",
    label: "AI agents",
    href: "/docs/getting-started/ai-agents/",
  },
  {
    key: "console-api",
    label: "Console API",
    href: "/docs/api-documentation/console-api/",
  },
  {
    key: "templates",
    label: "Templates",
    href: "https://github.com/akash-network/awesome-akash",
  },
];

const SOCIAL_LINKS = [
  {
    key: "twitter",
    label: "Twitter",
    href: socialLinks.twitter,
    Icon: TwitterIcon,
  },
  {
    key: "github",
    label: "GitHub",
    href: socialLinks.github,
    Icon: GithubIcon,
  },
  {
    key: "discord",
    label: "Discord",
    href: socialLinks.discord,
    Icon: DiscordIcon,
  },
  {
    key: "youtube",
    label: "YouTube",
    href: socialLinks.youtube,
    Icon: YoutubeIcon,
  },
];

export default function SiteMenu({
  hideDarkToggle,
  ...art
}: ProductTileArt & {
  hideDarkToggle?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [provideComputeOpen, setProvideComputeOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="inline-flex size-[30px] items-center justify-center rounded-md text-foreground transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 dark:hover:bg-zinc-800"
        >
          <Grip className="size-4" />
          <span className="sr-only">Open menu</span>
        </button>
      </SheetTrigger>

      <SheetContent
        side="top"
        hideCloseButton
        className="max-h-dvh overflow-y-auto rounded-b-2xl border-zinc-200 p-0 px-4 [animation-timing-function:cubic-bezier(0.32,0.72,0,1)] motion-reduce:animate-none dark:border-white/10"
        aria-describedby={undefined}
      >
        {/* Same gutters as the header, so the tiles line up with the logo and
            the close button sits where the menu button was. */}
        <div className="container pb-5 pt-4">
          <div className="flex h-14 items-center justify-between">
            <SheetTitle className="text-base font-medium text-foreground">
              Get started
            </SheetTitle>
            <SheetClose className="mr-px inline-flex size-[30px] items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20">
              <X className="size-4" />
              <span className="sr-only">Close</span>
            </SheetClose>
          </div>

          <ProductTiles
            art={art}
            onProvideCompute={() => {
              setOpen(false);
              setProvideComputeOpen(true);
            }}
          />

          <div className="mt-5 flex items-end justify-between gap-6">
            <nav aria-labelledby="site-menu-resources">
              <p
                id="site-menu-resources"
                className="text-[11px] leading-4 text-muted-foreground"
              >
                Developer resources
              </p>
              {/* Same height as the theme switch, so both sides share a line. */}
              <div className="flex h-[30px] items-center gap-5 whitespace-nowrap text-[13px]">
                {DEVELOPER_RESOURCES.map(({ key, label, href }) => {
                  const external = isExternalHref(href);
                  return (
                    <a
                      key={key}
                      href={href}
                      {...(external && { target: "_blank", rel: "noreferrer" })}
                      className="inline-flex items-center gap-1 rounded-sm text-foreground outline-none transition-colors hover:text-muted-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-foreground/20 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                    >
                      {label}
                      {external && (
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-3 text-muted-foreground"
                        />
                      )}
                    </a>
                  );
                })}
              </div>
            </nav>

            <div className="flex h-[30px] shrink-0 items-center gap-5">
              {SOCIAL_LINKS.map(({ key, label, href, Icon }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Akash Network ${label}`}
                  className="rounded-sm text-foreground outline-none transition-colors hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-foreground/20 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                >
                  <Icon className="size-4" />
                </a>
              ))}
              {!hideDarkToggle && <ThemeToggleGroup />}
            </div>
          </div>
        </div>
      </SheetContent>

      <BecomeProviderDialog
        open={provideComputeOpen}
        onOpenChange={setProvideComputeOpen}
      />
    </Sheet>
  );
}

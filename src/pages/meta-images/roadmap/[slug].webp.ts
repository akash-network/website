import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import {
  BUILD_TIME,
  buildRoadmapCard,
  isRoadmapReadme,
  roadmapSlug,
  unsupportedGlyphs,
  type RoadmapCard,
} from "@/lib/roadmap-card/card";
import { renderRoadmapCard } from "@/lib/roadmap-card/render";

export const getStaticPaths = (async () => {
  const roadmaps = await getCollection("aeps");

  return roadmaps
    .filter((entry) => isRoadmapReadme(entry.id))
    .map((entry) => {
      const slug = roadmapSlug(entry.id);
      const card = buildRoadmapCard(slug, entry.data, BUILD_TIME);
      return { params: { slug }, props: { card } };
    });
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const card = props.card as RoadmapCard;

  const missing = unsupportedGlyphs(card.title);
  if (missing.length > 0) {
    console.warn(
      `[roadmap-card] ${card.slug}: the title has characters the card font cannot draw: ${missing.join(" ")}`,
    );
  }

  return new Response(new Uint8Array(await renderRoadmapCard(card)), {
    headers: {
      "Content-Type": "image/webp",
    },
  });
};

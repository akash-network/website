import { defineCollection, z } from "astro:content";
import { contentLoader } from "@/utils/schema/contentLoader";

export const roadmapSchema = defineCollection({
  loader: contentLoader("aeps"),
  schema: z.object({
    aep: z.number().optional(),
    title: z.string().optional(),
    // A blank `description:` is null in YAML, so any non-string becomes undefined and cannot stop the build.
    description: z.string().optional().catch(undefined),
    author: z.string().optional(),
    status: z.string().optional(),
    type: z.string().optional(),
    category: z.string().optional(),
    created: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
    "estimated-completion": z.coerce.date().optional(),
    roadmap: z.enum(["major", "minor"]).optional(),
    "discussions-to": z.string().url().optional(),
    resolution: z.string().url().optional(),
    completed: z.coerce.date().optional(),
  }),
});

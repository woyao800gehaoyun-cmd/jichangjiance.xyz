import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const faqSchema = z.object({
  q: z.string(),
  a: z.string(),
});

const baseSchema = z.object({
  title: z.string(),
  description: z.string(),
  h1: z.string(),
  summary: z.string(),
  lastmod: z.string(),
  pubDate: z.string().optional(),
  keywords: z.array(z.string()).default([]),
  category: z.string(),
  readingTime: z.string().optional(),
  faq: z.array(faqSchema).default([]),
  relatedLinks: z
    .array(
      z.object({
        title: z.string(),
        href: z.string(),
        desc: z.string().optional(),
      })
    )
    .default([]),
});

const reviews = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reviews' }),
  schema: baseSchema.extend({
    airportSlug: z.string(),
    rank: z.number(),
  }),
});

const topics = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/topics' }),
  schema: baseSchema.extend({
    slugName: z.string(),
    order: z.number().default(99),
    includeItemList: z.boolean().default(true),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: baseSchema.extend({
    platform: z.string(),
    order: z.number().default(99),
  }),
});

const knowledge = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/knowledge' }),
  schema: baseSchema.extend({
    order: z.number().default(99),
  }),
});

export const collections = { reviews, topics, guides, knowledge };

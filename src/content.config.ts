import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    category: z.enum([
      'recommendation',
      'review',
      'lines',
      'protocols',
      'clients',
      'troubleshooting',
    ]),
    categoryLabel: z.string(),
    cluster: z.string(),
    primaryKeyword: z.string(),
    keywords: z.array(z.string()).default([]),
    publishedAt: z.string(),
    updatedAt: z.string(),
    featured: z.boolean().default(false),
    pillar: z.boolean().default(false),
    brandSlug: z.string().optional(),
    readingMinutes: z.number().optional(),
    faq: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
        })
      )
      .default([]),
    howToSteps: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(),
        })
      )
      .optional(),
    relatedSlugs: z.array(z.string()).default([]),
  }),
});

export const collections = { articles };

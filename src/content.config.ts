import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const storie = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/storie' }),
  schema: z.object({
    titolo: z.string(),
    difficolta: z.number().int().min(1).max(3),
    tema: z.enum(['classiche', 'gialli', 'nere', 'medievale', 'storia', 'scienza', 'assurde', 'curiosita', 'animali']),
    enigma: z.string(),
    soluzione: z.string(),
    indizi: z.array(z.string()).default([]),
    nota: z.string().optional(),
    // storie ancora da rivedere: non compaiono nel gioco
    nascosta: z.boolean().default(false),
  }),
});

export const collections = { storie };

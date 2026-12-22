import { z } from "astro/zod";

export const photoName = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|jpeg|png|webp)$/;
export const pdfName = /^[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/;

function providerUrl(host, pathname, message) {
  return z.string().max(500).url().refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && !url.username && !url.password
      && host.test(url.hostname) && pathname.test(url.pathname);
  }, message);
}

const text = z.string().trim().min(1).max(160);
export const eventSchema = z.object({
  title: text,
  starts: z.string().date(),
  ends: z.string().date(),
  venue: text,
  details: z.string().trim().min(1).max(2000).optional(),
  icu: providerUrl(/^(?:www\.)?icu\.ie$/, /^\/events\/\d+\/?$/, "Use an HTTPS Irish Chess Union event URL.").optional(),
  pdf: z.string().regex(pdfName).optional(),
}).strict().refine(({ starts, ends }) => starts <= ends, "The end date must be on or after the start date.")
  .refine(({ icu, pdf }) => Boolean(icu || pdf), "Add an ICU event link or a PDF.");

export const resultSchema = z.object({
  year: z.number().int().min(1900).max(new Date().getUTCFullYear()),
  title: text,
  url: providerUrl(/^(?:[a-z0-9-]+\.)?chess-results\.com$/, /^\/tnr\d+\.aspx$/i, "Past results must link to an HTTPS Chess-Results tournament."),
}).strict();

export const storyIdSchema = z.string().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .refine((id) => id !== "new");
export const storyDraftSchema = z.object({
  title: text,
  date: z.string().date(),
  body: z.string().trim().min(1).max(8000),
}).strict();
export const storiesSchema = z.array(storyDraftSchema.extend({ id: storyIdSchema }))
  .refine((stories) => new Set(stories.map(({ id }) => id)).size === stories.length, "Story IDs must be unique.");

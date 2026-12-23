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
const paragraph = z.string().trim().min(1).max(600);
export const siteCopySchema = z.object({
  home: z.object({
    headline: text,
    highlight: text,
    intro: paragraph,
  }).strict(),
  visit: z.object({
    subtitle: text,
    intro: paragraph,
    juniorsTime: text,
    clubTime: text,
    venue: text,
    street: text,
    locality: text,
    contact: text,
  }).strict(),
}).strict();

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

export const editorialIdSchema = z.string().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .refine((id) => id !== "new");
export const storyDraftSchema = z.object({
  title: text,
  date: z.string().date(),
  body: z.string().trim().min(1).max(8000),
}).strict();
function entriesOf(draftSchema) {
  return z.array(draftSchema.extend({ id: editorialIdSchema }))
    .refine((entries) => new Set(entries.map(({ id }) => id)).size === entries.length, "Entry IDs must be unique.");
}

export const storiesSchema = entriesOf(storyDraftSchema);

const videoId = /^[a-zA-Z0-9_-]{11}$/;
const youtubeUrl = providerUrl(/^(?:(?:www\.|m\.)?youtube\.com|youtu\.be)$/, /^\/(?:watch|shorts\/[\w-]+|[\w-]+)$/, "Use an HTTPS YouTube video link.")
  .refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    if (url.hostname === "youtu.be") return videoId.test(url.pathname.slice(1));
    if (url.pathname === "/watch") return videoId.test(url.searchParams.get("v") ?? "");
    return url.pathname.startsWith("/shorts/") && videoId.test(url.pathname.slice("/shorts/".length));
  }, "Use a YouTube watch, Shorts or share link.");

export const videoDraftSchema = z.object({ title: text, url: youtubeUrl }).strict();
export const videosSchema = entriesOf(videoDraftSchema);

import { z } from "astro/zod";

export const photoName = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|jpeg|png|webp)$/;
export const pdfName = /^[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/;

function isProviderUrl(value, host, pathname) {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.port && !url.username && !url.password
    && host.test(url.hostname) && pathname.test(url.pathname);
}

function providerUrl(host, pathname, message) {
  return z.string().max(500).url().refine((value) => isProviderUrl(value, host, pathname), message);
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

// Stored counts are keyed by these IDs; "chess" predates the black pieces group.
export const storyReactionGroups = [
  { label: "Reactions", options: [
    ["like", "👍", "Thumbs up"], ["heart", "❤️", "Heart"], ["laugh", "😂", "Haha"],
    ["wow", "😮", "Wow"], ["sad", "😢", "Sad"], ["angry", "😠", "Angry"],
  ] },
  { label: "White pieces", options: [
    ["whiteKing", "♔", "White king"], ["whiteQueen", "♕", "White queen"], ["whiteBishop", "♗", "White bishop"],
    ["whiteKnight", "♘", "White knight"], ["whitePawn", "♙", "White pawn"],
  ] },
  { label: "Black pieces", options: [
    ["blackKing", "♚", "Black king"], ["blackQueen", "♛", "Black queen"], ["blackBishop", "♝", "Black bishop"],
    ["blackKnight", "♞", "Black knight"], ["chess", "♟", "Black pawn"],
  ] },
];

export const storyReactions = Object.fromEntries(storyReactionGroups.flatMap(({ options }) => options.map(([key, emoji]) => [key, emoji])));
export const storyReactionLabels = Object.fromEntries(storyReactionGroups.flatMap(({ options }) => options.map(([key, , label]) => [key, label])));

export const storyCommentDraftSchema = z.object({
  body: z.string().trim().min(1).max(200),
}).strict();

const storyCommentSchema = storyCommentDraftSchema.extend({
  name: z.string().trim().min(1).max(60),
  id: z.string().uuid(),
  postedAt: z.string().datetime(),
}).strict();

const storySchema = storyDraftSchema.extend({
  id: editorialIdSchema,
  comments: z.array(storyCommentSchema).max(500).optional(),
  reactions: z.object(Object.fromEntries(Object.keys(storyReactions)
    .map((key) => [key, z.number().int().positive().optional()]))).strict().optional(),
  // Legacy number entries only record expiry, so their reaction cannot be changed.
  reactionSessions: z.record(z.string().regex(/^[a-f0-9]{64}$/), z.union([
    z.number().int().positive(),
    z.object({ reaction: z.enum(Object.keys(storyReactions)), expires: z.number().int().positive() }).strict(),
  ])).optional(),
}).strict();

function uniqueIds(entries) {
  return new Set(entries.map(({ id }) => id)).size === entries.length;
}

function entriesOf(draftSchema) {
  return z.array(draftSchema.extend({ id: editorialIdSchema }))
    .refine(uniqueIds, "Entry IDs must be unique.");
}

export const storiesSchema = z.array(storySchema).refine(uniqueIds, "Entry IDs must be unique.");

const videoId = /^[a-zA-Z0-9_-]{11}$/;
const instagramPost = /^\/(?:[\w.]+\/)?(?:p|reel|tv)\/([\w-]{5,40})\/?$/;

function isYoutubeUrl(value) {
  if (!isProviderUrl(value, /^(?:(?:www\.|m\.)?youtube\.com|youtu\.be)$/, /^\/(?:watch|shorts\/[\w-]+|[\w-]+)$/)) return false;
  const url = new URL(value);
  if (url.hostname === "youtu.be") return videoId.test(url.pathname.slice(1));
  if (url.pathname === "/watch") return videoId.test(url.searchParams.get("v") ?? "");
  return url.pathname.startsWith("/shorts/") && videoId.test(url.pathname.slice("/shorts/".length));
}

/** Returns the Instagram embed URL for a post or reel link, or undefined for other links. */
export function instagramEmbed(value) {
  if (!isProviderUrl(value, /^(?:www\.)?instagram\.com$/, instagramPost)) return;
  const url = new URL(value);
  const [, code] = instagramPost.exec(url.pathname);
  const kind = /\/reel\//.test(url.pathname) ? "reel" : "p";
  return `https://www.instagram.com/${kind}/${code}/embed/`;
}

const mediaUrl = z.string().max(500).url()
  .refine((value) => isYoutubeUrl(value) || Boolean(instagramEmbed(value)), "Use an HTTPS YouTube video or Instagram post link.");

export const videoDraftSchema = z.object({ title: text, url: mediaUrl }).strict();
export const videosSchema = entriesOf(videoDraftSchema);

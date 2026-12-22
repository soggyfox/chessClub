import { z } from "astro/zod";
import eventEntries from "../content/events.json";
import resultEntries from "../content/results.json";

const photoName = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|jpeg|png|webp)$/;
const pdfName = /^[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/;
const uploads = import.meta.glob<string>("/uploads/{photos,documents}/*", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});

const documents = new Map<string, string>();
export const photos: { src: string; caption: string }[] = [];

for (const [path, url] of Object.entries(uploads)) {
  const [, , folder, filename] = path.split("/");
  if (filename === ".gitkeep") continue;
  if (folder === "photos" && photoName.test(filename)) {
    photos.push({ src: url, caption: filename.slice(0, filename.lastIndexOf(".")).replaceAll("-", " ") });
  } else if (folder === "documents" && pdfName.test(filename)) {
    documents.set(filename, url);
  } else {
    throw new Error(`Unsupported upload: ${path}. Use a lowercase, hyphenated filename and an approved file type.`);
  }
}

function providerUrl(host: RegExp, pathname: RegExp, message: string) {
  return z.string().url().refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && !url.username && !url.password
      && host.test(url.hostname) && pathname.test(url.pathname);
  }, message);
}

const text = z.string().trim().min(1);
const event = z.object({
  title: text,
  starts: z.string().date(),
  ends: z.string().date(),
  venue: text,
  details: text.optional(),
  icu: providerUrl(/^(?:www\.)?icu\.ie$/, /^\/events\/\d+\/?$/, "Use an HTTPS Irish Chess Union event URL.").optional(),
  pdf: z.string().regex(pdfName).refine((name) => documents.has(name), "Upload the PDF to uploads/documents first.").optional(),
}).strict().refine(({ starts, ends }) => starts <= ends, "The end date must be on or after the start date.")
  .refine(({ icu, pdf }) => Boolean(icu || pdf), "Add an ICU event link or a PDF.");

const result = z.object({
  year: z.number().int().min(1900).max(new Date().getUTCFullYear()),
  title: text,
  url: providerUrl(/^(?:[a-z0-9-]+\.)?chess-results\.com$/, /^\/tnr\d+\.aspx$/i, "Past results must link to an HTTPS Chess-Results tournament."),
}).strict();

export const events = z.array(event).parse(eventEntries)
  .filter(({ ends }) => ends >= new Date().toISOString().slice(0, 10))
  .sort((a, b) => a.starts.localeCompare(b.starts))
  .map(({ pdf, ...entry }) => ({ ...entry, pdfUrl: pdf ? documents.get(pdf) : undefined }));

export const publishedResults = z.array(result).parse(resultEntries);

import { z } from "astro/zod";
import eventEntries from "../content/events.json";
import resultEntries from "../content/results.json";
import { eventSchema, pdfName, photoName, resultSchema } from "./editorial-schema.mjs";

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

const event = eventSchema.refine(({ pdf }) => !pdf || documents.has(pdf), "Upload the PDF to uploads/documents first.");

export const events = z.array(event).parse(eventEntries)
  .filter(({ ends }) => ends >= new Date().toISOString().slice(0, 10))
  .sort((a, b) => a.starts.localeCompare(b.starts))
  .map(({ pdf, ...entry }) => ({ ...entry, pdfUrl: pdf ? documents.get(pdf) : undefined }));

export const publishedResults = z.array(resultSchema).parse(resultEntries);

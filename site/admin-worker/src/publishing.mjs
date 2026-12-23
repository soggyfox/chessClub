import { z } from "astro/zod";
import { eventSchema, pdfName, photoName, resultSchema, siteCopySchema } from "../../src/editorial-schema.mjs";

const api = "https://api.github.com/repos/soggyfox/malahidechessclub-site";
const branch = "heads/main";
export const maxUploadBytes = 5 * 1024 * 1024;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function value(form, name) {
  const field = form.get(name);
  return typeof field === "string" ? field.trim() : "";
}

function parse(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const [issue] = result.error.issues;
    throw new InputError(issue.path.length ? `${issue.path.join(".")}: ${issue.message}` : issue.message);
  }
  return result.data;
}

function base64(bytes) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 16384) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
  }
  return btoa(binary);
}

function slug(text) {
  return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
}

// Phones name photos like IMG_1234.JPG, so build a valid public filename from the caption or original name.
export function photoFilename(original, caption) {
  const dot = original.lastIndexOf(".");
  const extension = dot > 0 ? original.slice(dot + 1).toLowerCase() : "";
  const base = slug(caption || (dot > 0 ? original.slice(0, dot) : original)) || "club-photo";
  return `${base}.${extension}`;
}

async function upload(file, kind, name = file?.name) {
  if (!(file instanceof File) || !file.size) throw new InputError(`Choose a ${kind} file.`);
  if (file.size > maxUploadBytes) throw new InputError("Files must be 5 MB or less.", 413);

  const pattern = kind === "PDF" ? pdfName : photoName;
  if (!pattern.test(name)) {
    throw new InputError(kind === "PDF"
      ? "Use a lowercase, hyphenated PDF filename, such as entry-form.pdf."
      : "Photos must be JPG, PNG or WebP files.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = name.split(".").at(-1);
  const startsWith = (signature) => signature.every((byte, index) => byte === bytes[index]);
  const valid = {
    pdf: () => startsWith([...encoder.encode("%PDF-")]),
    jpg: () => startsWith([0xff, 0xd8, 0xff]),
    png: () => startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    webp: () => decoder.decode(bytes.slice(0, 4)) === "RIFF" && decoder.decode(bytes.slice(8, 12)) === "WEBP",
  };
  if (!valid[extension === "jpeg" ? "jpg" : extension]()) {
    throw new InputError(`The uploaded ${kind} does not match its file type.`);
  }

  const folder = kind === "PDF" ? "documents" : "photos";
  return { path: `uploads/${folder}/${name}`, content: base64(bytes) };
}

async function prepare(kind, form) {
  if (kind === "photo") {
    const photo = form.get("photo");
    const caption = value(form, "caption");
    return { file: await upload(photo, "photo", photo instanceof File ? photoFilename(photo.name, caption) : undefined) };
  }

  if (kind === "result") {
    const entry = parse(resultSchema, { year: Number(value(form, "year")), title: value(form, "title"), url: value(form, "url") });
    return { entry, schema: resultSchema, path: "content/results.json" };
  }

  const candidate = form.get("pdf");
  const file = candidate instanceof File && candidate.size ? await upload(candidate, "PDF") : undefined;
  const entry = parse(eventSchema, {
    title: value(form, "title"),
    starts: value(form, "starts"),
    ends: value(form, "ends"),
    venue: value(form, "venue"),
    details: value(form, "details") || undefined,
    icu: value(form, "icu") || undefined,
    pdf: file ? candidate.name : undefined,
  });
  if (entry.ends < new Date().toISOString().slice(0, 10)) throw new InputError("Choose an upcoming event.");
  return { file, entry, schema: eventSchema, path: "content/events.json" };
}

function githubClient(token, fetcher) {
  return async (path, method = "GET", data, allowMissing = false) => {
    const response = await fetcher(`${api}/${path}`, {
      method,
      redirect: "manual",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "Malahide-Chess-Club-Admin",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(data && { "Content-Type": "application/json" }),
      },
      body: data && JSON.stringify(data),
    });

    if (allowMissing && response.status === 404) return null;
    if (method === "PATCH" && (response.status === 409 || response.status === 422)) {
      throw new InputError("Another change was saved at the same moment, so yours was not saved. Please try again.", 409);
    }
    if (!response.ok) throw new Error(`GitHub publishing request failed (${method} ${response.status}).`);
    return response.json();
  };
}

async function editorialEntries(github, path, ref, schema) {
  let item = await github(`contents/${path}?ref=${ref}`);
  // The contents API omits content for files over 1 MB; the blob API returns it.
  if (item.encoding === "none") item = await github(`git/blobs/${item.sha}`);
  return schema.parse(JSON.parse(decoder.decode(Uint8Array.from(atob(item.content), (char) => char.charCodeAt(0)))));
}

function jsonFile(path, entries) {
  return { path, mode: "100644", type: "blob", content: `${JSON.stringify(entries, null, 2)}\n` };
}

async function publishCommit(github, kind, makeTree) {
  const { object: { sha: parent } } = await github(`git/ref/${branch}`);
  const { tree: { sha: base_tree } } = await github(`git/commits/${parent}`);
  const tree = await makeTree(parent);
  if (!tree) return;
  const { sha: newTree } = await github("git/trees", "POST", { base_tree, tree });
  const { sha } = await github("git/commits", "POST", {
    message: `Publish club ${kind} from the admin portal`,
    tree: newTree,
    parents: [parent],
  });
  await github(`git/refs/${branch}`, "PATCH", { sha, force: false });
}

export async function publish(kind, form, token, fetcher) {
  const change = await prepare(kind, form);
  const github = githubClient(token, fetcher);
  await publishCommit(github, kind, async (parent) => {
    const tree = [];
    if (change.path) {
      const existing = await editorialEntries(github, change.path, parent, z.array(change.schema));
      if (kind === "result" && existing.some(({ url }) => url === change.entry.url)) {
        throw new InputError("This result link has already been published.", 409);
      }
      tree.push(jsonFile(change.path, [...existing, change.entry]));
    }

    if (change.file) {
      const { path, content } = change.file;
      if (await github(`contents/${path}?ref=${parent}`, "GET", undefined, true)) {
        throw new InputError("That filename already exists. Use a different caption and try again.", 409);
      }
      const { sha } = await github("git/blobs", "POST", { content, encoding: "base64" });
      tree.push({ path, mode: "100644", type: "blob", sha });
    }
    return tree;
  });
}

export function entryStore({ file, schema, item }, token, fetcher) {
  const github = githubClient(token, fetcher);
  const readEntries = (ref = "main") => editorialEntries(github, file, ref, schema);
  return {
    list: () => readEntries(),
    async get(id) {
      return (await readEntries()).find((entry) => entry.id === id);
    },
    async save(id, draft) {
      const entryId = id ?? crypto.randomUUID();
      await publishCommit(github, item, async (parent) => {
        const existing = await readEntries(parent);
        if (id && !existing.some((entry) => entry.id === id)) throw new InputError(`${item[0].toUpperCase()}${item.slice(1)} not found.`, 404);
        // Editing keeps fields outside the draft, such as story comments and reactions.
        const entries = id
          ? existing.map((current) => current.id === id ? { ...current, ...draft, id } : current)
          : [...existing, { ...draft, id: entryId }];
        return [jsonFile(file, entries)];
      });
      return entryId;
    },
    async update(id, kind, change) {
      await publishCommit(github, kind, async (parent) => {
        const existing = await readEntries(parent);
        const current = existing.find((entry) => entry.id === id);
        if (!current) throw new InputError(`${item[0].toUpperCase()}${item.slice(1)} not found.`, 404);
        const next = change(current);
        if (next === current) return null;
        const entries = parse(schema, existing.map((entry) => entry === current ? next : entry));
        return [jsonFile(file, entries)];
      });
    },
  };
}

export function siteCopyStore(token, fetcher) {
  const github = githubClient(token, fetcher);
  const file = "content/site-copy.json";
  const readCopy = (ref) => editorialEntries(github, file, ref, siteCopySchema);
  return {
    async get(section) {
      return (await readCopy("main"))[section];
    },
    async save(section, draft) {
      await publishCommit(github, "page text", async (parent) => {
        const existing = await readCopy(parent);
        return [jsonFile(file, { ...existing, [section]: draft })];
      });
    },
  };
}

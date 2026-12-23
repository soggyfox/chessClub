import { editorialIdSchema, siteCopySchema, storiesSchema, storyCommentDraftSchema, storyDraftSchema, storyReactions, videosSchema, videoDraftSchema } from "../../src/editorial-schema.mjs";
import { adminPath, copyEditor, copyPath, dashboard, dramaPath, entryDetails, entryEditor, entryList, login, mediaPath } from "./pages.mjs";
import { entryStore, InputError, maxUploadBytes, publish, siteCopyStore } from "./publishing.mjs";

const cookie = "__Secure-malahide-admin";
const anonymousCookie = "__Secure-malahide-admin-anon";
const ttl = 60 * 60;
const encoder = new TextEncoder();
const actions = new Set(["login", "logout", "photo", "event", "result"]);
const cookieAttributes = `Path=${adminPath}; Secure; HttpOnly; SameSite=Strict`;
const collections = [
  { path: dramaPath, item: "story", title: "Club Drama", file: "content/stories.json", schema: storiesSchema, draft: storyDraftSchema },
  { path: mediaPath, item: "post", title: "Media", file: "content/videos.json", schema: videosSchema, draft: videoDraftSchema },
];

function entryRoute(pathname) {
  const path = pathname.replace(/\/$/, "");
  const collection = collections.find(({ path: base }) => path === base || path.startsWith(`${base}/`));
  if (!collection) return;
  if (path === collection.path) return { path, collection };
  if (path === `${collection.path}/new`) return { path, collection, editor: true };
  const match = /^([^/]+)(?:\/(edit|comment|react))?$/.exec(path.slice(collection.path.length + 1));
  if (!match || !editorialIdSchema.safeParse(match[1]).success) return;
  const [, id, action] = match;
  if (action === "edit" || !action) return { path, collection, id, editor: Boolean(action) };
  if (collection.item === "story") {
    return { path, collection, id, interaction: action, detail: `${collection.path}/${id}` };
  }
}

function pageRoute(path) {
  const route = entryRoute(path);
  return route?.interaction ? undefined : route;
}

function copySection(path) {
  if (path === `${copyPath}/home`) return "home";
  if (path === `${copyPath}/visit`) return "visit";
}

function plain(message, status) {
  return new Response(message, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

function redirect(location, sessionCookie) {
  const headers = { Location: location, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (sessionCookie) headers["Set-Cookie"] = sessionCookie;
  return new Response(null, { status: 303, headers });
}

async function sign(key, value) {
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

async function session(key) {
  const payload = `${nowSeconds() + ttl}.${crypto.randomUUID()}`;
  const signature = await sign(key, `session:${payload}`);
  const encoded = btoa(String.fromCharCode(...signature)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return `${cookie}=${payload}.${encoded}; Max-Age=${ttl}; ${cookieAttributes}`;
}

function readCookie(request, name) {
  return request.headers.get("Cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
}

function anonymousName(request) {
  const existing = readCookie(request, anonymousCookie);
  return /^Anonymous-[A-F0-9]{6}$/.test(existing ?? "")
    ? existing
    : `Anonymous-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

async function authenticated(request, key) {
  const value = readCookie(request, cookie);
  const match = /^(\d{10}\.[a-f0-9-]{36})\.([a-zA-Z0-9_-]{43})$/.exec(value ?? "");
  if (!match) return;
  const [, payload, encoded] = match;
  const expiresAt = Number(payload.split(".")[0]);
  if (expiresAt <= nowSeconds()) return;
  const signature = Uint8Array.from(atob(encoded.replaceAll("-", "+").replaceAll("_", "/")), (char) => char.charCodeAt(0));
  if (await crypto.subtle.verify("HMAC", key, signature, encoder.encode(`session:${payload}`))) return { payload, expiresAt };
}

async function storyReactionId(id, payload) {
  // Store a story-specific fingerprint, not the login cookie or session ID.
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(`reaction:${id}:${payload}`));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function readForm(request, maxBytes) {
  const contentType = request.headers.get("Content-Type") ?? "";
  if (!/^(?:application\/x-www-form-urlencoded|multipart\/form-data)(?:;|$)/i.test(contentType) || !request.body) {
    throw new InputError("Expected a form submission.", 415);
  }
  if (Number(request.headers.get("Content-Length")) > maxBytes) {
    throw new InputError("This submission is too large.", 413);
  }

  const stream = request.body.getReader();
  const chunks = [];
  let length = 0;
  for (;;) {
    const { done, value } = await stream.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) {
      await stream.cancel();
      throw new InputError("This submission is too large.", 413);
    }
    chunks.push(value);
  }

  try {
    return await new Response(new Blob(chunks), { headers: { "Content-Type": contentType } }).formData();
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    throw new InputError("Could not read the submitted form.");
  }
}

async function handleEntry(request, route, store, adminSession) {
  const { id, editor, collection } = route;
  const reactionId = id && !editor && collection.item === "story" ? await storyReactionId(id, adminSession.payload) : undefined;
  if (request.method === "GET") {
    if (!id) return editor ? entryEditor(collection) : entryList(collection, await store.list());
    const entry = await store.get(id);
    if (!entry) return plain(`${collection.item === "story" ? "Story" : "Post"} not found.`, 404);
    if (editor) return entryEditor(collection, id, entry);
    return entryDetails(collection, entry, { saved: new URL(request.url).searchParams.get("saved") === "1", reactionId });
  }
  if (route.interaction) return handleInteraction(request, route, store, reactionId, adminSession.expiresAt);

  let form;
  try {
    form = await readForm(request, 128 * 1024);
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    return entryEditor(collection, id, undefined, error.message, error.status);
  }

  const fields = draftFields(collection.draft, form);
  const result = collection.draft.safeParse(fields);
  if (!result.success) {
    const [issue] = result.error.issues;
    return entryEditor(collection, id, fields, `${issue.path.join(".")}: ${issue.message}`, 400);
  }

  try {
    const saved = await store.save(id, result.data);
    return redirect(`${collection.path}/${saved}?saved=1`);
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    return entryEditor(collection, id, fields, error.message, error.status);
  }
}

async function handleInteraction(request, { id, interaction, detail, collection }, store, reactionId, expiresAt) {
  let draft = {};
  try {
    const form = await readForm(request, 8192);
    if (interaction === "comment") {
      draft = draftFields(storyCommentDraftSchema, form);
      const result = storyCommentDraftSchema.safeParse(draft);
      if (!result.success) {
        const [issue] = result.error.issues;
        throw new InputError(`${issue.path.join(".")}: ${issue.message}`);
      }
      const name = anonymousName(request);
      const comment = { ...result.data, name, id: crypto.randomUUID(), postedAt: new Date().toISOString() };
      await store.update(id, "story comment", (story) => ({ ...story, comments: [...story.comments ?? [], comment] }));
      const remember = `${anonymousCookie}=${name}; Max-Age=31536000; ${cookieAttributes}`;
      return redirect(`${detail}?saved=1#comments`, remember);
    }

    const removing = form.has("remove");
    const reaction = form.get(removing ? "remove" : "reaction");
    if (typeof reaction !== "string" || !Object.hasOwn(storyReactions, reaction)) throw new InputError("Choose a reaction.");
    await store.update(id, "story reaction", (story) => {
      const now = nowSeconds();
      if (expiresAt <= now) throw new InputError("Your session expired. Sign in again to react.", 401);
      const sessions = Object.fromEntries(Object.entries(story.reactionSessions ?? {})
        .filter(([, value]) => (typeof value === "number" ? value : value.expires) > now));
      const previous = sessions[reactionId];
      if (typeof previous === "number") throw new InputError("You already reacted to this story in this session.", 409);
      // Explicit set/remove keeps stale tabs and repeated submissions from flipping the result.
      if (removing ? previous?.reaction !== reaction : previous?.reaction === reaction) return story;
      const counts = { ...story.reactions };
      const adjust = (key, change) => {
        const count = (counts[key] ?? 0) + change;
        if (count > 0) counts[key] = count;
        else delete counts[key];
      };
      if (previous) adjust(previous.reaction, -1);
      if (removing) delete sessions[reactionId];
      else {
        adjust(reaction, 1);
        sessions[reactionId] = { reaction, expires: expiresAt };
      }
      const { reactions: _, reactionSessions: __, ...rest } = story;
      return {
        ...rest,
        ...(Object.keys(counts).length ? { reactions: counts } : {}),
        ...(Object.keys(sessions).length ? { reactionSessions: sessions } : {}),
      };
    });
    return redirect(`${detail}?saved=1#reactions`);
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    const entry = await store.get(id);
    if (!entry) return plain("Story not found.", 404);
    return entryDetails(collection, entry, { message: error.message, status: error.status, draft, reactionId, pickerOpen: interaction === "react" });
  }
}

function draftFields(schema, form) {
  return Object.fromEntries(Object.keys(schema.shape).map((key) => {
    const value = form.get(key);
    return [key, typeof value === "string" ? value : ""];
  }));
}

async function handleCopy(request, section, store) {
  if (request.method === "GET") {
    return copyEditor(section, await store.get(section), new URL(request.url).searchParams.get("saved") === "1");
  }

  let fields;
  try {
    const schema = siteCopySchema.shape[section];
    fields = draftFields(schema, await readForm(request, 16384));
    const result = schema.safeParse(fields);
    if (!result.success) {
      const [issue] = result.error.issues;
      throw new InputError(`${issue.path.join(".")}: ${issue.message}`);
    }

    await store.save(section, result.data);
    return redirect(`${copyPath}/${section}?saved=1`);
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    return copyEditor(section, fields, false, error.message, error.status);
  }
}

export async function handleRequest(request, env, fetcher = fetch, publicFetcher = fetcher) {
  const url = new URL(request.url);
  const onDashboard = url.pathname === adminPath;
  const underAdmin = url.pathname.startsWith(`${adminPath}/`);
  if (!onDashboard && !underAdmin) return publicFetcher(request, { redirect: "manual" });
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    if (request.method !== "GET") return plain("HTTPS is required.", 403);
    url.protocol = "https:";
    return redirect(url.href);
  }
  if (request.method === "GET" && url.pathname === `${adminPath}/`) return redirect(`${adminPath}${url.search}`);
  const action = underAdmin ? url.pathname.slice(adminPath.length + 1) : "";
  const entry = entryRoute(url.pathname);
  const section = copySection(url.pathname);
  const posting = request.method === "POST";
  if (!entry && !section && !onDashboard && !actions.has(action)) return plain("Not found", 404);
  const allowed = entry?.interaction ? posting
    : entry || section ? request.method === "GET" || Boolean((section || entry?.editor) && posting)
    : request.method === (onDashboard ? "GET" : "POST");
  if (!allowed) return plain("Method not allowed", 405);
  if (posting && request.headers.get("Origin") !== url.origin) return plain("Invalid request origin", 403);

  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET || !env.PUBLISH_TOKEN || !env.LOGIN_LIMIT) {
    console.error("Admin secrets or login rate limiting are missing or incorrectly configured.");
    return plain("Admin setup is incomplete.", 503);
  }

  try {
    const key = await crypto.subtle.importKey("raw", encoder.encode(env.SESSION_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
    if (action === "login") {
      const { success } = await env.LOGIN_LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
      if (!success) return login("Too many sign-in attempts. Try again in one minute.", 429, { "Retry-After": "60" });
      const form = await readForm(request, 4096);
      const entered = form.get("password");
      const returnTo = form.get("returnTo");
      const destination = typeof returnTo === "string"
        ? (copySection(returnTo) ? returnTo : pageRoute(returnTo)?.path) : undefined;
      const expected = await sign(key, `password:${env.ADMIN_PASSWORD}`);
      if (typeof entered !== "string" || entered.length > 1024
        || !await crypto.subtle.verify("HMAC", key, expected, encoder.encode(`password:${entered}`))) {
        return login("The password was not accepted.", 401, undefined, destination);
      }
      return redirect(destination ?? adminPath, await session(key));
    }

    const adminSession = await authenticated(request, key);
    if (!adminSession) {
      if (entry) return posting ? plain(`Sign in before saving a ${entry.collection.item}.`, 401) : login(undefined, 401, undefined, entry.path);
      if (section) return posting ? plain("Sign in before saving page text.", 401) : login(undefined, 401, undefined, url.pathname);
      return onDashboard ? login() : plain("Sign in before publishing changes.", 401);
    }
    if (entry) {
      return await handleEntry(request, entry, entryStore(entry.collection, env.PUBLISH_TOKEN, fetcher), adminSession);
    }
    if (section) {
      return await handleCopy(request, section, siteCopyStore(env.PUBLISH_TOKEN, fetcher));
    }
    if (onDashboard) {
      return dashboard(url.searchParams.get("saved") === "1" ? "Saved. The public website will update after the publishing build passes." : undefined);
    }
    if (action === "logout") return redirect(adminPath, `${cookie}=; Max-Age=0; ${cookieAttributes}`);

    const form = await readForm(request, action === "result" ? 16384 : maxUploadBytes + 32768);
    await publish(action, form, env.PUBLISH_TOKEN, fetcher);
    return redirect(`${adminPath}?saved=1`);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "unexpected error";
    if (entry) {
      console.error(`Club ${entry.collection.item} request failed:`, detail);
      return plain(`Could not complete the ${entry.collection.item} request: ${detail}`, 502);
    }
    if (error instanceof InputError) {
      return action === "login" ? login(error.message, error.status) : dashboard(error.message, error.status);
    }
    console.error("Admin request failed:", detail);
    const message = `Could not complete the request: ${detail}`;
    return onDashboard || section || action === "login" ? plain(message, 502) : dashboard(message, 502);
  }
}

export const publicSite = "https://malahidechessclub.com";

// On workers.dev there is no Pages origin behind the Worker, so send visitors to the public site.
export function fetchPublicSite(request, options) {
  const url = new URL(request.url);
  if (url.origin === publicSite) return fetch(request, options);
  return Response.redirect(`${publicSite}${url.pathname}${url.search}`, 302);
}


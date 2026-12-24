import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { fetchPublicSite, handleRequest, publicSite } from "../src/app.mjs";
import { adminPath, copyPath, dramaPath, mediaPath } from "../src/pages.mjs";
import { photoFilename } from "../src/publishing.mjs";

const origin = "https://malahidechessclub.com";
const env = {
  ADMIN_PASSWORD: randomUUID(),
  SESSION_SECRET: randomUUID(),
  PUBLISH_TOKEN: randomUUID(),
  LOGIN_LIMIT: { limit: async () => ({ success: true }) },
};

function request(path = "", body, headers) {
  return requestAt(`${adminPath}${path}`, body, headers);
}

function requestAt(path, body, headers) {
  return new Request(`${origin}${path}`, {
    method: body === undefined ? "GET" : "POST",
    body,
    headers: { Origin: origin, ...headers },
  });
}

async function login() {
  const response = await handleRequest(request("/login", new URLSearchParams({ password: env.ADMIN_PASSWORD })), env);
  assert.equal(response.status, 303);
  const cookie = response.headers.get("Set-Cookie");
  assert.match(cookie, /^__Secure-malahide-admin=.*; Path=\/admin; Secure; HttpOnly; SameSite=Strict$/);
  return cookie.split(";")[0];
}

test("the password protects the dashboard and publishing routes", async () => {
  const insecure = await handleRequest(new Request("http://malahidechessclub.com/admin"), env);
  assert.equal(insecure.headers.get("Location"), `${origin}${adminPath}`);
  const anonymous = await handleRequest(requestAt("/admin"), env);
  assert.equal(anonymous.status, 200);
  assert.match(await anonymous.text(), /Club admin login[\s\S]+action="\/admin\/login"/);
  const trailingSlash = await handleRequest(requestAt("/admin/?saved=1"), env);
  assert.equal(trailingSlash.headers.get("Location"), "/admin?saved=1");
  const wrong = await handleRequest(request("/login", new URLSearchParams({ password: "wrong" })), env);
  assert.equal(wrong.status, 401);
  assert.equal(wrong.headers.has("Set-Cookie"), false);
  const blocked = await handleRequest(request("/login", new URLSearchParams()), {
    ...env, LOGIN_LIMIT: { limit: async () => ({ success: false }) },
  });
  assert.equal(blocked.status, 429);

  const cookie = await login();
  const admin = await handleRequest(request("", undefined, { Cookie: cookie }), env);
  assert.match(await admin.text(), /Upload a photo/);
  assert.equal(admin.headers.get("Cache-Control"), "no-store");
  const logout = await handleRequest(request("/logout", new URLSearchParams(), { Cookie: cookie }), env);
  assert.match(logout.headers.get("Set-Cookie"), /^__Secure-malahide-admin=; Max-Age=0; Path=\/admin;/);

  const invalidSession = await handleRequest(request("/result", new URLSearchParams(), { Cookie: `${cookie}x` }), env);
  assert.equal(invalidSession.status, 401);
  const crossSite = await handleRequest(request("/result", new URLSearchParams(), { Origin: "https://another.example", Cookie: cookie }), env);
  assert.equal(crossSite.status, 403);
});

test("non-empty admin secrets are accepted without a minimum length", async () => {
  const shortSecrets = { ...env, ADMIN_PASSWORD: "club", SESSION_SECRET: "key" };
  const response = await handleRequest(
    request("/login", new URLSearchParams({ password: shortSecrets.ADMIN_PASSWORD })),
    shortSecrets,
  );
  assert.equal(response.status, 303);
});

test("only /admin and its subpaths are handled by the Worker", async () => {
  for (const path of ["/admin-notes?view=full", "/drama/the-triumph-with-grief-to-follow/", "/media/"]) {
    const publicRequest = requestAt(path);
    const originResponse = new Response("Public site");
    const response = await handleRequest(publicRequest, {}, (forwarded, options) => {
      assert.equal(forwarded, publicRequest);
      assert.equal(options.redirect, "manual");
      return originResponse;
    });
    assert.equal(response, originResponse);
  }
  const invalidAdmin = await handleRequest(requestAt("/admin/not-a-route"), env, () => {
    assert.fail("Admin requests must not reach the public origin");
  });
  assert.equal(invalidAdmin.status, 404);
});

test("on workers.dev, public paths redirect to the club site instead of looping back to the Worker", async () => {
  const response = await fetchPublicSite(new Request("https://malahide-chess-club-admin.example.workers.dev/media/?page=2"), { redirect: "manual" });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("Location"), `${publicSite}/media/?page=2`);
});

test("GitHub API calls use the content fetcher, not the public-site redirect", async () => {
  const cookie = await login();
  const github = async () => Response.json({ content: btoa("[]"), sha: "file" });
  const redirectOnly = () => assert.fail("Admin GitHub calls must not use the public-site fetcher");
  const response = await handleRequest(requestAt(dramaPath, undefined, { Cookie: cookie }), env, github, redirectOnly);
  assert.equal(response.status, 200);
});

test("publishing keeps the event and attached PDF in the same commit", async () => {
  const cookie = await login();
  const form = new FormData();
  form.set("title", "Test tournament");
  form.set("starts", "2099-01-02");
  form.set("ends", "2099-01-03");
  form.set("venue", "Test venue");
  form.set("pdf", new File(["%PDF-1.4\n%%EOF"], "entry-form.pdf", { type: "application/pdf" }));
  const replies = new Map([
    ["GET git/ref/heads/main", { object: { sha: "parent" } }],
    ["GET git/commits/parent", { tree: { sha: "base" } }],
    ["GET contents/content/events.json?ref=parent", { content: btoa("[]") }],
    ["POST git/blobs", { sha: "pdf" }],
    ["POST git/trees", { sha: "updated-tree" }],
    ["POST git/commits", { sha: "commit" }],
    ["PATCH git/refs/heads/main", {}],
  ]);
  const requests = [];
  const result = await handleRequest(request("/event", form, { Cookie: cookie }), env, async (url, options) => {
    const path = url.replace("https://api.github.com/repos/soggyfox/malahidechessclub-site/", "");
    const call = `${options.method} ${path}`;
    const payload = options.body ? JSON.parse(options.body) : undefined;
    requests.push({ call, payload });
    if (path === "contents/uploads/documents/entry-form.pdf?ref=parent") return new Response(null, { status: 404 });
    assert.ok(replies.has(call), call);
    return Response.json(replies.get(call));
  });
  assert.equal(result.status, 303);
  assert.equal(result.headers.get("Location"), `${adminPath}?saved=1`);
  const tree = requests.find(({ call }) => call === "POST git/trees").payload.tree;
  assert.equal(JSON.parse(tree[0].content)[0].pdf, "entry-form.pdf");
  assert.deepEqual(tree[1], { path: "uploads/documents/entry-form.pdf", mode: "100644", type: "blob", sha: "pdf" });
  assert.deepEqual(requests.at(-1), { call: "PATCH git/refs/heads/main", payload: { sha: "commit", force: false } });
});

test("the publishing API rejects unsupported uploads and results before touching GitHub", async () => {
  const cookie = await login();
  const headers = { Cookie: cookie };
  const unexpected = () => assert.fail("Invalid submission must not reach GitHub");
  const result = await handleRequest(request("/result", new URLSearchParams({
    year: "2025",
    title: "Test result",
    url: "https://chess-results.com.example.org/tnr1170640.aspx",
  }), headers), env, unexpected);
  assert.equal(result.status, 400);
  assert.match(await result.text(), /must link to an HTTPS Chess-Results tournament/);
  const form = new FormData();
  form.set("photo", new File(["not an image"], "club-night.png"));
  const photo = await handleRequest(request("/photo", form, headers), env, unexpected);
  assert.equal(photo.status, 400);
  assert.match(await photo.text(), /does not match its file type/);
});

test("the dashboard lists editors after sign-in but keeps Club Drama direct-only", async () => {
  const id = randomUUID();
  const detail = `${dramaPath}/${id}`;
  const unexpected = () => assert.fail("Blocked requests must not access the publishing repository");
  const handle = (req) => handleRequest(req, env, unexpected);
  for (const path of [dramaPath, detail, `${detail}/edit`, mediaPath, `${mediaPath}/new`, `${copyPath}/home`, `${copyPath}/visit`]) {
    const response = await handle(requestAt(path));
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    const body = await response.text();
    assert.match(body, /Club admin login/);
    assert.ok(body.includes(`name="returnTo" value="${path}"`));
  }
  const edit = requestAt(`${detail}/edit`, new URLSearchParams());
  assert.equal((await handle(edit)).status, 401);
  assert.equal((await handle(requestAt(`${mediaPath}/new`, new URLSearchParams()))).status, 401);
  assert.equal((await handle(requestAt(`${copyPath}/home`, new URLSearchParams()))).status, 401);

  const signedIn = await handle(request("/login", new URLSearchParams({
    password: env.ADMIN_PASSWORD, returnTo: detail,
  })));
  assert.equal(signedIn.headers.get("Location"), detail);
  const Cookie = signedIn.headers.get("Set-Cookie").split(";")[0];
  const dashboard = await handle(request("", undefined, { Cookie }));
  assert.equal(dashboard.status, 200);
  const body = await dashboard.text();
  assert.ok(!body.includes(dramaPath));
  assert.doesNotMatch(body, /Club Drama/);
  assert.ok(body.includes(`href="${mediaPath}"`));
  assert.ok(body.includes(`href="${copyPath}/home"`));
  assert.ok(body.includes(`href="${copyPath}/visit"`));
  const crossSite = requestAt(`${detail}/edit`, new URLSearchParams(), { Cookie, Origin: "https://another.example" });
  assert.equal((await handle(crossSite)).status, 403);
  const crossSiteCopy = requestAt(`${copyPath}/home`, new URLSearchParams(), { Cookie, Origin: "https://another.example" });
  assert.equal((await handle(crossSiteCopy)).status, 403);

  const unsafe = await handle(request("/login", new URLSearchParams({
    password: env.ADMIN_PASSWORD, returnTo: "//another.example/drama",
  })));
  assert.equal(unsafe.headers.get("Location"), adminPath);
});

function publishingRepo(file, entries, uploadPath) {
  let pending;
  let uploaded;
  let blob;
  const github = async (url, options) => {
    const path = url.replace("https://api.github.com/repos/soggyfox/malahidechessclub-site/", "");
    const payload = options.body ? JSON.parse(options.body) : undefined;
    switch (`${options.method} ${path}`) {
      case `GET contents/${file}?ref=main`:
      case `GET contents/${file}?ref=parent`:
        return Response.json({ content: btoa(JSON.stringify(entries)) });
      case "GET git/ref/heads/main":
        return Response.json({ object: { sha: "parent" } });
      case "GET git/commits/parent":
        return Response.json({ tree: { sha: "base" } });
      case `GET contents/${uploadPath}?ref=parent`:
        return uploaded ? Response.json({ sha: "uploaded" }) : new Response(null, { status: 404 });
      case "POST git/blobs":
        assert.ok(uploadPath, "Unexpected file upload");
        assert.equal(payload.encoding, "base64");
        blob = payload.content;
        return Response.json({ sha: "uploaded" });
      case "POST git/trees":
        assert.equal(payload.tree.length, 1);
        if (uploadPath) {
          assert.deepEqual(payload.tree[0], { path: uploadPath, mode: "100644", type: "blob", sha: "uploaded" });
        } else {
          assert.equal(payload.tree[0].path, file);
          pending = JSON.parse(payload.tree[0].content);
        }
        return Response.json({ sha: "updated-tree" });
      case "POST git/commits":
        assert.deepEqual(payload.parents, ["parent"]);
        return Response.json({ sha: "commit" });
      case "PATCH git/refs/heads/main":
        assert.deepEqual(payload, { sha: "commit", force: false });
        entries = pending;
        if (uploadPath) uploaded = blob;
        return Response.json({});
      default:
        assert.fail(`Unexpected publishing request: ${options.method} ${path}`);
    }
  };
  return { github, entries: () => entries, uploaded: () => uploaded };
}

test("photo uploads publish to the gallery's source folder and cannot overwrite existing photos", async () => {
  const { github, uploaded } = publishingRepo(undefined, undefined, "uploads/photos/club-night.png");
  const fixture = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=";
  const form = new FormData();
  form.set("photo", new File([Uint8Array.from(atob(fixture), (byte) => byte.charCodeAt(0))], "club-night.png", { type: "image/png" }));
  const headers = { Cookie: await login() };
  const submit = () => handleRequest(request("/photo", form, headers), env, github);
  const saved = await submit();
  assert.equal(saved.headers.get("Location"), `${adminPath}?saved=1`);
  assert.equal(uploaded(), fixture);
  const duplicate = await submit();
  assert.equal(duplicate.status, 409);
  assert.match(await duplicate.text(), /That filename already exists/);
});

test("phone photo filenames are renamed from the caption or original name", () => {
  assert.equal(photoFilename("IMG_1234.JPG", "Christmas Blitz 2026!"), "christmas-blitz-2026.jpg");
  assert.equal(photoFilename("IMG_1234.HEIC.jpeg", ""), "img-1234-heic.jpeg");
  assert.equal(photoFilename("___.png", ""), "club-photo.png");
});

test("admins can append a standings link without replacing existing results", async () => {
  const seed = { title: "Millennium 2024", year: 2024, url: "https://chess-results.com/tnr1170640.aspx" };
  const draft = { title: "Millennium 2025", year: 2025, url: "https://chess-results.com/tnr1220000.aspx" };
  const { github, entries } = publishingRepo("content/results.json", [seed]);
  const headers = { Cookie: await login() };
  const saved = await handleRequest(request("/result", new URLSearchParams(draft), headers), env, github);
  assert.equal(saved.headers.get("Location"), `${adminPath}?saved=1`);
  assert.deepEqual(entries(), [seed, draft]);
});

test("page text editors load the current copy and save changes without altering the other page", async () => {
  const seed = {
    home: { headline: "Good games.", highlight: "Good company.", intro: "Welcome to the club." },
    visit: {
      subtitle: "Mondays", intro: "Come for a friendly game.", juniorsTime: "6:30 pm", clubTime: "8:00 pm",
      venue: "St. Sylvester's GAA Club", street: "2 Church Road", locality: "Co. Dublin", contact: "Gerry",
    },
  };
  const { github, entries } = publishingRepo("content/site-copy.json", seed);
  const headers = { Cookie: await login() };
  const open = (path) => handleRequest(requestAt(path, undefined, headers), env, github);
  const submit = (path, form, fetcher = github) =>
    handleRequest(requestAt(path, new URLSearchParams(form), headers), env, fetcher);

  const home = `${copyPath}/home`;
  assert.match(await (await open(home)).text(), /name="headline" value="Good games\."/);
  const invalid = await submit(home, { ...seed.home, headline: "", intro: "Retain this draft." },
    () => assert.fail("Invalid text must not reach GitHub"));
  assert.equal(invalid.status, 400);
  assert.match(await invalid.text(), /role="alert"[\s\S]+Retain this draft/);

  const editedHome = { ...seed.home, intro: "Books & boards <3." };
  const saved = await submit(home, editedHome);
  assert.equal(saved.headers.get("Location"), `${home}?saved=1`);
  assert.deepEqual(entries(), { ...seed, home: editedHome });
  assert.match(await (await open(`${home}?saved=1`)).text(), /Saved\.[\s\S]+Books &amp; boards &lt;3\./);

  const visit = `${copyPath}/visit`;
  assert.match(await (await open(visit)).text(), /name="venue" value="St\. Sylvester&#39;s GAA Club"/);
  const editedVisit = { ...seed.visit, clubTime: "7:45 pm" };
  assert.equal((await submit(visit, editedVisit)).headers.get("Location"), `${visit}?saved=1`);
  assert.deepEqual(entries(), { home: editedHome, visit: editedVisit });
});

test("admins can publish, open and edit dated stories through the Pages content file", async () => {
  const seed = { id: "opening-night", title: "Opening Night", date: "2026-12-01", body: "An earlier story." };
  const { github, entries } = publishingRepo("content/stories.json", [seed]);
  const headers = { Cookie: await login() };
  const visit = (path, form) => handleRequest(requestAt(path, form && new URLSearchParams(form), headers), env, github);
  const created = await visit(`${dramaPath}/new`, { title: "Test & story", date: "2026-12-22", body: "A club story <draft>." });
  assert.equal(created.status, 303);
  const saveLocation = new URL(created.headers.get("Location"), origin);
  assert.equal(saveLocation.search, "?saved=1");
  const detail = saveLocation.pathname;
  assert.match(detail, /^\/admin\/drama\/[a-f0-9-]+$/);

  const list = await visit(dramaPath);
  assert.match(list.headers.get("X-Robots-Tag"), /noindex/);
  assert.equal(list.headers.get("Cache-Control"), "no-store");
  const listing = await list.text();
  assert.ok(listing.includes(`href="${detail}">Test &amp; story`));
  assert.match(listing, /<time datetime="2026-12-22">22 December 2026<\/time>/);
  assert.doesNotMatch(listing, /A club story|Tournament reports/);

  const story = await visit(`${detail}${saveLocation.search}`);
  assert.match(await story.text(), /Saved\. The public website will update[\s\S]+A club story &lt;draft&gt;\./);
  const edit = `${detail}/edit`;
  assert.match(await (await visit(edit)).text(), /<textarea[^>]+>A club story &lt;draft&gt;\./);
  const invalid = await visit(edit, { title: "Edited", date: "2026-02-29", body: "Revised story." });
  assert.equal(invalid.status, 400);
  assert.match(await invalid.text(), /Revised story\./);
  assert.equal(entries()[1].title, "Test & story");

  const updated = await visit(edit, { title: "Edited", date: "2026-12-23", body: "Revised story." });
  assert.equal(updated.status, 303);
  assert.equal(updated.headers.get("Location"), `${detail}?saved=1`);
  assert.deepEqual(entries()[0], seed);
  assert.equal(entries().length, 2);
  const edited = await (await visit(detail)).text();
  assert.match(edited, /<h1>Edited<\/h1>[\s\S]+datetime="2026-12-23"[\s\S]+Revised story\./);
  assert.equal((await visit(`${dramaPath}/${randomUUID()}/edit`)).status, 404);
});

test("admins can comment on and react to stories, and editing keeps those interactions", async () => {
  const seed = { id: "opening-night", title: "Opening Night", date: "2026-12-01", body: "An earlier story." };
  const { github, entries } = publishingRepo("content/stories.json", [seed]);
  const headers = { Cookie: await login() };
  const detail = `${dramaPath}/${seed.id}`;
  const visit = (path, form, extra = {}) =>
    handleRequest(requestAt(path, form && new URLSearchParams(form), { ...headers, ...extra }), env, github);

  assert.equal((await handleRequest(requestAt(`${detail}/comment`, new URLSearchParams({ body: "Hi" })), env, github)).status, 401);
  assert.equal((await visit(`${detail}/react`)).status, 405);

  const commented = await visit(`${detail}/comment`, { body: "What a game <3" });
  assert.equal(commented.headers.get("Location"), `${detail}?saved=1#comments`);
  const anonCookie = commented.headers.get("Set-Cookie");
  assert.match(anonCookie, /^__Secure-malahide-admin-anon=Anonymous-[A-F0-9]{6};.*Path=\/admin; Secure; HttpOnly; SameSite=Strict/);
  const savedAnonCookie = anonCookie.split(";")[0];
  const [comment] = entries()[0].comments;
  assert.match(comment.name, /^Anonymous-[A-F0-9]{6}$/);
  assert.equal(comment.body, "What a game <3");
  assert.ok(Date.parse(comment.postedAt));

  const longComment = "a".repeat(200);
  assert.equal((await visit(`${detail}/comment`, { body: longComment }, { Cookie: `${headers.Cookie}; ${savedAnonCookie}` })).status, 303);
  assert.equal(entries()[0].comments[1].name, comment.name);
  assert.equal(entries()[0].comments[1].body.length, 200);

  assert.equal((await visit(`${detail}/react`, { reaction: "heart" })).headers.get("Location"), `${detail}?saved=1#reactions`);
  const invalidReaction = await visit(`${detail}/react`, { reaction: "__proto__" });
  assert.equal(invalidReaction.status, 400);

  const tooLongComment = await visit(`${detail}/comment`, { body: "a".repeat(201) });
  assert.equal(tooLongComment.status, 400);
  assert.match(await tooLongComment.text(), /body:.*200/);

  const invalidComment = await visit(`${detail}/comment`, { body: " " });
  assert.equal(invalidComment.status, 400);
  assert.match(await invalidComment.text(), /role="alert"[\s\S]+body:/);

  const page = await (await visit(detail)).text();
  assert.match(page, /❤️ 1<\/li>/);
  assert.ok(page.includes(`<strong>${comment.name}</strong>`));
  assert.ok(page.includes("What a game &lt;3"));
  assert.match(page, /Reply anonymously[\s\S]+maxlength="200"/);
  assert.doesNotMatch(page, /Your name|name="name"|<button>Delete<\/button>|\/comments\/[^"]+\/delete/);

  await visit(`${detail}/edit`, { title: "Renamed", date: seed.date, body: seed.body });
  assert.equal(entries()[0].title, "Renamed");
  assert.equal(entries()[0].comments.length, 2);
  assert.equal((await visit(`${detail}/react`, { reaction: "chess" })).status, 303);
  assert.deepEqual(entries()[0].reactions, { chess: 1 });

  const oldDelete = requestAt(`${detail}/comments/${comment.id}/delete`, new URLSearchParams({ delete: "1" }), { Cookie: await login() });
  assert.equal((await handleRequest(oldDelete, env, () => assert.fail("Deleting a comment must not reach GitHub"))).status, 404);
  assert.equal(entries()[0].comments.length, 2);
});

test("each sign-in has one reaction per story that it can change or remove", async () => {
  const seed = { id: "opening-night", title: "Opening Night", date: "2026-12-01", body: "An earlier story.", reactions: { heart: 4 } };
  const other = { ...seed, id: "closing-night", reactions: undefined };
  const { github, entries } = publishingRepo("content/stories.json", [seed, other]);
  const [first, second] = await Promise.all([login(), login()]);
  const react = (cookie, id, reaction, field = "reaction", fetcher = github) =>
    handleRequest(requestAt(`${dramaPath}/${id}/react`, new URLSearchParams({ [field]: reaction }), { Cookie: cookie }), env, fetcher);
  const readOnly = (url, options) => {
    assert.equal(options.method, "GET", "A repeated reaction must not create a commit");
    return github(url, options);
  };
  const detail = `${dramaPath}/${seed.id}`;
  const open = async (Cookie) => (await handleRequest(requestAt(detail, undefined, { Cookie }), env, github)).text();

  assert.equal((await react("", seed.id, "heart")).status, 401);
  assert.equal((await react(first, seed.id, "heart")).status, 303);
  assert.equal((await react(first, seed.id, "heart", "reaction", readOnly)).status, 303, "a stale tab or replay cannot flip it off");
  assert.equal((await react(first, seed.id, "chess", "remove", readOnly)).status, 303, "removing a reaction you do not have is ignored");
  assert.deepEqual(entries()[0].reactions, { heart: 5 });
  assert.equal((await react(first, seed.id, "heart", "remove")).status, 303);
  assert.equal((await react(first, seed.id, "heart", "remove", readOnly)).status, 303);
  assert.deepEqual(entries()[0].reactions, { heart: 4 }, "tapping your reaction again removes it");
  assert.equal(entries()[0].reactionSessions, undefined);

  assert.equal((await react(first, seed.id, "heart")).status, 303);
  assert.equal((await react(first, seed.id, "whiteKnight")).status, 303);
  assert.deepEqual(entries()[0].reactions, { heart: 4, whiteKnight: 1 }, "changing replaces the earlier reaction");
  const mine = await open(first);
  assert.match(mine, /<summary aria-label="Change your reaction \(White knight\)"[^>]*>♘<\/summary>/);
  assert.match(mine, /name="remove" value="whiteKnight" aria-label="Remove White knight"[^>]+aria-pressed="true"/);
  assert.match(mine, /<li title="White knight">♘ 1<\/li>/);

  const pickerPage = await open(second);
  assert.match(pickerPage, /<details class="picker">\s*<summary aria-label="React"[^>]*><svg[\s\S]+White pieces[\s\S]+Black pieces[\s\S]+value="blackQueen"/);
  assert.match(pickerPage, /value="angry"/);
  assert.doesNotMatch(pickerPage, /aria-pressed="true"/);
  assert.equal((await react(second, seed.id, "whiteKnight")).status, 303);
  assert.equal((await react(first, other.id, "heart")).status, 303);
  assert.deepEqual(entries().map(({ reactions }) => reactions), [{ heart: 4, whiteKnight: 2 }, { heart: 1 }]);
});

test("legacy reaction records stay locked until they expire", async () => {
  const cookie = await login();
  const seed = { id: "opening-night", title: "Opening Night", date: "2026-12-01", body: "An earlier story.", reactions: { chess: 1 } };
  const probe = publishingRepo("content/stories.json", [seed]);
  await handleRequest(requestAt(`${dramaPath}/${seed.id}/react`, new URLSearchParams({ reaction: "heart" }), { Cookie: cookie }), env, probe.github);
  const [reactionId, { expires }] = Object.entries(probe.entries()[0].reactionSessions)[0];
  const { github, entries } = publishingRepo("content/stories.json", [{ ...seed, reactionSessions: { [reactionId]: expires } }]);
  const response = await handleRequest(requestAt(`${dramaPath}/${seed.id}/react`, new URLSearchParams({ reaction: "heart" }), { Cookie: cookie }), env, github);
  assert.equal(response.status, 409);
  assert.match(await response.text(), /You already reacted/);
  assert.deepEqual(entries()[0].reactions, { chess: 1 });
});

test("admins can add and edit Instagram and YouTube media links without accepting lookalike URLs", async () => {
  const { github, entries } = publishingRepo("content/videos.json", []);
  const headers = { Cookie: await login() };
  const visit = (path, form, fetcher = github) =>
    handleRequest(requestAt(path, form && new URLSearchParams(form), headers), env, fetcher);
  const newPath = `${mediaPath}/new`;
  const title = "Endgames & tactics";
  for (const url of ["https://youtube.com.example.org/watch?v=abcdefghijk", "https://www.youtube.com/watch", "https://www.youtube.com/redirect?v=abcdefghijk", "https://instagram.com.example.org/p/DhQc6AYFzwV/", "https://www.instagram.com/malahidechessclub/"]) {
    const invalid = await visit(newPath, { title, url }, () => assert.fail("Invalid media must not reach GitHub"));
    assert.equal(invalid.status, 400);
    assert.match(await invalid.text(), /role="alert"[\s\S]+YouTube video or Instagram post/);
  }

  const url = "https://youtu.be/abcdefghijk";
  const created = await visit(newPath, { title, url });
  assert.equal(created.status, 303);
  const detail = new URL(created.headers.get("Location"), origin).pathname;
  assert.match(detail, /^\/admin\/media\/[a-f0-9-]+$/);
  const id = detail.split("/").at(-1);
  assert.deepEqual(entries(), [{ id, title, url }]);
  assert.match(await (await visit(mediaPath)).text(), /Endgames &amp; tactics/);

  const edit = `${detail}/edit`;
  assert.match(await (await visit(edit)).text(), /name="url" value="https:\/\/youtu\.be\/abcdefghijk"/);
  const revised = { title: "Christmas Blitz", url: "https://www.instagram.com/malahidechessclub/p/DhQc6AYFzwV/" };
  assert.equal((await visit(edit, revised)).headers.get("Location"), `${detail}?saved=1`);
  assert.deepEqual(entries(), [{ id, ...revised }]);
});

test("stories still load when GitHub omits contents for files over 1 MB", async () => {
  const stories = [{ id: "big-file", title: "Big file", date: "2026-12-01", body: "Loaded from the blob API." }];
  const content = btoa(JSON.stringify(stories)).replace(/.{60}/g, "$&\n");
  const github = async (url) => {
    const path = url.replace("https://api.github.com/repos/soggyfox/malahidechessclub-site/", "");
    if (path === "contents/content/stories.json?ref=main") return Response.json({ sha: "large", encoding: "none", content: "" });
    if (path === "git/blobs/large") return Response.json({ sha: "large", encoding: "base64", content });
    assert.fail(`Unexpected request: ${path}`);
  };
  const response = await handleRequest(requestAt(dramaPath, undefined, { Cookie: await login() }), env, github);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Big file/);
});

test("a reaction that collides with another save keeps the picker open and asks to retry", async () => {
  const seed = { id: "opening-night", title: "Opening Night", date: "2026-12-01", body: "An earlier story." };
  const { github } = publishingRepo("content/stories.json", [seed]);
  const conflicting = (url, options) => options.method === "PATCH" ? new Response(null, { status: 422 }) : github(url, options);
  const response = await handleRequest(requestAt(`${dramaPath}/${seed.id}/react`, new URLSearchParams({ reaction: "heart" }), { Cookie: await login() }), env, conflicting);
  assert.equal(response.status, 409);
  const page = await response.text();
  assert.match(page, /role="alert"[^>]*>Another change was saved at the same moment/);
  assert.match(page, /<details class="picker" open>/);
});

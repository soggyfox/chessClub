import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { handleRequest } from "../src/index.mjs";
import { adminPath } from "../src/pages.mjs";

const origin = "https://admin.malahidechessclub.com";
const env = {
  ADMIN_PASSWORD: randomUUID(),
  SESSION_SECRET: randomUUID(),
  PUBLISH_TOKEN: randomUUID(),
  LOGIN_LIMIT: { limit: async () => ({ success: true }) },
};

function request(path = "", body, headers) {
  return new Request(`${origin}${adminPath}${path}`, {
    method: body === undefined ? "GET" : "POST",
    body,
    headers: { Origin: origin, ...headers },
  });
}

async function login() {
  const response = await handleRequest(request("/login", new URLSearchParams({ password: env.ADMIN_PASSWORD })), env);
  assert.equal(response.status, 303);
  const cookie = response.headers.get("Set-Cookie");
  assert.match(cookie, /;\s*Secure;\s*HttpOnly;\s*SameSite=Strict$/);
  return cookie.split(";")[0];
}

test("the password protects the dashboard and publishing routes", async () => {
  const insecure = await handleRequest(new Request(`http://admin.malahidechessclub.com${adminPath}`), env);
  assert.equal(insecure.headers.get("Location"), `${origin}${adminPath}`);
  const anonymous = await handleRequest(request(), env);
  assert.match(await anonymous.text(), /Club admin login/);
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
  assert.match(logout.headers.get("Set-Cookie"), /Max-Age=0/);

  const invalidSession = await handleRequest(request("/result", new URLSearchParams(), { Cookie: `${cookie}x` }), env);
  assert.equal(invalidSession.status, 401);
  const crossSite = await handleRequest(request("/result", new URLSearchParams(), { Origin: "https://another.example", Cookie: cookie }), env);
  assert.equal(crossSite.status, 403);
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

import { adminPath, dashboard, login } from "./pages.mjs";
import { InputError, maxUploadBytes, publish } from "./publishing.mjs";

const cookie = "__Host-malahide-admin";
const ttl = 60 * 60;
const encoder = new TextEncoder();
const actions = new Set(["login", "logout", "photo", "event", "result"]);
const cookieAttributes = "Path=/; Secure; HttpOnly; SameSite=Strict";

function plain(message, status) {
  return new Response(message, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

function redirect(location, sessionCookie) {
  const headers = { Location: location, "Cache-Control": "no-store" };
  if (sessionCookie) headers["Set-Cookie"] = sessionCookie;
  return new Response(null, { status: 303, headers });
}

async function sign(key, value) {
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

async function session(key) {
  const payload = `${Math.floor(Date.now() / 1000) + ttl}.${crypto.randomUUID()}`;
  const signature = await sign(key, `session:${payload}`);
  const encoded = btoa(String.fromCharCode(...signature)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return `${cookie}=${payload}.${encoded}; Max-Age=${ttl}; ${cookieAttributes}`;
}

async function authenticated(request, key) {
  const value = request.headers.get("Cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${cookie}=`))?.slice(cookie.length + 1);
  const match = /^(\d{10}\.[a-f0-9-]{36})\.([a-zA-Z0-9_-]{43})$/.exec(value ?? "");
  if (!match || Number(match[1].split(".")[0]) <= Math.floor(Date.now() / 1000)) return false;
  const signature = Uint8Array.from(atob(match[2].replaceAll("-", "+").replaceAll("_", "/")), (char) => char.charCodeAt(0));
  return crypto.subtle.verify("HMAC", key, signature, encoder.encode(`session:${match[1]}`));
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

export async function handleRequest(request, env, fetcher = fetch) {
  const url = new URL(request.url);
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    if (request.method !== "GET") return plain("HTTPS is required.", 403);
    url.protocol = "https:";
    return redirect(url.href);
  }
  if (request.method === "GET" && url.pathname === `${adminPath}/`) return redirect(adminPath);
  const action = url.pathname.startsWith(`${adminPath}/`) ? url.pathname.slice(adminPath.length + 1) : "";
  const onDashboard = url.pathname === adminPath;
  if (!onDashboard && !actions.has(action)) return plain("Not found", 404);
  if (request.method !== (onDashboard ? "GET" : "POST")) return plain("Method not allowed", 405);
  if (!onDashboard && request.headers.get("Origin") !== url.origin) return plain("Invalid request origin", 403);

  if ((env.ADMIN_PASSWORD?.length ?? 0) < 20
    || (env.SESSION_SECRET?.length ?? 0) < 32 || !env.PUBLISH_TOKEN || !env.LOGIN_LIMIT) {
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
      const expected = await sign(key, `password:${env.ADMIN_PASSWORD}`);
      if (typeof entered !== "string" || entered.length > 1024
        || !await crypto.subtle.verify("HMAC", key, expected, encoder.encode(`password:${entered}`))) {
        return login("The password was not accepted.", 401);
      }
      return redirect(adminPath, await session(key));
    }

    if (!await authenticated(request, key)) {
      return onDashboard ? login() : plain("Sign in before publishing changes.", 401);
    }
    if (onDashboard) {
      return dashboard(url.searchParams.get("saved") === "1" ? "Saved. The public website will update after the publishing build passes." : undefined);
    }
    if (action === "logout") return redirect(adminPath, `${cookie}=; Max-Age=0; ${cookieAttributes}`);

    const form = await readForm(request, action === "result" ? 16384 : maxUploadBytes + 32768);
    await publish(action, form, env.PUBLISH_TOKEN, fetcher);
    return redirect(`${adminPath}?saved=1`);
  } catch (error) {
    if (error instanceof InputError) {
      return action === "login" ? login(error.message, error.status) : dashboard(error.message, error.status);
    }
    console.error("Admin request failed:", error instanceof Error ? error.message : "unexpected error");
    const message = "Could not complete the request. Try again later.";
    return onDashboard || action === "login" ? plain(message, 502) : dashboard(message, 502);
  }
}

export default { fetch: (request, env) => handleRequest(request, env) };

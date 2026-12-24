import { siteCopySchema, storyReactionGroups, storyReactionLabels, storyReactions } from "../../src/editorial-schema.mjs";

export const adminPath = "/admin";
export const dramaPath = `${adminPath}/drama`;
export const mediaPath = `${adminPath}/media`;
export const copyPath = `${adminPath}/copy`;

const copyFields = {
  home: {
    headline: "Headline",
    highlight: "Headline second line",
    intro: "Introduction",
  },
  visit: {
    subtitle: "Subtitle",
    intro: "Welcome message",
    juniorsTime: "Junior session time",
    clubTime: "Club night start time",
    venue: "Venue",
    street: "Street address",
    locality: "County and Eircode",
    contact: "Club-night contact",
  },
};

const escape = (text) => text.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

function page(title, content, status, headers = {}) {
  return new Response(`<!doctype html>
<html lang="en-IE">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} | Malahide Chess Club</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;background:#f7f5ef;color:#20342d;font:1rem/1.5 system-ui,sans-serif}
    main{max-width:54rem;margin:auto;padding:clamp(1rem,4vw,2.5rem)}
    h1,h2,p{margin:0 0 .75rem}h1,h2{font-family:Georgia,serif}
    .eyebrow{font-size:.8rem;font-weight:bold;text-transform:uppercase;letter-spacing:.09em}
    .panel{background:#fffefa;border:1px solid #dedfd6;border-radius:.75rem;padding:clamp(1rem,3vw,1.5rem);margin-block:1rem}
    .login{max-width:26rem;margin:2rem auto}
    label{display:grid;gap:.3rem;margin-bottom:.75rem;font-weight:600}
    input,textarea,button{font:inherit}
    input,textarea{width:100%;min-width:0;padding:.6rem;border:1px solid #6c7d73;border-radius:.35rem;background:#fff;color:#20342d}
    button{min-height:44px;background:#183c32;color:#fff;border:0;border-radius:.4rem;padding:.55rem .9rem;cursor:pointer;font-weight:bold}
    :focus-visible{outline:3px solid #97701f;outline-offset:3px}
    .grid,.header{display:flex;flex-wrap:wrap;gap:.75rem 1rem}
    .grid>label{flex:1 1 11rem}.header{justify-content:space-between;align-items:start}
    .notice{border-left:4px solid #235848;padding:.75rem;background:#e3efe7}
    .error{border-color:#aa3728;background:#fce7e1}
    .story-body{white-space:pre-wrap;overflow-wrap:anywhere}
    .topbar{background:#183c32;color:#fff}
    .topbar div{max-width:64rem;margin:auto;padding:.75rem clamp(1rem,4vw,2.5rem);display:flex;justify-content:space-between;gap:1rem;align-items:center}
    .topbar a{color:#fff;font-weight:bold}
    main{max-width:64rem}
    .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:1rem;margin:0 0 1.5rem;padding:0;list-style:none}
    .cards a{display:block;height:100%;padding:1.1rem;background:#fffefa;border:1px solid #dedfd6;border-radius:.75rem;color:inherit;text-decoration:none}
    .cards a:hover{border-color:#183c32;box-shadow:0 2px 8px #183c3222}
    .cards strong{display:block;font:1.2rem Georgia,serif;margin-bottom:.3rem}
    .cards span{color:#56665d;font-size:.95rem}
    .forms{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:0 1rem;align-items:start}
    .forms .panel{margin-block:0 1rem}
    .forms .tall{grid-row:span 2}
    .muted{color:#56665d}
    .reactions{display:flex;flex-wrap:wrap;gap:.5rem;margin:0;padding:0;list-style:none}
    .reactions li{background:#fffefa;border:1px solid #c9cdc2;border-radius:999px;padding:.3rem .75rem;font-weight:600}
    .picker{position:relative;margin-top:.75rem}
    .picker summary{display:grid;place-items:center;width:2.75rem;height:2.75rem;list-style:none;cursor:pointer;border:1px solid #c9cdc2;border-radius:50%;background:#fffefa;font-size:1.25rem;line-height:1}
    .picker summary::-webkit-details-marker{display:none}
    .picker summary:hover,.picker[open] summary{border-color:#183c32;background:#eef3ed}
    .picker-options{position:absolute;inset-block-start:calc(100% + .35rem);inset-inline-start:0;z-index:1;width:max-content;max-width:100%;padding:.5rem;border:1px solid #c9cdc2;border-radius:.75rem;background:#fffefa;box-shadow:0 4px 16px #183c3222}
    .picker fieldset{min-width:0;border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:.25rem}
    .picker fieldset+fieldset{margin-top:.4rem}
    .picker legend{font-size:.875rem;font-weight:600;margin-bottom:.2rem;padding:0}
    .picker button{background:#fffefa;color:#20342d;border:1px solid transparent;border-radius:.4rem;width:2.25rem;min-height:2.25rem;padding:0;font-size:1.125rem;line-height:1}
    .picker button:hover{border-color:#c9cdc2;background:#eef3ed}
    .picker button[aria-pressed=true]{border:2px solid #183c32;background:#dfeadf}
    .picker fieldset+fieldset button{font-size:1.5rem}
    .picker-options p{font-size:.875rem;margin:.5rem 0 0;max-width:17rem}
    .comment{border-top:1px solid #e4e5dc;padding-block:.75rem}
    .comment header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem}
  </style>
</head>
<body>
<header class="topbar"><div><a href="${adminPath}">Malahide Chess Club admin</a><a href="https://malahidechessclub.com/">View website ↗</a></div></header>
<main>${content}</main>
</body>
</html>`, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      "Referrer-Policy": "same-origin",
      "Strict-Transport-Security": "max-age=31536000",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
      ...headers,
    },
  });
}

function notice(message, status) {
  return message ? `<p class="notice${status >= 400 ? " error" : ""}" role="${status >= 400 ? "alert" : "status"}">${escape(message)}</p>` : "";
}

export function login(message, status = 200, headers, returnTo) {
  return page("Admin login", `<section class="panel login">
  <h1>Club admin login</h1>
  <p>Sign in with the club’s admin password.</p>
  ${notice(message, status)}
  <form method="post" action="${adminPath}/login">
    ${returnTo ? `<input type="hidden" name="returnTo" value="${escape(returnTo)}">` : ""}
    <label>Password <input type="password" name="password" autocomplete="current-password" maxlength="1024" required></label>
    <button>Sign in</button>
  </form>
</section>`, status, headers);
}

export function dashboard(message, status = 200) {
  return page("Club admin", `<div class="header">
  <h1>Club admin</h1>
  <form method="post" action="${adminPath}/logout"><button>Sign out</button></form>
</div>
${notice(message, status)}
<p class="muted">Changes appear on the public website a minute or two after saving.</p>
<h2>Edit pages</h2>
<ul class="cards">
  <li><a href="${mediaPath}"><strong>Media</strong><span>Add Instagram posts and YouTube videos.</span></a></li>
  <li><a href="${copyPath}/home"><strong>Home page</strong><span>Headline and introduction.</span></a></li>
  <li><a href="${copyPath}/visit"><strong>Club Night</strong><span>Welcome message, times and venue.</span></a></li>
</ul>
<h2>Add to the website</h2>
<div class="forms">
<section class="panel">
  <h2>Upload a photo</h2>
  <p>JPG, PNG or WebP under 5 MB. Photos appear on the Media page. Only upload photos you have permission to publish.</p>
  <form method="post" enctype="multipart/form-data" action="${adminPath}/photo">
    <label>Photo <input type="file" name="photo" accept=".jpg,.jpeg,.png,.webp" required></label>
    <label>Caption <input name="caption" maxlength="80" placeholder="Christmas Blitz 2026"></label>
    <button>Publish photo</button>
  </form>
</section>
<section class="panel tall">
  <h2>Upcoming event</h2>
  <p>Add an Irish Chess Union signup link, an event PDF under 5 MB, or both.</p>
  <form method="post" enctype="multipart/form-data" action="${adminPath}/event">
    <label>Event name <input name="title" maxlength="160" required></label>
    <div class="grid">
      <label>Start date <input name="starts" type="date" required></label>
      <label>End date <input name="ends" type="date" required></label>
    </div>
    <label>Venue <input name="venue" maxlength="160" required></label>
    <label>Details (optional) <textarea name="details" maxlength="2000" rows="3"></textarea></label>
    <label>Irish Chess Union event link <input type="url" name="icu" maxlength="500" placeholder="https://www.icu.ie/events/2316"></label>
    <label>PDF <input type="file" name="pdf" accept=".pdf"></label>
    <button>Publish event</button>
  </form>
</section>
<section class="panel">
  <h2>Past tournament result</h2>
  <p>Use a Chess-Results standings link, not an uploaded file.</p>
  <form method="post" action="${adminPath}/result">
    <label>Title <input name="title" maxlength="160" required></label>
    <label>Year <input name="year" type="number" min="1900" max="${new Date().getUTCFullYear()}" required></label>
    <label>Chess-Results link <input type="url" name="url" maxlength="500" required></label>
    <button>Publish result</button>
  </form>
</section>
</div>`, status);
}

export function copyEditor(section, draft = {}, saved = false, message, status = 200) {
  const heading = section === "home" ? "Edit home page" : "Edit Club Night";
  const fields = Object.entries(copyFields[section]).map(([name, label]) => {
    const value = escape(draft[name] ?? "");
    const max = siteCopySchema.shape[section].shape[name].maxLength;
    const input = name === "intro"
      ? `<textarea name="${name}" rows="4" maxlength="${max}" required>${value}</textarea>`
      : `<input name="${name}" value="${value}" maxlength="${max}" required>`;
    return `<label>${label} ${input}</label>`;
  }).join("\n");
  return page(heading, `<p><a href="${adminPath}">Back to dashboard</a></p>
<section class="panel">
  <h1>${heading}</h1>
  ${notice(saved ? "Saved. The public website will update after the publishing build passes." : message, status)}
  <form method="post" action="${copyPath}/${section}">
    ${fields}
    <button>Save page text</button>
  </form>
</section>`, status);
}

const storyDate = new Intl.DateTimeFormat("en-IE", { dateStyle: "long", timeZone: "UTC" });

function dateLabel(date) {
  return `<time datetime="${escape(date)}">${storyDate.format(new Date(date))}</time>`;
}

export function entryList({ path, title, item }, entries) {
  const isStory = item === "story";
  const plural = isStory ? "stories" : "posts";
  if (isStory) entries.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  else entries.reverse();

  return page(title, `<p><a href="${adminPath}">Back to dashboard</a></p>
<div class="header">
  <h1>${title}</h1>
  <form method="post" action="${adminPath}/logout"><button>Sign out</button></form>
</div>
<p><a href="${path}/new">New ${item}</a></p>
${entries.length ? entries.map(({ id, title, date }) => `<article class="panel">
  <h2><a href="${path}/${id}">${escape(title)}</a></h2>
  ${isStory ? `<p>${dateLabel(date)}</p>` : ""}
</article>`).join("") : `<p>No ${plural} yet.</p>`}`, 200);
}

const postedTime = new Intl.DateTimeFormat("en-IE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Dublin" });

function counted(reactions) {
  const shown = Object.entries(storyReactions).filter(([key]) => reactions[key] > 0);
  return shown.length ? `<ul class="reactions">${shown.map(([key, emoji]) =>
    `<li title="${storyReactionLabels[key]}">${emoji} ${reactions[key]}</li>`).join("")}</ul>` : `<p class="muted">No reactions yet.</p>`;
}

function storyInteractions(path, { id, comments = [], reactions = {}, reactionSessions = {} }, { draft = {}, reactionId, pickerOpen = false }) {
  const base = `${path}/${id}`;
  const mine = Object.hasOwn(reactionSessions, reactionId) ? reactionSessions[reactionId] : undefined;
  const current = mine?.reaction;
  const pickerLabel = current ? `Change your reaction (${storyReactionLabels[current]})` : "React";
  return `<section class="panel" id="reactions">
  <h2>Reactions</h2>
  ${counted(reactions)}
  ${typeof mine === "number" ? `<p class="muted">You already reacted to this story in this session.</p>` : `<details class="picker"${pickerOpen ? " open" : ""}>
    <summary aria-label="${pickerLabel}" title="${pickerLabel}">${current ? storyReactions[current] : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 10h.01M15 10h.01"/>
    </svg>`}</summary>
    <div class="picker-options">
      <form method="post" action="${base}/react">
        ${storyReactionGroups.map(({ label, options }) => `<fieldset><legend>${label}</legend>${options.map(([key, emoji, name]) =>
          `<button name="${key === current ? "remove" : "reaction"}" value="${key}" aria-label="${key === current ? `Remove ${name}` : name}" title="${name}" aria-pressed="${key === current}">${emoji}</button>`).join("")}</fieldset>`).join("")}
      </form>
      <p class="muted">${current ? "Pick another to change your reaction, or tap yours again to remove it." : "One reaction per story per sign-in."}</p>
    </div>
  </details>`}
</section>
<section class="panel" id="comments">
  <h2>Comments (${comments.length})</h2>
  ${comments.map((comment) => `<article class="comment">
    <header><strong>${escape(comment.name)}</strong><span class="muted"><time datetime="${escape(comment.postedAt)}">${postedTime.format(new Date(comment.postedAt))}</time></span></header>
    <p class="story-body">${escape(comment.body)}</p>
  </article>`).join("") || `<p class="muted">No comments yet.</p>`}
  <form method="post" action="${base}/comment">
    <h3>Reply anonymously</h3>
    <p class="muted">Your comment will use a consistent anonymous name.</p>
    <label>Comment <textarea name="body" rows="4" maxlength="200" required>${escape(draft.body ?? "")}</textarea></label>
    <button>Post comment</button>
  </form>
</section>`;
}

export function entryDetails({ path, item }, entry, { saved = false, message, status = 200, draft, reactionId, pickerOpen } = {}) {
  const { id, title, date, body, url } = entry;
  const isStory = item === "story";
  return page(title, `<p><a href="${path}">All ${isStory ? "stories" : "posts"}</a></p>
${saved ? notice("Saved. The public website will update after the publishing build passes.", 200) : ""}
${notice(message, status)}
<article class="panel">
  <h1>${escape(title)}</h1>
  ${isStory ? `<p>${dateLabel(date)}</p><p class="story-body">${escape(body)}</p>` : `<p class="story-body">${escape(url)}</p>`}
  <a href="${path}/${id}/edit">Edit ${item}</a>
</article>
${isStory ? storyInteractions(path, entry, { draft, reactionId, pickerOpen }) : ""}`, status);
}

export function entryEditor({ path, item }, id, { title = "", date = new Date().toISOString().slice(0, 10), body = "", url = "" } = {}, message, status = 200) {
  const isStory = item === "story";
  const heading = `${id ? "Edit" : "New"} ${item}`;
  const back = id ? `${path}/${id}` : path;
  return page(heading, `<p><a href="${back}">${id ? `Back to ${item}` : `All ${isStory ? "stories" : "posts"}`}</a></p>
<section class="panel">
  <h1>${heading}</h1>
  ${notice(message, status)}
  <form method="post" action="${id ? `${back}/edit` : `${path}/new`}">
    <label>Title <input name="title" value="${escape(title)}" maxlength="160" required></label>
    ${isStory ? `<label>Story date <input name="date" type="date" value="${escape(date)}" required></label>
    <label>Story <textarea name="body" maxlength="8000" rows="10" required>${escape(body)}</textarea></label>` :
    `<label>Instagram post or YouTube video link <input type="url" name="url" value="${escape(url)}" maxlength="500" required></label>`}
    <button>Save ${item}</button>
  </form>
</section>`, status);
}

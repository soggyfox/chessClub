import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const ref = "c0a8fa7f8b75bfeaca803d965e6ae95ba71a863f";
const root = "admin/millenium/results";
const git = (...args) => execFileSync("git", args, { cwd: repo });
const files = git("ls-tree", "-r", "--name-only", ref, "--", root)
  .toString("utf8").trim().split(/\r?\n/);
const resultPath = /\/(\d{4})\/([a-z0-9]+)\/result\.html$/;
const resultRow = /^(\d+)\s+(.+?)\s+\(\d+\)\s+.+?\s+(\d+(?:\.\d+)?|\.\d+)((?:\s+\d+:[WDL+-]?)+)$/;
const entities = { amp: "&", apos: "'", quot: '"', nbsp: " " };
const sections = [];

for (const path of files) {
  const match = resultPath.exec(path);
  if (!match) continue;

  const [, year, section] = match;
  const buffer = git("show", `${ref}:${path}`);
  const html = buffer.toString("utf8").includes("\uFFFD")
    ? new TextDecoder("windows-1252").decode(buffer)
    : buffer.toString("utf8");
  if (html.trim() === '<script>alert("Not available at this time.")</script>') continue;

  const table = /<pre>\s*([^\r\n]+)\r?\n([\s\S]*?)<\/pre>/i.exec(html);
  const header = table && /^No\s+Name\s+\(Start No\.\).+\bTotal\s+((?:\d+\s*)+)$/.exec(table[1]);
  if (!header) throw new Error(`Missing standings header: ${path}`);

  const roundCount = header[1].trim().split(/\s+/).length;
  const rows = table[2].replace(/<\/span>\s*$/i, "").trim().split(/\r?\n/).map((line, index) => {
    const row = resultRow.exec(line.trim());
    if (!row) throw new Error(`Unexpected standings row ${index + 1}: ${path}`);
    const [, rank, player, points, games] = row;
    const name = player.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (_, entity) => {
      if (entity.startsWith("#x")) return String.fromCodePoint(Number.parseInt(entity.slice(2), 16));
      if (entity.startsWith("#")) return String.fromCodePoint(Number(entity.slice(1)));
      if (Object.hasOwn(entities, entity)) return entities[entity];
      throw new Error(`Unknown name entity: ${path}`);
    });
    const rounds = games.trim().split(/\s+/);
    if (rounds.length !== roundCount || /[<>@]/.test(name)) {
      throw new Error(`Unexpected standings data on row ${index + 1}: ${path}`);
    }
    return { rank: Number(rank), name, points: Number(points), rounds };
  });
  if (!rows.length) throw new Error(`Missing standings rows: ${path}`);
  sections.push({ year: Number(year), section, roundCount, rows });
}

if (!sections.length) throw new Error("No historical results found");
sections.sort((a, b) => b.year - a.year || a.section.localeCompare(b.section));
const output = new URL("../src/data/", import.meta.url);
mkdirSync(output, { recursive: true });
writeFileSync(new URL("legacy-results.json", output), `${JSON.stringify(sections)}\n`);
console.log(`Restored ${sections.length} sections and ${sections.reduce((count, section) => count + section.rows.length, 0)} player results.`);

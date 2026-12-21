#!/usr/bin/env node
// documents/wiki/*.md を documents/wiki-data.js に埋め込む。
// index.html は file:// で直接開いても fetch なしで読めるよう、このファイルを <script> で読み込む。
//
//   node documents/build-wiki.mjs          # wiki-data.js を再生成
//   node documents/build-wiki.mjs --check  # 生成物が最新か確認（古ければ exit 1）
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const wikiDir = join(here, "wiki");
const outFile = join(here, "wiki-data.js");

const files = readdirSync(wikiDir)
  .filter((f) => f.endsWith(".md"))
  .sort((a, b) => {
    if (a === "index.md") return -1;
    if (b === "index.md") return 1;
    return a.localeCompare(b, "en", { numeric: true });
  });

const pages = files.map((file) => {
  const markdown = readFileSync(join(wikiDir, file), "utf8");
  const h1 = markdown.match(/^#\s+(.+)$/m);
  return {
    id: file.replace(/\.md$/, ""),
    file,
    title: h1 ? h1[1].trim() : file,
    markdown,
  };
});

// 出典（`apps/api/src/index.ts:10` のようなコード片）は wiki の対象コミット時点の行番号なので、
// 00-about.md の「対象コミット」の GitHub blob へリンクする（読めなければ main）。
// ビューアは実在するパスだけをリンクにする（存在しないパスを壊れたリンクにしない）。
const repoRoot = join(here, "..");
const about = pages.find((p) => p.id === "00-about")?.markdown ?? "";
const sourceRef = about.match(/対象コミット[^`]*`([0-9a-f]{7,40})`/)?.[1] ?? "main";
// 存在判定は git の追跡ファイル（とその親ディレクトリ）で行う。CI の shallow clone でも同じ結果になるよう、
// 対象コミットではなく作業ツリーの HEAD を見る。
const pathExists = (() => {
  try {
    const listed = execFileSync("git", ["ls-files"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const set = new Set();
    for (const file of listed.split("\n").filter(Boolean)) {
      const parts = file.split("/");
      for (let i = 1; i <= parts.length; i++) set.add(parts.slice(0, i).join("/"));
    }
    return (path) => set.has(path);
  } catch {
    return (path) => existsSync(join(repoRoot, path));
  }
})();
const sourcePaths = new Set();
for (const { markdown } of pages) {
  for (const [, span] of markdown.matchAll(/`([^`\n]+)`/g)) {
    const m = span.match(/^([\w@./-]+?)(?::\d+(?:-\d+)?)?$/);
    if (!m || (!m[1].includes("/") && !/:\d/.test(span))) continue;
    const path = m[1].replace(/\/$/, "");
    if (!path || path.startsWith("./") || path.startsWith("../") || path.startsWith("/")) continue;
    if (pathExists(path)) sourcePaths.add(path);
  }
}

const output =
  "// このファイルは documents/build-wiki.mjs が生成する。直接編集しないこと。\n" +
  `window.WIKI_PAGES = ${JSON.stringify(pages, null, 2)};\n` +
  `window.WIKI_SOURCE_REF = ${JSON.stringify(sourceRef)};\n` +
  `window.WIKI_SOURCE_PATHS = ${JSON.stringify([...sourcePaths].sort(), null, 2)};\n`;

if (process.argv.includes("--check")) {
  const current = existsSync(outFile) ? readFileSync(outFile, "utf8") : "";
  if (current !== output) {
    console.error(
      "documents/wiki-data.js が documents/wiki/ と一致しません。`pnpm wiki:build` で再生成してください。",
    );
    process.exit(1);
  }
  console.log(`documents/wiki-data.js は最新です（${pages.length} ページ）。`);
} else {
  writeFileSync(outFile, output);
  console.log(`documents/wiki-data.js を生成しました（${pages.length} ページ）。`);
}

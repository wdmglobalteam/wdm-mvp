/**
 * WDM Wiki Zipper Script
 * Creates a zip archive of your project files (excluding .next, node_modules, etc.)
 * Each file gets its relative path annotated at the top.
 */

import fs from "fs";
import path from "path";
import archiver from "archiver";

const root = process.cwd();
const output = fs.createWriteStream(path.join(root, "wdm-wiki.zip"));
const archive = archiver("zip", { zlib: { level: 9 } });

const EXCLUDE_DIRS = [".next", "node_modules", "public", ".vscode"];
const EXCLUDE_FILES = ["package-lock.json"];

function getCommentSyntax(ext) {
  const map = {
    js: ["/*", "*/"],
    ts: ["/*", "*/"],
    jsx: ["/*", "*/"],
    tsx: ["/*", "*/"],
    c: ["/*", "*/"],
    cpp: ["/*", "*/"],
    java: ["/*", "*/"],
    py: ["#", ""],
    rs: ["/*", "*/"],
    go: ["/*", "*/"],
    css: ["/*", "*/"],
    scss: ["/*", "*/"],
    less: ["/*", "*/"],
    json: ["/*", "*/"],
    yaml: ["/*", "*/"],
    yml: ["/*", "*/"],
    html: ["<!--", "-->"],
    htm: ["<!--", "-->"],
    xml: ["<!--", "-->"],
    md: ["<!--", "-->"],
    sh: ["#", ""],
  };
  return map[ext] || ["/*", "*/"];
}

function shouldExclude(filePath) {
  const rel = path.relative(root, filePath);
  return (
    EXCLUDE_DIRS.some((d) => rel.startsWith(d + path.sep)) ||
    EXCLUDE_FILES.includes(path.basename(filePath))
  );
}

function collectFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (shouldExclude(full)) continue;
    if (entry.isDirectory()) {
      files = files.concat(collectFiles(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

async function buildZip() {
  return new Promise((resolve, reject) => {
    archive.pipe(output);

    const files = collectFiles(root);

    for (const file of files) {
      const rel = path.relative(root, file);
      const ext = path.extname(file).slice(1);
      const [prefix, suffix] = getCommentSyntax(ext);
      const comment = `${prefix} --- filename: ${rel} --- ${suffix}\n`;
      const content = comment + fs.readFileSync(file, "utf8");
      archive.append(content, { name: rel });
    }

    archive.finalize();

    output.on("close", () => {
      console.log(`✅ Created wdm-wiki.zip (${archive.pointer()} bytes)`);
      resolve();
    });

    archive.on("error", (err) => reject(err));
  });
}

buildZip().catch((err) => console.error("❌ Error:", err));

import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "site");
const files = [];
const errors = [];
let checked = 0;

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else if (entry.isFile()) files.push(fullPath);
  }
}

function checkReference(sourceFile, rawReference) {
  const reference = rawReference.trim().replace(/^['"]|['"]$/g, "");
  if (
    !reference ||
    reference.startsWith("#") ||
    /^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(reference)
  ) {
    return;
  }

  checked += 1;

  if (reference.startsWith("/")) {
    errors.push(
      `${path.relative(root, sourceFile)}: root-relative URL is unsafe on a project Pages site: ${reference}`,
    );
    return;
  }

  const cleanReference = decodeURIComponent(reference.split("#")[0].split("?")[0]);
  const resolved = path.resolve(path.dirname(sourceFile), cleanReference);

  if (!resolved.startsWith(`${root}${path.sep}`) && resolved !== root) {
    errors.push(
      `${path.relative(root, sourceFile)}: reference escapes the published site: ${reference}`,
    );
    return;
  }

  if (!fs.existsSync(resolved)) {
    errors.push(`${path.relative(root, sourceFile)}: missing ${reference}`);
    return;
  }

  if (fs.statSync(resolved).isDirectory() && !fs.existsSync(path.join(resolved, "index.html"))) {
    errors.push(`${path.relative(root, sourceFile)}: directory has no index.html: ${reference}`);
  }
}

walk(root);

for (const file of files) {
  const extension = path.extname(file).toLowerCase();
  if (![".html", ".css"].includes(extension)) continue;

  const content = fs.readFileSync(file, "utf8");

  if (extension === ".html") {
    for (const match of content.matchAll(/\b(?:href|src|poster)=["']([^"']+)["']/gi)) {
      checkReference(file, match[1]);
    }
    for (const match of content.matchAll(/\bsrcset=["']([^"']+)["']/gi)) {
      for (const candidate of match[1].split(",")) {
        checkReference(file, candidate.trim().split(/\s+/)[0]);
      }
    }
  }

  if (extension === ".css") {
    for (const match of content.matchAll(/url\(([^)]+)\)/gi)) {
      checkReference(file, match[1]);
    }
  }
}

if (errors.length) {
  console.error(`Local link validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Validated ${checked} local references across ${files.length} published files.`);

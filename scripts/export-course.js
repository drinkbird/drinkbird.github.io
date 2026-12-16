#!/usr/bin/env node
// Export a course that lives in this blog back into the authoring tool's
// source format (the inverse of scripts/import-course.js). Use it once per
// course to hand the master copy to the courses repo; after that, edit the
// course there and publish it here with `npm run import-course -- --update`.
//
// Output, under <dest-parent>/<slug>/:
//
//   course.json                               rebuilt from index.md + chapter front matter
//   <NN>-<module-slug>/<NN>-<chapter-slug>.md  chapter body with its H1 and module line
//   <NN>-<module-slug>/<NN>-<chapter-slug>.quiz.json
//
// Bodies lose the {% raw %} wrapper that import adds, so the source reads as
// plain Markdown, and links to other chapters of the course become relative
// .md links (import turns them back into blog URLs). Chapters that carry their own raw tags (the ones that teach
// Liquid) keep them, because Liquid can't nest raw blocks.
//
// Things the blog never stored can't be recovered: the original survey
// answers and each chapter's key_concepts. course.json gets the goal and the
// time budget as answers, and an empty key_concepts list per chapter.
//
// Usage:
//   npm run export-course -- <slug> <absolute-dest-parent-dir> [--force]
//
// Refuses to write into an existing <dest-parent>/<slug>/ unless --force.

const path = require("path");
const fs = require("fs");

const ROOT = path.resolve(__dirname, "..");
const COURSES_ROOT = path.join(ROOT, "_courses");
const DATA_QUIZZES = path.join(ROOT, "_data", "quizzes");

function usage(msg) {
  if (msg) console.error("Error: " + msg + "\n");
  console.error("Usage: npm run export-course -- <slug> <absolute-dest-parent-dir> [--force]");
  process.exit(1);
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

// Split a Markdown file into its front matter lines and the body after it.
function splitFrontMatter(text, file) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m) throw new Error("no front matter in " + file);
  return { lines: m[1].split("\n"), body: text.slice(m[0].length) };
}

// Scalar values are written by import-course.js either bare or as
// JSON.stringify output, which YAML reads as a double-quoted string.
function parseScalar(raw) {
  const v = raw.trim();
  if (v.startsWith('"')) return JSON.parse(v);
  if (/^-?\d+$/.test(v)) return Number(v);
  if (v === "true") return true;
  if (v === "false") return false;
  return v;
}

// Parses the flat key/value front matter plus the `modules:` block that
// buildModulesYaml() in import-course.js writes. It is not a YAML parser:
// it only reads the shapes this blog generates.
function parseIndexFrontMatter(lines) {
  const out = {};
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const top = /^([A-Za-z_][\w-]*):\s?(.*)$/.exec(line);
    if (!top) {
      i++;
      continue;
    }
    const [, key, rest] = top;
    if (key !== "modules") {
      out[key] = parseScalar(rest);
      i++;
      continue;
    }
    i++;
    const modules = [];
    let current = null;
    let listKey = null;
    while (i < lines.length && /^\s/.test(lines[i])) {
      const l = lines[i];
      let mm;
      if ((mm = /^  - (\w+):\s?(.*)$/.exec(l))) {
        current = { [mm[1]]: parseScalar(mm[2]) };
        modules.push(current);
        listKey = null;
      } else if ((mm = /^    (\w+):\s*$/.exec(l))) {
        listKey = mm[1];
        current[listKey] = [];
      } else if ((mm = /^    (\w+):\s?(.*)$/.exec(l))) {
        current[mm[1]] = parseScalar(mm[2]);
        listKey = null;
      } else if ((mm = /^      - (.*)$/.exec(l)) && listKey) {
        current[listKey].push(parseScalar(mm[1]));
      } else if (l.trim() !== "") {
        throw new Error("unexpected line in modules block: " + l);
      }
      i++;
    }
    out.modules = modules;
  }
  return out;
}

function parseChapterFrontMatter(lines) {
  const out = {};
  for (const line of lines) {
    const m = /^([A-Za-z_][\w-]*):\s?(.*)$/.exec(line);
    if (m) out[m[1]] = parseScalar(m[2]);
  }
  return out;
}

// Undo wrapBody(): drop the blank line after the front matter and the
// {% raw %} wrapper, when the wrapper is the only raw block in the file.
function unwrapBody(body) {
  let b = body.replace(/^\n/, "");
  const open = "{% raw %}\n";
  const close = "\n{% endraw %}\n";
  if (b.startsWith(open) && b.endsWith(close)) {
    const inner = b.slice(open.length, b.length - close.length);
    if (!/\{%-?\s*(raw|endraw)\s*-?%\}/.test(inner)) b = inner + "\n";
  }
  return b;
}

// The inverse of rewriteChapterLinks() in import-course.js: blog URLs of
// this course's chapters become relative .md links in the source.
function relativeChapterLinks(body, slug, moduleDir) {
  const re = new RegExp("\\]\\(/courses/" + slug + "/(\\d\\d-[\\w-]+)/(\\d\\d-[\\w-]+)/(#[^)\\s]*)?\\)", "g");
  return body.replace(re, (match, mdir, stem, hash) => {
    const target = (mdir === moduleDir ? "" : "../" + mdir + "/") + stem + ".md";
    return "](" + target + (hash || "") + ")";
  });
}

function chapterHeader(chapterTitle, moduleId, chapterId, moduleTitle) {
  return (
    "# " + chapterTitle + "\n\n" +
    "> Module " + moduleId + " · Chapter " + chapterId + " — " + moduleTitle + "\n\n"
  );
}

function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const positional = args.filter((a) => !a.startsWith("--"));
  if (positional.length !== 2) usage("expected a slug and a destination folder");
  const [slug, destParent] = positional;
  if (!path.isAbsolute(destParent)) usage("destination must be absolute: " + destParent);

  const srcDir = path.join(COURSES_ROOT, slug);
  const indexPath = path.join(srcDir, "index.md");
  if (!fs.existsSync(indexPath)) usage("no course at " + path.relative(ROOT, srcDir));

  const destDir = path.join(destParent, slug);
  if (fs.existsSync(destDir) && !force) {
    usage(destDir + " already exists (pass --force to overwrite)");
  }

  const index = parseIndexFrontMatter(
    splitFrontMatter(fs.readFileSync(indexPath, "utf8"), indexPath).lines
  );
  if (!Array.isArray(index.modules)) usage("index.md has no modules: block");

  const course = {
    topic: index.title,
    slug: index.course_slug || slug,
  };
  if (index.depth) course.depth = index.depth;
  if (index.created_at) course.created_at = index.created_at;
  if (index.last_updated) course.updated_at = String(index.last_updated);
  const answers = {};
  if (index.goal) answers.goal = index.goal;
  if (index.time_budget) answers.time_budget = index.time_budget;
  course.answers = answers;
  if (index.course_workload_iso) course.workload_iso = index.course_workload_iso;
  course.modules = [];

  let chapters = 0;
  let quizzes = 0;
  const missingQuizzes = [];

  for (const m of index.modules) {
    const moduleDir = m.dir || pad2(m.id) + "-" + m.slug;
    const srcModuleDir = path.join(srcDir, moduleDir);
    const destModuleDir = path.join(destDir, moduleDir);
    fs.mkdirSync(destModuleDir, { recursive: true });

    const files = fs
      .readdirSync(srcModuleDir)
      .filter((f) => /^\d\d-.+\.md$/.test(f))
      .sort();

    const outModule = { id: m.id, slug: m.slug, title: m.title };
    if (m.summary) outModule.summary = m.summary;
    outModule.learning_objectives = m.learning_objectives || [];
    outModule.chapters = [];

    for (const file of files) {
      const full = path.join(srcModuleDir, file);
      const { lines, body } = splitFrontMatter(fs.readFileSync(full, "utf8"), full);
      const fm = parseChapterFrontMatter(lines);
      const stem = file.replace(/\.md$/, "");
      const expected = pad2(fm.chapter_id) + "-" + fm.chapter_slug;
      if (stem !== expected) {
        throw new Error(full + ": front matter says " + expected + ".md");
      }

      outModule.chapters.push({
        id: fm.chapter_id,
        slug: fm.chapter_slug,
        title: fm.chapter_title,
        summary: fm.chapter_summary || "",
        key_concepts: [],
        status: "done",
      });

      fs.writeFileSync(
        path.join(destModuleDir, stem + ".md"),
        chapterHeader(fm.chapter_title, m.id, fm.chapter_id, m.title) +
          relativeChapterLinks(unwrapBody(body), slug, moduleDir)
      );
      chapters++;

      const quizSrc = path.join(DATA_QUIZZES, slug, moduleDir, stem + ".json");
      if (fs.existsSync(quizSrc)) {
        fs.copyFileSync(quizSrc, path.join(destModuleDir, stem + ".quiz.json"));
        quizzes++;
      } else {
        missingQuizzes.push(moduleDir + "/" + stem);
      }
    }
    course.modules.push(outModule);
  }

  fs.writeFileSync(path.join(destDir, "course.json"), JSON.stringify(course, null, 2) + "\n");

  console.log("");
  console.log("Exported course: " + slug);
  console.log("  dest:     " + destDir);
  console.log("  chapters: " + chapters);
  console.log("  quizzes:  " + quizzes);
  if (missingQuizzes.length) {
    console.log("  no quiz:  " + missingQuizzes.length);
    for (const q of missingQuizzes) console.log("    - " + q);
  }
}

main();

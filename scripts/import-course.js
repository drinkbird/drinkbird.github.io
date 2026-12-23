#!/usr/bin/env node
// Import a course produced by an external authoring tool into this Jekyll
// blog. The source is a course directory shaped as:
//
//   <source>/course.json
//   <source>/<NN>-<module-slug>/<NN>-<chapter-slug>.md
//   <source>/<NN>-<module-slug>/<NN>-<chapter-slug>.quiz.json
//
// course.json is read for metadata only - it is NOT copied into the blog.
// Course / module / chapter metadata is materialised onto Jekyll front matter
// so the blog has no JSON intermediate. Chapter md carries only chapter-
// unique data; everything shared at course or module level lives on the
// course's index.md, and everything derivable from page.path is derived at
// render time via _includes/course-page-context.html.
//
//   index.md (course-level):  layout, course_slug, permalink, title, image,
//                             description, last_updated, depth, goal,
//                             time_budget, course_workload_iso (optional, ISO
//                             8601, used by schema.org Course rich result),
//                             created_at, producer (optional),
//                             modules: [ {id, slug, dir, title, summary,
//                             learning_objectives} ]
//   chapter md (lean):        chapter_id, chapter_slug, chapter_title,
//                             chapter_summary
//   chapter quiz:             written straight to
//                             _data/quizzes/<slug>/<module-dir>/<chapter-filename>.json
//                             (Jekyll only loads JSON into site.data from
//                             _data/, and the chapter layout reads it as
//                             site.data.quizzes[slug][module_dir][chapter_filename])
//
// Bodies are wrapped in {% raw %}...{% endraw %} so Liquid syntax in prose
// renders literally; the wrap is skipped if the body already contains raw
// tags of its own (chapters teaching Liquid) - Liquid does not nest raw.
//
// Two modes:
//
// Default (additive, safe for a first import):
//   - chapter .md:     written only if the file does not yet exist
//   - chapter quiz:    refreshed every run
//   - index.md:        written only on first import; left alone afterwards
//
// --update (the source is the master copy and the blog is downstream; git
// history is the safety net):
//   - chapter .md:     overwritten when the generated file differs
//   - chapter quiz:    refreshed every run
//   - index.md:        the course-owned keys (title, depth, goal, time_budget,
//                      course_workload_iso, created_at, last_updated) and the
//                      modules: block are rewritten from course.json; every
//                      other key and the intro text below the front matter
//                      stay as the blog has them. last_updated comes from
//                      course.json `updated_at`, or today when that is unset
//                      and something changed.
//
// --prune removes what the source no longer has: chapter files and quizzes
// that course.json doesn't list, and anything else inside the course folder
// apart from index.md and the module folders. Without it those are listed
// as warnings.
//
// --dry-run prints the same report and writes nothing.
//
// Usage:
//   npm run import-course -- /absolute/path/to/source-course-dir
//   npm run import-course -- --update --prune /absolute/path/to/source-course-dir
//   npm run import-course -- --update --prune --dry-run /absolute/path/...

const path = require("path");
const fs = require("fs");
const { timeBudgetToIso } = require("./lib/duration");

const ROOT = path.resolve(__dirname, "..");
const COURSES_ROOT = path.join(ROOT, "_courses");
const DATA_QUIZZES = path.join(ROOT, "_data", "quizzes");

function usage(msg) {
  if (msg) console.error("Error: " + msg + "\n");
  console.error("Usage: npm run import-course -- [--update] [--prune] [--dry-run] <path-to-source-course-dir>");
  process.exit(1);
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function yamlString(s) {
  return JSON.stringify(String(s));
}

// Match the blog's typographic convention: em-dash (—) becomes a plain
// hyphen (-). Applied to chapter prose, quiz JSON, and any prose strings
// going into front matter.
function normalize(s) {
  return String(s).replace(/—/g, "-");
}

function yamlArrayLines(key, items) {
  const out = [key + ":"];
  for (const item of items) out.push("  - " + yamlString(normalize(item)));
  return out.join("\n");
}

// Lean chapter front matter: only fields that are unique to this chapter.
// Course-level + module-level metadata lives on the course's index.md
// (modules: array); everything else is derivable from page.path at render
// time via _includes/course-page-context.html.
function buildChapterFrontMatter(chapter) {
  const lines = [
    "---",
    "chapter_id: " + chapter.id,
    "chapter_slug: " + chapter.slug,
    "chapter_title: " + yamlString(normalize(chapter.title)),
  ];
  if (chapter.summary) {
    lines.push("chapter_summary: " + yamlString(normalize(chapter.summary)));
  }
  lines.push("---", "", "");
  return lines.join("\n");
}

// Strip the leading `# Chapter Title` H1 and the immediately-following
// `> Module X · Chapter Y - Module title` blockquote, both of which are now
// rendered from the layout off front matter (so the body would otherwise show
// duplicate headers). Bounded to the very start of body content (after blanks
// and an optional `{% raw %}` opener) - idempotent and safe against stray
// `# ...` or `> ...` lines later in the body (code blocks, examples).
function stripBodyHeader(body) {
  const lines = body.split("\n");
  let i = 0;
  while (i < lines.length && lines[i].trim() === "") i++;
  if (i < lines.length && /^\{%\s*raw\s*%\}\s*$/.test(lines[i])) {
    i++;
    while (i < lines.length && lines[i].trim() === "") i++;
  }
  if (i >= lines.length || !/^#\s+/.test(lines[i])) return body;
  const h1Idx = i;
  i++;
  while (i < lines.length && lines[i].trim() === "") i++;
  if (i < lines.length && /^>\s+/.test(lines[i])) {
    i++;
    if (i < lines.length && lines[i].trim() === "") i++;
  }
  return lines.slice(0, h1Idx).concat(lines.slice(i)).join("\n");
}

// Links between chapters are relative .md paths in the source, so they work
// in the authoring tool and its linter:
//   [text](04-other-chapter.md)                     same module
//   [text](../02-module/03-chapter.md#section)      another module
// In the blog they become the chapter's URL, /courses/<slug>/<module>/<chapter>/.
// Links to anything that isn't a chapter of this course are left alone.
function rewriteChapterLinks(body, course, moduleDir, chapterSet) {
  return body.replace(
    /\]\((?:\.\.\/(\d\d-[\w-]+)\/)?(\d\d-[\w-]+)\.md(#[^)\s]*)?\)/g,
    (match, otherModule, chapterStem, hash) => {
      const mdir = otherModule || moduleDir;
      if (!chapterSet.has(mdir + "/" + chapterStem)) return match;
      return "](/courses/" + course.slug + "/" + mdir + "/" + chapterStem + "/" + (hash || "") + ")";
    }
  );
}

function wrapBody(body) {
  const stripped = stripBodyHeader(body);
  const trimmed = stripped.replace(/^﻿/, "").replace(/\s+$/g, "");
  const normalized = normalize(trimmed);
  if (/\{%\s*(raw|endraw)\s*%\}/.test(normalized)) {
    return normalized + "\n";
  }
  return "{% raw %}\n" + normalized + "\n{% endraw %}\n";
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// index.md carries the full course-level metadata AND the modules: array
// (structural data that the templates iterate). On a first import it is
// generated; on subsequent imports it is left alone so hand-edits survive.
// To refresh the modules array after the source course has changed, delete index.md
// and re-run.
function buildModulesYaml(modules) {
  const lines = ["modules:"];
  for (const m of modules) {
    const moduleDir = pad2(m.id) + "-" + m.slug;
    lines.push("  - id: " + m.id);
    lines.push("    slug: " + m.slug);
    lines.push("    dir: " + moduleDir);
    lines.push("    title: " + yamlString(normalize(m.title)));
    if (m.summary) lines.push("    summary: " + yamlString(normalize(m.summary)));
    if (Array.isArray(m.learning_objectives) && m.learning_objectives.length > 0) {
      lines.push("    learning_objectives:");
      for (const lo of m.learning_objectives) {
        lines.push("      - " + yamlString(normalize(lo)));
      }
    }
  }
  return lines.join("\n");
}

function writePlaceholderIndex(destSlugDir, course) {
  const indexPath = path.join(destSlugDir, "index.md");
  if (fs.existsSync(indexPath)) return false;
  const title = course.topic || course.slug;
  const today = new Date().toISOString().slice(0, 10);
  const goal = (course.answers && course.answers.goal) || "Course overview.";
  const lines = [
    "---",
    "layout: course-index",
    "course_slug: " + course.slug,
    "permalink: /courses/" + course.slug + "/",
    "title: " + yamlString(normalize(title)),
    "image: " + course.slug + ".jpg",
    "description: " + yamlString(normalize(goal)),
    "last_updated: " + today,
  ];
  if (course.depth) lines.push("depth: " + course.depth);
  lines.push("goal: " + yamlString(normalize(goal)));
  if (course.answers && course.answers.time_budget) {
    lines.push("time_budget: " + yamlString(course.answers.time_budget));
  }
  // ISO 8601 duration for schema.org Course rich result. Prefer an explicit
  // field from the source; otherwise derive from time_budget. Falls through
  // (no line written) when neither is available.
  const workloadIso =
    course.workload_iso ||
    (course.answers && course.answers.workload_iso) ||
    (course.answers && timeBudgetToIso(course.answers.time_budget));
  if (workloadIso) {
    lines.push("course_workload_iso: " + workloadIso);
  }
  if (course.created_at) lines.push("created_at: " + course.created_at);
  lines.push(buildModulesYaml(course.modules || []));
  lines.push("---", "", goal, "");
  fs.writeFileSync(indexPath, lines.join("\n"));
  return true;
}


// Front matter keys that course.json owns. Everything else on index.md
// (layout, permalink, course_order, image, description, ...) belongs to the
// blog and is never touched after the first import.
function courseOwnedIndexKeys(course, existing) {
  const keys = [];
  if (course.topic) keys.push(["title", yamlString(normalize(course.topic))]);
  if (course.depth) keys.push(["depth", course.depth]);
  const goal = course.answers && course.answers.goal;
  if (goal) keys.push(["goal", yamlString(normalize(goal))]);
  const timeBudget = course.answers && course.answers.time_budget;
  if (timeBudget) keys.push(["time_budget", yamlString(timeBudget)]);
  const workloadIso =
    course.workload_iso ||
    (course.answers && course.answers.workload_iso) ||
    (timeBudget && timeBudgetToIso(timeBudget));
  if (workloadIso) keys.push(["course_workload_iso", workloadIso]);
  if (course.created_at) keys.push(["created_at", course.created_at]);
  if (existing.lastUpdated) keys.push(["last_updated", existing.lastUpdated]);
  return keys;
}

// Rewrites the course-owned keys and the modules: block of an existing
// index.md. Returns the new text (identical to the old one when nothing
// changed).
function updatedIndexText(text, course, lastUpdated) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m) throw new Error("index.md has no front matter");
  const lines = m[1].split("\n");
  const rest = text.slice(m[0].length);

  // Drop the old modules: block (the key and its indented lines).
  const out = [];
  let modulesAt = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^modules:\s*$/.test(lines[i])) {
      modulesAt = out.length;
      i++;
      while (i < lines.length && (/^\s/.test(lines[i]) || lines[i] === "")) i++;
      i--;
      continue;
    }
    out.push(lines[i]);
  }

  for (const [key, value] of courseOwnedIndexKeys(course, { lastUpdated })) {
    const re = new RegExp("^" + key + ":");
    const at = out.findIndex((l) => re.test(l));
    const line = key + ": " + value;
    if (at >= 0) {
      out[at] = line;
    } else {
      const insertAt = modulesAt >= 0 ? modulesAt : out.length;
      out.splice(insertAt, 0, line);
      if (modulesAt >= 0) modulesAt++;
    }
  }

  const modulesYaml = buildModulesYaml(course.modules || []);
  if (modulesAt >= 0) out.splice(modulesAt, 0, modulesYaml);
  else out.push(modulesYaml);

  return "---\n" + out.join("\n") + "\n---\n" + rest;
}

function parseArgs(argv) {
  const opts = { update: false, prune: false, dryRun: false, sourceDir: null };
  for (const a of argv) {
    if (a === "--update") opts.update = true;
    else if (a === "--prune") opts.prune = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a.startsWith("--")) usage("unknown option " + a);
    else if (opts.sourceDir) usage("expected exactly one source folder");
    else opts.sourceDir = a;
  }
  if (!opts.sourceDir) usage("expected a source folder");
  return opts;
}

function listDir(dir) {
  return fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const sourceDir = opts.sourceDir;
  if (!path.isAbsolute(sourceDir)) usage("source path must be absolute: " + sourceDir);
  if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
    usage("not a directory: " + sourceDir);
  }

  const courseJsonPath = path.join(sourceDir, "course.json");
  if (!fs.existsSync(courseJsonPath)) usage("missing course.json in " + sourceDir);
  const course = JSON.parse(fs.readFileSync(courseJsonPath, "utf8"));
  if (!course.slug) usage("course.json has no `slug`");
  if (!Array.isArray(course.modules)) usage("course.json has no `modules` array");

  const write = (file, content) => {
    if (opts.dryRun) return;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  const remove = (target) => {
    if (opts.dryRun) return;
    fs.rmSync(target, { recursive: true, force: true });
  };

  const destSlugDir = path.join(COURSES_ROOT, course.slug);
  const destQuizDir = path.join(DATA_QUIZZES, course.slug);
  const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");

  const report = { added: [], updated: [], unchanged: 0, skipped: 0, removed: [], orphans: [], missing: [] };
  const quizReport = { added: [], updated: [], unchanged: 0 };

  // What the source says should exist, so orphans can be found afterwards.
  const expectedModuleDirs = new Set();
  const expectedChapterFiles = new Set(); // "<module-dir>/<NN-slug>"

  const chapterSet = new Set();
  for (const m of course.modules) {
    for (const c of m.chapters || []) {
      chapterSet.add(pad2(m.id) + "-" + m.slug + "/" + pad2(c.id) + "-" + c.slug);
    }
  }

  for (const module_ of course.modules) {
    const moduleDir = pad2(module_.id) + "-" + module_.slug;
    expectedModuleDirs.add(moduleDir);
    const srcModuleDir = path.join(sourceDir, moduleDir);

    if (!fs.existsSync(srcModuleDir)) {
      report.missing.push("module dir " + moduleDir);
      continue;
    }

    for (const chapter of module_.chapters || []) {
      const chapterFilename = pad2(chapter.id) + "-" + chapter.slug;
      expectedChapterFiles.add(moduleDir + "/" + chapterFilename);
      const srcMd = path.join(srcModuleDir, chapterFilename + ".md");
      const srcQuiz = path.join(srcModuleDir, chapterFilename + ".quiz.json");
      const destMd = path.join(destSlugDir, moduleDir, chapterFilename + ".md");
      const destQuiz = path.join(destQuizDir, moduleDir, chapterFilename + ".json");

      if (!fs.existsSync(srcMd)) {
        report.missing.push(moduleDir + "/" + chapterFilename + ".md");
        continue;
      }

      const source = rewriteChapterLinks(fs.readFileSync(srcMd, "utf8"), course, moduleDir, chapterSet);
      const generated = buildChapterFrontMatter(chapter) + wrapBody(source);
      if (!fs.existsSync(destMd)) {
        write(destMd, generated);
        report.added.push(rel(destMd));
      } else if (!opts.update) {
        report.skipped++;
      } else if (fs.readFileSync(destMd, "utf8") !== generated) {
        write(destMd, generated);
        report.updated.push(rel(destMd));
      } else {
        report.unchanged++;
      }

      if (fs.existsSync(srcQuiz)) {
        const quizText = fs.readFileSync(srcQuiz, "utf8");
        JSON.parse(quizText); // validate
        const quizOut = normalize(quizText);
        if (!fs.existsSync(destQuiz)) {
          write(destQuiz, quizOut);
          quizReport.added.push(rel(destQuiz));
        } else if (fs.readFileSync(destQuiz, "utf8") !== quizOut) {
          write(destQuiz, quizOut);
          quizReport.updated.push(rel(destQuiz));
        } else {
          quizReport.unchanged++;
        }
      }
    }
  }

  // Orphans: anything in the course folder or its quiz folder that the
  // source doesn't account for.
  for (const entry of listDir(destSlugDir)) {
    const full = path.join(destSlugDir, entry);
    if (entry === "index.md") continue;
    if (!expectedModuleDirs.has(entry)) {
      report.orphans.push(rel(full) + (fs.statSync(full).isDirectory() ? "/" : ""));
      continue;
    }
    for (const file of listDir(full)) {
      const stem = file.replace(/\.md$/, "");
      if (file.endsWith(".md") && expectedChapterFiles.has(entry + "/" + stem)) continue;
      report.orphans.push(rel(path.join(full, file)));
    }
  }
  for (const entry of listDir(destQuizDir)) {
    const full = path.join(destQuizDir, entry);
    if (!expectedModuleDirs.has(entry)) {
      report.orphans.push(rel(full) + "/");
      continue;
    }
    for (const file of listDir(full)) {
      const stem = file.replace(/\.json$/, "");
      if (file.endsWith(".json") && expectedChapterFiles.has(entry + "/" + stem)) continue;
      report.orphans.push(rel(path.join(full, file)));
    }
  }
  if (opts.prune) {
    for (const o of report.orphans) remove(path.join(ROOT, o));
    report.removed = report.orphans;
    report.orphans = [];
  }

  // index.md
  const indexPath = path.join(destSlugDir, "index.md");
  let indexStatus;
  if (!fs.existsSync(indexPath)) {
    if (!opts.dryRun) {
      fs.mkdirSync(destSlugDir, { recursive: true });
      writePlaceholderIndex(destSlugDir, course);
    }
    indexStatus = "created (placeholder)";
  } else if (!opts.update) {
    indexStatus = "left untouched";
  } else {
    const before = fs.readFileSync(indexPath, "utf8");
    const changed =
      report.added.length + report.updated.length + report.removed.length +
      quizReport.added.length + quizReport.updated.length > 0;
    const existingDate = (/^last_updated:\s*(\S+)/m.exec(before) || [])[1];
    const today = new Date().toISOString().slice(0, 10);
    const lastUpdated = course.updated_at
      ? String(course.updated_at).slice(0, 10)
      : changed ? today : existingDate;
    const after = updatedIndexText(before, course, lastUpdated);
    if (after !== before) {
      write(indexPath, after);
      indexStatus = "updated (course keys and modules)";
    } else {
      indexStatus = "unchanged";
    }
  }

  const list = (items) => items.forEach((x) => console.log("    - " + x));
  console.log("");
  console.log((opts.dryRun ? "[dry run] " : "") + "Imported course: " + course.slug);
  console.log("  dest:     " + rel(destSlugDir));
  console.log(
    "  chapters: " + report.added.length + " added, " + report.updated.length + " updated, " +
      (opts.update ? report.unchanged + " unchanged" : report.skipped + " already existed (left untouched)")
  );
  list(report.added.map((x) => "added   " + x));
  list(report.updated.map((x) => "updated " + x));
  console.log(
    "  quizzes:  " + quizReport.added.length + " added, " + quizReport.updated.length + " updated, " +
      quizReport.unchanged + " unchanged"
  );
  list(quizReport.added.map((x) => "added   " + x));
  list(quizReport.updated.map((x) => "updated " + x));
  console.log("  index.md: " + indexStatus);
  if (report.removed.length) {
    console.log("  removed:  " + report.removed.length);
    list(report.removed);
  }
  if (report.orphans.length) {
    console.log("  orphans:  " + report.orphans.length + " (not in the source; pass --prune to remove)");
    list(report.orphans);
  }
  if (report.missing.length) {
    console.log("  missing:  " + report.missing.length + " (listed in course.json but not in source)");
    list(report.missing);
  }
}

main();

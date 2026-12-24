// Run with node --test tests/search-in-go.test.mjs after pnpm build.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const html = readFileSync(".next/server/app/blog/search-in-go.html", "utf8");
const article = html.match(/<article\b[\s\S]*?<\/article>/)?.[0] ?? "";

test("BM25 fractions and IDF render as accessible equations", () => {
  assert.ok((article.match(/<math\b/g) ?? []).length >= 3);
  assert.match(article, /\\operatorname\{IDF\}.*?\\ln\\left\(1\+\\frac/);
  assert.doesNotMatch(article, /──────/);
});
test("technical article has working section links and collapsible code", () => {
  assert.doesNotMatch(article, /Table of contents|On this page/);
  const headings = article.match(/<h[2-6] id="section-[^"]+"/g) ?? [];
  assert.ok(headings.length >= 3);
  assert.equal(
    (article.match(/aria-label="Copy section link"/g) ?? []).length,
    headings.length,
  );
  assert.match(article, /<h2\b/);
  assert.match(article, /<details><summary[^>]*>Full code/);
  assert.match(article, /Copy code/);
});

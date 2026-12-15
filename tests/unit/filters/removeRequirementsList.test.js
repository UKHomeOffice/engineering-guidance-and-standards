import test from "node:test";
import assert from "node:assert/strict";

import removeRequirementsList, { splitStandardContent } from "../../../lib/filters/removeRequirementsList.js";

test("removes the requirement links but keeps requirement content", () => {
  const html = `
    <h2>Requirement(s)</h2>
    <ul><li><a href="#r1">A requirement</a></li></ul>
    <h3 id="r1">A requirement</h3>
    <p>Requirement details.</p>
    <ul><li>Detailed criterion</li></ul>
  `;

  const result = removeRequirementsList(html);

  assert.match(result, /<h2>Requirement\(s\)<\/h2>/);
  assert.doesNotMatch(result, /href="#r1"/);
  assert.match(result, /<h3 id="r1">A requirement<\/h3>/);
  assert.match(result, /<li>Detailed criterion<\/li>/);
});

test("leaves content unchanged when there is no requirement list", () => {
  const html = "<h2>Overview</h2><ul><li>Keep this list</li></ul>";

  assert.equal(removeRequirementsList(html), html);
});

test("places mobile navigation after the introduction and before the requirements", () => {
  const html = '<p>Introduction</p><h2>Requirements</h2><ul><li><a href="#r1">First</a></li></ul><h3 id="r1">First</h3>';
  const result = removeRequirementsList(html, '<nav aria-label="Requirements">Menu</nav>');

  assert.match(result, /<p>Introduction<\/p><nav aria-label="Requirements">Menu<\/nav><h2>Requirements<\/h2>/);
  assert.match(result, /<h3 id="r1">First<\/h3>/);
});

test("splits the introduction from the requirement details without losing content", () => {
  const html = '<p>Introduction <a href="/info">info</a></p><h2>Requirements</h2><ul><li><a href="#r1">First</a></li></ul><h3 id="r1">First</h3>';
  const parts = splitStandardContent(html);

  assert.equal(parts.hasRequirements, true);
  assert.match(parts.introduction, /<a href="\/info">info<\/a>/);
  assert.match(parts.requirements, /<h2>Requirements<\/h2>/);
  assert.match(parts.requirements, /<h3 id="r1">First<\/h3>/);
  assert.doesNotMatch(parts.requirements, /href="#r1"/);
});

test("preserves the whole article when the requirements list is absent", () => {
  const html = "<p>Introduction</p><h2>Requirements</h2><p>Details</p>";
  assert.deepEqual(splitStandardContent(html), { introduction: html, requirements: "", hasRequirements: false });
});

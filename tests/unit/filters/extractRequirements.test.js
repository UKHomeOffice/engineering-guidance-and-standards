import test from "node:test";
import assert from "node:assert/strict";

import extractRequirements from "../../../lib/filters/extractRequirements.js";

test("extracts requirement links from headings without a Markdown menu", () => {
  const html = `
    <h2>Requirements</h2>
    <h3 id="r1">A requirement</h3>
    <p>Requirement description.</p>
    <h3 id="r2">Another requirement</h3>
    <p>Another description.</p>
  `;

  assert.deepEqual(extractRequirements(html), [
    { title: "A requirement", id: "#r1" },
    { title: "Another requirement", id: "#r2" }
  ]);
});

test("matches requirement heading case-insensitively", () => {
  const html = `
    <h2>requirement details</h2>
    <h3 id="req-1">First</h3>
    <p>Description.</p>
  `;

  assert.deepEqual(extractRequirements(html), [
    { title: "First", id: "#req-1" }
  ]);
});

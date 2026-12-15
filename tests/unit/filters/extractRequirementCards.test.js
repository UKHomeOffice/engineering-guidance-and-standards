import test from "node:test";
import assert from "node:assert/strict";

import extractRequirementCards from "../../../lib/filters/extractRequirementCards.js";

test("extracts requirement cards and menu links from requirement headings", () => {
  const html = `
    <p>Standard introduction.</p>
    <h2 id="requirements">Requirements</h2>
    <h3 id="first" data-requirement-id="G">First requirement</h3>
    <p>First description with <a href="/guidance/">supporting guidance</a>.</p>
    <h4 id="additional-detail">Additional detail</h4>
    <p>Additional supporting information.</p>
    <h3 id="second" data-requirement-id="B">Second requirement</h3>
    <p>Second description.</p>
    <hr>
  `;

  const result = extractRequirementCards(html, "SEGAS-00008");

  assert.equal(result.headingId, "requirements");
  assert.equal(result.requirements.length, 2);
  assert.deepEqual(result.requirements.map(({ requirementId, title, sectionId, menuHref }) => ({
    requirementId,
    title,
    sectionId,
    menuHref
  })), [
    { requirementId: "S-008-G", title: "First requirement", sectionId: "first", menuHref: "#first" },
    { requirementId: "S-008-B", title: "Second requirement", sectionId: "second", menuHref: "#second" }
  ]);
  assert.match(result.requirements[0].description, /First description with <a href="\/guidance\/">supporting guidance<\/a>/);
  assert.match(result.requirements[0].description, /Additional supporting information/);
  assert.match(result.requirements[0].description, /<h4 id="additional-detail">Additional detail<\/h4>/);
  assert.doesNotMatch(result.before, /<ul>/);
});

test("generates menu links from requirement heading IDs instead of Markdown links", () => {
  const html = `
    <h2>Requirement</h2>
    <ul><li><a href="#system%2C-component">System, component</a></li></ul>
    <h3 id="system-component" data-requirement-id="A">System, component</h3>
    <p>Description.</p>
    <hr>
  `;

  const result = extractRequirementCards(html, "SEGAS-00001");

  assert.equal(result.requirements[0].sectionId, "system-component");
  assert.equal(result.requirements[0].menuHref, "#system-component");
  assert.equal(result.requirements[0].requirementId, "S-001-A");
  assert.equal(result.requirements[0].description, "<p>Description.</p>");
});

test("preserves content after the requirements for rendering after the cards", () => {
  const html = `
    <h2>Requirements</h2>
    <h3 id="first" data-requirement-id="A">First requirement</h3>
    <p>Description.</p>
    <hr>
    <h2 id="template">Template</h2>
    <p>Use the <a href="/template/">standard template</a>.</p>
    <hr>
  `;

  const result = extractRequirementCards(html, "SEGAS-00008");

  assert.match(result.after, /^<hr>/);
  assert.match(result.after, /<h2 id="template">Template<\/h2>/);
  assert.match(result.after, /<a href="\/template\/">standard template<\/a>/);
});

test("requires every requirement heading to have an ID", () => {
  const html = `
    <h2>Requirements</h2>
    <h3 id="second">Second requirement</h3>
    <p>Description.</p>
  `;

  assert.throws(() => extractRequirementCards(html, "SEGAS-00008"), /needs a data-requirement-id attribute/);
});

test("validates the standard ID range for three-digit requirement IDs", () => {
  const html = `
    <h2>Requirements</h2>
    <h3 id="first" data-requirement-id="A">First requirement</h3>
    <p>Description.</p>
  `;

  assert.equal(extractRequirementCards(html, "SEGAS-00999").requirements[0].requirementId, "S-999-A");
  assert.throws(() => extractRequirementCards(html, "SEGAS-01000"), /range SEGAS-00000 to SEGAS-00999/);
  assert.throws(() => extractRequirementCards(html, "S-008"), /range SEGAS-00000 to SEGAS-00999/);
});

test("rejects invalid and duplicate requirement letters", () => {
  const invalidLetter = `
    <h2>Requirements</h2>
    <h3 id="first" data-requirement-id="1">First requirement</h3>
    <p>Description.</p>
    <hr>
  `;
  assert.throws(() => extractRequirementCards(invalidLetter, "SEGAS-00008"), /single uppercase letter from A to Z/);

  const duplicateNumber = `
    <h2>Requirements</h2>
    <h3 id="first" data-requirement-id="A">First requirement</h3>
    <p>Description.</p>
    <h3 id="second" data-requirement-id="A">Second requirement</h3>
    <p>Description.</p>
    <hr>
  `;
  assert.throws(() => extractRequirementCards(duplicateNumber, "SEGAS-00008"), /must be unique/);
});

import test from "node:test";
import assert from "node:assert/strict";

import extractRequirementCards from "../../../lib/filters/extractRequirementCards.js";

test("extracts requirement cards and menu links from requirement headings", () => {
  const html = `
    <p>Standard introduction.</p>
    <h2>Requirements</h2>
    <h3 id="first" data-requirement-id="R007">First requirement</h3>
    <p>First description with <a href="/guidance/">supporting guidance</a>.</p>
    <h4 id="additional-detail">Additional detail</h4>
    <p>Additional supporting information.</p>
    <h3 id="second" data-requirement-id="R002">Second requirement</h3>
    <p>Second description.</p>
    <hr>
  `;

  const result = extractRequirementCards(html, "SEGAS-00008");

  assert.equal(result.requirements.length, 2);
  assert.deepEqual(result.requirements.map(({ requirementId, title, sectionId, menuHref }) => ({
    requirementId,
    title,
    sectionId,
    menuHref
  })), [
    { requirementId: "SEGAS-00008-R007", title: "First requirement", sectionId: "first", menuHref: "#first" },
    { requirementId: "SEGAS-00008-R002", title: "Second requirement", sectionId: "second", menuHref: "#second" }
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
    <h3 id="system-component">System, component</h3>
    <p>Description.</p>
    <hr>
  `;

  const result = extractRequirementCards(html, "SEGAS-00013");

  assert.equal(result.requirements[0].sectionId, "system-component");
  assert.equal(result.requirements[0].menuHref, "#system-component");
  assert.equal(result.requirements[0].description, "<p>Description.</p>");
});

test("generates unused numbers when an explicit number conflicts with heading order", () => {
  const html = `
    <h2>Requirements</h2>
    <h3 id="first" data-requirement-id="R002">First requirement</h3>
    <p>Description.</p>
    <h3 id="second">Second requirement</h3>
    <p>Description.</p>
  `;

  const result = extractRequirementCards(html, "SEGAS-00008");

  assert.deepEqual(result.requirements.map(({ requirementId }) => requirementId), [
    "SEGAS-00008-R002",
    "SEGAS-00008-R003"
  ]);
});

test("rejects invalid and duplicate requirement numbers", () => {
  const invalidNumber = `
    <h2>Requirements</h2>
    <h3 id="first" data-requirement-id="R1">First requirement</h3>
    <p>Description.</p>
    <hr>
  `;
  assert.throws(() => extractRequirementCards(invalidNumber, "SEGAS-00008"), /must be in R001 format/);

  const duplicateNumber = `
    <h2>Requirements</h2>
    <h3 id="first" data-requirement-id="R001">First requirement</h3>
    <p>Description.</p>
    <h3 id="second" data-requirement-id="R001">Second requirement</h3>
    <p>Description.</p>
    <hr>
  `;
  assert.throws(() => extractRequirementCards(duplicateNumber, "SEGAS-00008"), /must be unique/);
});

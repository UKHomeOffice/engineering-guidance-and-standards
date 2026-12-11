import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { nextReviewDate, optionalStandardField, standardVersion } from "../../lib/standard-metadata.js";
import { checkNewStandardMetadata } from "../../scripts/check-new-standard-metadata.mjs";
import { calculateAgeDays } from "../../scripts/content-review/helpers.js";

async function repository(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "standard-metadata-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  git("init");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  git("config", "commit.gpgsign", "false");
  await fs.mkdir(path.join(dir, "docs/standards"), { recursive: true });
  return { dir, git };
}

test("review date uses 730 days and agrees with the scanner at the boundary", () => {
  assert.equal(nextReviewDate(new Date("2024-02-29T00:00:00Z")), "2026-02-28");
  assert.equal(nextReviewDate(new Date("2023-03-01T00:00:00Z")), "2025-02-28");
  assert.equal(calculateAgeDays("2024-02-29", new Date("2026-02-27T23:59:59Z")), 729);
  assert.equal(calculateAgeDays("2024-02-29", new Date("2026-02-28T00:00:00Z")), 730);
  assert.throws(() => nextReviewDate(new Date("invalid")), /invalid last-updated date/);
  assert.equal(optionalStandardField(undefined, "owner", "standard.md"), null);
  assert.equal(optionalStandardField(" Team ", "owner", "standard.md"), "Team");
  assert.throws(() => optionalStandardField(42, "owner", "standard.md"), /owner must be/);
});

test("version identifies the last source change, including renames, not a later unrelated commit", async t => {
  const { dir, git } = await repository(t);
  await fs.writeFile(path.join(dir, "docs/standards/old.md"), "content\n");
  git("add", ".");
  git("commit", "-m", "add standard");
  git("mv", "docs/standards/old.md", "docs/standards/new name.md");
  git("commit", "-m", "rename standard");
  const expected = git("rev-parse", "HEAD");
  await fs.writeFile(path.join(dir, "unrelated.txt"), "unrelated\n");
  git("add", ".");
  git("commit", "-m", "unrelated change");
  assert.deepEqual(standardVersion("docs/standards/new name.md", "https://example.test/repo", { cwd: dir, ci: true }), {
    hash: expected,
    url: `https://example.test/repo/blob/${expected}/docs/standards/new%20name.md`
  });
  await fs.appendFile(path.join(dir, "docs/standards/new name.md"), "uncommitted\n");
  assert.throws(() => standardVersion("docs/standards/new name.md", "https://example.test/repo", { cwd: dir, ci: true }), /uncommitted/);
  assert.throws(() => standardVersion("docs/standards/missing.md", "https://example.test/repo", { cwd: dir, ci: true }), /no commit found/);
});

test("version rejects shallow Git history rather than reporting its boundary", async t => {
  const { dir, git } = await repository(t);
  await fs.writeFile(path.join(dir, "docs/standards/example.md"), "content\n");
  git("add", ".");
  git("commit", "-m", "add standard");
  const shallow = path.join(dir, "shallow");
  execFileSync("git", ["clone", "--depth=1", pathToFileURL(dir).href, shallow], { stdio: "pipe" });
  assert.throws(() => standardVersion("docs/standards/example.md", "https://example.test/repo", { cwd: shallow, ci: true }), /shallow/);
});

test("new standards require metadata, while existing and renamed standards do not", async t => {
  const { dir, git } = await repository(t);
  await fs.writeFile(path.join(dir, "docs/standards/existing.md"), "---\ntitle: Existing\n---\ncontent\n");
  git("add", ".");
  git("commit", "-m", "base");
  const base = git("rev-parse", "HEAD");
  git("mv", "docs/standards/existing.md", "docs/standards/renamed.md");
  await fs.writeFile(path.join(dir, "docs/standards/new.md"), "---\ntitle: New\nowner: Team\naccountableRole: ''\ngovernanceGroup: Not yet assigned\n---\ncontent\n");
  await fs.writeFile(path.join(dir, "docs/standards/standard.template.md"), "---\ntitle: Template\n---\n");
  git("add", ".");
  git("commit", "-m", "add and rename");
  assert.deepEqual(await checkNewStandardMetadata(base, { cwd: dir }), [
    "docs/standards/new.md: accountableRole must have an assigned value",
    "docs/standards/new.md: governanceGroup must have an assigned value"
  ]);
  await fs.writeFile(path.join(dir, "docs/standards/new.md"), "---\nowner: Team\naccountableRole: Director\ngovernanceGroup: Board\n---\ncontent\n");
  git("add", ".");
  git("commit", "-m", "assign metadata");
  assert.deepEqual(await checkNewStandardMetadata(base, { cwd: dir }), []);
});

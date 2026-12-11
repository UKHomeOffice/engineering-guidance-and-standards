import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";

const requiredFields = ["owner", "accountableRole", "governanceGroup"];

export async function checkNewStandardMetadata(base, { cwd = process.cwd() } = {}) {
  if (!/^[0-9a-f]{40,64}$/i.test(base)) throw new Error("A full base commit hash is required");
  const files = execFileSync("git", [
    "diff", "--name-only", "-z", "--diff-filter=A", "--find-renames", base, "HEAD", "--", "docs/standards/"
  ], { cwd, encoding: "utf8" }).split("\0").filter(file =>
    /^docs\/standards\/[^/]+\.md$/.test(file) && !file.endsWith(".template.md")
  );
  const errors = [];
  for (const file of files) {
    const metadata = matter(await readFile(path.join(cwd, file), "utf8")).data;
    for (const field of requiredFields) {
      const value = metadata[field];
      if (typeof value !== "string" || !value.trim() || /^(not yet assigned|unknown|tbd)$/i.test(value.trim())) {
        errors.push(`${file}: ${field} must have an assigned value`);
      }
    }
  }
  return errors;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    const errors = await checkNewStandardMetadata(process.argv[2] ?? "");
    if (errors.length) {
      console.error(errors.join("\n"));
      process.exitCode = 1;
    } else {
      console.log("New standards have the required ownership and governance metadata.");
    }
  } catch (error) {
    console.error(`Unable to check new standard metadata: ${error.message}`);
    process.exitCode = 1;
  }
}

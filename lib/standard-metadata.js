import { execFileSync } from "node:child_process";
import { DateTime } from "luxon";

export const DEFAULT_REVIEW_WINDOW_DAYS = 730;

export function nextReviewDate(date) {
  const reviewed = DateTime.fromJSDate(date, { zone: "utc" });
  if (!reviewed.isValid) throw new Error("Standard has an invalid last-updated date");
  return reviewed.plus({ days: DEFAULT_REVIEW_WINDOW_DAYS }).toISODate();
}

export function optionalStandardField(value, field, filePath) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${filePath}: ${field} must be a non-empty string`);
  }
  return value.trim();
}

export function standardVersion(filePath, repositoryUrl, { cwd = process.cwd(), ci = !!process.env.CI } = {}) {
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  try {
    if (git("rev-parse", "--is-shallow-repository") !== "false") {
      throw new Error("Git history is shallow");
    }
    if (git("status", "--porcelain=v1", "--", filePath)) {
      throw new Error("source file has uncommitted changes or is untracked");
    }
    const hash = git("log", "-1", "--format=%H", "--follow", "HEAD", "--", filePath);
    if (!hash) throw new Error("no commit found for source file");
    const encodedPath = filePath.replace(/^\.\//, "").split("/").map(encodeURIComponent).join("/");
    return { hash, url: `${repositoryUrl}/blob/${hash}/${encodedPath}` };
  } catch (error) {
    const message = `Unable to determine version for ${filePath}: ${error.message}`;
    if (ci) throw new Error(message, { cause: error });
    console.warn(message);
    return null;
  }
}

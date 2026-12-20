import { test, expect } from '@playwright/test';
import { testing_params } from '../support/testing_params';
import { Validator } from '@cfworker/json-schema';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import matter from 'gray-matter';
import { DateTime } from 'luxon';

test.describe("JSON exports validate against their schemas", () => {
    test("standards.json is valid", async ({ page }) => {
        let urlToRun = testing_params.TEST_ROOT_URL;
        if(!testing_params.TEST_ROOT_URL.startsWith('http')) {
            urlToRun = `http://${testing_params.TEST_ROOT_URL}`;
        } 
        const schemaUri = `${urlToRun}/standards.schema.json`;

        const schemaResponse = await page.request.get(schemaUri);
        const schema = await schemaResponse.json();
        const validator = new Validator(schema);

        const jsonResponse = await page.request.get(`${urlToRun}/standards.json`);
        const json = await jsonResponse.json();

        const result = validator.validate(json);

        if (result.errors.length > 0) {
            const tableData = result.errors.map(error => ({
                "Schema Location": error.keywordLocation,
                "Instance Location": error.instanceLocation,
                "Error": error.error,
            }));

            console.table(tableData);
        }

        expect(result.valid, "standards.json does not conform to standards.schema.json").toBe(true);
    });

    test("standard metadata is consistent across the page and exports", async ({ page }) => {
        const root = testing_params.TEST_ROOT_URL.startsWith('http') ? testing_params.TEST_ROOT_URL : `http://${testing_params.TEST_ROOT_URL}`;
        const json = await (await page.request.get(`${root}/standards.json`)).json();
        const standard = json.standards.find(item => item.id === "SEGAS-00008");
        const source = matter(readFileSync("docs/standards/accessibility.md", "utf8")).data;
        const hash = execFileSync("git", ["log", "-1", "--format=%H", "--follow", "HEAD", "--", "docs/standards/accessibility.md"], { encoding: "utf8" }).trim();
        const dirty = execFileSync("git", ["status", "--porcelain=v1", "--", "docs/standards/accessibility.md"], { encoding: "utf8" }).trim();
        expect(standard.owner).toBe(source.owner ?? null);
        expect(standard.accountableRole).toBe(source.accountableRole ?? null);
        expect(standard.governanceGroup).toBe(source.governanceGroup ?? null);
        const due = DateTime.fromJSDate(source.date, { zone: "utc" }).plus({ days: 730 });
        expect(standard.nextReviewDate).toBe(due.toISODate());
        expect(standard.version).toBe(dirty ? null : hash);
        if (dirty) expect(standard.versionUrl).toBeNull();
        else expect(standard.versionUrl).toContain(`/blob/${hash}/docs/standards/accessibility.md`);

        await page.goto(`${root}/standards/accessibility/`);
        const metadata = page.locator(".govuk-summary-list");
        const lastUpdated = DateTime.fromJSDate(source.date).toFormat("d MMMM yyyy");
        const lastUpdatedRow = metadata.locator(".govuk-summary-list__row").filter({ hasText: "Last updated" });
        await expect(lastUpdatedRow).toContainText(lastUpdated);
        await expect(page.getByText("Last updated", { exact: true })).toHaveCount(1);
        const topics = metadata.locator(".govuk-summary-list__row").filter({ hasText: "Topics" });
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveClass(/govuk-tag/);
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveAttribute("href", "/tags/accessibility/");
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveCSS("background-color", "rgb(210, 226, 241)");
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveCSS("white-space", "nowrap");
        await expect(metadata).toContainText(source.owner ?? "Not yet assigned");
        await expect(metadata).toContainText(source.accountableRole ?? "Not yet assigned");
        await expect(metadata).toContainText(source.governanceGroup ?? "Not yet assigned");
        await expect(metadata).toContainText(due.toFormat("d MMMM yyyy"));
        const permalink = page.locator(".version-permalink");
        if (dirty) {
            await expect(metadata).toContainText("Unavailable");
            await expect(permalink).toHaveCount(0);
        } else {
            const versionLink = metadata.getByRole("link", { name: `${hash.slice(0, 12)} (opens in a new tab)`, exact: true });
            await expect(versionLink).toHaveAttribute("href", standard.versionUrl);
            await expect(versionLink).toHaveAttribute("target", "_blank");
            await expect(versionLink).toHaveAttribute("rel", "noopener");
            await expect(permalink).toHaveAttribute("href", standard.versionUrl);
        }

        const csv = await (await page.request.get(`${root}/standards.csv`)).text();
        const row = csv.split("\n").find(line => line.startsWith("SEGAS-00008,"));
        expect(row).toContain(`,${due.toISODate()},${standard.version ?? ""},${standard.versionUrl ?? ""}`);

        await page.goto(`${root}/standards/writing-a-standard/`);
        await expect(page.locator(".govuk-summary-list__key").getByText("Topics", { exact: true })).toHaveCount(0);
        const unassignedVersion = json.standards.find(item => item.id === "SEGAS-00001");
        if (!unassignedVersion.version) await expect(page.locator(".version-permalink")).toHaveCount(0);

        await page.goto(`${root}/principles/keep-it-simple/`);
        await expect(page.locator(".govuk-summary-list")).toHaveCount(0);
        await expect(page.getByText(/Last updated:/)).toBeVisible();
        await expect(page.locator(".version-permalink")).toBeVisible();
    });

    test("standard summary appears in the sidebar above the standards menu", async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(`${testing_params.TEST_ROOT_URL}/standards/accessibility/`);
        const sidebar = page.locator(".govuk-grid-column-one-third-from-desktop");
        const metadataHeading = sidebar.getByRole("heading", { name: "About this standard", level: 2 });
        const summary = sidebar.locator(".govuk-summary-list");
        const menu = sidebar.locator("nav[aria-labelledby='sub-navigation-heading-standards']");
        await expect(metadataHeading).toBeVisible();
        await expect(metadataHeading.locator("+ .govuk-summary-list")).toHaveCount(1);
        await expect(summary).toBeVisible();
        await expect(menu).toBeVisible();
        const summaryBox = await summary.boundingBox();
        const menuBox = await menu.boundingBox();
        const headingBox = await page.locator("h1").boundingBox();
        expect(summaryBox.x).toBeGreaterThan(headingBox.x + headingBox.width);
        expect(summaryBox.y + summaryBox.height).toBeLessThanOrEqual(menuBox.y);
    });

    test("long topic tags stay on one line without overflowing a narrow page", async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 });
        await page.goto(`${testing_params.TEST_ROOT_URL}/standards/use-ai/`);
        await expect(page.getByRole("heading", { name: "About this standard", level: 2 })).toBeVisible();
        const tag = page.getByRole("link", { name: "Developed with assistance from Copilot", exact: true });
        await expect(tag).toHaveCSS("white-space", "nowrap");
        await expect(tag).toHaveCSS("max-width", "none");
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        await tag.focus();
        await expect(tag).toBeFocused();
    });
});

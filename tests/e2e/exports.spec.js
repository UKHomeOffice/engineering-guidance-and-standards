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
        const metadata = page.locator(".app-standard-desktop-sidebar .govuk-summary-list");
        const lastUpdated = DateTime.fromJSDate(source.date).toFormat("d MMMM yyyy");
        const lastUpdatedRow = metadata.locator(".govuk-summary-list__row").filter({ hasText: "Last updated" });
        await expect(lastUpdatedRow).toContainText(lastUpdated);
        await expect(metadata.getByText("Last updated", { exact: true })).toHaveCount(1);
        const topics = metadata.locator(".govuk-summary-list__row").filter({ hasText: "Topics" });
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveClass(/govuk-tag/);
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveAttribute("href", "/tags/accessibility/");
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveCSS("background-color", "rgb(210, 226, 241)");
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveCSS("white-space", "nowrap");
        const summaryFontSize = await metadata.evaluate(element => getComputedStyle(element).fontSize);
        await expect(topics.getByRole("link", { name: "Accessibility", exact: true })).toHaveCSS("font-size", summaryFontSize);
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

    test("complete standard sidebar sticks after scrolling and stops before the footer", async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(`${testing_params.TEST_ROOT_URL}/standards/developer-testing/`);
        const sidebar = page.locator(".app-standard-desktop-sidebar .app-standard-sidebar");
        const summary = sidebar.locator(".govuk-summary-list");
        const menu = sidebar.locator("nav[aria-labelledby='sub-navigation-heading-requirements']");
        const relatedLink = sidebar.getByRole("link", { name: "Write maintainable, reusable and evolutionary code", exact: true });
        await expect(summary).toBeVisible();
        await expect(menu).toBeVisible();
        await expect(page.locator("nav[aria-labelledby='sub-navigation-heading-requirements-mobile']")).toBeHidden();
        await expect(sidebar).toHaveCSS("position", "sticky");
        await expect(sidebar).toHaveCSS("overflow-y", "visible");
        await expect(summary).toHaveCSS("font-size", "16px");
        await expect(menu).toHaveCSS("font-size", "16px");
        const summaryLineHeight = await summary.evaluate(element => getComputedStyle(element).lineHeight);
        await expect(summary.locator(".app-topic-tag").first()).toHaveCSS("line-height", summaryLineHeight);
        await expect(relatedLink).toHaveCSS("line-height", summaryLineHeight);
        await expect(menu.getByRole("link", { name: "You MUST test early and often", exact: true }))
            .toHaveAttribute("href", "#you-must-test-early-and-often");
        await expect(relatedLink).toBeVisible();
        await expect(sidebar.locator("nav[aria-labelledby='sub-navigation-heading-standards']")).toHaveCount(0);
        await expect(sidebar.locator("nav[aria-labelledby='sub-navigation-heading-engineering-guidance-and-standards']")).toHaveCount(0);
        await expect(page.locator("nav[aria-labelledby='sub-navigation-heading-requirements-mobile']")).toBeHidden();
        await expect(page.locator(".app-standard-content #you-must-test-early-and-often")).toBeVisible();
        const menuBox = await menu.boundingBox();
        const summaryBox = await summary.boundingBox();
        expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(summaryBox.y);
        const updatedRow = summary.locator(".govuk-summary-list__row").filter({ hasText: "Last updated" });
        const divider = sidebar.locator(".app-standard-requirements--desktop .app-standard-sidebar__divider");
        await expect(divider).toHaveCSS("border-top-color", "rgb(115, 34, 130)");
        await expect(divider).toHaveCSS("border-top-width", "2px");
        await expect(updatedRow).toHaveCSS("border-top-width", "0px");
        await expect(summary.locator(".govuk-summary-list__row").last()).toHaveCSS("border-bottom-width", "0px");
        await expect(summary.locator(".govuk-summary-list__row").nth(1)).toHaveCSS("border-bottom-width", "1px");
        const dividerBox = await divider.boundingBox();
        const updatedRowBox = await updatedRow.boundingBox();
        expect(updatedRowBox.y - (dividerBox.y + dividerBox.height)).toBe(10);
        const versionBox = await summary.locator(".govuk-summary-list__row").last().boundingBox();
        const relatedBox = await sidebar.locator(".app-standard-summary + .x-govuk-related-navigation").boundingBox();
        expect(relatedBox.y - (versionBox.y + versionBox.height)).toBe(15);
        const labelBox = await updatedRow.locator("dt").boundingBox();
        const valueBox = await updatedRow.locator("dd").boundingBox();
        expect(valueBox.y).toBe(labelBox.y);
        expect(valueBox.x).toBeGreaterThan(labelBox.x + labelBox.width);
        const headingBox = await page.locator("h1").boundingBox();
        const sidebarBox = await sidebar.boundingBox();
        expect(sidebarBox.x).toBeGreaterThan(headingBox.x + headingBox.width);
        expect(sidebarBox.y).toBeGreaterThan(15);

        await page.evaluate(() => window.scrollTo(0, 600));
        const scrolledSidebarBox = await sidebar.boundingBox();
        expect(scrolledSidebarBox.y).toBe(15);
        expect(scrolledSidebarBox.x).toBe(sidebarBox.x);

        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        const bottomSidebarBox = await sidebar.boundingBox();
        const footerBox = await page.locator(".govuk-footer").boundingBox();
        expect(bottomSidebarBox.y + bottomSidebarBox.height).toBeLessThanOrEqual(footerBox.y);
    });

    test("a sidebar taller than the viewport remains accessible before the footer", async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 600 });
        await page.goto(`${testing_params.TEST_ROOT_URL}/standards/use-ai/`);
        const sidebar = page.locator(".app-standard-desktop-sidebar .app-standard-sidebar");
        const initialBox = await sidebar.boundingBox();
        expect(initialBox.height).toBeGreaterThan(600);

        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        const sidebarBox = await sidebar.boundingBox();
        const footerBox = await page.locator(".govuk-footer").boundingBox();
        expect(sidebarBox.y + sidebarBox.height).toBeLessThanOrEqual(footerBox.y);
        await expect(sidebar.getByText("Version", { exact: true })).toBeInViewport();
    });

    test("long topic tags stay on one line without overflowing a narrow page", async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 });
        await page.goto(`${testing_params.TEST_ROOT_URL}/standards/use-ai/`);
        await expect(page.locator(".app-standard-mobile-sidebar .app-standard-sidebar")).toHaveCSS("position", "static");
        const tag = page.getByRole("link", { name: "Developed with assistance from Copilot", exact: true });
        const summaryFontSize = await page.locator(".app-standard-mobile-sidebar .app-standard-summary").evaluate(element => getComputedStyle(element).fontSize);
        await expect(tag).toHaveCSS("font-size", summaryFontSize);
        await expect(tag).toHaveCSS("white-space", "nowrap");
        await expect(tag).toHaveCSS("max-width", "none");
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        await tag.focus();
        await expect(tag).toBeFocused();
    });
});

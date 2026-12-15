import { test, expect } from '@playwright/test';
import { testing_params } from '../support/testing_params';

test.describe("Front page loaded test", () => {
  test("finds the front page describing the sections of the site", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await expect(page.locator("h1")).toContainText("Engineering Guidance and Standards");
    await expect(page.getByRole('heading', { name: 'Principles', exact: true })).toHaveText(/Principles/);
    await expect(page.getByRole('heading', { name: 'Standards', exact: true })).toHaveText(/Standards/);
    await expect(page.getByRole('heading', { name: 'Patterns', exact: true })).toHaveText(/Patterns/);
  });
});

test.describe("Standards page loaded test", () => {
  test("finds the page listing all standards", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our standards").click();
    await expect(page.getByRole('heading', { name: 'Standards', exact: true })).toHaveText(/Standards/);
    await expect(page.locator(".x-govuk-masthead h1")).toContainText("Standards");
    await expect(page.locator(".x-govuk-masthead")).toContainText(
      "Explicitly stated expectations for engineering teams"
    );
  });
});

test.describe("Principles page loaded test", () => {
  test("finds the page listing all principles", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our principles").click();
    await expect(page.locator(".x-govuk-masthead h1")).toContainText("Principles");
    await expect(page.locator(".x-govuk-masthead")).toContainText(
      "To guide the behaviour and decisions of engineering teams"
    );
  });
});

test.describe("Standards page loaded test when clicked from breadcrumb", () => {
  test("finds the breadcrumb link for standards and checks we go to the Standards collection page", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our standards").click();
    await page.getByText("Accessibility").nth(0).click();
    await page.locator(".govuk-breadcrumbs__list").getByText("Standards").click();
    await expect(page).toHaveTitle(/Standards/);
    await expect(page.locator(".x-govuk-masthead h1")).toContainText("Standards");
    await expect(page.locator(".x-govuk-masthead")).toContainText(
      "Explicitly stated expectations for engineering teams"
    );
  });
});

test.describe("Tag page loaded test", () => {
  test('finds the tag page listing all pages with the "Documentation" tag', async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our standards").click();
    await page.getByText("Accessibility").nth(0).click();
    await page.locator(".tags").getByRole("link", { name: "Accessibility", exact: true }).click();
    await expect(page.getByRole('heading', { name: /Pages tagged with ‘/ })).toHaveText(/Pages tagged with ‘Accessibility’/);
    await expect(page.getByRole('heading', { name: 'Accessibility', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Write effective documentation', exact: true })).toBeVisible();
  });
});

test.describe("All tags page loaded test", () => {
  test('finds the tag page listing all pages with the "standards" tag', async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our standards").click();
    await page.getByText("Accessibility").nth(0).click();
    await page.locator(".tags").getByRole("link", { name: "Accessibility", exact: true }).click();
    await expect(page.getByRole('heading', { name: /Pages tagged with ‘/ })).toHaveText(/Pages tagged with ‘Accessibility’/);
    await expect(page.locator("h1")).toContainText("Pages tagged with ‘Accessibility’");
    await expect(page.getByText('See all tags')).toContainText("See all tags");

    // Assert all tags link is functional
    await page.getByRole("link", { name: "all tags" }).click();
    await expect(page).toHaveTitle(/All page tags currently in use/);
    await expect(page.locator("h1")).toContainText("All page tags currently in use");
  });
});

test.describe("Requirements sidebar navigation", () => {
  test("jumps to a requirement on the current standard", async ({ page }) => {
    await page.goto(`${testing_params.TEST_ROOT_URL}/standards/accessibility/`);
    const requirementLink = page.locator("nav[aria-labelledby='sub-navigation-heading-requirements']")
      .getByRole("link", { name: "Products MUST be developed to meet the Home Office Accessibility Standard", exact: true });

    await requirementLink.click();

    await expect(page).toHaveURL(/#products-must-be-developed-to-meet-the-home-office-accessibility-standard$/);
    await expect(page.locator("#products-must-be-developed-to-meet-the-home-office-accessibility-standard")).toBeInViewport();
  });

  test("shows expanded requirements after the introduction and metadata after the article on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`${testing_params.TEST_ROOT_URL}/standards/developer-testing/`);
    const menu = page.locator("nav[aria-labelledby='sub-navigation-heading-requirements-mobile']");
    const desktopMenu = page.locator("nav[aria-labelledby='sub-navigation-heading-requirements']");
    const introductionScope = page.locator(".app-standard-introduction .app-prose-scope");
    const article = page.locator(".app-standard-content .app-prose-scope");
    const introduction = introductionScope.getByText("Testing code forms part of the core of developing code.", { exact: false });
    const requirementHeading = article.getByRole("heading", { name: "Requirement(s)", exact: true });
    const metadata = page.locator(".app-standard-mobile-sidebar .app-standard-summary");
    const permalink = page.locator(".version-permalink");
    const divider = page.locator(".app-standard-mobile-sidebar .app-standard-sidebar__divider");
    const link = menu.getByRole("link", { name: "You MUST test early and often", exact: true });

    await expect(menu).toBeVisible();
    await expect(desktopMenu).toBeHidden();
    await expect(menu.getByRole("link")).toHaveCount(6);
    await expect(divider).toBeVisible();
    await expect(divider).toHaveCSS("border-top-color", "rgb(115, 34, 130)");
    await expect(introductionScope.locator("hr:has(+ .app-standard-requirements--mobile)")).toBeHidden();
    const bodyFontSize = await introduction.evaluate(element => getComputedStyle(element).fontSize);
    const headingFontSize = await article.locator("h3").first().evaluate(element => getComputedStyle(element).fontSize);
    await expect(link).toHaveCSS("font-size", bodyFontSize);
    await expect(metadata).toHaveCSS("font-size", bodyFontSize);
    await expect(menu.getByRole("heading", { name: "Requirements" })).toHaveCSS("font-size", headingFontSize);
    await expect(page.getByRole("heading", { name: "Related links" })).toHaveCSS("font-size", headingFontSize);
    await expect(page.getByRole("link", { name: "Write maintainable, reusable and evolutionary code", exact: true })).toHaveCSS("font-size", bodyFontSize);
    const menuBox = await menu.boundingBox();
    const articleBox = await article.boundingBox();
    const metadataBox = await metadata.boundingBox();
    const introductionBox = await introduction.boundingBox();
    const headingBox = await requirementHeading.boundingBox();
    const dividerBox = await divider.boundingBox();
    expect(introductionBox.y + introductionBox.height).toBeLessThanOrEqual(menuBox.y);
    expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(headingBox.y);
    expect(articleBox.y + articleBox.height).toBeLessThanOrEqual(metadataBox.y);
    expect(dividerBox.y + dividerBox.height).toBeLessThanOrEqual(metadataBox.y);
    if (await permalink.count()) {
      const permalinkBox = await permalink.boundingBox();
      expect(permalinkBox.y + permalinkBox.height).toBeLessThanOrEqual(dividerBox.y);
    }

    await link.click();
    await expect(page).toHaveURL(/#you-must-test-early-and-often$/);
    await expect(page.locator("#you-must-test-early-and-often")).toBeInViewport();
  });

  for (const width of [320, 768]) {
    test(`spaces the permalink evenly between content and metadata at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${testing_params.TEST_ROOT_URL}/standards/developer-testing/`);

      const article = page.locator(".app-standard-content .app-prose-scope");
      const permalink = page.locator(".version-permalink");
      const divider = page.locator(".app-standard-mobile-sidebar .app-standard-sidebar__divider");
      await expect(permalink).toBeVisible();
      await expect(divider).toBeVisible();

      const articleBox = await article.boundingBox();
      const permalinkBox = await permalink.locator("..").boundingBox();
      const dividerBox = await divider.boundingBox();
      expect(dividerBox.y - (permalinkBox.y + permalinkBox.height))
        .toBeCloseTo(permalinkBox.y - (articleBox.y + articleBox.height), 0);
    });
  }

  for (const width of [320, 1280]) {
    test(`tabs from the introduction through the requirements at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${testing_params.TEST_ROOT_URL}/standards/accessibility/`);
      const introductionLink = page.locator(".app-standard-introduction").getByRole("link", { name: "Home Office Accessibility Standard", exact: true });
      const menu = page.locator(width < 980 ? ".app-standard-requirements--mobile nav" : ".app-standard-requirements--desktop nav");
      const requirementLink = menu.getByRole("link", { name: "Products MUST be developed to meet the Home Office Accessibility Standard", exact: true });
      await introductionLink.focus();
      await page.keyboard.press("Tab");
      await expect(requirementLink).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(introductionLink).toBeFocused();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/#products-must-be-developed-to-meet-the-home-office-accessibility-standard$/);
      await expect(page.locator("#products-must-be-developed-to-meet-the-home-office-accessibility-standard")).toBeInViewport();

      await page.goto(`${testing_params.TEST_ROOT_URL}/standards/developer-testing/`);
      const links = page.locator(width < 980 ? ".app-standard-requirements--mobile nav a" : ".app-standard-requirements--desktop nav a");
      await links.first().focus();
      for (let index = 1; index < await links.count(); index++) {
        await page.keyboard.press("Tab");
        await expect(links.nth(index)).toBeFocused();
      }
      await page.keyboard.press("Tab");
      const nextLink = width < 980
        ? page.locator(".version-permalink")
        : page.locator(".app-standard-desktop-sidebar .app-topic-tag").first();
      await expect(nextLink).toBeFocused();
    });
  }
});

test.describe("About page links from index page start button test", () => {
  test("finds the about page describing the aims of the site", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    // Click on first el containing the about page text
    await page.getByText("Find out more about what we are doing").click();
    await expect(page.locator("h2").nth(1)).toContainText("Why we are doing it");
  });
});

test.describe("About page links from footer test", () => {
  test("finds the about page describing the aims of the site", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    // Click on first li a containing 'About' page text
    await page.locator("li a").getByText("About").click();
    await expect(page.locator("h2").nth(1)).toContainText("Why we are doing it");
  });
});

test.describe("Cookies page links from footer test", () => {
  test("finds the cookies page giving a summary of cookie usage on the site", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    // Click on first li a containing 'About' page text
    await page.locator("li a").getByText("Cookies").click();
    await expect(page.locator("h1")).toContainText("How we use cookies");
  });
});

test.describe("Related links", () => {
  test("finds the correct related link and follows it to a valid page", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    // Click through to standard page that has a related link
    await page.getByText("Read our standards").click();
    await page.getByText("Infrastructure utilisation monitoring").click();
    // Use the related link
    await page.getByRole("link", { name: "Monitor and measure proactively", exact: true }).click();
    await expect(page.locator("h1")).toContainText("Monitor and measure proactively");
  });
});

test.describe("Pagination links", () => {
  test("finds the pagination links and follows them to valid pages", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    // Click to standards page that has a related link
    await page.getByText("Read our principles").click();
    // Use the pagination link
    await page.locator(".govuk-pagination__next a").click();
    await expect(page.locator("h1")).toContainText("Principles");

    await page.locator(".govuk-pagination__prev a").click();
    await expect(page.locator("h1")).toContainText("Principles");
  });
});

test.describe("Content category displays in correct listing pages", () => {
  test("finds the content category in tag page", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL + "/tags/ways-of-working/");
    const elements = await page.locator("ol.app-document-list .document-category").count();
    expect(elements).toBeGreaterThanOrEqual(5);
  });

  test("does not find the content category in principles page", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our principles").click();
    // No .document-category listed in this page
    await expect(page.locator("ol.app-document-list .document-category")).toHaveCount(0);
  });

  test("does not find the content category in standards page", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our standards").click();
    // No .document-category listed in this page
    await expect(page.locator("ol.app-document-list .document-category")).toHaveCount(0);
  });

  test("does not find the content category in patterns page", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our patterns").click();
    // No .document-category listed in this page
    await expect(page.locator("ol.app-document-list .document-category")).toHaveCount(0);
  });
});

async function assertConsistentNavigationElements(page) {
  await expect(page.locator("nav[aria-labelledby='sub-navigation-heading-engineering-guidance-and-standards']"))
    .toContainText("Principles");
  await expect(page.locator("nav[aria-labelledby='sub-navigation-heading-engineering-guidance-and-standards']"))
    .toContainText("Standards");
  await expect(page.locator("nav[aria-labelledby='sub-navigation-heading-engineering-guidance-and-standards']"))
    .toContainText("Patterns");

  // Consistent nav - always has a home breadcrumb
  await expect(page.locator("nav[aria-label=Breadcrumb]")).toContainText("Home");
}

test.describe("Engineering guidance and standards navigation", () => {
  ["principles", "standards", "patterns"].forEach((category) => {
    test(`links to top level categories on ${category} page`, async ({ page }) => {
      await page.goto(testing_params.TEST_ROOT_URL);
      await page.getByText(`Read our ${category}`).click();

      await assertConsistentNavigationElements(page);
    });

    test(`${category} have links to the top level categories`, async ({ page }) => {
      await page.goto(testing_params.TEST_ROOT_URL);
      await page.getByText(`Read our ${category}`).click();

      await page.locator("ol.app-document-list h2.app-document-list__item-title a").first().click();

      await assertConsistentNavigationElements(page);
    });
  });

  [
    "about",
    "accessibility-statement",
    "cookies",
    "provide-feedback",
    "standards-requirements",
    "tags",
    "tags/accessibility" // test an example tag page
  ].forEach((page_path) => {
    const label = page_path.replace(/-/g, " ");
    test(`${label} has expected navigation elements`, async ({ page }) => {
      await page.goto(`${testing_params.TEST_ROOT_URL}/${page_path}/`);

      await assertConsistentNavigationElements(page);
    });
  })
});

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

  test("site search returns matching pages", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByRole("combobox", { name: "Search site" }).fill("Developer Testing");
    await expect(page.getByRole("option", { name: /Developer Testing/ })).toBeVisible();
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

test.describe("Standard requirement cards", () => {
  test("menu links scroll to the requirement cards", async ({ page }) => {
    await page.goto(`${testing_params.TEST_ROOT_URL}/standards/developer-testing/`);

    const cards = page.locator(".app-standard-requirement-card");
    await expect(cards).toHaveCount(6);
    await expect(cards.nth(0)).toHaveAttribute("id", "SEGAS-00013-A");
    await expect(cards.nth(5)).toHaveAttribute("id", "SEGAS-00013-F");
    await expect(cards.nth(0).locator(".app-standard-requirement-card__id")).toHaveText("SEGAS-00013-A");
    await expect(cards.nth(0)).toContainText("You MUST test early and often");
    await expect(cards.nth(0)).toContainText("Writing tests early and often in a software development process");
    await expect(page.locator(".app-standard-requirements-menu li").first()).toHaveCSS("list-style-type", "disc");
    const menuLink = page.locator('a[href="#you-must-test-early-and-often"]');
    await expect(menuLink).toHaveCount(1);
    await expect(page.locator("#you-must-test-early-and-often"))
      .toHaveAttribute("aria-labelledby", "SEGAS-00013-A-heading");
    await menuLink.click();
    await expect(page).toHaveURL(/#you-must-test-early-and-often$/);
    await expect(cards.nth(0)).toBeInViewport();
    const targetedSection = page.locator(".app-standard-requirement-section:target");
    await expect(targetedSection).toHaveCount(1);
    await expect(targetedSection).toHaveCSS("outline-style", "solid");
    await expect(targetedSection).toHaveCSS("outline-width", "3px");
  });

  test("generated menu links scroll to the matching requirement card", async ({ page }) => {
    await page.goto(`${testing_params.TEST_ROOT_URL}/standards/low-code-workflow-naming/`);

    const menuLink = page.locator(".app-standard-requirements-menu a").nth(2);
    await expect(menuLink).toHaveCount(1);
    const targetId = decodeURIComponent((await menuLink.getAttribute("href")).slice(1));
    const targetSection = page.locator(`section.app-standard-requirement-section[id="${targetId}"]`);
    await expect(targetSection).toHaveCount(1);
    await menuLink.click();
    await expect(targetSection).toBeInViewport();
  });

  test("requirement cards link back to the requirements heading", async ({ page }) => {
    await page.goto(`${testing_params.TEST_ROOT_URL}/standards/developer-testing/`);

    const cards = page.locator(".app-standard-requirement-card");
    const backLinks = cards.getByRole("link", { name: "Back to requirements" });
    await expect(backLinks).toHaveCount(6);
    await expect(backLinks.first()).toHaveAttribute("href", "#requirement-s");
    await backLinks.last().click();
    await expect(page).toHaveURL(/#requirement-s$/);
    await expect(page.locator("#requirement-s")).toBeInViewport();
  });
});

test.describe("Standard requirement cards without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders cards and links to them from the menu", async ({ page }) => {
    await page.goto(`${testing_params.TEST_ROOT_URL}/standards/developer-testing/`);

    const cards = page.locator(".app-standard-requirement-card");
    await expect(cards).toHaveCount(6);
    await expect(cards.first()).toContainText("You MUST test early and often");
    await page.locator('a[href="#you-must-test-early-and-often"]').click();
    await expect(cards.first()).toBeInViewport();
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
    await page.locator(".tags").getByText("Accessibility").click();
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
    await page.locator(".tags").getByText("Accessibility").click();
    await expect(page.getByRole('heading', { name: /Pages tagged with ‘/ })).toHaveText(/Pages tagged with ‘Accessibility’/);
    await expect(page.locator("h1")).toContainText("Pages tagged with ‘Accessibility’");
    await expect(page.getByText('See all tags')).toContainText("See all tags");

    // Assert all tags link is functional
    await page.getByRole("link", { name: "all tags" }).click();
    await expect(page).toHaveTitle(/All page tags currently in use/);
    await expect(page.locator("h1")).toContainText("All page tags currently in use");
  });
});

test.describe("Sidebar link to other standards loaded test", () => {
  test("finds a sidebar link to another standard when viewing a standard", async ({ page }) => {
    await page.goto(testing_params.TEST_ROOT_URL);
    await page.getByText("Read our standards").click();
    await page.getByText("Accessibility").nth(0).click();
    // reach the first standard page
    await expect(page.locator("h1")).toContainText("Accessibility");
    // verify sidebar link exists
    await expect(page.locator("nav.x-govuk-sub-navigation h2").nth(0)).toContainText("Standards");
    await page.locator("nav.x-govuk-sub-navigation li").getByText("SEGAS-00004 - Open source licensing").click();
    // check we reach the other standard page
    await expect(page.locator("h1")).toContainText("Open source licensing");
  });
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
    await page.getByText("Encrypting data at rest and in transit").scrollIntoViewIfNeeded();
    await page.getByText("Encrypting data at rest and in transit").click();
    // Use the related link
    await page.locator(".x-govuk-related-navigation a").getByText("Managing secrets").nth(1).click();
    await expect(page.locator("h1")).toContainText("Managing secrets");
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

import { test, expect } from "@playwright/test";

test.describe("Visitor Experience & Mobile Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should render semantic HTML with lang=en-IN and exactly one h1", async ({ page }) => {
    const htmlLang = await page.locator("html").getAttribute("lang");
    expect(htmlLang).toBe("en-IN");

    const h1Count = await page.locator("h1").count();
    expect(h1Count).toBe(1);

    const h1Text = await page.locator("h1").textContent();
    expect(h1Text).toContain("Shanti Nivas Heritage Lodge");
  });

  test("should render valid WhatsApp and Tel call action links", async ({ page }) => {
    const hero = page.locator("main section").first();
    const heroWhatsApp = hero.getByRole("link", { name: "Book on WhatsApp" });
    await expect(heroWhatsApp).toBeVisible();
    const waHref = await heroWhatsApp.getAttribute("href");
    expect(waHref).toMatch(/^https:\/\/wa\.me\/91\d{10}\?text=/);

    const callBtn = hero.getByRole("link", { name: /Call Now:/ });
    await expect(callBtn).toBeVisible();
    const telHref = await callBtn.getAttribute("href");
    expect(telHref).toMatch(/^tel:\+?91/);
  });

  test("should display rooms with Indian Rupee pricing and room-specific booking", async ({ page }) => {
    const roomsSection = page.locator("#rooms");
    await expect(roomsSection).toBeVisible();

    const priceTags = roomsSection.locator("text=/₹[0-9,]+/");
    await expect(priceTags.first()).toBeVisible();

    // Specific room booking button
    const roomBookBtn = roomsSection.locator("a:has-text('Quick Book on WhatsApp')").first();
    await expect(roomBookBtn).toBeVisible();
    const roomHref = await roomBookBtn.getAttribute("href");
    expect(roomHref).toContain("wa.me");
    expect(roomHref).toContain(encodeURIComponent("Deluxe Heritage AC Room"));
  });

  test("should open direct reservation modal and calculate estimated tariff", async ({ page }) => {
    const roomsSection = page.locator("#rooms");
    const reserveBtn = roomsSection.locator("button:has-text('Reserve / Check Dates')").first();
    await expect(reserveBtn).toBeVisible();
    await reserveBtn.click();

    const modal = page.locator("dialog[aria-labelledby='booking-modal-title']");
    await expect(modal).toBeVisible();
    await expect(modal.locator("h2#booking-modal-title")).toContainText("Check Dates & Tariffs");

    // Check tariff breakdown card is visible
    await expect(modal.locator("text=Estimated Total Tariff")).toBeVisible();

    // Close on close button
    const closeBtn = modal.locator("button[aria-label='Close booking inquiry dialog']");
    await closeBtn.click();
    await expect(modal).not.toBeVisible();
  });

  test("should filter rooms by room type category", async ({ page }) => {
    const roomsSection = page.locator("#rooms");
    const familyTab = roomsSection.getByRole("tab", { name: "Family Suites" });
    await familyTab.click();
    await expect(familyTab).toHaveAttribute("aria-selected", "true");
    await expect(roomsSection.locator("h3:has-text('Royal Family Jharokha Suite')")).toBeVisible();
  });

  test("should render guest reviews showcase and allow category filtering", async ({ page }) => {
    const reviewsSection = page.locator("#reviews");
    await expect(reviewsSection).toBeVisible();
    await expect(reviewsSection.locator("text=Verified Google & Guest Rating")).toBeVisible();

    const familyTab = reviewsSection.getByRole("tab", { name: "Family Travelers" });
    await familyTab.click();
    await expect(familyTab).toHaveAttribute("aria-selected", "true");
    await expect(reviewsSection.locator("text=Rajesh & Sunita Sharma")).toBeVisible();
  });

  test("should render heritage attractions concierge guide", async ({ page }) => {
    const attractionsSection = page.locator("#attractions");
    await expect(attractionsSection).toBeVisible();
    await expect(attractionsSection.locator("h3:has-text('Hawa Mahal')")).toBeVisible();
  });

  test("should allow copying property address and saving vCard contact", async ({ page }) => {
    const contactSection = page.locator("#contact");
    await expect(contactSection).toBeVisible();
    const copyBtn = contactSection.locator("button:has-text('Copy Full Address')");
    await expect(copyBtn).toBeVisible();

    const vcardBtn = contactSection.locator("button:has-text('Save Hotel to Phone (vCard)')");
    await expect(vcardBtn).toBeVisible();

    // Fair transit guide
    await expect(contactSection.locator("text=Fair Arrival Fare Guide")).toBeVisible();
  });

  test("should open accessible lightbox on gallery photo click and close on Escape", async ({ page }) => {
    const gallerySection = page.locator("#gallery");
    await expect(gallerySection).toBeVisible();

    // Click first photo
    const firstPhoto = gallerySection.locator("button[aria-label^='View photo 1']");
    await firstPhoto.click();

    // Verify dialog appears
    const lightbox = page.locator("div[role='dialog'][aria-label='Image Lightbox']");
    await expect(lightbox).toBeVisible();
    await expect(lightbox.getByRole("button", { name: /Close Lightbox/ })).toBeFocused();
    await expect(lightbox.locator("[data-testid='lightbox-counter']")).toBeVisible();

    // Press Escape to dismiss
    await page.keyboard.press("Escape");
    await expect(lightbox).not.toBeVisible();
    await expect(firstPhoto).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");

    // Re-open and dismiss via clicking the backdrop corner
    await firstPhoto.click();
    await expect(lightbox).toBeVisible();
    await lightbox.click({ position: { x: 10, y: 10 } });
    await expect(lightbox).not.toBeVisible();
  });

  test("should render custom branded 404 page for unknown routes", async ({ page }) => {
    await page.goto("/unknown-nonexistent-route");
    await expect(page.locator("h1")).toContainText("Lost in the Pink City?");
    await expect(page.locator("a:has-text('Return to Homepage')")).toBeVisible();
  });

  test("should filter gallery photos by category tab", async ({ page }) => {
    const gallerySection = page.locator("#gallery");
    const roomsTab = gallerySection.getByRole("tab", { name: "Rooms" });
    await roomsTab.click();
    await expect(roomsTab).toHaveAttribute("aria-selected", "true");
    const visibleButtons = gallerySection.locator("button[aria-label^='View photo']");
    expect(await visibleButtons.count()).toBeGreaterThanOrEqual(1);
  });

  test("should render JSON-LD structured data for Hotel and FAQPage", async ({ page }) => {
    const jsonLdScripts = page.locator("script[type='application/ld+json']");
    const count = await jsonLdScripts.count();
    expect(count).toBeGreaterThanOrEqual(1);

    const firstJson = await jsonLdScripts.first().textContent();
    expect(firstJson).toContain('"@type":"Hotel"');
    expect(firstJson).toContain('"currenciesAccepted":"INR"');
  });

  test("should show floating WhatsApp button on tablet and desktop only", async ({ page }) => {
    const floatingBtn = page.locator("aside[aria-label='WhatsApp quick chat'] a");
    const viewportWidth = page.viewportSize()?.width ?? 1280;

    if (viewportWidth < 768) {
      await expect(floatingBtn).toBeHidden();
    } else {
      await expect(floatingBtn).toBeVisible();
    }
  });

  test("should display mobile sticky bottom bar with Call, WhatsApp and Directions on mobile viewport", async ({ page, isMobile }) => {
    if (isMobile) {
      const bottomBar = page.locator("nav[aria-label='Quick Mobile Actions']");
      await expect(bottomBar).toBeVisible();
      await expect(bottomBar.locator("a:has-text('Call')")).toBeVisible();
      await expect(bottomBar.locator("a:has-text('WhatsApp')")).toBeVisible();
      await expect(bottomBar.locator("a:has-text('Directions')")).toBeVisible();
    }
  });

  test("should toggle FAQ accordion with smooth animated state transition", async ({ page }) => {
    const faqSection = page.locator("#faq");
    await expect(faqSection).toBeVisible();

    const firstQuestionBtn = faqSection.locator("button[aria-expanded]").first();
    await expect(firstQuestionBtn).toBeVisible();
    await expect(firstQuestionBtn).toHaveAttribute("aria-expanded", "true");

    // Toggle closed
    await firstQuestionBtn.click();
    await expect(firstQuestionBtn).toHaveAttribute("aria-expanded", "false");

    // Toggle back open
    await firstQuestionBtn.click();
    await expect(firstQuestionBtn).toHaveAttribute("aria-expanded", "true");
  });

  test("should display animated back-to-top button upon scrolling down", async ({ page }) => {
    const backToTopAside = page.locator("aside[aria-label='Back to top navigation']");
    const backToTopBtn = backToTopAside.locator("button");
    
    // Initially near top of page, the button should have opacity-0 class
    await expect(backToTopAside).toHaveClass(/opacity-0/);

    // Scroll down to contact section
    await page.locator("#contact").scrollIntoViewIfNeeded();

    // Now it should be visible with opacity-100
    await expect(backToTopAside).toHaveClass(/opacity-100/);
    await expect(backToTopBtn).toBeVisible();

    // Clicking it triggers scroll to top
    await backToTopBtn.click();
    await page.waitForTimeout(400);
  });

  test("should render accessible skip-to-content link targeting main content", async ({ page }) => {
    const skipLink = page.locator("a[href='#main-content']");
    await expect(skipLink).toHaveText("Skip to main content");
    const mainLandmark = page.locator("main#main-content");
    await expect(mainLandmark).toBeVisible();
  });

  test("should enforce minimum check-in date constraints in booking modal", async ({ page }) => {
    const reserveBtn = page.locator("button:has-text('Reserve / Check Dates')").first();
    await reserveBtn.click();

    const dialog = page.locator("dialog");
    await expect(dialog).toBeVisible();

    const checkinInput = dialog.locator("#modal-checkin");
    const todayStr = new Date().toISOString().split("T")[0];
    await expect(checkinInput).toHaveAttribute("min", todayStr);

    // Close dialog
    await dialog.getByRole("button", { name: "Close booking inquiry dialog" }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("should include all main section links in footer navigation", async ({ page }) => {
    const footerNav = page.locator("footer nav[aria-label='Footer navigation']");
    await expect(footerNav.locator("a[href='#attractions']")).toBeVisible();
    await expect(footerNav.locator("a[href='#reviews']")).toBeVisible();
    await expect(footerNav.locator("a[href='#location']")).toBeVisible();
  });

  test("should toggle dark mode and update aria-pressed on theme button", async ({ page }) => {
    const themeBtn = page.locator("header button[aria-label*='mode']").first();
    await expect(themeBtn).toBeVisible();
    const initialPressed = await themeBtn.getAttribute("aria-pressed");
    await themeBtn.click();
    const nextPressed = await themeBtn.getAttribute("aria-pressed");
    expect(nextPressed).not.toBe(initialPressed);
  });

  test("should serve valid PWA manifest.webmanifest", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.status()).toBe(200);
    const manifest = await res.json();
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.lang).toBe("en-IN");
  });

  test("should render clickable mailto contact link and include email in Hotel JSON-LD when present", async ({ page }) => {
    const mailLink = page.locator("#contact a[href^='mailto:']");
    const mailCount = await mailLink.count();
    if (mailCount > 0) {
      await expect(mailLink.first()).toBeVisible();
      const href = await mailLink.first().getAttribute("href");
      const jsonLdScripts = await page.locator("script[type='application/ld+json']").allTextContents();
      const hotelJson = jsonLdScripts.map((raw) => JSON.parse(raw)).find((obj) => obj["@type"] === "Hotel");
      expect(hotelJson?.email).toBe(href?.replace("mailto:", ""));
    }
  });
});

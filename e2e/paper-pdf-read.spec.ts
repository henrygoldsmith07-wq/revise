import { expect, test } from "@playwright/test";
import { completeOnboarding, todayOrOnboarding } from "./helpers";

// Minimal single-page PDFs built in the test so the real in-browser pdf.js
// path runs without a fixture file or any network. pageText null builds a
// page with an empty content stream, which reads as a scan (no text layer).
function buildPdf(pageText: string | null): Buffer {
  const content = pageText === null ? "" : `BT /F1 12 Tf 72 720 Td (${pageText}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return Buffer.from(pdf, "binary");
}

test("PDF uploads report what was read and keep unreadable guidance honest", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  await page.goto("/papers");
  await page.setViewportSize({ width: 390, height: 844 });
  const paperText = page.getByPlaceholder("Paste the paper here…", { exact: true });
  await expect(paperText).toBeVisible({ timeout: 30_000 });
  const pdfInput = page.locator('input[type="file"][accept*="pdf"]');

  // A readable one-page PDF: the read is confirmed and the text joins the draft.
  await pdfInput.setInputFiles({
    name: "readable.pdf",
    mimeType: "application/pdf",
    buffer: buildPdf("Q1 Explain osmosis 2 marks"),
  });
  const readableStatus = page.getByRole("status").filter({ hasText: "1 page read; readable text was added to your draft" });
  await expect(readableStatus).toBeVisible({ timeout: 30_000 });
  await expect(paperText).toHaveValue(/Q1 Explain osmosis 2 marks/);
  await expect(
    page.getByRole("status").filter({ hasText: "not in the official-paper manifest" }),
  ).toBeVisible({ timeout: 30_000 });
  await readableStatus.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("paper-pdf-read-success-phone.png") });

  // A failed replacement clears the earlier file's selection but keeps the draft.
  await pdfInput.setInputFiles({
    name: "broken.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("not a PDF"),
  });
  const failedReplacement = page.getByRole("status").filter({ hasText: "That PDF could not be read." });
  await expect(failedReplacement).toBeVisible({ timeout: 30_000 });
  await expect(failedReplacement).toContainText("The previous PDF selection was cleared");
  await expect(failedReplacement).toContainText("Your pasted text is still here");
  await expect(page.getByRole("status").filter({ hasText: "not in the official-paper manifest" })).toHaveCount(0);
  await expect(paperText).toHaveValue(/Q1 Explain osmosis 2 marks/);
  await failedReplacement.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("paper-pdf-replacement-error-phone.png") });

  // A PDF with no text layer keeps the scan guidance and preserves the draft.
  await pdfInput.setInputFiles({
    name: "scan.pdf",
    mimeType: "application/pdf",
    buffer: buildPdf(null),
  });
  const unreadableStatus = page.getByRole("status").filter({ hasText: "no readable text" });
  await expect(unreadableStatus).toBeVisible({ timeout: 30_000 });
  await expect(paperText).toHaveValue(/Q1 Explain osmosis 2 marks/);

  await unreadableStatus.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("paper-pdf-read-phone.png") });

  await page.setViewportSize({ width: 1440, height: 900 });
  await unreadableStatus.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("paper-pdf-read-desktop.png") });
});

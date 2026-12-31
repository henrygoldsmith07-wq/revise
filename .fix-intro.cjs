const fs = require('fs');
let h = fs.readFileSync('e2e/helpers.ts', 'utf8');

const oldDetect = '  const onboarding = page.getByText(/Revision that knows what to do next/i);';
const newDetect = `  const onboarding = page
    .getByText(/Revision that knows what to do next/i)
    .or(page.getByRole("tablist", { name: /Intro screens/i }));`;
if (!h.includes(oldDetect)) { console.error('detect anchor missing'); process.exit(1); }
h = h.replace(oldDetect, newDetect);

const helper = `/**
 * The three intro screens (past-paper collage → topic cards → quick-check
 * sheet) play once before the first setup question on a fresh profile, so a
 * spec that goes straight for the board buttons hangs on the intro. Click
 * Skip when it is offered, otherwise step forward, and wait for step 1.
 */
export async function dismissIntro(page: Page, timeoutMs = 30_000): Promise<void> {
  const skip = page.getByRole("button", { name: /^Skip$/ });
  const step = page.getByRole("button", { name: /^(Next|Get started)$/ });
  const stepOne = page.getByText("Step 1 of 5");
  await expect(async () => {
    if (await skip.isVisible().catch(() => false)) await skip.click();
    else if (await step.isVisible().catch(() => false)) await step.click();
    await expect(stepOne).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: timeoutMs });
}

`;
const anchor = 'export async function completeOnboarding(';
if (!h.includes(anchor)) { console.error('completeOnboarding anchor missing'); process.exit(1); }
h = h.replace(anchor, helper + anchor);

const bodyAnchor = `): Promise<void> {
  const board = opts.board ?? "AQA";`;
if (!h.includes(bodyAnchor)) { console.error('body anchor missing'); process.exit(1); }
h = h.replace(bodyAnchor, `): Promise<void> {
  await dismissIntro(page);
  const board = opts.board ?? "AQA";`);
fs.writeFileSync('e2e/helpers.ts', h);

let o = fs.readFileSync('e2e/offline.spec.ts', 'utf8');
const oldOffline = '    const onboarding = page.getByText(/Revision that knows what to do next/i);';
const newOffline = `    const onboarding = page
      .getByText(/Revision that knows what to do next/i)
      .or(page.getByRole("tablist", { name: /Intro screens/i }));`;
if (!o.includes(oldOffline)) { console.error('offline anchor missing'); process.exit(1); }
o = o.replace(oldOffline, newOffline);
fs.writeFileSync('e2e/offline.spec.ts', o);
console.log('patched helpers.ts + offline.spec.ts');

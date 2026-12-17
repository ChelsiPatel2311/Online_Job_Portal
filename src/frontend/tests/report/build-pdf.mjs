/**
 * Renders docs/playwright-testing-guide.html to docs/Playwright-E2E-Testing-Guide.pdf
 *
 *   cd src/frontend && node tests/report/build-pdf.mjs
 *
 * Uses the Chromium that Playwright already installed for the E2E suite, so no
 * extra PDF dependency is needed.
 */
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../../../..');
const htmlPath = path.join(repoRoot, 'docs', 'playwright-testing-guide.html');
const outPath = path.join(repoRoot, 'docs', 'Playwright-E2E-Testing-Guide.pdf');

if (!fs.existsSync(htmlPath)) {
  console.error(`Missing source document: ${htmlPath}`);
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } }); // A4 @ 96dpi

await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
await page.emulateMedia({ media: 'print' });

// Guard against wide tables/code blocks spilling off the printed page.
const overflow = await page.evaluate(() => {
  const docWidth = document.documentElement.clientWidth;
  const offenders = [];
  for (const el of document.querySelectorAll('table, pre, .flow, .kpi-row, .cover-meta')) {
    if (el.scrollWidth > docWidth + 1) {
      offenders.push(`${el.tagName.toLowerCase()}${el.className ? '.' + el.className : ''} ${el.scrollWidth}px > ${docWidth}px`);
    }
  }
  return offenders;
});

await page.pdf({
  path: outPath,
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: '<div></div>',
  footerTemplate: `
    <div style="width:100%;padding:0 14mm;font-family:'Segoe UI',Arial,sans-serif;font-size:7.5pt;color:#94a3b8;display:flex;justify-content:space-between;">
      <span>Online Job Portal &middot; Playwright E2E Testing Guide</span>
      <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
    </div>`,
  margin: { top: '16mm', right: '14mm', bottom: '18mm', left: '14mm' },
});

await browser.close();

const stat = fs.statSync(outPath);
const pages = fs.readFileSync(outPath, 'latin1').match(/\/Type\s*\/Page[^s]/g)?.length ?? 0;

console.log(`PDF:    ${outPath}`);
console.log(`Size:   ${(stat.size / 1024).toFixed(0)} KB`);
console.log(`Pages:  ${pages}`);
console.log(`Layout: ${overflow.length ? `OVERFLOW -> ${overflow.join('; ')}` : 'no element wider than the printable area'}`);

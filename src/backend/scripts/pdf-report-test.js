/**
 * Temporary verification for GET /api/reports/pdf (admin).
 * Verifies HTTP status, PDF MIME/magic, page count and extracts real text with
 * pdfjs-dist to confirm the structured content renders.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const User = require('../models/User');

const OUT = path.join(__dirname, '..', '..', '..', 'placement-report-sample.pdf');

const extractPdf = async (buf) => {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: true }).promise;
  let text = '';
  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((item) => item.str).join(' ') + '\n';
  }
  return { text, numPages: doc.numPages };
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const admin = await User.findOne({ role: 'admin' });
  if (!admin) throw new Error('No admin user');
  const token = jwt.sign({ userId: admin._id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });

  const titles = {
    placement: 'Placement Monitor Report',
    applications: 'Applications Report',
    jobs: 'Jobs Report',
    users: 'Users Report',
  };

  let failures = 0;
  for (const [type, title] of Object.entries(titles)) {
    const res = await fetch(`http://localhost:5000/api/reports/pdf?type=${type}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const buf = Buffer.from(await res.arrayBuffer());
    const { text, numPages } = await extractPdf(buf);
    const normalized = text.replace(/\s+/g, ' ');

    const checks = {
      status200: res.status === 200,
      pdfMime: (res.headers.get('content-type') || '').includes('application/pdf'),
      attachment: (res.headers.get('content-disposition') || '').includes('.pdf'),
      pdfMagic: buf.slice(0, 5).toString('latin1') === '%PDF-',
      titleText: normalized.includes(title),
      generatedLine: /Generated \d{2} \w{3} \d{4}/.test(normalized),
      footerText: normalized.includes('Page 1 of'),
      hasPages: numPages >= 1,
    };
    const pass = Object.values(checks).every(Boolean);
    if (!pass) failures += 1;
    console.log(`${pass ? '✅' : '❌'} ${type.padEnd(12)} size=${Math.round(buf.length / 1024)}KB pages=${numPages} ${JSON.stringify(checks)}`);

    if (type === 'placement') {
      fs.writeFileSync(OUT, buf);
      const expect = ['Application Pipeline', 'Company-wise Hiring', 'Monthly Trend', 'Placement Drives', 'Selected Candidates'];
      expect.forEach((heading) => {
        const ok = normalized.includes(heading);
        if (!ok) failures += 1;
        console.log(`   ${ok ? '✅' : '❌'} section: ${heading}`);
      });
    }

    if (type === 'users') {
      // show a slice of the extracted text so structure is visible in the log
      console.log('   text sample:', normalized.slice(0, 220));
    }
  }

  await mongoose.disconnect();
  console.log(failures ? `\n${failures} check(s) FAILED` : '\nALL PDF CHECKS PASSED');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error('CRASH:', e); process.exit(1); });

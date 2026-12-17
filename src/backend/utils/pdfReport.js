/**
 * pdfReport — turns report data into a well-structured, print-ready PDF.
 *
 * Layout: branded header band, metadata line, KPI cards, then sections made of
 * headings / notes / striped tables. Tables paginate automatically and repeat
 * their header row on every new page; every page gets a footer with the report
 * title and "Page X of Y".
 */

const PDFDocument = require('pdfkit');

const COLORS = {
  brand:     '#667eea',
  brandDark: '#5a67d8',
  text:      '#1a1a2e',
  body:      '#333333',
  muted:     '#6b7280',
  line:      '#e5e7eb',
  zebra:     '#f6f7fd',
  cardBg:    '#f4f6ff',
};

const MARGIN = 40;
const CONTENT_W = 595.28 - MARGIN * 2; // A4 width in points

const fmtDate = (d) => {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
    });
  } catch {
    return '—';
  }
};

const fmtDateTime = (d = new Date()) => {
  try {
    return new Date(d).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata',
    });
  } catch {
    return String(d);
  }
};

const bottomLimit = (doc) => doc.page.height - 58;

// ── KPI cards (4 per row, wraps) ─────────────────────────────────────────────
const drawStats = (doc, stats) => {
  const gap = 10;
  const perRow = Math.min(4, Math.max(1, stats.length));
  const cardW = (CONTENT_W - gap * (perRow - 1)) / perRow;
  const cardH = 56;
  let x = MARGIN;
  let y = doc.y;

  stats.forEach((stat, i) => {
    if (i > 0 && i % perRow === 0) {
      y += cardH + gap;
      x = MARGIN;
    }
    doc.roundedRect(x, y, cardW, cardH, 6).fillAndStroke(COLORS.cardBg, '#dfe3f5');
    doc.fillColor(COLORS.brandDark).font('Helvetica-Bold').fontSize(17)
      .text(String(stat.value ?? '—'), x, y + 9, { width: cardW, align: 'center', lineBreak: false });
    doc.fillColor(COLORS.muted).font('Helvetica').fontSize(7.5)
      .text(stat.label, x + 4, y + 34, { width: cardW - 8, align: 'center', height: 18, lineBreak: true });
    x += cardW + gap;
  });

  doc.y = y + cardH + 16;
};

// ── Section heading ──────────────────────────────────────────────────────────
const drawHeading = (doc, text) => {
  if (doc.y + 40 > bottomLimit(doc)) {
    doc.addPage();
    doc.y = MARGIN;
  }
  doc.fillColor(COLORS.brandDark).font('Helvetica-Bold').fontSize(12).text(text, MARGIN, doc.y, { width: CONTENT_W });
  const y = doc.y + 3;
  doc.moveTo(MARGIN, y).lineTo(MARGIN + CONTENT_W, y).lineWidth(1).strokeColor(COLORS.brand).stroke();
  doc.y = y + 8;
};

// ── Table with repeating header + zebra rows ─────────────────────────────────
const drawTable = (doc, { columns, rows }) => {
  const rowH = 20;
  const headerH = 22;

  const drawHeader = () => {
    doc.rect(MARGIN, doc.y, CONTENT_W, headerH).fill(COLORS.brand);
    let x = MARGIN;
    doc.font('Helvetica-Bold').fontSize(8).fillColor('#ffffff');
    columns.forEach((col) => {
      doc.text(col.header, x + 5, doc.y + 7, {
        width: col.width - 10, align: col.align || 'left', lineBreak: false, ellipsis: true,
      });
      x += col.width;
    });
    doc.y += headerH;
  };

  drawHeader();

  if (!rows.length) {
    if (doc.y + rowH > bottomLimit(doc)) { doc.addPage(); doc.y = MARGIN; drawHeader(); }
    doc.fillColor(COLORS.muted).font('Helvetica').fontSize(8.5)
      .text('No records for this period.', MARGIN + 6, doc.y + 6, { width: CONTENT_W });
    doc.y += rowH + 8;
    return;
  }

  rows.forEach((row, index) => {
    if (doc.y + rowH > bottomLimit(doc)) {
      doc.addPage();
      doc.y = MARGIN;
      drawHeader();
    }
    if (index % 2 === 0) doc.rect(MARGIN, doc.y, CONTENT_W, rowH).fill(COLORS.zebra);

    let x = MARGIN;
    doc.font('Helvetica').fontSize(8).fillColor(COLORS.body);
    columns.forEach((col) => {
      doc.text(String(row[col.key] ?? '—'), x + 5, doc.y + 6, {
        width: col.width - 10, align: col.align || 'left', lineBreak: false, ellipsis: true,
      });
      x += col.width;
    });
    doc.y += rowH;
  });
  doc.y += 10;
};

// ── Footer on every page ─────────────────────────────────────────────────────
const drawFooters = (doc, title) => {
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i += 1) {
    doc.switchToPage(i);
    const savedBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.font('Helvetica').fontSize(7.5).fillColor('#9ca3af')
      .text(`Smart Career Portal · ${title}`, MARGIN, doc.page.height - 34, { width: CONTENT_W / 2, lineBreak: false });
    doc.text(`Page ${i + 1} of ${range.count}`, MARGIN + CONTENT_W / 2, doc.page.height - 34, {
      width: CONTENT_W / 2, align: 'right', lineBreak: false,
    });
    doc.page.margins.bottom = savedBottom;
  }
};

/**
 * Stream a structured PDF report to an HTTP response.
 *
 * @param {object} res      Express response
 * @param {object} options
 * @param {string} options.title       Report title (also used for the filename)
 * @param {string} [options.subtitle]
 * @param {string} [options.filename]  download filename
 * @param {string[]} [options.meta]    metadata lines under the header
 * @param {Array<{stats?: Array, sections?: Array}>} options.blocks
 *        Each section: { heading, stats?, table?: {columns, rows}, note? }
 *        columns: [{ header, key, width, align? }]
 */
const streamReportPdf = (res, { title, subtitle = '', filename, meta = [], sections = [] }) => {
  const doc = new PDFDocument({
    size: 'A4',
    margin: MARGIN,
    bufferPages: true,
    info: { Title: title, Author: 'Smart Career Portal', Subject: subtitle },
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${filename || `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`}"`
  );
  doc.pipe(res);

  // ── Header band ────────────────────────────────────────────────────────────
  doc.rect(0, 0, doc.page.width, 104).fill(COLORS.brand);
  doc.rect(0, 96, doc.page.width, 8).fill(COLORS.brandDark);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(19)
    .text(title, MARGIN, 26, { width: CONTENT_W });
  doc.fillColor('#e5e9ff').font('Helvetica').fontSize(9.5)
    .text(subtitle, MARGIN, 52, { width: CONTENT_W });
  doc.fillColor('#d7dcff').font('Helvetica').fontSize(8)
    .text(`Generated ${fmtDateTime()}`, MARGIN, 72, { width: CONTENT_W });

  doc.y = 120;

  // ── Metadata rows ──────────────────────────────────────────────────────────
  if (meta.length) {
    meta.forEach((line) => {
      doc.fillColor(COLORS.muted).font('Helvetica').fontSize(8.5)
        .text(line, MARGIN, doc.y, { width: CONTENT_W });
    });
    doc.y += 6;
  }

  // ── Sections ───────────────────────────────────────────────────────────────
  sections.forEach((section) => {
    if (section.stats && section.stats.length) {
      if (doc.y + 90 > bottomLimit(doc)) { doc.addPage(); doc.y = MARGIN; }
      drawStats(doc, section.stats);
    }
    if (section.heading) drawHeading(doc, section.heading);
    if (section.note) {
      doc.fillColor(COLORS.muted).font('Helvetica-Oblique').fontSize(8)
        .text(section.note, MARGIN, doc.y, { width: CONTENT_W });
      doc.moveDown(0.5);
    }
    if (section.table) drawTable(doc, section.table);
  });

  drawFooters(doc, title);
  doc.end();
};

module.exports = { streamReportPdf, fmtDate, fmtDateTime };

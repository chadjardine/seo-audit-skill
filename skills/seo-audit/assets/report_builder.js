#!/usr/bin/env node
/**
 * SEO Audit — report builder (neutral house style, agency-configurable).
 * Usage: node report_builder.js <data.json> <output.docx>
 * Design spec: see references/report-template.md.
 * Sections render ONLY when their data key is present — the verification
 * gate's "no orphan sections" rule is enforced here, not by convention.
 * See assets/sample-data.json for the full data schema.
 */
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow,
  TableCell, WidthType, ShadingType, BorderStyle, ImageRun, PageBreak,
  LevelFormat, Header, Footer, PageNumber, VerticalAlign,
} = require('docx');

// ---------- brand tokens (neutral default palette — OVERRIDE THESE) ----------
// Deliberately generic defaults so the builder runs out of the box. Replace the
// colour values and FONT with the delivering agency's own palette and typeface;
// the token names are semantic, so nothing else in the file changes.
//   PRIMARY  dark ground: cover bleed, table header fill, section headings
//   ACCENT   bright accent used ON the dark ground: eyebrows, rules, client name
//   ACCENT2  mid accent used on white: eyebrows, sub-heads, bullet glyphs
//   WARN     used sparingly for warnings
//   HAIRLINE table borders and footer text
const PRIMARY = '1F3352', ACCENT = 'F2B441', ACCENT2 = '3E7CB1', WARN = 'D9534F',
      HAIRLINE = 'C1C1C1', BLACK = '1A1A1A', WHITE = 'FFFFFF', FONT = 'Inter';
const PAGE_W = 9360; // usable width at 1" margins on US Letter

// No logo ships with this skill. Drop the delivering agency's own marks in
// beside this script (or in $SEO_AUDIT_LOGO_DIR) as logo-white.png (for the
// dark cover) and logo-dark.png (for the white interior header). A missing
// logo is never an error — the report sets the preparedBy name in type instead.
const logo = (name) => {
  const dirs = [__dirname];
  if (process.env.SEO_AUDIT_LOGO_DIR) dirs.push(process.env.SEO_AUDIT_LOGO_DIR);
  for (const dir of dirs) {
    const p = path.join(dir, name);
    if (fs.existsSync(p)) return fs.readFileSync(p);
  }
  return null;
};
const logoWhite = logo('logo-white.png');
const logoDark = logo('logo-dark.png');
const logoDims = (buf, w) => { // derive from actual pixel ratio — never eyeball
  if (!buf) return { width: w, height: Math.round(w * 0.1856) };
  // PNG IHDR: width @16, height @20 (big-endian)
  const pw = buf.readUInt32BE(16), ph = buf.readUInt32BE(20);
  return { width: w, height: Math.round(w * ph / pw) };
};

// ---------- text helpers ----------
const run = (t, o = {}) => new TextRun({ font: FONT, size: 21, color: BLACK, ...o, text: t });
const runs = (arr, base = {}) => (Array.isArray(arr) ? arr : [arr]).map(r =>
  typeof r === 'string' ? run(r, base) : run(r.text, { ...base, ...r }));

const eyebrow = (t, color = ACCENT2) => new Paragraph({
  spacing: { before: 100, after: 60 },
  children: [run(t.toUpperCase(), { bold: true, size: 18, color, characterSpacing: 40 })],
});

const h1 = (t) => new Paragraph({ // accent rule under major headings
  spacing: { before: 260, after: 180 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ACCENT, space: 6 } },
  children: [run(t.toUpperCase(), { bold: true, size: 34, color: PRIMARY })],
});

const h2 = (t) => new Paragraph({
  spacing: { before: 260, after: 100 },
  children: [run(t, { bold: true, size: 24, color: ACCENT2 })],
});

const body = (content, opts = {}) => new Paragraph({
  spacing: { after: 160, line: 300 }, ...opts, children: runs(content),
});

const defLine = (t) => new Paragraph({
  spacing: { after: 140 }, children: [run(t, { italics: true, size: 19, color: '555555' })],
});

const arrow = (content) => new Paragraph({
  spacing: { after: 110, line: 290 }, indent: { left: 240, hanging: 240 },
  children: [run('\u2192  ', { bold: true, color: ACCENT2 }), ...runs(content)],
});

const slashBullets = (items) => items.map(t => new Paragraph({
  spacing: { after: 90, line: 280 }, indent: { left: 300, hanging: 220 },
  children: [run('/  ', { bold: true, color: ACCENT2, size: 19 }), ...runs(t, { size: 19 })],
}));

// ---------- table helpers ----------
const borders = { top: { style: BorderStyle.SINGLE, size: 4, color: HAIRLINE },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: HAIRLINE },
  left: { style: BorderStyle.SINGLE, size: 4, color: HAIRLINE },
  right: { style: BorderStyle.SINGLE, size: 4, color: HAIRLINE } };

const cell = (t, { header = false, w, bold = false } = {}) => new TableCell({
  width: w ? { size: w, type: WidthType.DXA } : undefined,
  shading: header ? { type: ShadingType.CLEAR, fill: PRIMARY } : undefined,
  margins: { top: 80, bottom: 80, left: 110, right: 110 }, borders,
  verticalAlign: VerticalAlign.CENTER,
  children: [new Paragraph({ children: [run(String(t), {
    size: 18, bold: header || bold, color: header ? ACCENT : BLACK })] })],
});

const dataTable = (widths, head, rows, boldFirstCol = true) => new Table({
  columnWidths: widths, width: { size: widths.reduce((a, c) => a + c, 0), type: WidthType.DXA },
  rows: [new TableRow({ tableHeader: true, children: head.map((t, i) => cell(t, { header: true, w: widths[i] })) }),
    ...rows.map(r => new TableRow({ children: r.map((t, i) => cell(t, { w: widths[i], bold: boldFirstCol && i === 0 })) }))],
});

const gap = (after = 120) => new Paragraph({ spacing: { after }, children: [] });

// ---------- sections ----------
function cover(d) {
  const FULL_W = 12240, FULL_H = 15820; // full US Letter, zero-margin section
  const dims = logoDims(logoWhite, 210);
  const kids = [];
  if (logoWhite) kids.push(new Paragraph({ children: [new ImageRun({ type: 'png', data: logoWhite, transformation: dims })] }));
  kids.push(
    new Paragraph({ spacing: { before: 2300, after: 90 }, children: [run((d.reportEyebrow || 'Search Engine Optimization').toUpperCase(), { bold: true, size: 20, color: ACCENT, characterSpacing: 60 })] }),
    new Paragraph({ spacing: { after: 220 }, children: [run(d.reportTitle || 'SEO AUDIT & OPPORTUNITY ASSESSMENT', { bold: true, size: 60, color: WHITE })] }),
    new Paragraph({ spacing: { after: 40 }, children: [run('Prepared for ', { size: 26, color: WHITE }), run(d.client, { size: 26, color: ACCENT, bold: true })] }),
    new Paragraph({ children: [run(d.domain, { size: 21, color: WHITE })] }),
    new Paragraph({ spacing: { before: 3400, after: 160 }, children: runs(d.diagnosis, { italics: true, size: 24, color: WHITE }) }),
    new Paragraph({ children: [run('Prepared by ', { size: 19, color: HAIRLINE }), run(d.preparedBy, { size: 19, color: WHITE, bold: true }), run(`  ·  ${d.date}`, { size: 19, color: HAIRLINE })] }),
  );
  return new Table({
    float: { horizontalAnchor: 'page', verticalAnchor: 'page', absoluteHorizontalPosition: 0, absoluteVerticalPosition: 0, overlap: 'never' },
    columnWidths: [FULL_W], width: { size: FULL_W, type: WidthType.DXA },
    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
    rows: [new TableRow({ height: { value: FULL_H, rule: 'exact' }, children: [new TableCell({
      width: { size: FULL_W, type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, fill: PRIMARY },
      verticalAlign: VerticalAlign.TOP,
      margins: { top: 1300, bottom: 1100, left: 1440, right: 1440 }, children: kids })] })],
  });
}

function execSummary(d) {
  const out = [h1('Executive Summary')];
  if (d.marketEyebrow) out.push(eyebrow(d.marketEyebrow));
  d.summaryParagraphs.forEach(p => out.push(body(p)));
  if (d.bottomLine?.length) { out.push(h2('The bottom line')); d.bottomLine.forEach(b => out.push(arrow(b))); }
  return out;
}

const actionItems = (items) => [h1('Action Items'),
  body([{ text: 'Every recommendation as a single row, grouped by priority. Owner: DEV (development), SEO (search team), Client.', italics: true, color: ACCENT2, size: 19 }]),
  dataTable([500, 4160, 1100, 1100, 1300, 1200], ['#', 'Recommendation', 'Effort', 'Impact', 'Time to Impact', 'Owner'],
    items.map((r, i) => [i + 1, r.rec, r.effort, r.impact, r.time, r.owner]), false)];

function matrix(q) {
  const quad = (title, sub, items) => new TableCell({
    width: { size: PAGE_W / 2, type: WidthType.DXA }, borders,
    margins: { top: 120, bottom: 120, left: 140, right: 140 },
    children: [new Paragraph({ spacing: { after: 30 }, children: [run(title.toUpperCase(), { bold: true, size: 19, color: PRIMARY })] }),
      new Paragraph({ spacing: { after: 90 }, children: [run(sub.toUpperCase(), { size: 14, color: ACCENT2, characterSpacing: 30 })] }),
      ...slashBullets(items)],
  });
  return [h1('Impact / Effort Matrix'), body([{ text: 'Where to spend first. Start top-left and work clockwise.', italics: true, size: 19, color: '555555' }]),
    new Table({ columnWidths: [PAGE_W / 2, PAGE_W / 2], width: { size: PAGE_W, type: WidthType.DXA }, rows: [
      new TableRow({ children: [quad('Quick Wins', 'Low effort / high impact', q.quickWins), quad('Large Projects', 'High effort / high impact', q.largeProjects)] }),
      new TableRow({ children: [quad('Fill-ins', 'Low effort / low impact', q.fillIns), quad('Audit Wins', 'High effort / low impact', q.auditWins)] })] })];
}

const snapshot = (d) => [h1('Domain Health Snapshot'),
  body([{ text: d.snapshotIntro || 'Authority, organic footprint, and AI-search presence.', italics: true, size: 19, color: '555555' }]),
  dataTable([3200, 1900, 4260], ['Metric', 'Value', 'Read'], d.snapshot.map(r => [r.metric, r.value, r.read]))];

const findings = (secs) => [h1('Findings'), ...secs.flatMap(s => [h2(s.title), defLine(s.definition),
  body([{ text: 'Notes. ', bold: true }, ...(Array.isArray(s.notes) ? s.notes : [s.notes])]),
  body([{ text: 'Recommended action. ', bold: true }, ...(Array.isArray(s.action) ? s.action : [s.action])])])];

const keywordMap = (d) => [h1('Keyword Opportunity Map'), body(d.keywordIntro),
  dataTable([2700, 1000, 700, 900, 1560, 2500], ['Keyword', 'US Vol', 'KD', 'CPC', 'Traffic Pot.', 'Verdict'],
    d.keywords.map(k => [k.keyword, k.vol, k.kd, k.cpc || '\u2014', k.tp ?? '\u2014', k.verdict]))];

const winnability = (d) => [h1(`Winnability Check \u2014 live SERP for \u201c${d.winnability.term}\u201d`), body(d.winnability.intro),
  dataTable([600, 4760, 800, 1400, 1200], ['Pos', 'Ranking URL', 'DR', 'Backlinks', 'Traffic'],
    d.winnability.rows.map(r => [r.pos, r.url, r.dr, r.backlinks, r.traffic]))];

const ninetyDay = (blocks) => [h1('90-Day Sequence'), ...blocks.flatMap(b => [h2(b.title), ...slashBullets(b.tasks)])];

const appendix = (d) => [h1('Appendix & Next Steps'), ...d.appendixParagraphs.map(p => body(p))];

// ---------- assemble ----------
function build(d) {
  const kids = [];
  kids.push(...execSummary(d));
  if (d.actionItems?.length) kids.push(...actionItems(d.actionItems), gap());
  if (d.matrix) kids.push(...matrix(d.matrix), gap());
  if (d.snapshot?.length) kids.push(...snapshot(d), gap());
  if (d.findings?.length) kids.push(...findings(d.findings));
  if (d.keywords?.length) kids.push(...keywordMap(d), gap());
  if (d.winnability?.rows?.length) kids.push(...winnability(d), gap());
  if (d.ninetyDay?.length) kids.push(...ninetyDay(d.ninetyDay));
  if (d.appendixParagraphs?.length) kids.push(...appendix(d));

  const by = d.preparedBy; // required — the delivering agency's name
  const darkDims = logoDims(logoDark, 210); // identical size to the cover logo
  // Cover logo top edge sits 1300 twips from the page top; the header area
  // starts at the 720-twip header distance, so pad the difference (~580).
  const headerPad = new Paragraph({ spacing: { after: 360 }, children: [run('', { size: 2 })] });
  const headerRow = new Table({
    columnWidths: [PAGE_W / 2, PAGE_W / 2], width: { size: PAGE_W, type: WidthType.DXA },
    borders: { top: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.SINGLE, size: 10, color: ACCENT } },
    rows: [new TableRow({ children: [
      new TableCell({ verticalAlign: VerticalAlign.BOTTOM, borders: { bottom: { style: BorderStyle.SINGLE, size: 10, color: ACCENT } }, children: [new Paragraph({ spacing: { after: 80 }, children: logoDark ? [new ImageRun({ type: 'png', data: logoDark, transformation: darkDims })] : [run(by, { bold: true, size: 26, color: PRIMARY })] })] }),
      new TableCell({ verticalAlign: VerticalAlign.BOTTOM, borders: { bottom: { style: BorderStyle.SINGLE, size: 10, color: ACCENT } }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 100 }, children: [run(`SEO AUDIT \u00b7 ${d.client.toUpperCase()}`, { bold: true, size: 15, color: PRIMARY, characterSpacing: 40 })] })] }),
    ] })],
  });

  return new Document({
    styles: { default: { document: { run: { font: FONT, size: 21 } } } },
    sections: [
      { // cover — zero margins so the PRIMARY block bleeds to every edge
        properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } } },
        headers: { default: new Header({ children: [] }) },
        footers: { default: new Footer({ children: [] }) },
        children: [cover(d)],
      },
      { // content
        properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1000, bottom: 1000, left: 1440, right: 1440 } } },
        headers: { default: new Header({ children: [headerPad, headerRow, gap(60)] }) },
        // Footer label is configurable: set `footerLabel` in the data file to
        // anything (e.g. "Confidential"); it defaults to the attribution.
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [
          run(`${d.footerLabel || by}  \u00b7  Page `, { size: 16, color: HAIRLINE }),
          new TextRun({ font: FONT, size: 16, color: HAIRLINE, children: [PageNumber.CURRENT] })] })] }) },
        children: kids,
      },
    ],
  });
}

// ---------- CLI ----------
const [dataPath, outPath] = process.argv.slice(2);
if (!dataPath || !outPath) { console.error('Usage: node report_builder.js <data.json> <output.docx>'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
for (const k of ['client', 'domain', 'diagnosis', 'date', 'preparedBy', 'summaryParagraphs']) {
  if (!data[k]) { console.error(`Missing required field: ${k}`); process.exit(1); }
}
Packer.toBuffer(build(data)).then(buf => { fs.writeFileSync(outPath, buf); console.log(`written: ${outPath}`); });

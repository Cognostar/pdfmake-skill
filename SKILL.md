---
name: pdfmake
description: "Generate business document PDFs (invoices, receipts, quotations, estimates, delivery notes) using the pdfmake JavaScript library. Use when Claude needs to: (1) Create or generate PDF documents using pdfmake document definitions, (2) Build bilingual or multi-language business documents with custom fonts (Thai, Japanese, Chinese, etc.), (3) Design complex table layouts, column layouts, or canvas drawings in pdfmake, (4) Configure pdfmake fonts via VFS (Virtual File System), (5) Generate multi-copy or multi-page business PDFs with page breaks, or (6) Work with pdfmake in kintone, browser, or Node.js environments. Common triggers: 'create an invoice PDF', 'generate a receipt PDF', 'set up pdfmake fonts', 'make a PDF with Thai text', 'pdfmake table layout'. NOT for editing existing PDFs (use pdf-lib), extracting text from PDFs (use pdfplumber/pypdf), or Python PDF workflows (use the pdf skill)."
---

# pdfmake PDF Generation Guide

## Overview

pdfmake is a declarative JSON-based PDF generation library for JavaScript (browser and Node.js). Define document structure as a JavaScript object, and pdfmake renders it to PDF.

**When to use pdfmake**: Dynamically generated business documents (invoices, receipts, quotations) where layout is defined in code.

- For complex layout patterns and examples: see `references/layout-patterns.md`
- For business document structural blueprints: see `references/business-doc-templates.md`

## Quick Start

### Browser
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/pdfmake.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/vfs_fonts.js"></script>
<script>
var docDefinition = {
  pageSize: 'A4',
  pageMargins: [40, 25, 40, 25],
  content: [
    {text: 'Invoice #001', fontSize: 18, bold: true},
    {text: 'Date: January 15, 2026', fontSize: 10, margin: [0, 5, 0, 15]},
    {
      table: {
        headerRows: 1,
        widths: ['*', 80],
        body: [
          [{text: 'Description', bold: true, fillColor: '#F0F0F0'},
           {text: 'Amount', bold: true, alignment: 'right', fillColor: '#F0F0F0'}],
          ['Consulting services', {text: '50,000.00', alignment: 'right'}],
          [{text: 'Total', bold: true}, {text: '50,000.00', bold: true, alignment: 'right'}]
        ]
      }
    }
  ],
  defaultStyle: {fontSize: 10}
};
pdfMake.createPdf(docDefinition).download('invoice-001.pdf');
</script>
```

### Node.js
```javascript
var pdfMake = require('pdfmake/build/pdfmake');
var pdfFonts = require('pdfmake/build/vfs_fonts');
pdfMake.vfs = pdfFonts.pdfMake.vfs;

var docDefinition = { /* same as above */ };
var pdfDoc = pdfMake.createPdf(docDefinition);
pdfDoc.getBuffer(function(buffer) {
  require('fs').writeFileSync('output.pdf', buffer);
});
```

## Document Definition Structure

```javascript
{
  pageSize: 'A4',                    // 'A4', 'LETTER', or {width: 595.28, height: 841.89}
  pageOrientation: 'portrait',       // 'portrait' or 'landscape'
  pageMargins: [40, 25, 40, 25],     // [left, top, right, bottom] in points (72pt = 1 inch)

  content: [ /* ... content elements ... */ ],

  defaultStyle: {font: 'FontName', fontSize: 10},
  styles: {
    header: {fontSize: 16, bold: true, margin: [0, 0, 0, 10]},
    subheader: {fontSize: 12, bold: true}
  },

  header: function(currentPage, pageCount, pageSize) {
    return {text: 'Header', alignment: 'center', fontSize: 8, margin: [40, 10, 40, 0]};
  },
  footer: function(currentPage, pageCount) {
    return {text: 'Page ' + currentPage + ' of ' + pageCount, alignment: 'center', fontSize: 8};
  }
}
```

### Content Element Types

| Element | Example |
|---------|---------|
| Text | `{text: 'Hello', fontSize: 12, bold: true}` |
| Stack | `{stack: [{text: 'Line 1'}, {text: 'Line 2'}]}` |
| Columns | `{columns: [{width: 'auto', text: 'Left'}, {width: '*', text: 'Right'}]}` |
| Table | `{table: {headerRows: 1, widths: [...], body: [[...]]}, layout: 'noBorders'}` |
| Image | `{image: 'data:image/png;base64,...', fit: [100, 100]}` |
| Canvas | `{canvas: [{type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.5}]}` |
| Page break | `{text: '', pageBreak: 'before'}` |
| Unordered list | `{ul: ['Item 1', 'Item 2']}` |
| Ordered list | `{ol: ['Item 1', 'Item 2']}` |

### Common Text Properties

`fontSize`, `bold`, `italics`, `alignment` ('left'/'center'/'right'), `color`, `fillColor` (background), `margin: [L,T,R,B]`, `decoration` ('underline'/'lineThrough'), `style` (reference to named style).

## Custom Fonts via VFS

pdfmake cannot load fonts at runtime. Fonts must be pre-encoded as base64 in a VFS JavaScript file.

### Font Registration (3 steps)

**Step 1**: Generate VFS file (run `scripts/generate-vfs.js`):
```bash
node generate-vfs.js FontName-Regular.ttf FontName-Bold.ttf
# Generates: vfs_fonts_custom.js
```

The VFS file sets:
```javascript
this.pdfMake = this.pdfMake || {};
this.pdfMake.vfs = {
  "FontName-Regular.ttf": "AAEAAAARAQ...",  // base64
  "FontName-Bold.ttf": "AAEAAAARAQ..."
};
```

**Step 2**: Define font family in main script (AFTER VFS is loaded):
```javascript
pdfMake.fonts = {
  FontName: {
    normal: 'FontName-Regular.ttf',
    bold: 'FontName-Bold.ttf',
    italics: 'FontName-Regular.ttf',      // fallback if no italic variant
    bolditalics: 'FontName-Bold.ttf'
  }
};
```

**Step 3**: Use in document definition:
```javascript
defaultStyle: {font: 'FontName'}
```

### Common Non-Latin Fonts (Google Fonts)
- Thai: NotoSansThai
- Japanese: NotoSansJP
- Chinese (Simplified): NotoSansSC
- Chinese (Traditional): NotoSansTC
- Korean: NotoSansKR
- Arabic: NotoSansArabic
- Devanagari: NotoSansDevanagari

**Load order matters**: VFS file must load before the main script that references `pdfMake.fonts`.

## Critical Pitfalls

### 1. Leading/trailing spaces are ignored
```javascript
// WRONG: pdfmake ignores leading spaces in text
{text: '   Indented text'}  // Renders as "Indented text"

// CORRECT: Use margin for spacing
{text: 'Indented text', margin: [20, 0, 0, 0]}
```

### 2. Canvas coordinates are relative to parent container
Canvas x1/x2 are relative to the parent element, NOT the page. Two lines in different parent structures will NOT align even with identical x1 values.
```javascript
// CORRECT: Place elements that must align in the SAME parent table
{
  table: {
    widths: ['48%', '52%'],
    body: [[
      {stack: [{canvas: [{type:'line', x1:20, y1:0, x2:220, y2:0}]}],
       border: [false,false,false,false]},
      {stack: [{canvas: [{type:'line', x1:20, y1:0, x2:250, y2:0}]}],
       border: [false,false,false,false]}
    ]]
  },
  layout: 'noBorders'
}
```

### 3. Conditional canvas elements produce empty objects
```javascript
// WRONG: Empty object {} breaks canvas rendering
canvas: [
  {type:'rect', x:0, y:0, w:10, h:10},
  isChecked ? {type:'line', x1:2, y1:5, x2:4, y2:8} : {}
]

// CORRECT: Filter out non-elements
canvas: [
  {type:'rect', x:0, y:0, w:10, h:10},
  isChecked ? {type:'line', x1:2, y1:5, x2:4, y2:8} : {}
].filter(function(c) { return c.type; })
```

### 4. Per-cell border requires explicit arrays on EVERY cell
```javascript
// Each cell: border: [left, top, right, bottom] (boolean)
{text: 'No borders', border: [false, false, false, false]}
{text: 'All borders', border: [true, true, true, true]}
{text: 'Bottom only', border: [false, false, false, true]}
// Missing border property falls back to table layout default
```

### 5. colSpan requires empty placeholder cells
```javascript
// WRONG: Missing placeholder after colSpan
body: [[{text: 'Spans 2 cols', colSpan: 2}, {text: 'Third col'}]]

// CORRECT: Empty {} for each spanned column
body: [[{text: 'Spans 2 cols', colSpan: 2}, {}, {text: 'Third col'}]]
```

### 6. Table widths count must match column count
```javascript
// 3 cells per row (including colSpan placeholders) = 3 widths
table: {widths: [20, '*', 110], body: [[cell1, cell2, cell3]]}
```

### 7. Image data URIs need full prefix
```javascript
// CORRECT: Include data URI prefix
{image: 'data:image/png;base64,iVBORw0KGgo...', fit: [100, 100]}

// fit: [maxWidth, maxHeight] scales preserving aspect ratio
// To generate data URIs from files: run scripts/generate-images.js
```

### 8. margin order is NOT CSS order
```javascript
// pdfmake: [left, top, right, bottom]  (starts from left)
// CSS:     top right bottom left        (starts from top)
margin: [0, 10, 0, 5]  // left=0, top=10, right=0, bottom=5
```

### 9. pageBreak placement for multi-page documents
```javascript
// 'before' = page break before this element (use for 2nd page onward)
// 'after'  = page break after this element
if (!isFirstPage) content.push({text: '', pageBreak: 'before'});
```

### 10. Number formatting is not built-in
```javascript
// Format numbers yourself before passing to text
function formatNumber(num) {
  if (num === null || num === undefined || num === '') return '0.00';
  var n = parseFloat(num);
  if (isNaN(n)) return '0.00';
  return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
// 1234567.8 -> "1,234,567.80"
```

## Column Width Types

| Type | Example | Behavior |
|------|---------|----------|
| `'auto'` | `{width: 'auto', ...}` | Shrinks to content |
| `'*'` | `{width: '*', ...}` | Fills remaining space (distributes evenly among multiple `*`) |
| Fixed | `{width: 100, ...}` | Fixed width in points |
| Percentage | `{width: '48%', ...}` | Percentage of available space |

Common two-column patterns:
```javascript
// Logo + company info
{columns: [
  {width: 70, image: logoDataUrl, fit: [65, 65]},
  {width: '*', stack: [/* company info */], margin: [3, 0, 0, 0]}
]}

// Left content + right-aligned block
{columns: [
  {width: '*', text: ''},  // empty spacer pushes right block
  {width: 'auto', table: {widths: [65, 85], body: [/* label:value rows */]}, layout: 'noBorders'}
]}
```

## Table Layout Customization

### Custom Layout Functions
```javascript
{
  table: {headerRows: 1, widths: ['*', 80], body: [/* ... */]},
  layout: {
    hLineWidth: function(i, node) {
      return (i === 0 || i === 1 || i === node.table.body.length) ? 1 : 0.3;
    },
    vLineWidth: function(i, node) { return 0.5; },
    hLineColor: function(i, node) {
      return (i === 0 || i === 1 || i === node.table.body.length) ? '#333' : '#CCC';
    },
    vLineColor: function() { return '#333'; },
    paddingLeft: function(i) { return 4; },
    paddingRight: function(i) { return 4; },
    paddingTop: function(i) { return 2; },
    paddingBottom: function(i) { return 2; }
  }
}
```

### Built-in Layouts
- `'noBorders'` -- No borders (for alignment-only tables)
- `'headerLineOnly'` -- Line under header row only
- `'lightHorizontalLines'` -- Light horizontal lines between rows

For no-border alignment tables, canvas drawing (horizontal lines, checkboxes, shapes), and signature section patterns, see `references/layout-patterns.md` sections 2-4.

## Multi-Copy Document Pattern

Generate Original + multiple Copies in a single PDF:
```javascript
var copies = ['ORIGINAL', 'COPY 1', 'COPY 2', 'COPY 3'];
var content = [];
for (var i = 0; i < copies.length; i++) {
  if (i > 0) content.push({text: '', pageBreak: 'before'});
  content = content.concat(buildPage(data, copies[i]));
}
var docDefinition = {
  pageSize: 'A4',
  pageMargins: [40, 25, 40, 25],
  content: content,
  defaultStyle: {font: 'NotoSansThai'}
};
pdfMake.createPdf(docDefinition).open();
```

## Environment Integration

### Browser (CDN)
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/pdfmake.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/vfs_fonts.js"></script>
```

### kintone
Load order in kintone JavaScript/CSS settings:
1. `pdfmake.min.js` (CDN URL)
2. `vfs_fonts_custom.js` (custom font VFS, uploaded)
3. `pdf-images.js` (base64 images, uploaded)
4. `main-customization.js` (your code, uploaded)

### Node.js
```bash
npm install pdfmake
```

### Output Methods
| Method | Environment | Description |
|--------|-------------|-------------|
| `.download('file.pdf')` | Browser | Triggers file download |
| `.open()` | Browser | Opens in new tab |
| `.print()` | Browser | Opens print dialog |
| `.getBuffer(cb)` | Node.js | Returns Buffer in callback |
| `.getBase64(cb)` | Both | Returns base64 string |
| `.getDataUrl(cb)` | Both | Returns data URL for iframe/embed |

## Bundled Resources

- **`references/layout-patterns.md`** -- Detailed column, table, canvas, and signature layout patterns with copy-pasteable examples
- **`references/business-doc-templates.md`** -- Structural blueprints for invoice, receipt, quotation, and delivery note documents
- **`scripts/generate-vfs.js`** -- Node.js script to generate VFS font files from .ttf files
- **`scripts/generate-images.js`** -- Node.js script to generate base64 data URI files from images

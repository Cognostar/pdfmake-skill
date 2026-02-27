# pdfmake Layout Patterns Reference

Detailed layout patterns for pdfmake business document PDF generation. All examples use ES5 syntax.

## Table of Contents

1. [Column Layouts](#1-column-layouts)
2. [Table Patterns](#2-table-patterns)
3. [Canvas Patterns](#3-canvas-patterns)
4. [Signature Section Patterns](#4-signature-section-patterns)
5. [Conditional Content Patterns](#5-conditional-content-patterns)
6. [Number and Date Formatting Helpers](#6-number-and-date-formatting-helpers)

---

## 1. Column Layouts

### Logo + Company Info (Two-Column Header)
```javascript
{
  columns: [
    {
      width: 70,
      image: logoDataUrl,  // data:image/png;base64,...
      fit: [65, 65]
    },
    {
      width: '*',
      stack: [
        {text: 'Company Name Co., Ltd.', fontSize: 12, bold: true},
        {text: 'Company Name (Local Language)', fontSize: 11, bold: true},
        {text: '123 Street Address, City, Country', fontSize: 7.5, margin: [0, 1, 0, 0]},
        {text: 'Tel: +66-2-XXX-XXXX  TAX ID: 0-1234-56789-01-2', fontSize: 7.5}
      ],
      margin: [3, 0, 0, 0]
    }
  ],
  margin: [0, 0, 0, 5]
}
```

### Right-Aligned Block (Invoice No./Date)
```javascript
{
  columns: [
    {text: '', width: '*'},  // empty spacer pushes right block to edge
    {
      width: 'auto',
      table: {
        widths: [65, 85],
        body: [
          [
            {text: 'Invoice No. :', fontSize: 9, bold: true, alignment: 'right',
             border: [false,false,false,false]},
            {text: 'INV-2026-001', fontSize: 9, alignment: 'left',
             border: [false,false,false,false]}
          ],
          [
            {text: 'Date :', fontSize: 9, bold: true, alignment: 'right',
             border: [false,false,false,false]},
            {text: 'January 15, 2026', fontSize: 9, alignment: 'left',
             border: [false,false,false,false]}
          ]
        ]
      },
      layout: 'noBorders'
    }
  ],
  margin: [0, 3, 0, 8]
}
```

### Three-Column Layout
```javascript
{
  columns: [
    {width: '33%', text: 'Left column'},
    {width: '34%', text: 'Center column', alignment: 'center'},
    {width: '33%', text: 'Right column', alignment: 'right'}
  ]
}
```

### Nested Columns
```javascript
{
  columns: [
    {width: '50%', columns: [
      {width: 'auto', text: 'Label:', bold: true},
      {width: '*', text: 'Value', margin: [5, 0, 0, 0]}
    ]},
    {width: '50%', columns: [
      {width: 'auto', text: 'Label:', bold: true},
      {width: '*', text: 'Value', margin: [5, 0, 0, 0]}
    ]}
  ]
}
```

---

## 2. Table Patterns

### Data Table with Header Row
```javascript
{
  table: {
    headerRows: 1,
    widths: [20, '*', 110],
    body: [
      // Header row
      [
        {text: 'No.', fontSize: 9, bold: true, fillColor: '#F0F0F0', alignment: 'center',
         border: [true,true,true,true]},
        {text: 'Description', fontSize: 9, bold: true, fillColor: '#F0F0F0',
         alignment: 'center', border: [true,true,true,true]},
        {text: 'Amount', fontSize: 9, bold: true, fillColor: '#F0F0F0',
         alignment: 'center', border: [true,true,true,true]}
      ],
      // Data rows
      [
        {text: '1', fontSize: 8, alignment: 'center', border: [true,false,false,false]},
        {text: 'Consulting services', fontSize: 8, border: [false,false,false,false]},
        {text: '50,000.00', fontSize: 8, alignment: 'right', border: [true,false,true,false]}
      ]
    ]
  },
  layout: {
    hLineWidth: function(i, node) {
      return (i === 0 || i === 1 || i === node.table.body.length) ? 0.8 : 0.3;
    },
    vLineWidth: function() { return 0.5; },
    hLineColor: function(i, node) {
      return (i === 0 || i === 1 || i === node.table.body.length) ? '#333' : '#CCC';
    },
    vLineColor: function() { return '#333'; }
  }
}
```

### No-Border Alignment Table (Label:Value Pairs)
```javascript
// Fixed widths ensure colons align across rows
{
  table: {
    widths: [120, '*'],
    body: [
      [
        {text: 'Bank Name :', fontSize: 8, border: [false,false,false,false]},
        {text: 'Bangkok Bank', fontSize: 8, border: [false,false,false,false]}
      ],
      [
        {text: 'Branch :', fontSize: 8, border: [false,false,false,false]},
        {text: 'Silom Branch', fontSize: 8, border: [false,false,false,false]}
      ]
    ]
  },
  layout: 'noBorders',
  margin: [10, 0, 0, 0]
}
```

### colSpan with Placeholder
```javascript
body: [
  // Header: Description spans 2 columns
  [
    {text: 'Description', bold: true, fillColor: '#F0F0F0',
     colSpan: 2, border: [true,true,true,true]},
    {},  // REQUIRED placeholder for spanned column
    {text: 'Amount', bold: true, fillColor: '#F0F0F0',
     alignment: 'center', border: [true,true,true,true]}
  ]
]
```

### Summary/Total Rows with Progressive Borders
```javascript
// Subtotal - top border separates from items
tb.push([
  {text: '', border: [true,true,false,false]},
  {text: 'Total Price', fontSize: 8, border: [false,true,false,false]},
  {text: formatNumber(subtotal), fontSize: 8, alignment: 'right',
   border: [true,true,true,false]}
]);
// VAT - no borders
tb.push([
  {text: '', border: [true,false,false,false]},
  {text: 'VAT 7%', fontSize: 8, border: [false,false,false,false]},
  {text: formatNumber(vat), fontSize: 8, alignment: 'right',
   border: [true,false,true,false]}
]);
// Grand total - bottom border closes the table
tb.push([
  {text: '', border: [true,false,false,true]},
  {text: 'Total Amount', fontSize: 10, bold: true, border: [false,false,false,true]},
  {text: formatNumber(total), fontSize: 10, bold: true, alignment: 'right',
   border: [true,false,true,true]}
]);
```

### Built-in Layouts Reference
```javascript
layout: 'noBorders'              // No borders at all
layout: 'headerLineOnly'         // Only line under header row
layout: 'lightHorizontalLines'   // Light gray horizontal lines
```

---

## 3. Canvas Patterns

### Horizontal Separator (Full Width)
```javascript
function hLine() {
  return {
    canvas: [{type: 'line', x1: 0, y1: 0, x2: 515, y2: 0,
              lineWidth: 0.5, lineColor: '#999999'}],
    margin: [0, 2, 0, 2]
  };
}
// 515 = A4 width (595) - left margin (40) - right margin (40)
```

### Signature Underline with Label
```javascript
{
  stack: [
    {canvas: [{type: 'line', x1: 20, y1: 0, x2: 220, y2: 0, lineWidth: 0.5}]},
    {text: 'Authorized Signature', fontSize: 8, bold: true,
     alignment: 'center', margin: [0, 3, 0, 0]}
  ]
}
```

### Checkbox (Checked / Unchecked)
```javascript
function checkbox(isChecked) {
  return {
    width: 'auto',
    canvas: [
      {type: 'rect', x: 0, y: 0, w: 10, h: 10, lineWidth: 0.8, lineColor: '#333'},
      isChecked ? {type: 'line', x1: 2, y1: 5, x2: 4, y2: 8,
                   lineWidth: 1.2, lineColor: '#333'} : {},
      isChecked ? {type: 'line', x1: 4, y1: 8, x2: 9, y2: 1,
                   lineWidth: 1.2, lineColor: '#333'} : {}
    ].filter(function(c) { return c.type; })
  };
}

// Usage in columns:
{
  columns: [
    checkbox(isHeadOffice),
    {text: 'Head Office', fontSize: 8, width: 'auto', margin: [3, 0, 15, 0]},
    checkbox(!isHeadOffice),
    {text: 'Branch', fontSize: 8, width: 'auto', margin: [3, 0, 0, 0]}
  ]
}
```

### Canvas Element Types Reference
```javascript
// Line
{type: 'line', x1: 0, y1: 0, x2: 200, y2: 0, lineWidth: 0.5, lineColor: '#000'}

// Rectangle (outline only)
{type: 'rect', x: 0, y: 0, w: 100, h: 50, lineWidth: 1, lineColor: '#000'}

// Rectangle (filled)
{type: 'rect', x: 0, y: 0, w: 100, h: 50, color: '#EEE'}

// Ellipse
{type: 'ellipse', x: 50, y: 25, r1: 50, r2: 25}

// Polyline (closed shape)
{type: 'polyline', points: [{x:0, y:0}, {x:50, y:25}, {x:0, y:50}], closePath: true}
```

---

## 4. Signature Section Patterns

**CRITICAL**: All signature section elements (company name, images, signature lines, date) must share the **same parent table widths** for proper alignment. Canvas line x1/x2 coordinates are relative to the parent container.

### Two-Column Signature Block
```javascript
// Company name (right column)
page.push({
  columns: [
    {width: '48%', text: ''},
    {width: '52%', text: 'Company Name Co., Ltd.', fontSize: 9,
     bold: true, alignment: 'center'}
  ],
  margin: [0, 8, 0, 0]
});

// Images (stamp + signature in right column)
page.push({
  columns: [
    {width: '48%', text: ''},  // or collector signature image
    {
      width: '52%',
      columns: [
        {width: '*', text: ''},
        {width: 'auto', image: stampDataUrl, fit: [75, 75], margin: [0, 0, 5, 0]},
        {width: 'auto', image: signatureDataUrl, fit: [85, 55], margin: [0, 10, 0, 0]},
        {width: '*', text: ''}
      ]
    }
  ],
  margin: [0, 2, 0, 0]
});

// Signature lines -- SAME widths ['48%', '52%'] as above
page.push({
  table: {
    widths: ['48%', '52%'],
    body: [[
      {
        stack: [
          {canvas: [{type:'line', x1:20, y1:0, x2:220, y2:0, lineWidth:0.5}]},
          {text: 'Receiver', fontSize: 8, bold: true,
           alignment: 'center', margin: [0, 3, 0, 0]}
        ],
        border: [false, false, false, false]
      },
      {
        stack: [
          {canvas: [{type:'line', x1:20, y1:0, x2:250, y2:0, lineWidth:0.5}]},
          {text: 'Authorized Signature', fontSize: 8, bold: true,
           alignment: 'center', margin: [0, 3, 0, 0]}
        ],
        border: [false, false, false, false]
      }
    ]]
  },
  layout: 'noBorders',
  margin: [0, -10, 0, 0]
});
```

### Conditional Collector Signature (Receipt Only)
```javascript
var leftContent;
if (docType === 'receipt' && collectorSignDataUrl) {
  leftContent = {
    width: '48%',
    columns: [
      {width: '*', text: ''},
      {width: 'auto', image: collectorSignDataUrl, fit: [85, 55]},
      {width: '*', text: ''}
    ]
  };
} else {
  leftContent = {width: '48%', text: ''};
}
```

---

## 5. Conditional Content Patterns

### Document Type Sections
```javascript
if (docType === 'invoice') {
  // Bank transfer info
  page.push({text: 'Please transfer money to this account', fontSize: 9, bold: true});
  page.push({
    table: {widths: ['*'], body: [[{
      stack: [
        {text: 'Bangkok Bank PCL', fontSize: 8},
        {text: 'Account No: 123-4-56789', fontSize: 8}
      ],
      fillColor: '#F8F8F8', border: [false,false,false,false], margin: [8, 5, 8, 5]
    }]]},
    layout: 'noBorders'
  });
} else {
  // Cheque payment info
  page.push({text: 'Payment by', fontSize: 9, bold: true});
  page.push({
    table: {widths: [120, '*'], body: [
      [{text: 'Bank :', fontSize: 8, border: [false,false,false,false]},
       {text: data.bankName || '', fontSize: 8, border: [false,false,false,false]}]
    ]},
    layout: 'noBorders'
  });
}
```

### Dynamic Row Building (Loop + Conditional Push)
```javascript
var tb = []; // table body array
// Header row
tb.push([headerRow]);

// Dynamic item rows from data
for (var k = 0; k < items.length; k++) {
  tb.push([/* item row cells */]);
}

// Conditional discount rows
if (discount > 0) {
  tb.push([/* discount row */]);
  tb.push([/* after discount row */]);
}

// Always-present rows
tb.push([/* VAT row */]);
tb.push([/* total row */]);
```

### Discount Display Logic
```javascript
var totalPrice = parseFloat(data.claimAmount) || 0;
var discount = parseFloat(data.discount) || 0;
// displayPrice is the "marked-up" amount shown as item price
var displayPrice = discount > 0 ? totalPrice + discount : totalPrice;
// VAT always on post-discount amount
var vatAmount = Math.round(totalPrice * 0.07 * 100) / 100;
var totalAmount = totalPrice + vatAmount;
```

---

## 6. Number and Date Formatting Helpers

### formatNumber() -- Currency with Thousands Separator
```javascript
function formatNumber(num) {
  if (num === null || num === undefined || num === '') return '0.00';
  var n = parseFloat(num);
  if (isNaN(n)) return '0.00';
  return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
// 1234567.8  -> "1,234,567.80"
// null       -> "0.00"
// "abc"      -> "0.00"
```

### formatDateEn() -- English Date Format
```javascript
function formatDateEn(dateStr) {
  if (!dateStr) return '';
  var months = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];
  var parts = dateStr.split('-');  // expects YYYY-MM-DD
  var month = months[parseInt(parts[1], 10) - 1];
  var day = parseInt(parts[2], 10);
  return month + ' ' + (day < 10 ? '0' : '') + day + ', ' + parts[0];
}
// "2026-01-15" -> "January 15, 2026"
```

### numberToWords() -- Currency Amount in English Words
**Note**: This example uses Thai Baht/Satang. For other currencies, replace "Baht" with your currency (e.g., "Dollar") and "Satang" with your fractional unit (e.g., "Cents").
```javascript
function numberToWords(num) {
  // Thai Baht currency -- adapt "Baht"/"Satang" for other currencies
  if (num === 0) return '(Zero Baht Only)';
  var ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine',
              'Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen',
              'Sixteen','Seventeen','Eighteen','Nineteen'];
  var tens = ['','','Twenty','Thirty','Forty','Fifty',
              'Sixty','Seventy','Eighty','Ninety'];

  function group(n) {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + group(n % 100) : '');
  }

  var intPart = Math.floor(num);
  var satang = Math.round((num - intPart) * 100);
  var result = '';

  if (intPart >= 1000000) {
    result += group(Math.floor(intPart / 1000000)) + ' Million ';
    intPart %= 1000000;
  }
  if (intPart >= 1000) {
    result += group(Math.floor(intPart / 1000)) + ' Thousand ';
    intPart %= 1000;
  }
  if (intPart > 0) result += group(intPart);

  result = result.trim() + ' Baht';
  if (satang > 0) result += ' and ' + group(satang) + ' Satang';
  return '(' + result + ' Only)';
}
// 1234.56 -> "(One Thousand Two Hundred Thirty Four Baht and Fifty Six Satang Only)"
```

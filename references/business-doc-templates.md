# pdfmake Business Document Templates

Structural blueprints for common business documents. These show document section ordering and content structure, not complete runnable code. All examples use ES5 syntax.

## Table of Contents

1. [Invoice Template](#1-invoice-template)
2. [Receipt Template](#2-receipt-template)
3. [Quotation / Estimate Template](#3-quotation--estimate-template)
4. [Delivery Note Template](#4-delivery-note-template)
5. [Common Section Patterns](#5-common-section-patterns)

---

## 1. Invoice Template

### Section Order
```
1. Company header (logo + company name/address)
2. Document title ("INVOICE" centered, bilingual if needed)
3. Copy label ("ORIGINAL" / "COPY")
4. Invoice No / Date / Due Date (right-aligned, no-border table)
5. Horizontal separator line
6. Customer info (name, address, TAX ID, branch checkbox)
7. Line items table (Description | Amount)
8. Summary rows (Subtotal, Discount, After Discount, VAT, Total)
9. Amount in words
10. Withholding tax note (conditional)
11. Bank transfer info (light gray background box)
12. Signature section (Receiver | Authorized Signature)
```

### Content Skeleton
```javascript
function buildInvoicePage(data, copyLabel, isFirst) {
  var page = [];

  // Page break for non-first copies
  if (!isFirst) page.push({text: '', pageBreak: 'before'});

  // 1. Company header
  page.push(companyHeader(data));

  // 2. Title
  page.push({text: 'INVOICE', fontSize: 16, bold: true, alignment: 'center'});

  // 3. Copy label
  page.push({text: copyLabel, fontSize: 8, alignment: 'center', color: '#666'});

  // 4. Invoice No / Date / Due Date
  page.push(invoiceInfoBlock(data));

  // 5. Separator
  page.push(hLine());

  // 6. Customer info + branch checkbox
  page.push(customerInfoBlock(data));

  // 7-8. Line items + summary
  page.push(lineItemsTable(data));

  // 9. Amount in words
  page.push({text: numberToWords(data.totalAmount), fontSize: 8, margin: [0, 3, 0, 5]});

  // 10. Withholding tax (conditional)
  if (data.showWT) {
    page.push({text: 'Please deduct W/T', fontSize: 9, margin: [0, 0, 0, 5]});
  }

  // 11. Bank transfer info
  page.push(bankInfoBlock(data));

  // 12. Signature section
  page.push(signatureBlock('Receiver', 'Authorized Signature'));

  return page;
}

// Generate 5 copies: Original + 4 copies
var copies = ['ORIGINAL', 'COPY 1', 'COPY 2', 'COPY 3', 'COPY 4'];
var content = [];
for (var i = 0; i < copies.length; i++) {
  content = content.concat(buildInvoicePage(data, copies[i], i === 0));
}
```

---

## 2. Receipt Template

### Differences from Invoice
| Aspect | Invoice | Receipt |
|--------|---------|---------|
| Title | INVOICE | RECEIPT / TAX INVOICE |
| Copies | 5 (Original + 4) | 4 (Original + 3) |
| Date source | Invoice date | Received date |
| Due Date | Shown | Hidden |
| Payment info | Bank transfer details | Cheque details (bank, branch, cheque no, date) |
| Left signature | Receiver | Collector (with collector signature image) |
| W/T note | Conditional | Hidden |

### Content Skeleton
```javascript
function buildReceiptPage(data, copyLabel, isFirst) {
  var page = [];

  if (!isFirst) page.push({text: '', pageBreak: 'before'});

  // 1. Company header (same as invoice)
  page.push(companyHeader(data));

  // 2. Title (bilingual)
  page.push({text: 'RECEIPT / TAX INVOICE', fontSize: 16, bold: true, alignment: 'center'});

  // 3. Copy label
  page.push({text: copyLabel, fontSize: 8, alignment: 'center', color: '#666'});

  // 4. Receipt No / Date (NO Due Date)
  page.push(receiptInfoBlock(data));  // uses received_date, not invoice_date

  // 5. Separator
  page.push(hLine());

  // 6. Customer info (same as invoice)
  page.push(customerInfoBlock(data));

  // 7-8. Line items + summary (same calculation)
  page.push(lineItemsTable(data));

  // 9. Amount in words
  page.push({text: numberToWords(data.totalAmount), fontSize: 8, margin: [0, 3, 0, 5]});

  // 10. Cheque payment info (instead of bank transfer)
  page.push(chequeInfoBlock(data));

  // 11. Signature section with collector signature
  page.push(signatureBlock('Collector', 'Authorized Signature', data.collectorSignImage));

  // 12. Received date line
  page.push(receivedDateBlock(data.receivedDate));

  return page;
}

// Generate 4 copies: Original + 3 copies
var copies = ['ORIGINAL', 'COPY 1', 'COPY 2', 'COPY 3'];
```

---

## 3. Quotation / Estimate Template

### Section Order
```
1. Company header
2. Title ("QUOTATION" or "ESTIMATE")
3. Quotation No / Date / Valid Until
4. Customer info
5. Line items table (No | Description | Qty | Unit Price | Amount)
6. Summary rows (Subtotal, Discount, VAT, Total)
7. Terms and conditions
8. Acceptance signature block (Customer | Company)
9. Notes / remarks
```

### Content Skeleton
```javascript
function buildQuotationPage(data) {
  var page = [];

  page.push(companyHeader(data));
  page.push({text: 'QUOTATION', fontSize: 16, bold: true, alignment: 'center'});

  // Quotation No / Date / Valid Until
  page.push({
    columns: [
      {width: '*', text: ''},
      {width: 'auto', table: {
        widths: [75, 85],
        body: [
          [rightLabel('Quotation No. :'), leftValue(data.quotationNo)],
          [rightLabel('Date :'), leftValue(formatDateEn(data.date))],
          [rightLabel('Valid Until :'), leftValue(formatDateEn(data.validUntil))]
        ]
      }, layout: 'noBorders'}
    ]
  });

  page.push(hLine());
  page.push(customerInfoBlock(data));

  // Line items with Qty and Unit Price columns
  page.push({
    table: {
      headerRows: 1,
      widths: [25, '*', 40, 70, 90],
      body: buildQuotationRows(data.items)
    }
  });

  // Terms and conditions
  page.push({text: 'Terms and Conditions', fontSize: 10, bold: true, margin: [0, 10, 0, 5]});
  page.push({
    ol: data.terms.map(function(term) { return {text: term, fontSize: 8}; }),
    margin: [10, 0, 0, 0]
  });

  // Acceptance signatures
  page.push({
    table: {
      widths: ['50%', '50%'],
      body: [[
        {stack: [
          {canvas: [{type:'line', x1:20, y1:0, x2:200, y2:0}], margin: [0, 40, 0, 0]},
          {text: 'Customer Acceptance', fontSize: 8, bold: true, alignment: 'center',
           margin: [0, 3, 0, 0]},
          {text: 'Date: _______________', fontSize: 8, alignment: 'center',
           margin: [0, 5, 0, 0]}
        ], border: [false,false,false,false]},
        {stack: [
          {canvas: [{type:'line', x1:20, y1:0, x2:200, y2:0}], margin: [0, 40, 0, 0]},
          {text: 'Authorized Signature', fontSize: 8, bold: true, alignment: 'center',
           margin: [0, 3, 0, 0]},
          {text: 'Date: _______________', fontSize: 8, alignment: 'center',
           margin: [0, 5, 0, 0]}
        ], border: [false,false,false,false]}
      ]]
    },
    layout: 'noBorders',
    margin: [0, 20, 0, 0]
  });

  return page;
}
```

---

## 4. Delivery Note Template

### Section Order
```
1. Company header
2. Title ("DELIVERY NOTE")
3. DN No / Date / Reference (PO number)
4. Ship-to address
5. Line items table (No | Description | Qty | Unit -- NO amount column)
6. Remarks / notes
7. Signature block (Delivered by | Received by)
```

### Content Skeleton
```javascript
function buildDeliveryNotePage(data) {
  var page = [];

  page.push(companyHeader(data));
  page.push({text: 'DELIVERY NOTE', fontSize: 16, bold: true, alignment: 'center'});

  // DN No / Date / Reference
  page.push({
    columns: [
      {width: '*', text: ''},
      {width: 'auto', table: {
        widths: [65, 85],
        body: [
          [rightLabel('DN No. :'), leftValue(data.dnNo)],
          [rightLabel('Date :'), leftValue(formatDateEn(data.date))],
          [rightLabel('Ref. :'), leftValue(data.poNumber)]
        ]
      }, layout: 'noBorders'}
    ]
  });

  page.push(hLine());

  // Ship-to address
  page.push({text: 'Ship To:', fontSize: 9, bold: true, margin: [0, 0, 0, 3]});
  page.push({text: data.shipToAddress, fontSize: 9, margin: [10, 0, 0, 5]});

  // Line items (no amount column)
  page.push({
    table: {
      headerRows: 1,
      widths: [30, '*', 50, 50],
      body: [
        [
          {text: 'No.', bold: true, fillColor: '#F0F0F0', alignment: 'center'},
          {text: 'Description', bold: true, fillColor: '#F0F0F0'},
          {text: 'Qty', bold: true, fillColor: '#F0F0F0', alignment: 'center'},
          {text: 'Unit', bold: true, fillColor: '#F0F0F0', alignment: 'center'}
        ]
        // ... item rows
      ]
    }
  });

  // Remarks
  if (data.remarks) {
    page.push({text: 'Remarks: ' + data.remarks, fontSize: 8, margin: [0, 10, 0, 0]});
  }

  // Signatures
  page.push({
    table: {
      widths: ['50%', '50%'],
      body: [[
        {stack: [
          {canvas: [{type:'line', x1:20, y1:0, x2:200, y2:0}], margin: [0, 40, 0, 0]},
          {text: 'Delivered by', fontSize: 8, bold: true, alignment: 'center',
           margin: [0, 3, 0, 0]}
        ], border: [false,false,false,false]},
        {stack: [
          {canvas: [{type:'line', x1:20, y1:0, x2:200, y2:0}], margin: [0, 40, 0, 0]},
          {text: 'Received by', fontSize: 8, bold: true, alignment: 'center',
           margin: [0, 3, 0, 0]},
          {text: 'Date: _______________', fontSize: 8, alignment: 'center',
           margin: [0, 5, 0, 0]}
        ], border: [false,false,false,false]}
      ]]
    },
    layout: 'noBorders',
    margin: [0, 20, 0, 0]
  });

  return page;
}
```

---

## 5. Common Section Patterns

### Company Header Block
```javascript
function companyHeader(data) {
  return {
    columns: [
      {width: 70, image: data.logoDataUrl, fit: [65, 65]},
      {width: '*', stack: [
        {text: data.companyName, fontSize: 12, bold: true},
        {text: data.companyNameLocal, fontSize: 11, bold: true},
        {text: data.address, fontSize: 7.5, margin: [0, 1, 0, 0]},
        {text: 'Tel: ' + data.tel + '  TAX ID: ' + data.taxId, fontSize: 7.5}
      ], margin: [3, 0, 0, 0]}
    ],
    margin: [0, 0, 0, 5]
  };
}
```

### Customer Info Block
```javascript
function customerInfoBlock(data) {
  return {
    stack: [
      {columns: [
        {text: 'Customer :', width: 55, fontSize: 9, bold: true, alignment: 'right'},
        {text: data.customerName, fontSize: 9, margin: [10, 0, 0, 0]}
      ]},
      {columns: [
        {text: 'Address :', width: 55, fontSize: 9, bold: true, alignment: 'right'},
        {text: data.customerAddress, fontSize: 9, margin: [10, 0, 0, 0]}
      ], margin: [0, 2, 0, 0]},
      {columns: [
        {text: 'TAX ID :', width: 55, fontSize: 9, bold: true, alignment: 'right'},
        {text: data.customerTaxId, fontSize: 9, margin: [10, 0, 0, 0]}
      ], margin: [0, 2, 0, 0]}
    ]
  };
}
```

### Totals Calculation Block
```javascript
// Standard flow: Subtotal -> Discount -> After Discount -> VAT -> Total
var totalPrice = parseFloat(data.claimAmount) || 0;
var discount = parseFloat(data.discount) || 0;
var displayPrice = discount > 0 ? totalPrice + discount : totalPrice;
var vatRate = 0.07;
var vatAmount = Math.round(totalPrice * vatRate * 100) / 100;
var totalAmount = totalPrice + vatAmount;

// Table rows:
// 1. Total Price = displayPrice
// 2. Discount = discount (only if > 0)
// 3. After Discount = totalPrice (only if discount > 0)
// 4. VAT = vatAmount (always calculated on post-discount amount)
// 5. Total Amount = totalAmount
```

### Bilingual Label Pattern
```javascript
// Thai / English format used throughout
{text: 'รายการ / Description', fontSize: 9, bold: true}
{text: 'จำนวนเงิน / Amount', fontSize: 9, bold: true}
{text: 'ผู้รับเงิน (Collector)', fontSize: 8, bold: true}

// For non-Thai bilingual documents, follow same pattern:
{text: '品名 / Description', fontSize: 9, bold: true}  // Japanese
{text: '金额 / Amount', fontSize: 9, bold: true}        // Chinese
```

### Multi-Copy Generation
```javascript
// Invoice: 5 copies, Receipt: 4 copies
var copies = docType === 'receipt'
  ? ['ORIGINAL', 'COPY 1', 'COPY 2', 'COPY 3']
  : ['ORIGINAL', 'COPY 1', 'COPY 2', 'COPY 3', 'COPY 4'];

var content = [];
for (var i = 0; i < copies.length; i++) {
  content = content.concat(buildPage(data, copies[i], i === 0, docType));
}
```

### Helper Functions Reference
```javascript
// Right-aligned label cell (for no-border tables)
function rightLabel(text) {
  return {text: text, fontSize: 9, bold: true, alignment: 'right',
          border: [false,false,false,false]};
}

// Left-aligned value cell
function leftValue(text) {
  return {text: text || '', fontSize: 9, alignment: 'left',
          border: [false,false,false,false]};
}
```

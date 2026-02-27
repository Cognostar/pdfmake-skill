// generate-vfs.js
// Generalized pdfmake VFS font file generator
//
// Usage:
//   node generate-vfs.js FontName-Regular.ttf [FontName-Bold.ttf] [FontName-Italic.ttf] [FontName-BoldItalic.ttf]
//
// - Regular is required; Bold/Italic/BoldItalic are optional with fallbacks
// - Bold      falls back to Regular if not provided
// - Italic    falls back to Regular if not provided
// - BoldItalic falls back to Bold if not provided
// - Font family name is derived from the Regular file name
// - Output: vfs_fonts_custom.js in the current working directory

'use strict';

var fs = require('fs');
var path = require('path');

var args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Usage: node generate-vfs.js FontName-Regular.ttf [FontName-Bold.ttf] [FontName-Italic.ttf] [FontName-BoldItalic.ttf]');
  console.log('');
  console.log('Arguments:');
  console.log('  FontName-Regular.ttf     (required) Path to the Regular weight font file');
  console.log('  FontName-Bold.ttf        (optional) Path to the Bold weight font file');
  console.log('  FontName-Italic.ttf      (optional) Path to the Italic variant font file');
  console.log('  FontName-BoldItalic.ttf  (optional) Path to the BoldItalic variant font file');
  console.log('');
  console.log('Fallback rules:');
  console.log('  Bold        -> Regular (if not provided)');
  console.log('  Italic      -> Regular (if not provided)');
  console.log('  BoldItalic  -> Bold    (if not provided)');
  console.log('');
  console.log('Output: vfs_fonts_custom.js in the current working directory');
  console.log('');
  console.log('Example:');
  console.log('  node generate-vfs.js NotoSansThai-Regular.ttf NotoSansThai-Bold.ttf');
  process.exit(0);
}

// --- Resolve font file paths ---

var regularPath = path.resolve(args[0]);
var boldPath = args[1] ? path.resolve(args[1]) : null;
var italicPath = args[2] ? path.resolve(args[2]) : null;
var boldItalicPath = args[3] ? path.resolve(args[3]) : null;

// Validate Regular (required)
if (!fs.existsSync(regularPath)) {
  console.error('ERROR: Regular font file not found: ' + regularPath);
  process.exit(1);
}

// Validate optional files if provided
if (boldPath && !fs.existsSync(boldPath)) {
  console.error('ERROR: Bold font file not found: ' + boldPath);
  process.exit(1);
}
if (italicPath && !fs.existsSync(italicPath)) {
  console.error('ERROR: Italic font file not found: ' + italicPath);
  process.exit(1);
}
if (boldItalicPath && !fs.existsSync(boldItalicPath)) {
  console.error('ERROR: BoldItalic font file not found: ' + boldItalicPath);
  process.exit(1);
}

// --- Derive font family name ---

var regularBasename = path.basename(regularPath, path.extname(regularPath));
var familyName = regularBasename
  .replace(/[-_]?(Regular|Bold|Italic|BoldItalic|Light|Medium|SemiBold|ExtraBold|Black|Thin)$/i, '')
  .replace(/[-_]$/, '');

console.log('Font family: ' + familyName);

// --- Build VFS key names ---

var regularKey = path.basename(regularPath);
var boldKey = boldPath ? path.basename(boldPath) : regularKey;
var italicKey = italicPath ? path.basename(italicPath) : regularKey;
var boldItalicKey = boldItalicPath ? path.basename(boldItalicPath) : boldKey;

console.log('Regular:     ' + regularKey);
console.log('Bold:        ' + boldKey + (boldPath ? '' : ' (fallback to Regular)'));
console.log('Italic:      ' + italicKey + (italicPath ? '' : ' (fallback to Regular)'));
console.log('BoldItalic:  ' + boldItalicKey + (boldItalicPath ? '' : (boldPath ? ' (fallback to Bold)' : ' (fallback to Regular)')));

// --- Read and base64-encode ---

console.log('');
console.log('Reading font files...');

var regularB64 = fs.readFileSync(regularPath).toString('base64');
var boldB64 = boldPath ? fs.readFileSync(boldPath).toString('base64') : regularB64;
var italicB64 = italicPath ? fs.readFileSync(italicPath).toString('base64') : regularB64;
var boldItalicB64 = boldItalicPath ? fs.readFileSync(boldItalicPath).toString('base64') : boldB64;

// --- Collect unique VFS entries ---

var vfsEntries = {};
var vfsKeys = [];

function addEntry(key, data) {
  if (!(key in vfsEntries)) {
    vfsEntries[key] = data;
    vfsKeys.push(key);
  }
}

addEntry(regularKey, regularB64);
addEntry(boldKey, boldB64);
addEntry(italicKey, italicB64);
addEntry(boldItalicKey, boldItalicB64);

// --- Build output ---

var date = new Date().toISOString().split('T')[0];
var vfsBody = '';
for (var i = 0; i < vfsKeys.length; i++) {
  var comma = i < vfsKeys.length - 1 ? ',' : '';
  vfsBody += '  "' + vfsKeys[i] + '": "' + vfsEntries[vfsKeys[i]] + '"' + comma + '\n';
}

var outputJs =
  '// ' + familyName + ' font for pdfmake - Generated ' + date + '\n' +
  '// Font family: ' + familyName + '\n' +
  '// Keys: ' + vfsKeys.join(', ') + '\n' +
  'this.pdfMake = this.pdfMake || {};\n' +
  'this.pdfMake.vfs = {\n' +
  vfsBody +
  '};\n';

var outputPath = path.join(process.cwd(), 'vfs_fonts_custom.js');
fs.writeFileSync(outputPath, outputJs);

var sizeMB = (fs.statSync(outputPath).size / 1024 / 1024).toFixed(2);
console.log('');
console.log('Generated: ' + outputPath);
console.log('File size: ' + sizeMB + ' MB');

// generate-images.js
// Generalized image-to-base64 generator for pdfmake projects
//
// Usage:
//   node generate-images.js [--var VARNAME] --name filepath [--name filepath ...]
//
// Options:
//   --var VARNAME    Variable name in generated JS (default: PDF_IMAGES)
//   --NAME filepath  Add an image with key NAME from filepath
//
// Examples:
//   node generate-images.js --logo logo.png --stamp stamp.png
//   node generate-images.js --var INVOICE_IMAGES --logo logo.png --signature sig.png
//
// Supported formats: PNG, JPEG (.jpg, .jpeg)
// Output: pdf-images.js in the current working directory

'use strict';

var fs = require('fs');
var path = require('path');

// --- Argument parsing ---

var rawArgs = process.argv.slice(2);

if (rawArgs.length === 0) {
  printUsage();
  process.exit(0);
}

function printUsage() {
  console.log('');
  console.log('Usage:');
  console.log('  node generate-images.js [--var VARNAME] --NAME filepath [--NAME filepath ...]');
  console.log('');
  console.log('Options:');
  console.log('  --var VARNAME    JS variable name in output file (default: PDF_IMAGES)');
  console.log('  --NAME filepath  Add an image with key NAME from filepath');
  console.log('');
  console.log('Supported formats: .png, .jpg, .jpeg');
  console.log('Output file: pdf-images.js (written to current working directory)');
  console.log('');
  console.log('Examples:');
  console.log('  node generate-images.js --logo logo.png --stamp stamp.png');
  console.log('  node generate-images.js --var INVOICE_IMAGES --logo logo.png');
}

var varName = 'PDF_IMAGES';
var images = [];
var i = 0;

while (i < rawArgs.length) {
  var token = rawArgs[i];

  if (token === '--var') {
    i++;
    if (i >= rawArgs.length) {
      console.error('ERROR: --var requires a value');
      process.exit(1);
    }
    varName = rawArgs[i];
  } else if (/^--[a-zA-Z_][a-zA-Z0-9_]*$/.test(token)) {
    var name = token.slice(2);
    i++;
    if (i >= rawArgs.length) {
      console.error('ERROR: --' + name + ' requires a file path value');
      process.exit(1);
    }
    images.push({name: name, filePath: rawArgs[i]});
  } else {
    console.error('ERROR: Unrecognized argument: ' + token);
    printUsage();
    process.exit(1);
  }
  i++;
}

if (images.length === 0) {
  console.error('ERROR: No image arguments provided.');
  printUsage();
  process.exit(1);
}

// --- Image utilities ---

var SUPPORTED_EXTS = ['.png', '.jpg', '.jpeg'];

function getMimeType(filePath) {
  var ext = path.extname(filePath).toLowerCase();
  return ext === '.png' ? 'image/png' : 'image/jpeg';
}

function toDataUri(filePath) {
  var mime = getMimeType(filePath);
  var base64 = fs.readFileSync(filePath).toString('base64');
  return 'data:' + mime + ';base64,' + base64;
}

function formatSize(bytes) {
  return (bytes / 1024).toFixed(1) + ' KB';
}

// --- Main ---

console.log('');
console.log('Processing ' + images.length + ' image(s)...');
console.log('');

var entries = [];

images.forEach(function(img) {
  var filePath = path.isAbsolute(img.filePath)
    ? img.filePath
    : path.join(process.cwd(), img.filePath);

  if (!fs.existsSync(filePath)) {
    console.warn('WARNING: File not found: ' + filePath);
    console.warn('         Key "' + img.name + '" will be set to null');
    entries.push({name: img.name, value: 'null'});
    return;
  }

  var ext = path.extname(filePath).toLowerCase();
  if (SUPPORTED_EXTS.indexOf(ext) === -1) {
    console.warn('WARNING: Unsupported format: ' + ext + ' (' + img.name + ')');
    console.warn('         Supported formats: ' + SUPPORTED_EXTS.join(', '));
    entries.push({name: img.name, value: 'null'});
    return;
  }

  var stat = fs.statSync(filePath);
  var dataUri = toDataUri(filePath);
  entries.push({name: img.name, value: '"' + dataUri + '"'});
  console.log('OK  ' + img.name + ': ' + path.basename(filePath) + ' (' + formatSize(stat.size) + ')');
});

console.log('');

// --- Build output ---

var today = new Date().toISOString().split('T')[0];
var lines = [];
lines.push('// PDF images - Generated ' + today);
lines.push('// Keys: ' + entries.map(function(e) { return e.name; }).join(', '));
lines.push('var ' + varName + ' = {');

entries.forEach(function(entry, idx) {
  var comma = idx < entries.length - 1 ? ',' : '';
  lines.push('  ' + entry.name + ': ' + entry.value + comma);
});

lines.push('};');
lines.push('');

var outPath = path.join(process.cwd(), 'pdf-images.js');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');

var outSize = formatSize(fs.statSync(outPath).size);
console.log('Generated: pdf-images.js (' + outSize + ')');
console.log('Variable:  var ' + varName + ' = { ' + entries.map(function(e) { return e.name; }).join(', ') + ' }');
console.log('');

const fs = require('fs');
const path = require('path');

const base = 'node_modules/expo/node_modules/@expo/cli/build/src';

function patchFile(relPath) {
  const fullPath = path.join(base, relPath);
  if (!fs.existsSync(fullPath)) {
    console.log('SKIP (missing):', relPath);
    return;
  }
  let content = fs.readFileSync(fullPath, 'utf8');
  const original = content;
  
  // Replace all <script src= with <script type="module" src=
  // But skip ones already having type=
  content = content.replaceAll('<script src=', '<script type="module" src=');
  content = content.replaceAll('<script crossorigin src=', '<script type="module" crossorigin src=');
  
  if (content !== original) {
    fs.writeFileSync(fullPath, content);
    console.log('PATCHED:', relPath);
  } else {
    console.log('NO CHANGE:', relPath);
  }
}

patchFile('export/html.js');
patchFile('export/exportStaticAsync.js');
patchFile('start/server/metro/metroErrorInterface.js');
patchFile('start/server/middleware/DomComponentsMiddleware.js');

// Verify
console.log('\n--- Verification ---');
const files = [
  'export/html.js',
  'export/exportStaticAsync.js', 
  'start/server/metro/metroErrorInterface.js',
  'start/server/middleware/DomComponentsMiddleware.js'
];
files.forEach(f => {
  const full = path.join(base, f);
  if (!fs.existsSync(full)) return;
  const t = fs.readFileSync(full, 'utf8');
  const unpatched = (t.match(/<script src=/g) || []).length;
  const patched = (t.match(/<script type="module"/g) || []).length;
  console.log(f + ': ' + patched + ' module tags, ' + unpatched + ' classic tags');
});

console.log('\nAll done!');

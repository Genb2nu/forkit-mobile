const fs = require('fs');
const p = 'node_modules/jsc-safe-url/index.js';
let t = fs.readFileSync(p, 'utf8');

// Replace the error throw with a passthrough for root path
const oldCode = `(parsedUrl.path === "" || parsedUrl.path === "/")
  ) {
    throw new Error(
      \`The given URL "\${urlToConvert}" has an empty path and cannot be converted to a JSC-safe format.\`
    );
  }`;

const newCode = `(parsedUrl.path === "")
  ) {
    throw new Error(
      \`The given URL "\${urlToConvert}" has an empty path and cannot be converted to a JSC-safe format.\`
    );
  }`;

if (t.includes('parsedUrl.path === "" || parsedUrl.path === "/"')) {
  t = t.replace('parsedUrl.path === "" || parsedUrl.path === "/"', 'parsedUrl.path === ""');
  fs.writeFileSync(p, t);
  console.log('PATCHED jsc-safe-url: removed "/" from empty path check');
} else {
  console.log('Pattern not found - checking current state...');
  console.log('Has path === "":', t.includes('parsedUrl.path === ""'));
}

import sharp from 'sharp';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const assetsDir = join(__dirname, '..', 'assets');

const BG = '#0f0d0a';
const FIRE = '#f97316';
const CREAM = '#f5f0e8';

async function generateIcon() {
  const svg = `<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
    <rect width="1024" height="1024" fill="${BG}"/>
    <defs>
      <radialGradient id="glow" cx="50%" cy="50%" r="45%">
        <stop offset="0%" stop-color="${FIRE}" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="${FIRE}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="512" cy="512" r="400" fill="url(#glow)"/>
    <text x="512" y="400" font-family="serif" font-size="320" fill="${CREAM}" text-anchor="middle" dominant-baseline="middle"></text>
    <text x="512" y="700" font-family="serif" font-size="140" fill="${CREAM}" text-anchor="middle" dominant-baseline="middle"></text>
  </svg>`;
  await sharp(Buffer.from(svg)).resize(1024, 1024).png().toFile(join(assetsDir, 'icon.png'));
  console.log('icon.png done');
}

async function generateSplash() {
  const w = 1284, h = 2778;
  const svg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${w}" height="${h}" fill="${BG}"/>
    <defs>
      <radialGradient id="glow2" cx="50%" cy="50%" r="30%">
        <stop offset="0%" stop-color="${FIRE}" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="${FIRE}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#glow2)"/>
    <text x="${w/2 - 180}" y="${h/2 - 10}" font-family="Georgia,serif" font-weight="900" font-size="120" fill="${CREAM}" text-anchor="middle" dominant-baseline="middle">Fork</text>
    <text x="${w/2 + 50}" y="${h/2 - 10}" font-family="serif" font-size="100" text-anchor="middle" dominant-baseline="middle"></text>
    <text x="${w/2 + 220}" y="${h/2 - 10}" font-family="Georgia,serif" font-weight="900" font-size="120" fill="${FIRE}" text-anchor="middle" dominant-baseline="middle">It</text>
    <text x="${w/2}" y="${h/2 + 100}" font-family="sans-serif" font-size="32" fill="rgba(245,240,232,0.45)" text-anchor="middle" dominant-baseline="middle">Swipe. Cook. Share.</text>
  </svg>`;
  await sharp(Buffer.from(svg)).resize(w, h).png().toFile(join(assetsDir, 'splash.png'));
  console.log('splash.png done');
}

async function generateAdaptive() {
  const svg = `<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
    <text x="512" y="420" font-family="serif" font-size="340" fill="${CREAM}" text-anchor="middle" dominant-baseline="middle"></text>
    <text x="512" y="720" font-family="serif" font-size="130" fill="${CREAM}" text-anchor="middle" dominant-baseline="middle"></text>
  </svg>`;
  await sharp(Buffer.from(svg)).resize(1024, 1024).png().toFile(join(assetsDir, 'android-icon-foreground.png'));
  console.log('android-icon-foreground.png done');
}

await generateIcon();
await generateSplash();
await generateAdaptive();
console.log('All assets generated!');
// Renders the toolbar and store icons from the SVG sources in assets/brand/:
// icon-small.svg (same design, fine detail removed) for 16 and 32 px,
// icon.svg for 48 and 128 px.
// Usage: node scripts/make-icons.mjs   (needs rsvg-convert: brew install librsvg)
import { execFileSync } from 'node:child_process';

const sizes = { 16: 'icon-small.svg', 32: 'icon-small.svg', 48: 'icon.svg', 128: 'icon.svg' };
for (const [size, src] of Object.entries(sizes)) {
  execFileSync('rsvg-convert', ['-w', size, '-h', size, `assets/brand/${src}`, '-o', `static/icons/icon${size}.png`]);
}
console.log('Wrote static/icons/icon{16,32,48,128}.png');

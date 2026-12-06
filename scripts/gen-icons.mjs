// Gera os ícones PNG do PWA a partir de um SVG (copo de cachaça a giz na lousa).
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const glass = (s = 1, dx = 0, dy = 0) => `
  <g transform="translate(${dx} ${dy}) scale(${s})">
    <clipPath id="c"><path d="M150 140 L180 400 Q256 412 332 400 L362 140Z"/></clipPath>
    <rect x="120" y="215" width="280" height="200" fill="#f0b83c" clip-path="url(#c)"/>
    <path d="M156 215 Q256 205 356 215" stroke="#fff3cf" stroke-width="8" fill="none" clip-path="url(#c)"/>
    <path d="M146 130 L178 404 Q256 418 334 404 L366 130" fill="none" stroke="#f1ece0" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>
    <ellipse cx="256" cy="130" rx="110" ry="12" fill="none" stroke="#f1ece0" stroke-width="10"/>
    <path d="M152 180 L360 180" stroke="#f1ece0" stroke-width="7"/>
  </g>`;

const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" ${pad ? '' : 'rx="96"'} fill="#131b17"/>
  ${pad ? glass(0.72, 72, 78) : glass(1, 0, 0)}
</svg>`;

writeFileSync('public/favicon.svg', svg(false));
const out = [
  ['public/pwa-192x192.png', 192, false],
  ['public/pwa-512x512.png', 512, false],
  ['public/maskable-512x512.png', 512, true],
  ['public/apple-touch-icon.png', 180, true],
];
for (const [file, size, pad] of out) {
  await sharp(Buffer.from(svg(pad))).resize(size, size).png().toFile(file);
  console.log('ok', file);
}

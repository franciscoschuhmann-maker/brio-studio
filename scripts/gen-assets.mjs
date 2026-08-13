/**
 * Genera los assets binarios (OG image y apple-touch-icon) a partir de SVG
 * definidos acá mismo. Se corre a mano cuando cambia la marca:
 *
 *   node scripts/gen-assets.mjs
 *
 * Se versiona el resultado en public/ para que el build no dependa de sharp.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import sharp from 'sharp';

const INK = '#0d0f12';
const BONE = '#fbfaf7';
const VERMILION = '#de4326';
const MUTED = '#a9b1bd';

/** Marca del estudio: el "corchete de composición". */
const mark = (x, y, scale, color, width) => `
  <g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}"
     stroke-width="${width}" stroke-linecap="square">
    <path d="M8.5 3.5h-5v17h5"/>
    <path d="M15.5 3.5h5v17h-5"/>
    <path d="M12 9.5v5" stroke-width="${width * 1.22}"/>
  </g>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${INK}"/>
  <circle cx="1080" cy="70" r="300" fill="${VERMILION}" opacity="0.13"/>
  ${mark(80, 74, 2.4, VERMILION, 2.3)}
  <text x="146" y="118" font-family="Bricolage Grotesque, Segoe UI, sans-serif"
        font-size="34" font-weight="600" fill="${BONE}" letter-spacing="-0.5">Estudio Web</text>
  <text x="80" y="300" font-family="Bricolage Grotesque, Segoe UI, sans-serif"
        font-size="82" font-weight="650" fill="${BONE}" letter-spacing="-2.6">Una web que haga</text>
  <text x="80" y="392" font-family="Bricolage Grotesque, Segoe UI, sans-serif"
        font-size="82" font-weight="650" fill="${BONE}" letter-spacing="-2.6">justicia a lo que ofrecés.</text>
  <rect x="80" y="440" width="76" height="4" fill="${VERMILION}"/>
  <text x="80" y="508" font-family="Public Sans, Segoe UI, sans-serif"
        font-size="27" fill="${MUTED}">Webs y landing pages para negocios, profesionales,</text>
  <text x="80" y="546" font-family="Public Sans, Segoe UI, sans-serif"
        font-size="27" fill="${MUTED}">autores, creadores y proyectos de cualquier rubro.</text>
</svg>`;

const touch = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" rx="38" fill="${INK}"/>
  ${mark(42, 42, 4.05, VERMILION, 2.5)}
</svg>`;

const targets = [
  { file: 'public/og/default.png', svg: og },
  { file: 'public/apple-touch-icon.png', svg: touch },
];

for (const { file, svg } of targets) {
  mkdirSync(dirname(file), { recursive: true });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  writeFileSync(file, png);
  console.log(`✓ ${file} (${(png.length / 1024).toFixed(1)} KB)`);
}

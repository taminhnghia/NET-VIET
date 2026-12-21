import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const root = process.cwd();
const buildDir = path.join(root, 'build');
const logoSvgPath = path.join(root, 'public', 'logo.svg');
const faviconSvgPath = path.join(root, 'public', 'favicon.svg');

fs.mkdirSync(buildDir, { recursive: true });

// Desktop app icon (1024x1024 PNG from unified favicon/badge SVG)
await sharp(faviconSvgPath, { density: 300 })
  .resize(1024, 1024)
  .png()
  .toFile(path.join(buildDir, 'icon.png'));

// Android / Web standard 512x512 icon
await sharp(faviconSvgPath, { density: 300 })
  .resize(512, 512)
  .png()
  .toFile(path.join(buildDir, 'icon-512.png'));

// Logo mark 512x512 PNG
if (fs.existsSync(logoSvgPath)) {
  await sharp(logoSvgPath, { density: 300 })
    .resize(512, 512)
    .png()
    .toFile(path.join(buildDir, 'logo-512.png'));
}

console.log('Generated unified NétViệt icons in build/');

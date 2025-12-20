/*
  Upscale and sharpen login background image using sharp.
  - Source: src/assets/backgrounds/login-bg.jpg
  - Output: public/assets/login-bg@2x.jpg

  Usage:
    npm install sharp
    node scripts/upscale-login-bg.js
*/

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const srcPath = path.resolve(__dirname, '../src/assets/backgrounds/login-bg.png');
const outDir = path.resolve(__dirname, '../public/assets');
const outPath = path.join(outDir, 'login-bg@2x.png');

(async () => {
  try {
    if (!fs.existsSync(srcPath)) {
      console.error('Source image not found at', srcPath);
      process.exit(1);
    }

    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    const meta = await sharp(srcPath).metadata();
    const width = meta.width || 1200;
    const height = meta.height || Math.round(width * 9 / 16);

    console.log('Source dimensions:', meta.width, 'x', meta.height);
    console.log('Upscaling to 2x and sharpening...');

    await sharp(srcPath)
      .resize({ width: Math.round(width * 2) })
      .sharpen()
      .jpeg({ quality: 88, chromaSubsampling: '4:4:4' })
      .toFile(outPath);

    console.log('HD image created at', outPath);
  } catch (err) {
    console.error('Failed to upscale image:', err);
    process.exit(1);
  }
})();

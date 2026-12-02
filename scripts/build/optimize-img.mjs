/**
 * 按实际显示尺寸输出 2x 图，压掉冗余体积。
 * node scripts/build/optimize-img.mjs
 */
import sharp from 'sharp';
import { statSync, renameSync, existsSync } from 'node:fs';

const jobs = [
  // 显示高 54px → 2x 108px，留余量到 140px
  { src: 'public/img/logo-studio-wide.png', w: 340, fmt: 'png' },
  { src: 'public/img/logo-title.png', w: 320, fmt: 'png' },
  // 木牌显示宽 ~560 → 2x 1120
  { src: 'public/img/notice-board.png', w: 1120, fmt: 'png' },
  { src: 'public/img/mail-glass-plate.png', w: 1200, fmt: 'png' },
];

for (const j of jobs) {
  if (!existsSync(j.src)) continue;
  const before = statSync(j.src).size;
  const tmp = j.src.replace(/\.(\w+)$/, '.opt.$1');
  await sharp(j.src)
    .resize({ width: j.w, withoutEnlargement: true })
    .png({ compressionLevel: 9, quality: 88, palette: true, effort: 10 })
    .toFile(tmp);
  renameSync(tmp, j.src);
  const after = statSync(j.src).size;
  console.log(
    j.src.split('/').pop().padEnd(26),
    (before / 1024).toFixed(0).padStart(6) + 'KB →',
    (after / 1024).toFixed(0).padStart(5) + 'KB'
  );
}

// 大 JPEG 重新编码
for (const src of ['public/img/notice-event.jpg', 'public/img/notice-s1-finish.jpg', 'public/img/cover-s1.jpg']) {
  if (!existsSync(src)) continue;
  const before = statSync(src).size;
  const tmp = src.replace(/\.jpg$/, '.opt.jpg');
  await sharp(src).resize({ width: 1400, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(tmp);
  renameSync(tmp, src);
  const after = statSync(src).size;
  console.log(src.split('/').pop().padEnd(26), (before / 1024).toFixed(0).padStart(6) + 'KB →', (after / 1024).toFixed(0).padStart(5) + 'KB');
}

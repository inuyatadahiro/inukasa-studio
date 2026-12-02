import sharp from 'sharp';

// 更激进的透明化：把深色背景彻底挖掉
const buf = await sharp('public/img/guest-avatar.jpg').ensureAlpha()
  .raw().toBuffer({ resolveWithObject: true });
const { data, info } = buf;
// 先用四角采样确定背景色
const px = (x, y) => {
  const i = (y * info.width + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
};
const c1 = px(3, 3), c2 = px(info.width - 4, 3), c3 = px(3, info.height - 4), c4 = px(info.width - 4, info.height - 4);
const bg = [0, 1, 2].map((k) => Math.round((c1[k] + c2[k] + c3[k] + c4[k]) / 4));
console.log('背景色采样:', bg);

for (let i = 0; i < data.length; i += 4) {
  const dr = data[i] - bg[0], dg = data[i + 1] - bg[1], db = data[i + 2] - bg[2];
  const dist = Math.sqrt((dr * dr + dg * dg + db * db) / 3);
  if (dist < 42) data[i + 3] = 0;
  else if (dist < 80) data[i + 3] = Math.round(255 * ((dist - 42) / 38));
}
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .resize(120, 120)
  .png({ compressionLevel: 9 })
  .toFile('public/img/guest-avatar.png');
console.log('guest avatar redone');

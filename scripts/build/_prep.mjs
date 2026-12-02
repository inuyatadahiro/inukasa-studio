import sharp from 'sharp';

// 游客头像：黑底转透明，缩到 2x 显示尺寸
const buf = await sharp('public/img/guest-avatar.jpg').ensureAlpha()
  .raw().toBuffer({ resolveWithObject: true });
const { data, info } = buf;
for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  // 纯黑背景 → 透明
  if (r < 26 && g < 26 && b < 26) data[i + 3] = 0;
}
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .resize(120, 120)
  .png({ compressionLevel: 9, quality: 90 })
  .toFile('public/img/guest-avatar.png');

console.log('guest avatar done');

// 加载动画缩小
await sharp('public/img/blue_fox_pixel_flight_loading.gif', { animated: true })
  .resize({ width: 360 })
  .gif()
  .toFile('public/img/loader.gif');
console.log('loader done');

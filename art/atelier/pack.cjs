// Source PNGs are independent, transparent ImageGen drawings. No map pixels.
// Frame seams and foot pivots in original pixels. Render one copy per pose.
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const sheets = {
  cael: { x: [0, 310, 624, 937, 1254], y: [0, 309, 621, 936, 1254] },
  elara: { x: [0, 310, 624, 937, 1254], y: [0, 312, 624, 937, 1254] },
  town: { x: [0, 270, 523, 743, 997, 1254], y: [0, 312, 622, 942, 1254] },
  letter: {
    x: [0, 446, 884, 1336, 1774],
    y: [0, 446, 887],
    pivot: [228, 666, 1114, 1549, 192, 635, 1121, 1566],
    unit: 422,
  },
  caelFight: {
    x: [0, 348, 744, 1086],
    y: [0, 366, 690, 1080, 1448],
    pivot: [159, 508, 877, 155, 492, 881, 155, 514, 887, 154, 471, 881],
    unit: 314,
  },
  elaraFight: {
    x: [0, 345, 735, 1086],
    y: [0, 355, 713, 1077, 1448],
    pivot: [160, 486, 885, 158, 520, 904, 161, 535, 898, 167, 477, 878],
    unit: 330,
  },
  nudo: { x: [0, 422, 830, 1254], y: [0, 293, 594, 912, 1254], unit: 405 },
};
async function pack({ name, src, x, y, pivot, unit }) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const fight = name.endsWith('Fight'),
    boss = name === 'nudo';
  const width = boss ? 240 : fight ? 192 : 128,
    height = boss ? 180 : fight ? 144 : 128;
  const feet = boss ? 168 : fight ? 134 : 119;
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  const cols = x.length - 1;
  canvas.width = width * cols;
  canvas.height = height * (y.length - 1);
  ctx.imageSmoothingQuality = 'high';
  const parts = document.createElement('canvas');
  parts.width = image.width;
  parts.height = image.height;
  const cut = parts.getContext('2d', { willReadFrequently: true });
  cut.drawImage(image, 0, 0);
  const bounds = [];
  for (let row = 0; row < y.length - 1; row++)
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      const edges =
        name === 'elaraFight' && row === 3
          ? [0, 309, 644, 1086]
          : name === 'caelFight' && row === 3
            ? [0, 310, 686, 1086]
            : name === 'town' && row === 3
              ? [0, 268, 503, 726, 1006, 1254]
              : x;
      const left = edges[col],
        top = y[row],
        w = edges[col + 1] - left,
        h = y[row + 1] - top;
      const chunk = cut.getImageData(left, top, w, h),
        data = chunk.data;
      let l = w,
        r = 0,
        a = h,
        b = 0;
      // Ignore near-transparent matte dust when measuring and packing.
      for (let j = 0; j < w * h; j++) {
        if (data[j * 4 + 3] < 100) {
          data[j * 4 + 3] = 0;
          continue;
        }
        const u = j % w,
          v = Math.floor(j / w);
        l = Math.min(l, u);
        r = Math.max(r, u);
        a = Math.min(a, v);
        b = Math.max(b, v);
      }
      cut.putImageData(chunk, left, top);
      const anchor = pivot?.[i] ?? left + (l + r + 1) / 2;
      const span = Math.max(left + r + 1 - anchor, anchor - left - l);
      const scale = Math.min(
        (width / 2 - 2) / span,
        (feet - 2) / (b - a + 1),
        boss ? 228 / unit : fight ? 105 / unit : 108 / (unit || b - a + 1),
      );
      bounds.push([left + l, top + a, left + r, top + b, +(scale * (b - a + 1)).toFixed(1)]);
      ctx.drawImage(
        parts,
        left + l,
        top + a,
        r - l + 1,
        b - a + 1,
        col * width + width / 2 + (left + l - anchor) * scale,
        row * height + feet - (b - a + 1) * scale,
        (r - l + 1) * scale,
        (b - a + 1) * scale,
      );
    }
  if (boss) {
    // Paint from the extinguished ceramic socket (cell 9) over each active
    // pose, so an isolated focus stays dark during the next attack.
    const expanded = document.createElement('canvas');
    expanded.width = canvas.width;
    expanded.height = height * 7;
    const out = expanded.getContext('2d');
    out.drawImage(canvas, 0, 0);
    out.drawImage(canvas, 0, 0, canvas.width, 3 * height, 0, 4 * height, canvas.width, 3 * height);
    const sockets = [
      [142, 89],
      [136, 91],
      [139, 92],
      [129, 73],
      [94, 83],
      [134, 96],
      [140, 111],
      [134, 63],
      [145, 66],
    ];
    sockets.forEach(([x, y], i) => {
      out.save();
      out.translate((i % 3) * width + x, (4 + Math.floor(i / 3)) * height + y);
      out.beginPath();
      out.ellipse(0, 0, 13, 16, -0.3, 0, 2 * Math.PI);
      out.clip();
      out.drawImage(canvas, -139, -(3 * height + 91));
      out.restore();
    });
    return [expanded.toDataURL('image/webp', 0.97).split(',')[1], bounds];
  }
  return [canvas.toDataURL('image/webp', 0.97).split(',')[1], bounds];
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    const page = await browser.newPage();
    fs.mkdirSync('dist/atelier', { recursive: true });
    for (const [name, grid] of Object.entries(sheets)) {
      if (process.argv[2] && name !== process.argv[2]) continue;
      const src =
        'data:image/png;base64,' +
        fs.readFileSync('art/atelier/' + name + '.png').toString('base64');
      const [img, bounds] = await page.evaluate(pack, { name, src, ...grid });
      console.log(name, JSON.stringify(bounds));
      fs.writeFileSync('dist/atelier/' + name + '.webp', Buffer.from(img, 'base64'));
    }
  } finally {
    await browser.close();
  }
})();

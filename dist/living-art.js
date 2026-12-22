// Coordinates in the 576 × 384 contact print. No independent map or camera space.
(() => {
  if (!window.CenizasWebDev?.isLiving?.()) return;
  const places = {
    plaza: {
      bell: [[365, 37, 13, 19]],
      current: [
        [275, 231, 72, 15],
        [275, 209, 22, 6],
      ],
      fall: [
        [274, 198, 6, 18],
        [266, 217, 9, 16],
        [284, 217, 8, 16],
        [298, 237, 14, 8],
        [255, 237, 12, 8],
      ],
      flag: [
        [171, 239, 13, 35],
        [392, 270, 16, 39],
        [377, 173, 12, 31],
        [364, 81, 17, 37],
        [271, 151, 11, 28],
        [457, 129, 15, 49],
      ],
      wind: [
        [223, 244, 42, 32],
        [271, 255, 68, 23],
        [322, 243, 35, 38],
        [380, 287, 53, 36],
        [102, 209, 35, 36],
        [147, 189, 42, 33],
        [255, 340, 65, 52],
        [213, 40, 103, 78],
        [443, 267, 52, 38],
        [141, 286, 40, 38],
        [53, 119, 60, 58],
      ],
      lamp: [
        [169, 209, 33],
        [394, 236, 35],
        [223, 310, 28],
        [378, 141, 23],
        [508, 203, 28],
      ],
      smoke: [[18, 268, 26, 50]],
      distance: [[307, 30, 72, 40]],
      cover: [
        [
          268, 208, 280, 208, 280, 221, 313, 229, 307, 244, 333, 249, 317, 264, 270, 270, 221, 265,
          207, 252, 224, 242, 239, 227, 269, 222,
        ],
        [412, 169, 438, 155, 464, 170, 459, 209, 418, 205],
        [0, 265, 49, 244, 112, 287, 145, 318, 107, 340, 61, 330, 0, 366],
      ],
      sound: [
        ['spring', 274, 224],
        ['square', 415, 172],
        ['leaves', 160, 119],
      ],
    },
    bosque: {
      current: [
        [421, 164, 61, 17],
        [395, 192, 56, 22],
        [433, 226, 56, 17],
        [344, 296, 58, 26],
        [352, 321, 64, 39],
        [390, 367, 100, 32],
      ],
      fall: [
        [437, 146, 31, 25],
        [397, 201, 27, 19],
        [336, 281, 35, 16],
        [362, 351, 34, 23],
        [390, 374, 53, 23],
      ],
      wind: [
        [75, 171, 67, 42],
        [106, 297, 76, 46],
        [186, 245, 61, 38],
        [212, 306, 84, 42],
        [240, 173, 66, 35],
        [277, 193, 53, 27],
        [342, 152, 50, 52],
        [472, 176, 40, 51],
        [501, 319, 76, 45],
        [525, 95, 68, 55],
        [117, 36, 141, 70],
        [303, 54, 55, 60],
        [31, 258, 52, 74],
      ],
      flag: [
        [291, 227, 12, 22],
        [403, 247, 13, 26],
      ],
      lamp: [
        [288, 211, 22],
        [406, 223, 25],
        [424, 212, 24],
        [325, 194, 21],
      ],
      haze: [
        [368, 114, 178, 62],
        [436, 152, 76, 30],
      ],
      distance: [[401, 41, 134, 75]],
      cover: [
        [288, 237, 325, 239, 355, 245, 400, 265, 402, 281, 364, 263, 333, 255, 290, 267],
        [101, 171, 116, 165, 145, 175, 153, 201, 177, 213, 159, 223, 112, 213],
        [504, 296, 556, 314, 576, 324, 576, 342, 526, 325, 503, 316],
      ],
      sound: [
        ['river', 352, 274],
        ['leaves', 170, 128],
        ['breeze', 429, 106],
      ],
    },
    taller: {
      lamp: [
        [416, 144, 106],
        [390, 169, 59],
        [93, 135, 52],
        [106, 225, 38],
        [347, 211, 47],
        [276, 275, 44],
        [294, 347, 40],
        [403, 294, 42],
        [451, 22, 38],
      ],
      fire: [
        [418, 135, 24, 27],
        [411, 142, 15, 20],
        [424, 140, 12, 19],
      ],
      smoke: [
        [418, 125, 46, 62],
        [408, 125, 23, 51],
      ],
      wheel: [
        [500, 180, 44, 51],
        [456, 196, 23, 19],
      ],
      fall: [
        [524, 228, 22, 55],
        [538, 231, 13, 38],
      ],
      current: [
        [449, 357, 51, 27],
        [34, 297, 36, 54],
      ],
      flag: [[119, 86, 17, 48]],
      sun: [
        [202, 188, 102, 74],
        [338, 165, 90, 117],
      ],
      cover: [
        [116, 244, 163, 222, 211, 242, 206, 277, 161, 294, 116, 274],
        [291, 261, 332, 222, 344, 239, 304, 283],
        [331, 228, 432, 193, 435, 208, 351, 244],
      ],
      sound: [
        ['fire', 418, 135],
        ['gears', 482, 180],
        ['river', 519, 233],
      ],
    },
    criptas: {
      lamp: [
        [216, 133, 52],
        [147, 199, 48],
        [44, 239, 52],
        [297, 254, 52],
        [352, 152, 49],
        [411, 191, 49],
        [426, 341, 54],
        [567, 100, 44],
        [100, 22, 40],
        [514, 51, 42],
        [198, 343, 53],
      ],
      fall: [
        [358, 108, 17, 33],
        [380, 111, 21, 31],
        [401, 106, 19, 33],
        [112, 149, 28, 47],
        [174, 275, 23, 35],
        [257, 319, 31, 42],
        [450, 302, 32, 46],
      ],
      current: [
        [246, 110, 56, 21],
        [372, 138, 83, 27],
        [408, 162, 57, 23],
        [113, 182, 84, 36],
        [93, 224, 50, 74],
        [171, 302, 47, 30],
        [259, 350, 128, 34],
        [482, 344, 92, 44],
      ],
      haze: [
        [368, 118, 127, 48],
        [129, 177, 80, 40],
        [450, 318, 120, 46],
      ],
      cover: [
        [146, 201, 211, 155, 216, 172, 146, 218],
        [311, 262, 362, 228, 369, 249, 314, 281],
        [195, 208, 211, 212, 211, 235, 198, 235],
        [364, 230, 416, 192, 421, 213, 374, 253],
        [211, 134, 218, 115, 225, 136, 224, 178, 205, 185, 204, 147],
      ],
      sound: [
        ['river', 115, 151],
        ['cascade', 380, 116],
        ['gears', 302, 87],
      ],
    },
    lindero: {
      wind: [
        [38, 49, 100, 82],
        [166, 37, 134, 81],
        [300, 37, 82, 74],
        [371, 119, 78, 48],
        [236, 197, 86, 57],
        [413, 198, 64, 66],
        [263, 267, 73, 55],
        [165, 304, 50, 66],
        [82, 333, 66, 48],
        [74, 238, 90, 60],
        [516, 89, 78, 91],
        [477, 277, 88, 54],
        [361, 310, 99, 69],
        [501, 311, 78, 63],
      ],
      sun: [
        [303, 119, 88, 46],
        [233, 220, 131, 60],
        [159, 290, 94, 57],
        [424, 121, 94, 67],
      ],
      haze: [
        [298, 105, 151, 47],
        [149, 254, 145, 42],
      ],
      cover: [
        [239, 190, 239, 152, 253, 129, 264, 137, 259, 188],
        [388, 224, 403, 191, 416, 191, 410, 234],
        [134, 327, 158, 288, 193, 278, 214, 306, 198, 331],
        [57, 315, 90, 287, 117, 286, 115, 306, 83, 330],
        [445, 133, 472, 124, 494, 98, 509, 99, 497, 133, 459, 152],
      ],
      sound: [
        ['leaves', 144, 147],
        ['breeze', 400, 93],
        ['leaves', 388, 255],
      ],
    },
    molino: {
      current: [
        [201, 127, 87, 24],
        [132, 186, 114, 36],
        [60, 255, 69, 36],
        [285, 42, 75, 31],
        [45, 310, 62, 26],
      ],
      fall: [
        [95, 146, 25, 40],
        [66, 105, 25, 37],
        [92, 47, 22, 44],
        [222, 44, 22, 36],
        [241, 99, 31, 45],
        [23, 232, 46, 38],
        [562, 80, 23, 35],
        [142, 89, 23, 44],
        [254, 13, 24, 36],
      ],
      haze: [
        [111, 173, 148, 41],
        [521, 97, 88, 25],
      ],
      wind: [
        [134, 229, 64, 42],
        [202, 183, 80, 53],
        [335, 242, 97, 58],
        [411, 176, 66, 43],
        [493, 124, 53, 42],
        [288, 296, 82, 61],
        [130, 351, 86, 48],
        [321, 84, 47, 48],
        [399, 27, 80, 42],
        [46, 125, 59, 58],
      ],
      sun: [
        [412, 105, 91, 55],
        [253, 239, 79, 51],
        [89, 318, 74, 28],
      ],
      cover: [
        [273, 305, 288, 286, 314, 282, 324, 254, 338, 252, 337, 285, 281, 313],
        [421, 184, 444, 155, 474, 150, 491, 159, 456, 179],
        [455, 93, 467, 77, 503, 92, 501, 109, 467, 101],
      ],
      sound: [
        ['cascade', 112, 163],
        ['wood', 520, 78],
        ['leaves', 407, 188],
      ],
    },
    embarcadero: {
      current: [
        [129, 110, 101, 39],
        [112, 147, 131, 33],
        [83, 215, 49, 39],
        [166, 290, 146, 39],
        [171, 326, 97, 42],
        [218, 364, 57, 33],
      ],
      fall: [
        [66, 39, 31, 38],
        [160, 75, 35, 27],
        [68, 198, 33, 42],
        [119, 88, 32, 31],
        [183, 85, 25, 29],
      ],
      boat: [
        [145, 251, 80, 39],
        [191, 246, 33, 10],
      ],
      flag: [[511, 136, 32, 21]],
      lamp: [
        [261, 189, 38],
        [478, 131, 49],
      ],
      haze: [[94, 77, 133, 53]],
      wind: [
        [150, 143, 55, 26],
        [345, 120, 70, 52],
        [256, 185, 42, 38],
        [287, 266, 49, 43],
        [361, 320, 92, 46],
        [509, 218, 76, 56],
        [434, 324, 86, 56],
        [392, 75, 64, 44],
        [315, 37, 116, 48],
      ],
      cover: [
        [
          258, 200, 258, 173, 275, 170, 277, 164, 282, 172, 279, 226, 273, 227, 274, 179, 263, 181,
          263, 200,
        ],
        [149, 215, 155, 212, 157, 243, 149, 245],
        [199, 230, 206, 228, 206, 258, 199, 260],
        [474, 203, 475, 189, 493, 187, 499, 204, 488, 212],
      ],
      sound: [
        ['river', 114, 205],
        ['wood', 180, 231],
        ['leaves', 378, 96],
      ],
    },
    explanada: {
      wind: [
        [65, 172, 79, 65],
        [35, 139, 90, 80],
        [106, 79, 74, 41],
        [148, 69, 80, 47],
        [203, 54, 68, 34],
        [378, 54, 56, 27],
        [455, 55, 68, 36],
        [530, 151, 103, 92],
        [524, 247, 76, 72],
        [481, 337, 94, 60],
        [342, 364, 98, 59],
        [199, 358, 97, 59],
        [43, 266, 64, 56],
        [52, 355, 74, 64],
      ],
      sun: [
        [305, 108, 98, 75],
        [204, 184, 160, 63],
        [366, 277, 158, 79],
      ],
      haze: [[359, 76, 222, 64]],
      cover: [
        [66, 125, 142, 121, 142, 159, 69, 160],
        [455, 123, 526, 123, 524, 161, 461, 161],
        [72, 74, 260, 74, 261, 111, 72, 111],
        [348, 73, 542, 73, 540, 111, 349, 111],
        [86, 347, 131, 338, 139, 326, 200, 339, 201, 366, 91, 366],
      ],
      sound: [
        ['breeze', 316, 56],
        ['leaves', 127, 134],
        ['leaves', 494, 275],
      ],
    },
  };
  const scale = 1536 / 576;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reduce.matches || localStorage.getItem('cenizas-living-reduced') === 'true';
  // Feather in source space and select the highlights of wet stone, leaves and cloth.
  // The edge of every moving sample fades into the untouched oil painting.
  function plate(image, type, region, lazy) {
    const [cx, cy, width, height = width] = region;
    const mist = type === 'haze' || type === 'smoke',
      polygon = type === 'cover';
    const axis = (i) => region.filter((_, j) => j % 2 === i);
    const left = polygon ? Math.min(...axis(0)) : cx - width / 2;
    const top = polygon ? Math.min(...axis(1)) : cy - height * (type === 'smoke' ? 1 : 0.5);
    const x = Math.floor(left * scale),
      y = Math.floor(top * scale);
    const w = Math.ceil(scale * (polygon ? Math.max(...axis(0)) - left : width));
    const h = Math.ceil(scale * (polygon ? Math.max(...axis(1)) - top : height));
    if (lazy) return { type, x, y, w, h, region };
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    const ctx = surface.getContext('2d', { willReadFrequently: true });
    if (polygon) {
      ctx.beginPath();
      for (let i = 0; i < region.length; i += 2)
        ctx.lineTo(region[i] * scale - x, region[i + 1] * scale - y);
      ctx.closePath();
      ctx.clip();
    }
    ctx.drawImage(image, -x, -y, 1536, 1024);
    const pixels = ctx.getImageData(0, 0, w, h),
      a = pixels.data;
    for (let j = 0, k = 0; j < h; j++)
      for (let i = 0; i < w; i++, k += 4) {
        const u = (2 * i) / w - 1,
          v = (2 * j) / h - 1,
          r = u * u + v * v;
        const red = a[k],
          green = a[k + 1],
          blue = a[k + 2];
        let opacity = clamp((1 - r) * 2.1);
        if (mist) {
          const cloud =
            Math.sin(7 * u + Math.sin(5 * v)) +
            Math.cos(10 * v + u * 5) +
            0.5 * Math.sin(17 * u - 15 * v);
          a[k] = 215;
          a[k + 1] = 219;
          a[k + 2] = 210;
          opacity = clamp(1 - r) ** 2 * (0.56 + 0.14 * cloud);
        } else if (polygon) opacity = clamp(Math.min(i, j, w - 1 - i, h - 1 - j) / 3);
        else if (type === 'spark') {
          a[k] = 255;
          a[k + 1] = 193;
          a[k + 2] = 75;
          opacity = Math.max(0, 1 - r) ** 2;
        } else if (type === 'leaf') {
          opacity = clamp((1 - r) * 3);
          a[k] += 26;
          a[k + 1] += 10;
        } else if (type === 'current' || type === 'fall')
          opacity *= clamp((green - red + 12) / 35 + (blue - 137) / 95) * 0.93;
        else if (type === 'wind')
          opacity *= clamp((green - blue) / 27) * clamp((green - red + 44) / 48);
        else if (type === 'lamp' || type === 'sun' || type === 'fire') {
          const light = type === 'sun' ? [34, 31, 8] : [83, 47, 6];
          for (let d = 0; d < 3; d++) a[k + d] += light[d] * (0.42 + green / 255);
          opacity *= clamp(1 - r) * (0.45 + red / 470);
        } else if (type === 'flag')
          opacity = clamp((1 - Math.abs(u)) * 5) * clamp((1 - Math.abs(v)) * 8);
        a[k + 3] *= opacity;
      }
    ctx.putImageData(pixels, 0, 0);
    return { surface, x, y, w, h, type, phase: cx * 0.38 + cy * 0.15 };
  }
  function sample(p, t, camera = 0) {
    const { phase: f, type } = p;
    const wave = Math.sin(t * 1.68 + f),
      gust = Math.sin(t * 0.93) + 0.45 * wave + 0.24 * Math.cos(t * 3.7 + f);
    let dx = 0,
      dy = 0,
      angle = 0,
      alpha = 1;
    if (p.draw) return { dx, dy, angle, alpha };
    if (type === 'leaf' || type === 'spark') {
      const z = (t * (type === 'spark' ? 0.64 : 0.154) + f) % 1;
      alpha = Math.sin(z * Math.PI) ** 2 * 0.9;
      dx = (type === 'spark' ? 10 : 37) * gust + z * (type === 'spark' ? 8 : 66);
      dy = z * (type === 'spark' ? -72 : 117);
      angle = wave * 1.6;
    } else if (type === 'bell') {
      angle = 0.058 * Math.sin(t * 8);
      dx = -angle * p.h * 0.44;
    } else if (type === 'fall' || type === 'current' || type === 'smoke' || type === 'fire') {
      const speed = { fall: 1.44, current: 0.59, smoke: 0.34, fire: 1.68 }[type];
      const z = (t * speed + f) % 1;
      alpha = Math.sin(Math.PI * z) ** 2;
      if (type === 'current') {
        dy = (z - 0.5) * 6;
        dx = (z - 0.5) * 9 + wave * 1.6;
        alpha *= 0.78;
      }
      if (type === 'fall') {
        dy = (z - 0.5) * Math.min(16, p.h * 0.48);
        dx = wave * 1.1;
      }
      if (type === 'smoke') {
        dy = -z * p.h * 0.62;
        dx = z * (13 * gust - 13);
        alpha *= 0.62;
      }
      if (type === 'fire') {
        dy = -z * 9;
        dx = wave * 2.6;
        alpha *= 0.92;
      }
    } else if (type === 'wind' || type === 'flag') {
      angle = gust * (type === 'flag' ? 0.052 : 0.017);
      dx = angle * p.h * (type === 'flag' ? -0.4 : 0.47);
      dy = 0.42 * wave;
      if (p.animate && type === 'wind') {
        angle *= 1.55;
        dx = angle * p.h * 0.5;
        dy = wave * 1.05;
      }
    } else if (type === 'lamp' || type === 'sun')
      alpha =
        type === 'sun'
          ? 0.4 + 0.25 * gust
          : 0.6 + 0.21 * wave + 0.14 * Math.sin(9 * t + f) + 0.05 * Math.sin(23 * t);
    else if (type === 'distance') dx = Math.max(-5, Math.min(5, camera * 0.009));
    else if (type === 'haze') {
      dx = 16 * Math.sin(0.31 * t + f) - camera * 0.012;
      dy = 3 * wave;
      alpha = 0.18 + 0.11 * Math.sin(0.52 * t + f);
    } else if (type === 'boat') {
      angle = 0.012 * wave;
      dy = 2 * Math.sin(t * 1.47);
      dx = wave;
    } else if (type === 'wheel') angle = 0.08 * Math.sin(t * 1.9 + f);
    return { dx, dy, angle, alpha };
  }
  function plates(place, image, screen = false, lazy = false) {
    const list = [];
    for (const [kind, regions] of Object.entries(places[place] || {})) {
      if (kind === 'sound' || (screen && ['cover', 'distance'].includes(kind))) continue;
      for (const r of regions) {
        if (
          lazy &&
          ((place === 'plaza' && kind === 'flag' && (r[0] === 171 || r[0] === 392)) ||
            (place === 'taller' && kind === 'wheel' && r[0] === 500) ||
            kind === 'boat')
        )
          continue;
        list.push(plate(image, kind, r, lazy));
      }
    }
    for (const [x, y] of (places[place]?.wind || []).slice(0, 5))
      list.push(plate(image, 'leaf', [x, y, 4, 2], lazy));
    if (place === 'taller')
      for (let i = 0; i < 6; i++) list.push(plate(image, 'spark', [410 + 3 * i, 141, 2, 2], lazy));
    if (lazy)
      for (const [type, x, y, w, h, shape] of window.LivingMaterials.extras(place))
        list.push({ type, x, y, w, h, phase: x * 0.03, shape, custom: true });
    return list;
  }
  window.LivingArt = { places, scale, reduced, plate, plates, sample };
})();

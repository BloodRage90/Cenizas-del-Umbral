/* global document */
const woodlandRoute = [
  [1040, 667],
  [1080, 688],
  [1160, 726],
  [1290, 690],
  [1390, 651],
  [1500, 580],
  [1490, 520],
  [1450, 472],
  [1400, 435],
];

async function followForestPath(page, waypoints, stopAtWillow = false) {
  const box = await page.locator('#joystick').boundingBox();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const radius = box.width * 0.32;
  for (const [x, y] of waypoints) {
    const current = await page.locator('#scene').evaluate((element) => ({
      x: Number(element.dataset.footX),
      y: Number(element.dataset.footY),
    }));
    const distance = Math.hypot(x - current.x, y - current.y);
    if (distance <= 8) continue;
    const scale = radius / Math.max(26, distance);
    await page.mouse.move(center.x, center.y);
    await page.mouse.down();
    try {
      await page.mouse.move(center.x + (x - current.x) * scale, center.y + (y - current.y) * scale);
      await page.waitForFunction(
        ([tx, ty, stop]) => {
          const scene = document.getElementById('scene');
          return (
            Math.hypot(tx - Number(scene.dataset.footX), ty - Number(scene.dataset.footY)) <= 8 ||
            (stop &&
              document.querySelector('dialog[open]')?.textContent.includes('Enfrentar al Espíritu'))
          );
        },
        [x, y, stopAtWillow],
        { timeout: 8000 },
      );
    } finally {
      await page.mouse.up();
    }
    if (
      stopAtWillow &&
      (await page.getByRole('button', { name: 'Enfrentar al Espíritu del sauce' }).isVisible())
    )
      return;
  }
}

module.exports = { followForestPath, woodlandRoute };

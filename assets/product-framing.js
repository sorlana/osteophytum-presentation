/* Fit every part of the product throughout its orbit, including perspective depth. */
function createProductFraming(points) {
  let low = Infinity, high = -Infinity;
  for (const p of points) { low = Math.min(low, p[1]); high = Math.max(high, p[1]); }
  const targetY = (low + high) / 2;
  const levels = new Map();
  for (const p of points) {
    const r = Math.hypot(p[0], p[2]), y = p[1] - targetY, key = y.toFixed(5);
    if (!levels.has(key) || r > levels.get(key)[0]) levels.set(key, [r, y]);
  }
  const profile = [...levels.values()];
  let lastKey = '', lastDistance = 1;
  return {
    targetY,
    distance(aspect, fov) {
      const key = aspect.toFixed(6) + ':' + fov;
      if (key === lastKey) return lastDistance;
      const tanV = Math.tan(fov / 2) * .92, tanH = tanV * Math.max(.001, aspect);
      let required = 1;
      // Full 360° yaw is solved analytically. Sample the bounded, subtle pitch.
      for (let i = 0; i <= 12; i++) {
        const pitch = .09 * i / 12, c = Math.cos(pitch), s = Math.sin(pitch);
        for (const [r, y] of profile) {
          required = Math.max(required,
            r * Math.hypot(c, 1 / tanH) + s * y,
            r * Math.abs(c - s / tanV) + (s + c / tanV) * y,
            r * Math.abs(c + s / tanV) + (s - c / tanV) * y);
        }
      }
      lastKey = key;
      lastDistance = required * 1.025;
      return lastDistance;
    }
  };
}

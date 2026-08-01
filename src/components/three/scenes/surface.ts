import { BufferAttribute, Color, PlaneGeometry } from "three";

export type Heightfn = (x: number, z: number) => number;

export const SURFACES: Record<string, Heightfn> = {
  bowl: (x, z) => 0.18 * (x * x + z * z),
  saddle: (x, z) => 0.16 * (x * x - z * z),
  ripple: (x, z) => Math.cos(1.1 * Math.hypot(x, z)) * 1.1,
  double_well: (x, z) => 0.04 * (x * x * x * x - 8 * x * x) + 0.18 * z * z,
};

/**
 * Build a horizontal (xz) surface mesh geometry with per-vertex colors mapped
 * from height (valleys cyan → peaks violet). Created once per (fn,size,seg).
 */
export function makeSurfaceGeometry(fn: Heightfn, size = 10, seg = 60): PlaneGeometry {
  const geo = new PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  let min = Infinity;
  let max = -Infinity;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = fn(x, z);
    pos.setY(i, y);
    min = Math.min(min, y);
    max = Math.max(max, y);
  }

  const valley = new Color("#22d3ee");
  const peak = new Color("#8b5cf6");
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y - min) / (max - min || 1);
    c.copy(valley).lerp(peak, t);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute("color", new BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Numerical gradient of a height function at (x, z). */
export function gradient(fn: Heightfn, x: number, z: number, h = 1e-3): [number, number] {
  const gx = (fn(x + h, z) - fn(x - h, z)) / (2 * h);
  const gz = (fn(x, z + h) - fn(x, z - h)) / (2 * h);
  return [gx, gz];
}

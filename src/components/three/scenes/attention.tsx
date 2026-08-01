"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Matrix4, Vector3, type InstancedMesh } from "three";
import type { SceneProps } from "./registry";

const tmpMatrix = new Matrix4();
const tmpPos = new Vector3();
const tmpColor = new Color();
const cool = new Color("#1e293b");
const hot = new Color("#a78bfa");

function softmax(row: number[]): number[] {
  const m = Math.max(...row);
  const exps = row.map((v) => Math.exp(v - m));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export function AttentionScene({ params, animate }: SceneProps) {
  const n = Math.max(2, Math.min(10, typeof params.tokens === "number" ? params.tokens : 6));
  const ref = useRef<InstancedMesh>(null);

  // Stable base scores; gently animated over time.
  const base = useMemo(() => {
    const m: number[][] = [];
    for (let i = 0; i < n; i++) {
      m.push([]);
      for (let j = 0; j < n; j++) {
        m[i].push(Math.sin(i * 1.3 + j * 0.7) + (i === j ? 1.2 : 0));
      }
    }
    return m;
  }, [n]);

  const spacing = 1.05;
  const offset = ((n - 1) * spacing) / 2;

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = animate ? state.clock.elapsedTime : 0;

    for (let i = 0; i < n; i++) {
      const row = base[i].map((v, j) => v + (animate ? 0.8 * Math.sin(t + i + j * 0.5) : 0));
      const weights = softmax(row);
      for (let j = 0; j < n; j++) {
        const w = weights[j];
        const h = 0.15 + w * n * 0.9;
        const idx = i * n + j;
        tmpPos.set(j * spacing - offset, h / 2, i * spacing - offset);
        tmpMatrix.makeScale(0.8, h, 0.8);
        tmpMatrix.setPosition(tmpPos);
        mesh.setMatrixAt(idx, tmpMatrix);
        tmpColor.copy(cool).lerp(hot, Math.min(1, w * n * 0.5));
        mesh.setColorAt(idx, tmpColor);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, n * n]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[n * spacing + 1, n * spacing + 1]} />
        <meshStandardMaterial color="#0b1020" />
      </mesh>
    </group>
  );
}

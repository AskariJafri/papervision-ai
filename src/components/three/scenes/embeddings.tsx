"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Matrix4, Vector3, type Group, type InstancedMesh } from "three";
import type { SceneProps } from "./registry";

const tmpMatrix = new Matrix4();

const PALETTE = ["#8b5cf6", "#22d3ee", "#f472b6", "#34d399", "#fbbf24"];

// Deterministic pseudo-random so the cloud is stable across renders.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

export function EmbeddingsScene({ params, animate }: SceneProps) {
  const clusters = Math.max(1, Math.min(5, typeof params.clusters === "number" ? params.clusters : 3));
  const perCluster = Math.max(4, Math.min(60, typeof params.perCluster === "number" ? params.perCluster : 22));
  const total = clusters * perCluster;

  const ref = useRef<InstancedMesh>(null);
  const group = useRef<Group>(null);

  const data = useMemo(() => {
    const rand = rng(7);
    const centers: Vector3[] = [];
    for (let c = 0; c < clusters; c++) {
      const ang = (c / clusters) * Math.PI * 2;
      centers.push(new Vector3(Math.cos(ang) * 3.2, (rand() - 0.5) * 2.4, Math.sin(ang) * 3.2));
    }
    const points: { pos: Vector3; cluster: number }[] = [];
    for (let c = 0; c < clusters; c++) {
      for (let i = 0; i < perCluster; i++) {
        points.push({
          pos: centers[c]
            .clone()
            .add(new Vector3((rand() - 0.5) * 1.8, (rand() - 0.5) * 1.8, (rand() - 0.5) * 1.8)),
          cluster: c,
        });
      }
    }
    return points;
  }, [clusters, perCluster]);

  // Apply positions + colors once.
  const applied = useRef(false);
  useFrame((_, delta) => {
    const mesh = ref.current;
    if (mesh && !applied.current) {
      const col = new Color();
      data.forEach((p, i) => {
        tmpMatrix.makeTranslation(p.pos.x, p.pos.y, p.pos.z);
        mesh.setMatrixAt(i, tmpMatrix);
        col.set(PALETTE[p.cluster % PALETTE.length]);
        mesh.setColorAt(i, col);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      applied.current = true;
    }
    if (animate && group.current) group.current.rotation.y += delta * 0.25;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={ref} args={[undefined, undefined, total]}>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial roughness={0.4} metalness={0.1} />
      </instancedMesh>
    </group>
  );
}

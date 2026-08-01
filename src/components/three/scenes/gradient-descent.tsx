"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Vector3, type Mesh } from "three";
import type { SceneProps } from "./registry";
import { SURFACES, makeSurfaceGeometry, gradient, type Heightfn } from "./surface";

function descentPath(fn: Heightfn, start: [number, number], lr: number, steps: number): Vector3[] {
  const pts: Vector3[] = [];
  let [x, z] = start;
  for (let i = 0; i < steps; i++) {
    const y = fn(x, z);
    pts.push(new Vector3(x, y + 0.15, z));
    const [gx, gz] = gradient(fn, x, z);
    x -= lr * gx;
    z -= lr * gz;
  }
  return pts;
}

export function GradientDescentScene({ params, animate }: SceneProps) {
  const surfaceKey = (typeof params.surface === "string" ? params.surface : "bowl") as string;
  const fn = SURFACES[surfaceKey] ?? SURFACES.bowl;
  const lr = typeof params.learningRate === "number" ? params.learningRate : 0.12;
  const steps = typeof params.steps === "number" ? params.steps : 48;

  const geometry = useMemo(() => makeSurfaceGeometry(fn), [fn]);
  const path = useMemo(() => descentPath(fn, [4.2, 3.4], lr, steps), [fn, lr, steps]);
  const linePoints = useMemo(() => path.map((p) => [p.x, p.y, p.z] as [number, number, number]), [path]);

  const ball = useRef<Mesh>(null);
  const progress = useRef(0);

  useFrame((_, delta) => {
    if (!ball.current) return;
    if (animate) {
      progress.current = (progress.current + delta * 6) % path.length;
    } else {
      progress.current = path.length - 1;
    }
    const idx = Math.floor(progress.current);
    const p = path[Math.min(idx, path.length - 1)];
    ball.current.position.set(p.x, p.y, p.z);
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors flatShading roughness={0.85} metalness={0.05} />
      </mesh>
      <Line points={linePoints} color="#fbbf24" lineWidth={2.5} />
      <mesh ref={ball}>
        <sphereGeometry args={[0.28, 24, 24]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

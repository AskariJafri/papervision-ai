"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Matrix4, Vector3, type InstancedMesh, type Mesh } from "three";
import type { SceneProps } from "./registry";

const tmpMatrix = new Matrix4();
const tmpPos = new Vector3();

type Mat2 = [[number, number], [number, number]];

/** Minimal shape of drei's <Line> ref we need to push new points each frame. */
interface LineLike {
  geometry: { setPositions: (array: number[]) => void };
}

function lattice(range = 3): [number, number][] {
  const pts: [number, number][] = [];
  for (let x = -range; x <= range; x++) for (let z = -range; z <= range; z++) pts.push([x, z]);
  return pts;
}

/** Interpolated transform from identity to M by factor t, applied to (x,z). */
function apply(M: Mat2, t: number, x: number, z: number): [number, number] {
  const a = 1 + (M[0][0] - 1) * t;
  const b = M[0][1] * t;
  const c = M[1][0] * t;
  const d = 1 + (M[1][1] - 1) * t;
  return [a * x + b * z, c * x + d * z];
}

export function MatrixTransformScene({ params, animate }: SceneProps) {
  const M = (Array.isArray(params.matrix) ? params.matrix : [[1, 0.6], [0, 1]]) as Mat2;
  const points = useMemo(() => lattice(3), []);
  const ref = useRef<InstancedMesh>(null);
  const iTip = useRef<Mesh>(null);
  const jTip = useRef<Mesh>(null);
  const iLine = useRef<LineLike>(null);
  const jLine = useRef<LineLike>(null);

  useFrame((state) => {
    const t = animate ? (Math.sin(state.clock.elapsedTime * 0.6) + 1) / 2 : 1;

    const mesh = ref.current;
    if (mesh) {
      points.forEach((p, idx) => {
        const [x, z] = apply(M, t, p[0], p[1]);
        tmpPos.set(x, 0, z);
        tmpMatrix.makeTranslation(tmpPos.x, tmpPos.y, tmpPos.z);
        mesh.setMatrixAt(idx, tmpMatrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }

    const [ix, iz] = apply(M, t, 1, 0);
    const [jx, jz] = apply(M, t, 0, 1);
    iTip.current?.position.set(ix, 0, iz);
    jTip.current?.position.set(jx, 0, jz);
    iLine.current?.geometry.setPositions([0, 0, 0, ix, 0, iz]);
    jLine.current?.geometry.setPositions([0, 0, 0, jx, 0, jz]);
  });

  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, points.length]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshStandardMaterial color="#64748b" />
      </instancedMesh>

      {/* refs typed loosely; drei Line forwards a Line2 with geometry.setPositions */}
      <Line ref={iLine as never} points={[[0, 0, 0], [1, 0, 0]]} color="#8b5cf6" lineWidth={3} />
      <Line ref={jLine as never} points={[[0, 0, 0], [0, 0, 1]]} color="#22d3ee" lineWidth={3} />

      <mesh ref={iTip} position={[1, 0, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.3} />
      </mesh>
      <mesh ref={jTip} position={[0, 0, 1]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

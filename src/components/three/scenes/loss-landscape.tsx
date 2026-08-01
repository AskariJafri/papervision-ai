"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import type { SceneProps } from "./registry";
import { SURFACES, makeSurfaceGeometry } from "./surface";

export function LossLandscapeScene({ params, animate }: SceneProps) {
  const surfaceKey = (typeof params.surface === "string" ? params.surface : "double_well") as string;
  const fn = SURFACES[surfaceKey] ?? SURFACES.double_well;
  const geometry = useMemo(() => makeSurfaceGeometry(fn, 11, 80), [fn]);

  const group = useRef<Group>(null);
  useFrame((_, delta) => {
    if (animate && group.current) group.current.rotation.y += delta * 0.15;
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors flatShading roughness={0.8} />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial wireframe color="#ffffff" transparent opacity={0.06} />
      </mesh>
    </group>
  );
}

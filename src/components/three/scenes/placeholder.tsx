"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import type { SceneProps } from "./registry";

/** Neutral 3D placeholder used until a specific scene is registered. */
export function PlaceholderScene({ animate }: SceneProps) {
  const mesh = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (animate && mesh.current) mesh.current.rotation.y += delta * 0.4;
  });
  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[2.4, 1]} />
      <meshStandardMaterial color="#8b7bf7" wireframe />
    </mesh>
  );
}

"use client";

import type { ComponentType } from "react";
import type { VizSpec, VizType } from "@/lib/schemas/viz";
import { isThreeD } from "@/lib/schemas/viz";
import { FunctionPlot } from "./function-plot";
import { Distribution } from "./distribution";
import { VectorField } from "./vector-field";
import { Surface2D } from "./surface-2d";
import { Tree } from "./tree";
import { Flow } from "./flow";
import { NeuralNetwork } from "./neural-network";
import { ThreeSceneHost } from "./three-scene-host";

type VizComponent = ComponentType<{ params: Record<string, unknown> }>;

const TWO_D: Partial<Record<VizType, VizComponent>> = {
  function_plot: FunctionPlot,
  distribution: Distribution,
  vector_field: VectorField,
  surface_2d: Surface2D,
  tree: Tree,
  flow: Flow,
  neural_network: NeuralNetwork,
};

/** Render any VizSpec by dispatching to its 2D component or the 3D scene host. */
export function VizRenderer({ spec }: { spec: VizSpec }) {
  if (isThreeD(spec.type)) return <ThreeSceneHost spec={spec} />;
  const Component = TWO_D[spec.type] ?? FunctionPlot;
  return <Component params={spec.params} />;
}

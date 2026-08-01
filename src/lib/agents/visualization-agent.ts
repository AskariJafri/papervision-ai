import "server-only";
import { getProvider, completeJson, type ChatMessage } from "@/lib/ai";
import { vizSpecSchema, type VizSpec, type VizType, isThreeD } from "@/lib/schemas/viz";

export interface VizInput {
  /** The thing to visualize: an equation's LaTeX or a concept label. */
  subject: string;
  context?: string;
}

function buildMessages({ subject, context }: VizInput): ChatMessage[] {
  const system = `You are the Visualization Agent in PaperVision AI. Choose the best visualization for a
math concept and return ONLY a VizSpec JSON object:
{
  "type": one of "function_plot"|"tree"|"flow"|"vector_field"|"distribution"|"surface_2d"|"gradient_descent"|"loss_landscape"|"attention"|"embeddings"|"matrix_transform",
  "dimension": "2d" | "3d",
  "interaction": boolean,
  "animation": "enabled" | "disabled",
  "title": string,
  "rationale": string,   // why this picture explains the math
  "params": object       // small, scene-specific; may be {}
}
Pick the single most illuminating type. 3D types: gradient_descent, loss_landscape, attention, embeddings, matrix_transform.`;

  const user = `Subject: ${subject}\n${context ? `Context: ${context}` : ""}`;
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

export async function planVisualization(input: VizInput): Promise<VizSpec> {
  const provider = getProvider();
  if (provider) {
    const json = await completeJson<unknown>(provider, buildMessages(input), {
      temperature: 0.2,
      maxTokens: 500,
    });
    const parsed = vizSpecSchema.safeParse(json);
    if (parsed.success) return parsed.data;
  }
  return localPlan(input);
}

interface Rule {
  test: RegExp;
  type: VizType;
  title: string;
  rationale: string;
  params: Record<string, unknown>;
}

const RULES: Rule[] = [
  {
    test: /attention|QK|query|key|value/i,
    type: "attention",
    title: "Attention between tokens",
    rationale: "Attention scores couple every token to every other token — show the interaction grid.",
    params: { tokens: 6 },
  },
  {
    test: /neural net|network|perceptron|\bmlp\b|feed.?forward|hidden (layer|unit)|\bneuron|fully.?connected|dense layer|activation function|forward pass/i,
    type: "neural_network",
    title: "Live neural network forward pass",
    rationale: "Feed sample inputs through the network and watch the activation at every neuron.",
    params: { layers: [3, 5, 4, 2], activation: "relu" },
  },
  {
    test: /softmax|probabilit|distribution|gaussian|normal|\bN\s*\(|\bp\s*\(/i,
    type: "distribution",
    title: "Probability distribution",
    rationale: "The expression produces a distribution; visualize how probability mass spreads.",
    params: { mean: 0, std: 1 },
  },
  {
    test: /\\nabla|gradient|descent|argmin|\\min|loss|optimiz/i,
    type: "gradient_descent",
    title: "Gradient descent on a loss surface",
    rationale: "Optimization rolls downhill on the loss landscape; animate the descent path.",
    params: { surface: "bowl", learningRate: 0.1, steps: 40 },
  },
  {
    test: /matrix|transform|rotation|\\mathbf|linear map|eigen/i,
    type: "matrix_transform",
    title: "Linear transformation",
    rationale: "A matrix maps space; show how it stretches and rotates a grid of vectors.",
    params: { matrix: [[1, 0.5], [0, 1]] },
  },
  {
    test: /embedding|cluster|vector space|cosine/i,
    type: "embeddings",
    title: "Embeddings in space",
    rationale: "High-dimensional vectors cluster by meaning; project them into 3D.",
    params: { clusters: 3, perCluster: 20 },
  },
  {
    test: /field|force|flow|divergence|curl/i,
    type: "vector_field",
    title: "Vector field",
    rationale: "Show the direction and magnitude of the field across space.",
    params: { field: "rotational" },
  },
  {
    test: /tree|hierarch|recursion|taxonomy/i,
    type: "tree",
    title: "Hierarchy",
    rationale: "Represent the nested structure as a tree.",
    params: {},
  },
  {
    test: /sigmoid|tanh|relu|exp|\\log|activation/i,
    type: "function_plot",
    title: "Function shape",
    rationale: "Plot the function to see its behavior across inputs.",
    params: { fn: "sigmoid" },
  },
];

export function localPlan({ subject, context }: VizInput): VizSpec {
  const haystack = `${subject} ${context ?? ""}`;
  const rule =
    RULES.find((r) => r.test.test(haystack)) ??
    ({
      test: /./,
      type: "function_plot" as VizType,
      title: "Function shape",
      rationale: "A line plot is a safe, readable default for an unrecognized expression.",
      params: { fn: "linear" },
    } satisfies Rule);

  return {
    type: rule.type,
    dimension: isThreeD(rule.type) ? "3d" : "2d",
    interaction: true,
    animation: rule.type === "gradient_descent" || rule.type === "attention" ? "enabled" : "disabled",
    title: rule.title,
    rationale: rule.rationale,
    params: rule.params,
  };
}

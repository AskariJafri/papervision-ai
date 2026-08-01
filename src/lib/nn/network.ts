/**
 * A tiny, dependency-free multilayer perceptron used by the Neural Network
 * visualization. Deterministic (seeded) so the same network renders every time.
 */

export type Activation = "relu" | "sigmoid" | "tanh";

export interface Network {
  layers: number[];
  /** W[l][j][i] = weight from neuron i in layer l-1 to neuron j in layer l (l = 1..L). */
  W: number[][][];
  /** b[l][j] = bias of neuron j in layer l. */
  b: number[][];
}

export interface ForwardResult {
  /** a[l] = activations of layer l. a[0] is the input; a[L] is the softmax output. */
  a: number[][];
  /** z[l] = pre-activations (weighted sum + bias) for layer l (z[0] unused). */
  z: number[][];
}

function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Build a seeded network with Xavier-ish weights. */
export function createNetwork(layers: number[], seed = 42): Network {
  const rand = mulberry32(seed);
  const gauss = () => (rand() + rand() + rand() - 1.5) * 1.4; // approx N(0,~1)

  const W: number[][][] = [[]];
  const b: number[][] = [[]];
  for (let l = 1; l < layers.length; l++) {
    const prev = layers[l - 1];
    const scale = 1 / Math.sqrt(prev);
    const wl: number[][] = [];
    const bl: number[] = [];
    for (let j = 0; j < layers[l]; j++) {
      const row: number[] = [];
      for (let i = 0; i < prev; i++) row.push(gauss() * scale);
      wl.push(row);
      bl.push(gauss() * 0.3);
    }
    W.push(wl);
    b.push(bl);
  }
  return { layers, W, b };
}

export function activate(x: number, fn: Activation): number {
  switch (fn) {
    case "relu":
      return Math.max(0, x);
    case "sigmoid":
      return 1 / (1 + Math.exp(-x));
    case "tanh":
      return Math.tanh(x);
  }
}

export function softmax(arr: number[]): number[] {
  const m = Math.max(...arr);
  const exps = arr.map((v) => Math.exp(v - m));
  const sum = exps.reduce((a, c) => a + c, 0) || 1;
  return exps.map((e) => e / sum);
}

/** Forward pass: hidden layers use `fn`, the output layer uses softmax. */
export function forward(net: Network, input: number[], fn: Activation): ForwardResult {
  const L = net.layers.length - 1;
  const a: number[][] = [input.slice()];
  const z: number[][] = [[]];

  for (let l = 1; l <= L; l++) {
    const zl: number[] = [];
    for (let j = 0; j < net.layers[l]; j++) {
      let sum = net.b[l][j];
      const prevA = a[l - 1];
      const row = net.W[l][j];
      for (let i = 0; i < prevA.length; i++) sum += row[i] * prevA[i];
      zl.push(sum);
    }
    z.push(zl);
    a.push(l === L ? softmax(zl) : zl.map((v) => activate(v, fn)));
  }
  return { a, z };
}

"use client";

const W = 600;
const H = 360;

interface TreeNode {
  label: string;
  children?: TreeNode[];
}

const DEFAULT: TreeNode = {
  label: "Root",
  children: [
    { label: "Branch A", children: [{ label: "Leaf 1" }, { label: "Leaf 2" }] },
    { label: "Branch B", children: [{ label: "Leaf 3" }] },
  ],
};

export function Tree({ params }: { params: Record<string, unknown> }) {
  const root = (params.tree as TreeNode) ?? DEFAULT;

  // Simple tidy layout: assign x by leaf order, y by depth.
  const positioned: { node: TreeNode; x: number; y: number; px?: number; py?: number }[] = [];
  let leafIndex = 0;
  const leaves = countLeaves(root);
  const depth = treeDepth(root);

  const layout = (node: TreeNode, d: number, px?: number, py?: number) => {
    let x: number;
    if (!node.children || node.children.length === 0) {
      x = 40 + (leafIndex / Math.max(leaves - 1, 1)) * (W - 80);
      leafIndex++;
    } else {
      const before = leafIndex;
      node.children.forEach((c) => layout(c, d + 1, undefined, undefined));
      const after = leafIndex - 1;
      x = 40 + ((before + after) / 2 / Math.max(leaves - 1, 1)) * (W - 80);
    }
    const y = 40 + (d / Math.max(depth, 1)) * (H - 80);
    positioned.push({ node, x, y, px, py });
    // second pass to connect children with this node's coords
    if (node.children) {
      node.children.forEach((c) => {
        const child = positioned.find((p) => p.node === c);
        if (child) {
          child.px = x;
          child.py = y;
        }
      });
    }
    return { x, y };
  };
  layout(root, 0);

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {positioned.map((p, i) =>
          p.px !== undefined && p.py !== undefined ? (
            <line key={`l${i}`} x1={p.px} y1={p.py} x2={p.x} y2={p.y} stroke="hsl(var(--border))" strokeWidth={1.5} />
          ) : null
        )}
        {positioned.map((p, i) => (
          <g key={`n${i}`}>
            <circle cx={p.x} cy={p.y} r={6} fill="hsl(var(--primary))" />
            <text x={p.x} y={p.y - 12} textAnchor="middle" className="fill-foreground text-[11px]">
              {p.node.label}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">Hierarchy</figcaption>
    </figure>
  );
}

function countLeaves(n: TreeNode): number {
  if (!n.children || n.children.length === 0) return 1;
  return n.children.reduce((a, c) => a + countLeaves(c), 0);
}
function treeDepth(n: TreeNode): number {
  if (!n.children || n.children.length === 0) return 0;
  return 1 + Math.max(...n.children.map(treeDepth));
}

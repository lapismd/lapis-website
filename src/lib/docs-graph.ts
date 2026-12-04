type Box = { left: number; top: number; right: number; bottom: number };
type Label = {
  alpha: number;
  getLocalBounds(): { width: number; height: number };
  scale: { set(value: number): void };
  position: { set(x: number, y: number): void };
};
type GraphNode = {
  id: string;
  x: number;
  y: number;
  fullRadius: number;
  label?: Label;
};
type DocsGraph = HTMLElement & {
  renderer?: {
    app: {
      stage: { x: number; y: number; scale: { x: number } };
      ticker: {
        add(callback: () => void): void;
        remove(callback: () => void): void;
      };
    };
  };
  simulator?: {
    nodes?: GraphNode[];
    currentNode?: GraphNode;
    currentlyHovered: string;
    userZoomed: boolean;
    scale: number;
    resetZoom(immediate: boolean): void;
  };
};

function overlaps(a: Box, b: Box) {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}

export function frameDocsGraph(graph: DocsGraph, container: HTMLElement) {
  const app = graph.renderer?.app;
  if (!app) return;

  function update() {
    if (!graph.isConnected) {
      app!.ticker.remove(update);
      return;
    }
    const simulator = graph.simulator;
    const nodes = simulator?.nodes;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!simulator || !nodes?.length || !width || !height) return;

    const current = simulator.currentNode;
    if (!simulator.userZoomed) {
      const centerX = current?.x ?? 0;
      const centerY = current?.y ?? 0;
      let xExtent = 1;
      let yExtent = 1;
      for (const node of nodes) {
        xExtent = Math.max(
          xExtent,
          Math.abs(node.x - centerX) + node.fullRadius,
        );
        yExtent = Math.max(
          yExtent,
          Math.abs(node.y - centerY) + node.fullRadius,
        );
      }
      const padding = 24;
      const fit = Math.min(
        Math.max(1, width / 2 - padding) / xExtent,
        Math.max(1, height / 2 - padding) / yExtent,
      );
      const limit = container.classList.contains("slsg-is-fullscreen")
        ? 1.5
        : 1.05;
      // Starlight Site Graph applies its configured scale in both transforms.
      const scale = Math.max(
        0.02,
        Math.floor(Math.min(limit, Math.sqrt(fit)) * 50) / 50,
      );
      if (scale !== simulator.scale) {
        simulator.scale = scale;
        simulator.resetZoom(true);
      }
    }

    const stage = app!.stage;
    const zoom = stage.scale.x;
    if (zoom <= 0) return;
    const hovered = simulator.currentlyHovered;
    const priority = (node: GraphNode) =>
      node.id === hovered ? 2 : node === current ? 1 : 0;
    const items = nodes.map((node) => ({
      node,
      x: stage.x + node.x * zoom,
      y: stage.y + node.y * zoom,
      radius: node.fullRadius * zoom,
    }));
    items.sort((a, b) => priority(b.node) - priority(a.node));
    const occupied: Box[] = items.map(({ x, y, radius }) => ({
      left: x - radius,
      right: x + radius,
      top: y - radius,
      bottom: y + radius,
    }));
    // Leave the graph controls clear even when the layout reaches the top edge.
    occupied.push({ left: width - 72, right: width, top: 0, bottom: 24 });

    for (const { node, x, y, radius } of items) {
      const label = node.label;
      if (!label) continue;
      const important = priority(node) > 0;
      const textScale = important ? 0.92 : 0.75;
      const text = label.getLocalBounds();
      const halfWidth = (text.width * textScale) / 2 + 2;
      const halfHeight = (text.height * textScale) / 2 + 2;
      const offset = radius + 3;
      const positions = [
        [x, y + offset + halfHeight],
        [x, y - offset - halfHeight],
        [x + offset + halfWidth, y],
        [x - offset - halfWidth, y],
      ];
      if (important && node !== current) {
        positions.push([width / 2, height - halfHeight - 4]);
      }
      label.alpha = 0;
      for (const [labelX, labelY] of positions) {
        const box = {
          left: labelX - halfWidth,
          top: labelY - halfHeight,
          right: labelX + halfWidth,
          bottom: labelY + halfHeight,
        };
        if (
          box.left < 3 ||
          box.top < 3 ||
          box.right > width - 3 ||
          box.bottom > height - 3 ||
          occupied.some((obstacle) => overlaps(box, obstacle))
        )
          continue;
        label.position.set(
          (labelX - stage.x) / zoom,
          (labelY - stage.y) / zoom,
        );
        label.scale.set(textScale / zoom);
        label.alpha = 1;
        occupied.push(box);
        break;
      }
    }
  }

  app.ticker.add(update);
}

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
type ZoomTransform = {
  x: number;
  y: number;
  k: number;
  translate(x: number, y: number): ZoomTransform;
};
type DocsGraph = HTMLElement & {
  renderer?: {
    resetZoom(transform: ZoomTransform): void;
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
    zoomTransform: ZoomTransform;
    simulation: { tick(iterations: number): { stop(): void } };
    requestRender: boolean;
    resetZoom(immediate: boolean): void;
    updateTransform(immediate: boolean): void;
  };
};

function overlaps(a: Box, b: Box) {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}

function nodeBounds(nodes: GraphNode[]): Box {
  const bounds = {
    left: Infinity,
    right: -Infinity,
    top: Infinity,
    bottom: -Infinity,
  };
  for (const node of nodes) {
    bounds.left = Math.min(bounds.left, node.x - node.fullRadius);
    bounds.right = Math.max(bounds.right, node.x + node.fullRadius);
    bounds.top = Math.min(bounds.top, node.y - node.fullRadius);
    bounds.bottom = Math.max(bounds.bottom, node.y + node.fullRadius);
  }
  return bounds;
}

export function frameDocsGraph(graph: DocsGraph, container: HTMLElement) {
  const app = graph.renderer?.app;
  const canvas = container.querySelector("canvas");
  if (!app || !canvas) return;
  let layoutPrepared = false;
  let entrance:
    | {
        nodes: GraphNode[];
        positions: { x: number; y: number }[];
        bounds: Box;
        startedAt: number;
      }
    | undefined;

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

    if (!layoutPrepared) {
      // Settle the target layout first. Dragging can restart the simulation.
      simulator.simulation.tick(180).stop();
      simulator.requestRender = true;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        entrance = {
          nodes,
          positions: nodes.map(({ x, y }) => ({ x, y })),
          bounds: nodeBounds(nodes),
          startedAt: performance.now(),
        };
      }
      layoutPrepared = true;
    } else if (!canvas!.hasAttribute("data-graph-ready")) {
      canvas!.setAttribute("data-graph-ready", "");
    }

    if (entrance?.nodes !== nodes) entrance = undefined;
    const { left, right, top, bottom } = entrance?.bounds ?? nodeBounds(nodes);
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;
    if (entrance) {
      const elapsed = performance.now() - entrance.startedAt;
      const progress = simulator.userZoomed ? 1 : Math.min(elapsed / 1100, 1);
      const eased = progress * progress * (3 - 2 * progress);
      const spread = 0.55 + 0.45 * eased;
      for (const [index, node] of nodes.entries()) {
        const target = entrance.positions[index];
        node.x = centerX + (target.x - centerX) * spread;
        node.y = centerY + (target.y - centerY) * spread;
      }
      simulator.requestRender = true;
      if (progress === 1) entrance = undefined;
    }
    canvas!.toggleAttribute("data-graph-entering", Boolean(entrance));

    const current = simulator.currentNode;
    if (!simulator.userZoomed) {
      const padding = 24;
      const fit = Math.min(
        Math.max(1, width - 2 * padding) / Math.max(1, right - left),
        Math.max(1, height - 2 * padding) / Math.max(1, bottom - top),
      );
      const limit = container.classList.contains("slsg-is-fullscreen")
        ? 1.5
        : 1.05;
      // Starlight Site Graph applies its configured scale in both transforms.
      const scale = Math.max(
        0.02,
        Math.floor(Math.min(limit, Math.sqrt(fit)) * 50) / 50,
      );
      const scaleChanged = scale !== simulator.scale;
      if (scaleChanged) {
        simulator.scale = scale;
        simulator.resetZoom(true);
      }
      // Offset the native current-node anchor by the cluster's midpoint.
      const zoom = scale * scale;
      const offsetX = ((current?.x ?? 0) - centerX) * zoom;
      const offsetY = ((current?.y ?? 0) - centerY) * zoom;
      const transform = simulator.zoomTransform;
      const deltaX = offsetX - transform.x;
      const deltaY = offsetY - transform.y;
      if (scaleChanged || Math.abs(deltaX) > 0.5 || Math.abs(deltaY) > 0.5) {
        simulator.zoomTransform = transform.translate(
          deltaX / transform.k,
          deltaY / transform.k,
        );
        graph.renderer?.resetZoom(simulator.zoomTransform);
        simulator.updateTransform(true);
      }
    }

    if (entrance) {
      for (const node of nodes) if (node.label) node.label.alpha = 0;
      return;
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

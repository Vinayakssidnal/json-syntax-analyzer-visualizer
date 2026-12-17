import { useCallback, useMemo, useState } from "react";
import dagre from "@dagrejs/dagre";
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  MarkerType,
  Position,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const NODE_WIDTH = 210;
const NODE_HEIGHT = 82;

function GraphNode({ id, data }) {
  const container = data.kind === "Object" || data.kind === "Array";
  return (
    <div className={`json-graph-node node-${data.kind.toLowerCase()}${data.root ? " node-root" : ""}`}>
      {data.parent && <Handle type="target" position={Position.Top} />}
      <div className="json-node-heading">
        <span className="json-node-type">{data.root ? "ROOT · " : ""}{data.kind}</span>
        {container && <span className="json-node-count">{data.count} {data.count === 1 ? "item" : "items"}</span>}
      </div>
      <div className="json-node-value" title={data.value}>{data.value}</div>
      {container && data.count > 0 && (
        <button className="json-node-toggle" onClick={(event) => { event.stopPropagation(); data.onToggle(data.path); }}>
          {data.collapsed ? "Expand" : "Collapse"}
        </button>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

const nodeTypes = { json: GraphNode };

function valueDescription(value) {
  if (value === null) return { kind: "Null", value: "null" };
  if (Array.isArray(value)) return { kind: "Array", value: "Array" };
  if (typeof value === "object") return { kind: "Object", value: "Object" };
  const kind = typeof value;
  return { kind: kind[0].toUpperCase() + kind.slice(1), value: kind === "string" ? JSON.stringify(value) : String(value) };
}

function buildGraph(data, collapsedNodes, onToggle) {
  const nodes = [];
  const edges = [];
  let sequence = 0;
  const visit = (value, parentId = null, edgeLabel = null, root = false, path = "root") => {
    const id = `node-${sequence++}`;
    const description = valueDescription(value);
    const container = description.kind === "Object" || description.kind === "Array";
    const children = description.kind === "Array" ? value.map((child, index) => [index, child]) : description.kind === "Object" ? Object.entries(value) : [];
    const collapsed = collapsedNodes.has(path);
    nodes.push({
      id,
      type: "json",
      position: { x: 0, y: 0 },
      data: { ...description, root, path, parent: parentId !== null, count: children.length, collapsed, onToggle },
    });
    if (parentId !== null) edges.push({ id: `edge-${parentId}-${id}`, source: parentId, target: id, label: edgeLabel, labelStyle: { fill: "#7771a7", fontSize: 11, fontWeight: 600 }, labelBgStyle: { fill: "#fff", fillOpacity: 0.95 }, labelBgPadding: [5, 3], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#aaa6c6" }, type: "smoothstep", animated: false });
    if (container && !collapsed) {
      children.forEach(([key, child]) => visit(child, id, String(key), false, `${path}.${key}`));
    }
  };
  visit(data);

  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({ rankdir: "TB", nodesep: 34, ranksep: 82, marginx: 28, marginy: 25 });
  nodes.forEach((node) => graph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT }));
  edges.forEach((edge) => graph.setEdge(edge.source, edge.target));
  dagre.layout(graph);
  nodes.forEach((node) => {
    const { x, y } = graph.node(node.id);
    node.position = { x: x - NODE_WIDTH / 2, y: y - NODE_HEIGHT / 2 };
  });
  return { nodes, edges };
}

export default function JsonTree({ data }) {
  const [collapsedNodes, setCollapsedNodes] = useState(() => new Set());
  const toggleNode = useCallback((path) => {
    setCollapsedNodes((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);
  const graph = useMemo(() => buildGraph(data, collapsedNodes, toggleNode), [data, collapsedNodes, toggleNode]);

  return (
    <div className="json-graph">
      <ReactFlow nodes={graph.nodes} edges={graph.edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: 0.18 }} minZoom={0.08} maxZoom={2} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} proOptions={{ hideAttribution: true }}>
        <Background color="#e9ebf3" gap={22} size={1} />
        <Controls showInteractive={false} />
        <MiniMap nodeColor={(node) => ({ root: "#7165df", object: "#8781e8", array: "#47a4bc", string: "#2a9a72", number: "#4d83cf", boolean: "#d18b3b", null: "#9a9eaa" }[node.data.kind.toLowerCase()] ?? "#999")} />
      </ReactFlow>
    </div>
  );
}

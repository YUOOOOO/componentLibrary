<template>
  <div class="process-flow-chart">
    <div v-if="!hasNodes" class="process-flow-chart__empty">暂无流程数据</div>
    <div v-show="hasNodes" class="process-flow-chart__body">
      <ul class="process-flow-chart__legend">
        <li><i class="dot is-current" />当前处理</li>
        <li><i class="dot is-done" />已处理</li>
        <li><i class="dot is-pending" />未到达</li>
      </ul>
      <div ref="container" class="process-flow-chart__canvas" />
    </div>
  </div>
</template>

<script>
import LogicFlow, {
  RectNode,
  RectNodeModel,
  CircleNode,
  CircleNodeModel,
  DiamondNode,
  DiamondNodeModel,
  PolylineEdge,
  PolylineEdgeModel
} from '@logicflow/core';
import '@logicflow/core/dist/style/index.css';

const FONT_SIZE = 12;
const GRID_SIZE = 20;
const PAD = 60;
const GAP_X = 80;
const GAP_Y = 56;
const NODE_PAD_X = 24;
const NODE_MIN_W = 88;
const NODE_MAX_W = 180;
const NODE_MIN_H = 40;
const CIRCLE_R = 24;
const DIAMOND_RX = 18;
const DIAMOND_RY = 18;
const RECT_RADIUS = 8;
const EDGE_GAP = 0;

const PALETTE = {
  done: { fill: '#d9f2d0', stroke: '#67c23a', text: '#3d7a2e', edge: '#67c23a' },
  current: { fill: '#ffcc80', stroke: '#e6a23c', text: '#8a4b00', edge: '#e6a23c' },
  pending: { fill: '#eef0f3', stroke: '#c0c4cc', text: '#909399', edge: '#c0c4cc' }
};

// 吸附到 LogicFlow 网格，避免节点被挪走后折线对不上
function snapGrid(value) {
  return GRID_SIZE * Math.round(value / GRID_SIZE);
}

function getPalette(status) {
  return PALETTE[status] || PALETTE.pending;
}

let measureCtx = null;

function measureText(text) {
  const value = String(text == null ? '' : text);
  if (!value) return 0;
  if (!measureCtx && typeof document !== 'undefined') {
    measureCtx = document.createElement('canvas').getContext('2d');
  }
  if (!measureCtx) return value.length * FONT_SIZE;
  measureCtx.font = `${FONT_SIZE}px "Microsoft YaHei", Arial, sans-serif`;
  return measureCtx.measureText(value).width;
}

class StatusRectModel extends RectNodeModel {
  setAttributes() {
    const { width, height, radius } = this.properties || {};
    if (width) this.width = Number(width);
    if (height) this.height = Number(height);
    if (radius != null) this.radius = Number(radius);
  }

  getNodeStyle() {
    const style = super.getNodeStyle();
    const pal = getPalette(this.properties && this.properties.status);
    style.fill = pal.fill;
    style.stroke = pal.stroke;
    style.strokeWidth = 1.5;
    return style;
  }

  getTextStyle() {
    const style = super.getTextStyle();
    const pal = getPalette(this.properties && this.properties.status);
    style.color = pal.text;
    return style;
  }
}

class StatusCircleModel extends CircleNodeModel {
  setAttributes() {
    const { r } = this.properties || {};
    if (r) this.r = Number(r);
  }

  getNodeStyle() {
    const style = super.getNodeStyle();
    const pal = getPalette(this.properties && this.properties.status);
    style.fill = pal.fill;
    style.stroke = pal.stroke;
    style.strokeWidth = 1.5;
    return style;
  }

  getTextStyle() {
    const style = super.getTextStyle();
    const pal = getPalette(this.properties && this.properties.status);
    style.color = pal.text;
    return style;
  }
}

class StatusDiamondModel extends DiamondNodeModel {
  setAttributes() {
    const { rx, ry } = this.properties || {};
    if (rx) this.rx = Number(rx);
    if (ry) this.ry = Number(ry);
  }

  getNodeStyle() {
    const style = super.getNodeStyle();
    const pal = getPalette(this.properties && this.properties.status);
    style.fill = pal.fill;
    style.stroke = pal.stroke;
    style.strokeWidth = 1.5;
    return style;
  }

  getTextStyle() {
    const style = super.getTextStyle();
    const pal = getPalette(this.properties && this.properties.status);
    style.color = pal.text;
    style.fontSize = 16;
    return style;
  }
}

class StatusPolylineModel extends PolylineEdgeModel {
  getEdgeStyle() {
    const style = super.getEdgeStyle();
    const pal = getPalette(this.properties && this.properties.status);
    style.stroke = pal.edge;
    style.strokeWidth = 1.5;
    return style;
  }

  getArrowStyle() {
    const style = super.getArrowStyle();
    const pal = getPalette(this.properties && this.properties.status);
    style.stroke = pal.edge;
    style.fill = pal.edge;
    return style;
  }
}

export default {
  name: 'ProcessFlowChart',
  props: {
    nodes: {
      type: Array,
      default: () => []
    },
    edges: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      lf: null,
      renderTimer: null
    };
  },
  computed: {
    hasNodes() {
      return Array.isArray(this.nodes) && this.nodes.some((item) => item && item.id);
    }
  },
  watch: {
    nodes: {
      deep: true,
      handler() {
        this.scheduleRender();
      }
    },
    edges: {
      deep: true,
      handler() {
        this.scheduleRender();
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.renderGraph();
    });
  },
  beforeDestroy() {
    if (this.renderTimer) {
      clearTimeout(this.renderTimer);
      this.renderTimer = null;
    }
    this.destroyLogicFlow();
  },
  methods: {
    // 合并多次 watch，避免连续 render 把节点挤乱
    scheduleRender() {
      if (this.renderTimer) clearTimeout(this.renderTimer);
      this.renderTimer = setTimeout(() => {
        this.renderTimer = null;
        this.renderGraph();
      }, 50);
    },
    // 初始化 LogicFlow：只读；滚轮缩放；拖拽平移
    ensureLogicFlow() {
      if (this.lf || !this.$refs.container) return;
      const lf = new LogicFlow({
        container: this.$refs.container,
        grid: {
          size: GRID_SIZE,
          visible: true,
          type: 'mesh',
          config: {
            color: '#e4eaf3',
            thickness: 1
          }
        },
        isSilentMode: true,
        stopZoomGraph: false,
        stopScrollGraph: true,
        stopMoveGraph: false,
        hoverOutline: false,
        nodeSelectedOutline: false,
        edgeSelectedOutline: false
      });
      lf.updateEditConfig({
        isSilentMode: true,
        stopZoomGraph: false,
        stopScrollGraph: true,
        stopMoveGraph: false,
        adjustNodePosition: false,
        adjustEdge: false,
        textEdit: false,
        nodeTextEdit: false,
        edgeTextEdit: false
      });
      lf.register({ type: 'pf-rect', view: RectNode, model: StatusRectModel });
      lf.register({ type: 'pf-circle', view: CircleNode, model: StatusCircleModel });
      lf.register({ type: 'pf-diamond', view: DiamondNode, model: StatusDiamondModel });
      lf.register({ type: 'polyline', view: PolylineEdge, model: StatusPolylineModel });
      lf.setDefaultEdgeType('polyline');
      lf.setTheme({
        nodeText: {
          fontSize: FONT_SIZE,
          overflowMode: 'default'
        },
        edgeText: {
          fontSize: 11,
          color: '#606266',
          background: {
            fill: '#ffffff',
            stroke: '#e4e7ed',
            radius: 2
          }
        }
      });
      this.lf = lf;
    },
    // 销毁实例，避免抽屉反复打开泄漏
    destroyLogicFlow() {
      if (this.lf) {
        try {
          this.lf.destroy();
        } catch (e) {
          // ignore
        }
        this.lf = null;
      }
    },
    // 容器尺寸变化后重算画布
    resizeGraph() {
      if (!this.lf || !this.$refs.container) return;
      const el = this.$refs.container;
      if (!el.clientWidth || !el.clientHeight) return;
      try {
        this.lf.resize(el.clientWidth, el.clientHeight);
      } catch (e) {
        // ignore
      }
    },
    // 按当前节点/边渲染；无节点时清空
    renderGraph() {
      if (!this.hasNodes) {
        if (this.lf) this.lf.render({ nodes: [], edges: [] });
        return;
      }
      this.ensureLogicFlow();
      if (!this.lf) return;
      const data = this.buildGraphData(this.nodes, this.edges);
      this.lf.render(data);
      this.$nextTick(() => {
        this.resizeGraph();
        this.fitPreviewView();
      });
    },
    // 适配可视区：节点很少时限制最大缩放
    fitPreviewView() {
      if (!this.lf || !this.$refs.container) return;
      const el = this.$refs.container;
      if (el.clientWidth <= 40) return;
      const nodeCount = (this.nodes || []).length;
      const pad = nodeCount <= 2 ? 80 : 48;
      try {
        this.lf.fitView(pad, pad);
      } catch (e) {
        return;
      }
      const maxScale = nodeCount <= 1 ? 1 : nodeCount <= 3 ? 1.2 : 1.6;
      let scale = 1;
      try {
        const transform = this.lf.getTransform();
        scale = transform && transform.SCALE_X != null ? Number(transform.SCALE_X) : 1;
      } catch (e) {
        return;
      }
      if (!(scale > maxScale)) return;
      try {
        this.lf.zoom(maxScale);
        const gm = this.lf.graphModel;
        if (!gm || typeof gm.getVirtualRectSize !== 'function') return;
        const size = gm.getVirtualRectSize();
        const tm = gm.transformModel;
        if (!tm || typeof tm.focusOn !== 'function') return;
        tm.focusOn(
          size.virtualRectCenterPositionX,
          size.virtualRectCenterPositionY,
          el.clientWidth,
          el.clientHeight
        );
      } catch (e) {
        // ignore
      }
    },
    // 多出边节点后插入排他网关菱形，对齐参考图分叉
    insertGateways(list, links) {
      const nodes = list.map((item) => ({ ...item }));
      const edges = links.map((item) => ({ ...item }));
      const byFrom = {};
      edges.forEach((edge, index) => {
        const from = String(edge.source);
        if (!byFrom[from]) byFrom[from] = [];
        byFrom[from].push({ edge, index });
      });
      Object.keys(byFrom).forEach((from) => {
        const rows = byFrom[from];
        if (rows.length < 2) return;
        const source = nodes.find((item) => String(item.id) === from);
        if (!source) return;
        const gwId = `__gw_${from}`;
        if (nodes.some((item) => String(item.id) === gwId)) return;
        const outStatus = this.pickGroupStatus(rows.map((row) => row.edge.status));
        const gwStatus = source.status === 'pending' || source.status === 'current'
          ? 'pending'
          : (outStatus === 'pending' ? 'pending' : 'done');
        nodes.push({
          id: gwId,
          name: '×',
          kind: 'gateway',
          status: gwStatus
        });
        const sourceToGw = {
          source: from,
          target: gwId,
          label: '',
          status: source.status === 'current' ? 'pending' : source.status
        };
        rows.forEach((row) => {
          row.edge.source = gwId;
        });
        edges.push(sourceToGw);
      });
      return { nodes, edges };
    },
    // 一组出边的状态：有当前则当前，否则有已处理则已处理
    pickGroupStatus(statuses) {
      const list = statuses || [];
      if (list.indexOf('current') !== -1) return 'current';
      if (list.indexOf('done') !== -1) return 'done';
      return 'pending';
    },
    // 节点尺寸：开始/结束圆、网关菱形、任务圆角框
    buildNodeMetrics(list) {
      const metrics = {};
      list.forEach((node) => {
        const id = String(node.id);
        const typeNum = node.type == null || node.type === '' ? NaN : Number(node.type);
        const isRound = node.kind === 'start' || node.kind === 'end' || typeNum === 0 || typeNum === 4;
        const isGateway = node.kind === 'gateway';
        const title = node.name || node.id;
        if (isGateway) {
          metrics[id] = {
            kind: 'diamond',
            w: DIAMOND_RX * 2,
            h: DIAMOND_RY * 2,
            rx: DIAMOND_RX,
            ry: DIAMOND_RY,
            text: '×'
          };
          return;
        }
        if (isRound) {
          metrics[id] = {
            kind: 'circle',
            r: CIRCLE_R,
            w: CIRCLE_R * 2,
            h: CIRCLE_R * 2,
            text: title
          };
          return;
        }
        const textW = measureText(title);
        const w = Math.min(NODE_MAX_W, Math.max(NODE_MIN_W, textW + NODE_PAD_X));
        metrics[id] = {
          kind: 'rect',
          w,
          h: NODE_MIN_H,
          text: title
        };
      });
      return metrics;
    },
    // 横向分层布局：开始在左，后续节点向右；同层上下排开
    layoutPositions(list, links, metrics) {
      const codes = list.map((item) => String(item.id));
      const codeSet = {};
      codes.forEach((code) => {
        codeSet[code] = true;
      });
      const adj = {};
      codes.forEach((code) => {
        adj[code] = [];
      });
      (links || []).forEach((item) => {
        const from = String(item.source);
        const to = String(item.target);
        if (!codeSet[from] || !codeSet[to] || from === to) return;
        adj[from].push(to);
      });
      const incoming = {};
      codes.forEach((code) => {
        incoming[code] = 0;
      });
      Object.keys(adj).forEach((from) => {
        adj[from].forEach((to) => {
          incoming[to] += 1;
        });
      });
      const startNode = list.find((item) => Number(item.type) === 0 || item.kind === 'start');
      let current = startNode ? [String(startNode.id)] : codes.filter((code) => !incoming[code]);
      if (!current.length && codes.length) current = [codes[0]];
      const layers = [];
      const placed = {};
      let guard = 0;
      while (current.length && guard < codes.length + 2) {
        guard += 1;
        const layer = current.filter((code) => !placed[code]);
        if (!layer.length) break;
        layers.push(layer);
        layer.forEach((code) => {
          placed[code] = true;
        });
        const next = [];
        layer.forEach((code) => {
          (adj[code] || []).forEach((to) => {
            if (placed[to]) return;
            if (next.indexOf(to) === -1) next.push(to);
          });
        });
        current = next;
      }
      codes.forEach((code) => {
        if (!placed[code]) layers.push([code]);
      });
      const sizeOf = (code) => {
        const m = metrics[code];
        return m ? { w: m.w, h: m.h } : { w: NODE_MIN_W, h: NODE_MIN_H };
      };
      const pos = {};
      let cursorX = PAD;
      layers.forEach((layer) => {
        const layerWidth = layer.reduce((max, code) => Math.max(max, sizeOf(code).w), NODE_MIN_W);
        const usedH = layer.reduce((sum, code) => sum + sizeOf(code).h, 0) +
          Math.max(0, layer.length - 1) * GAP_Y;
        let y = PAD;
        layer.forEach((code) => {
          const size = sizeOf(code);
          pos[code] = {
            x: snapGrid(cursorX + layerWidth / 2),
            y: snapGrid(y + size.h / 2)
          };
          y += size.h + GAP_Y;
        });
        if (layer.length === 1) {
          pos[layer[0]].y = snapGrid(PAD + usedH / 2);
        }
        cursorX += layerWidth + GAP_X;
      });
      return pos;
    },
    // 记录方框，连线端点贴边框
    makeBox(cx, cy, w, h) {
      return {
        cx,
        cy,
        w,
        h,
        l: cx - w / 2,
        r: cx + w / 2,
        t: cy - h / 2,
        b: cy + h / 2
      };
    },
    // 端点方向对应锚点：0 上 1 右 2 下 3 左
    anchorIndex(box, point) {
      const dx = point.x - box.cx;
      const dy = point.y - box.cy;
      if (Math.abs(dy) * box.w >= Math.abs(dx) * box.h) return dy < 0 ? 0 : 2;
      return dx < 0 ? 3 : 1;
    },
    // 横向正交折线：同行直连，不同行中点拐弯
    routeOrtho(source, target) {
      const sx = source.r + EDGE_GAP;
      const sy = source.cy;
      const tx = target.l - EDGE_GAP;
      const ty = target.cy;
      if (Math.abs(sy - ty) < 8) {
        return [
          { x: snapGrid(sx), y: snapGrid(sy) },
          { x: snapGrid(tx), y: snapGrid(ty) }
        ];
      }
      const midX = snapGrid((sx + tx) / 2);
      return [
        { x: snapGrid(sx), y: snapGrid(sy) },
        { x: midX, y: snapGrid(sy) },
        { x: midX, y: snapGrid(ty) },
        { x: snapGrid(tx), y: snapGrid(ty) }
      ];
    },
    // 组装 LogicFlow 节点和折线
    buildGraphData(rawNodes, rawEdges) {
      const prepared = this.insertGateways(
        (rawNodes || []).filter((item) => item && item.id),
        (rawEdges || []).filter((item) => item && item.source && item.target)
      );
      const list = prepared.nodes;
      const links = prepared.edges;
      const metrics = this.buildNodeMetrics(list);
      const pos = this.layoutPositions(list, links, metrics);
      const lfNodes = list.map((node) => {
        const id = String(node.id);
        const m = metrics[id] || { kind: 'rect', w: NODE_MIN_W, h: NODE_MIN_H, text: '' };
        const point = pos[id] || {
          x: snapGrid(PAD + m.w / 2),
          y: snapGrid(PAD + m.h / 2)
        };
        const type = m.kind === 'circle' ? 'pf-circle' : (m.kind === 'diamond' ? 'pf-diamond' : 'pf-rect');
        return {
          id,
          type,
          x: point.x,
          y: point.y,
          text: {
            x: point.x,
            y: point.y,
            value: m.text
          },
          properties: {
            status: node.status || 'pending',
            width: m.w,
            height: m.h,
            r: m.r,
            rx: m.rx,
            ry: m.ry,
            radius: RECT_RADIUS
          }
        };
      });
      const boxes = {};
      list.forEach((node) => {
        const id = String(node.id);
        const m = metrics[id];
        const point = pos[id];
        if (!m || !point) return;
        boxes[id] = this.makeBox(point.x, point.y, m.w, m.h);
      });
      const lfEdges = [];
      links.forEach((edge, index) => {
        const sourceId = String(edge.source);
        const targetId = String(edge.target);
        const source = boxes[sourceId];
        const target = boxes[targetId];
        if (!source || !target) return;
        const points = this.routeOrtho(source, target);
        const item = {
          id: `e-${sourceId}-${targetId}-${index}`,
          type: 'polyline',
          sourceNodeId: sourceId,
          targetNodeId: targetId,
          sourceAnchorId: `${sourceId}_${this.anchorIndex(source, points[0])}`,
          targetAnchorId: `${targetId}_${this.anchorIndex(target, points[points.length - 1])}`,
          pointsList: points,
          properties: {
            status: edge.status || 'pending'
          }
        };
        if (edge.label) item.text = edge.label;
        lfEdges.push(item);
      });
      return { nodes: lfNodes, edges: lfEdges };
    }
  }
};
</script>

<style lang="scss" scoped>
.process-flow-chart {
  position: relative;
  width: 100%;
  min-height: 280px;
  height: 280px;
}

.process-flow-chart__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 280px;
  color: #909399;
  font-size: 12px;
}

.process-flow-chart__body {
  position: relative;
  width: 100%;
  height: 100%;
}

.process-flow-chart__legend {
  position: absolute;
  top: 8px;
  right: 12px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
  color: #606266;
  font-size: 12px;
  line-height: 1;
  pointer-events: none;
}

.process-flow-chart__legend li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 2px;
  border: 1px solid transparent;
  box-sizing: border-box;
}

.dot.is-current {
  background: #ffcc80;
  border-color: #e6a23c;
}

.dot.is-done {
  background: #d9f2d0;
  border-color: #67c23a;
}

.dot.is-pending {
  background: #eef0f3;
  border-color: #c0c4cc;
}

.process-flow-chart__canvas {
  width: 100%;
  height: 100%;
}
</style>

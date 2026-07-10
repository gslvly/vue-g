import { Canvas, RenderReason } from "@antv/g";
import { Renderer } from "@antv/g-canvas";
import { debounce } from "lodash-es";

/**需要从外部updateCanvas小地图 */
export const createMiniMap = (
  gCanvas: Canvas,
  dom: HTMLDivElement,
  opt = { width: 220, height: 120 }
) => {
  const minimap = document.createElement("div");
  minimap.className = "mini-map";
  minimap.style.cssText = `width:${opt.width}px;height:${opt.height}px;background:#fff;position:relative;overflow:hidden;user-select:none`;
  dom.appendChild(minimap);

  const contextServer = gCanvas.getContextService();
  const renderContext = gCanvas.getRenderingContext();

  // 离屏小地图 canvas：只创建一次并复用，直接作为显示层
  // （避免每次更新都 new Canvas/new Renderer/destroy，也省掉 toDataURL 的 PNG 编码）
  const minimapCanvas = new Canvas({
    container: minimap,
    width: opt.width,
    height: opt.height,
    renderer: new Renderer(),
  });
  const minimapCamera = minimapCanvas.getCamera();
  // 让画布本身不拦截指针事件，保证上层 rect 可拖拽
  const minimapEl = minimapCanvas.getContextService().getDomElement() as
    | HTMLCanvasElement
    | null;
  if (minimapEl && "style" in minimapEl) minimapEl.style.pointerEvents = "none";

  const rect = document.createElement("div");
  rect.style.border = "1px solid red";
  rect.style.position = "absolute";
  minimap.appendChild(rect);

  let scaleRatio = 1;
  let bBox = { x: 0, y: 0, width: 0, height: 0 };
  // 上一次挂到小地图上的克隆节点，更新时先移除再挂新的
  let prevClone: ReturnType<Canvas["getRoot"]> | null = null;

  const genImage = debounce(() => {
    const g = gCanvas.getRoot().cloneNode(true);
    bBox = g.getBBox();
    // 根据小图长宽计算缩放
    scaleRatio = Math.min(
      opt.width / Math.max(bBox.width, 1),
      opt.height / Math.max(bBox.height, 1)
    );

    prevClone?.remove();
    prevClone = g;
    minimapCanvas.appendChild(g);

    minimapCamera.setPosition(
      bBox.width / 2 + bBox.x,
      bBox.height / 2 + bBox.y,
      500
    );
    minimapCamera.setZoom(scaleRatio);
    minimapCanvas.render();

    genRect();
  }, 100);

  const genRect = () => {
    const nativeCanvas = contextServer.getDomElement();
    if (!nativeCanvas) return;

    const a = gCanvas.viewport2Canvas({ x: 0, y: 0 });
    const b = gCanvas.viewport2Canvas({
      x: nativeCanvas.width,
      y: nativeCanvas.height,
    });

    // 大图中心点
    const cx = bBox.width / 2 + bBox.x;
    const cy = bBox.height / 2 + bBox.y;
    // 可视区域距离中心点位置
    const lcx = (a.x - cx) * scaleRatio;
    const lcy = (a.y - cy) * scaleRatio;

    rect.style.width = (b.x - a.x) * scaleRatio + "px";
    rect.style.height = (b.y - a.y) * scaleRatio + "px";
    rect.style.left = opt.width / 2 + lcx + "px";
    rect.style.top = opt.height / 2 + lcy + "px";
  };

  genImage();

  // 优化拖拽交互
  let isDragging = false;
  let lastPos = { x: 0, y: 0 };
  let maxLeft = 0;
  let maxTop = 0;
  rect.addEventListener("mousedown", (e) => {
    isDragging = true;
    lastPos = { x: e.clientX, y: e.clientY };
    maxLeft = opt.width - rect.offsetWidth;
    maxTop = opt.height - rect.offsetHeight;
  });

  const onMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    let dx = e.clientX - lastPos.x;
    let dy = e.clientY - lastPos.y;
    // 4周距离
    let right = maxLeft - rect.offsetLeft;
    let left = rect.offsetLeft;
    let top = rect.offsetTop;
    let bottom = maxTop - rect.offsetTop;
    // 大图拖动后，小图显示的rect一部分可能在外面
    if (dx > 0) {
      // 往右
      dx = Math.max(0, Math.min(right, dx));
    } else {
      // 往左
      dx = Math.min(Math.max(-left, dx), 0);
    }

    if (dy > 0) {
      dy = Math.max(0, Math.min(bottom, dy));
    } else {
      dy = Math.min(Math.max(-top, dy), 0);
    }

    lastPos.x += dx;
    lastPos.y += dy;
    gCanvas.getCamera().pan(dx / scaleRatio, dy / scaleRatio);
  };

  const onMouseUp = () => {
    isDragging = false;
  };

  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("mouseup", onMouseUp);

  // SyncHook 没有 untap，用标志位在销毁后短路，避免继续操作已销毁的资源
  let destroyed = false;
  const onEndFrame = () => {
    if (destroyed) return;
    if (renderContext.renderReasons.has(RenderReason.DISPLAY_OBJECT_CHANGED)) {
      genImage();
    }
    if (renderContext.renderReasons.has(RenderReason.CAMERA_CHANGED)) {
      genRect();
    }
  };
  gCanvas.getRenderingService().hooks.endFrame.tap("minimap", onEndFrame);

  return {
    destroy: () => {
      destroyed = true;
      genImage.cancel();
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      minimapCanvas.destroy(true);
      minimap.remove();
    },
  };
};

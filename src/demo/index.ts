import { createApp } from "../custom-render";
import { Renderer } from "@antv/g-canvas";

import { Canvas } from "@antv/g";
import { canvasDrag, canvasZoom } from "../custom-render/utils/canvas-transform.ts";
import test from "./test.vue";
import { createMiniMap } from "../custom-render/utils/mini-map.ts";
import { createBrushSelect } from "../custom-render/utils/brush-select.ts";
import { preventContextMenu } from "../custom-render/utils/prevent-context.ts";
const createGApp =  (dom: HTMLDivElement) => {
  const renderer = new Renderer();

  // renderer.registerPlugin(new PluginDrag({}));
  const { width, height } = dom.getBoundingClientRect();
 
  const canvas = new Canvas({
    container: dom,
    width: width,
    height: height,
    renderer,
  });
  // if(import.meta.hot) {
  //   import.meta.hot.data.canvas?.destroy()
  //   import.meta.hot.data.canvas = canvas
  // }
  

  canvasDrag(canvas);
  canvasZoom(canvas);
  createMiniMap(canvas, dom);
  preventContextMenu(canvas)
  
  const brushSelect = createBrushSelect(canvas, {
    filter: (v) => v.hasAttribute("brush-select"),
  });
  brushSelect.onSelected((v) => {
    console.log(v)
  });
  createApp(test).mount(canvas);
  window.g = canvas;

  
  return canvas;
};

export { createGApp };

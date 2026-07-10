import { createRenderer } from "vue";
import { nodeOps } from "./nodeOps";
import { patchProp } from "./patchProp";
export * from './utils/brush-select'
export * from './utils/canvas-transform'
export * from './utils/brush-select'
export * from './utils/brush-select'
export * from './utils/brush-select'
import {
  Circle,
  Group,
  Rect,
  Text,
  DisplayObject,
  Image,
  HTML,
  Line,
  Path,
  type DisplayObjectConfig,
} from "@antv/g";

type GElementCtor = new (config?: DisplayObjectConfig<any>) => DisplayObject;

// <g-xxx> 去掉 g- 前缀后的标签名 -> @antv/g 图元构造函数
const elementCtors: Record<string, GElementCtor> = {
  group: Group,
  circle: Circle,
  rect: Rect,
  text: Text,
  image: Image,
  line: Line,
  path: Path,
  html: HTML,
  // <template> 仅作占位容器，用空 Group 承载子节点
  template: Group,
};

const ops = {
  ...nodeOps,

  createElement: (
    tag: string,
    _namespace: string,
    _is: string,
    props: DisplayObjectConfig<any>
  ) => {
    if (!tag.startsWith("g-")) return;
    const Ctor = elementCtors[tag.slice(2)];
    if (!Ctor) {
      throw new Error(`[custom-render] 不支持的元素 <${tag}>`);
    }
    return new Ctor(props);
  },

  createText: () => new DisplayObject({}),
  createComment: () => new DisplayObject({}),

  patchProp,
};

const { render: gRender, createApp } = createRenderer(ops);
export { gRender, createApp };

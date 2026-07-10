import { DisplayObject } from "@antv/g";
import { render, useSlots } from "vue";
export default defineComponent({
  name: "gDom",
  props: {
    to: String,
  },
  setup(props) {
    const slots = useSlots();
    let doms = [] as HTMLElement[];
    return () => {
      const div = document.createElement("div");
      const vDoms = slots.default?.();
      doms.forEach((it) => it.remove());
      doms.length = 0;
      if (vDoms) {
        vDoms.forEach((it) => {
          render(it, div);
        });
        const target = document.querySelector(props.to || "body");
        // childNodes 是实时 NodeList，appendChild 会即时把节点从 div 移除，
        // 导致边遍历边缩短而跳项，先快照成数组再搬运
        [...div.childNodes].forEach((it) => {
          doms.push(it as HTMLElement);
          target?.appendChild(it);
        });
      }
      return new DisplayObject({});
    };
  },
});

import { defineConfig, Plugin } from "vite";
import Vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite";
import vueJsx from "@vitejs/plugin-vue-jsx";
const cleanSourceMap = (v: boolean) => {
  return {
    name: "cleanSourceMap",
    enforce: "post",
    transform(code: string) {
      if (v && code.includes("# sourceMappingURL=")) {
        return {
          code: code.replace("# sourceMappingURL=", ""),
          map: { mappings: "" },
        };
      }
    },
  } as Plugin;
};
// g- 开头但实际是 .vue 封装组件的标签，需按组件解析
const gComponentTags = new Set(["g-dom", "g-flex-box"]);

export default defineConfig({
  build: {
    sourcemap: "hidden",
  },
  server: {
    proxy: {
      "^/(trace-platform|trace|tag-image)": {
        target: "http://192.168.10.208",
        changeOrigin: true,
      },
    },
  },
  plugins: [
    vueJsx(),
    cleanSourceMap(true),
    AutoImport({
      imports: ["vue"],
      dts: true,
    }),
    Vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => {
            // 这些 g- 标签是 .vue 封装组件，要走组件解析而非自定义渲染器的 createElement
            if (gComponentTags.has(tag)) return false;
            if (tag.startsWith("g-")) return true;
          },
        },
      },
    }),
  ],
});

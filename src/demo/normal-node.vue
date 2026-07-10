<template>
  <g-group
    direction="column"
    ref="g"
    :id="node.id"
    :style="{
      transform: `translate(${node.x},${node.y})`,
      height: cfg.size,
    }"
    brush-select
    v-drag-node="drag"
    @rightup="contextmenu"
    @click="click"
  >
    <g-circle
      style="fill: red; stroke: #f04864"
      :style="{
        r: cfg.size,
      }"
    >
      <g-flex-box :gap="1">
        <g-image
          id="icon"
          v-for="(it, i) in iconCount"
          :key="`icon-${it}`"
          :style="{
            width: 16 + i * 3,
            height: 16 + i * 3,
            src: cfg.icon,
          }"
        ></g-image>
        <g-circle :style="{ fill: 'blue', r: 10 }"></g-circle>
      </g-flex-box>
    </g-circle>
    <g-image
      id="image"
      :style="{
        width: cfg.size * 1.8,
        height: cfg.size * 1.8,
        transform: `translate(${-cfg.size * 0.9},${-cfg.size * 0.9})`,
        src: cfg.image,
      }"
      v-if="cfg.image"
    ></g-image>
    <g-text v-else :text="cfg.label"></g-text>
  </g-group>
</template>

<script lang="ts" setup name="normalNode">
import { ref, computed } from "vue";
import { FederatedMouseEvent, Group } from "@antv/g";

import icon from "./icons/icon-browser-LANTCH.svg?url";
import { INode } from "../type";
import GFlexBox from "../custom-render/components/g-flex-box.vue";
import { vDragNode } from "../custom-render/utils/node-drag.ts";

const props = defineProps<{
  node: INode;
}>();
const g = shallowRef<Group>();

const click = (v) => {};
const iconCount = ref((Math.random() * 5) | 0);

const cfg = computed(() => {
  const node = props.node;

  return {
    size: node.size,

    color: "#" + Math.random().toString(16).substring(2, 8),
    icon: icon,
    iconInvest:
      "https://gw.alipayobjects.com/zos/rmsportal/ThXAXghbEsBCCSDihZxY.png",
    label: (node.tagLabel || "") + (node.secondLevelTagTypeLabel || ""),
    subLabel: name,
    ens: node.ens,
    topLabel: "100/20",
    isDiamond: node.isVirtualNode,
    // tagMsg: node.note,
    tag: !node.isVirtualNode && node.sysTag,
    count: node.isGroup || node.isSmartGroup ? node.children.length : 0,
    countInvert: node.isSmartGroup,
    // countCache: node.isVirtualNode && !showVip && node.cacheEdges && node.cacheEdges.length,
    image: node.imageName && "/tag-image/" + node.imageName,
  };
});

const drag = (v: { x: number; y: number }) => {
  props.node.x += v.x;
  props.node.y += v.y;
};

const contextmenu = (e: FederatedMouseEvent) => {
  console.log("xxx");
};
</script>

<style>
.systag {
  color: red;
  background-color: #fff;
  border: 1px solid red;
}
</style>

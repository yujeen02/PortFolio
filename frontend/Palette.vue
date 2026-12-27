<script setup>
import { ui } from "./i18n.js";
import { ref, computed, nextTick } from "vue";
const props = defineProps({ commands: Array });
const dialog = ref(),
  query = ref(""),
  index = ref(0);
const results = computed(() =>
  props.commands.filter(([name]) =>
    name.toLowerCase().includes(query.value.trim().toLowerCase()),
  ),
);
function run(i) {
  if (!results.value[i]) return;
  dialog.value.close();
  results.value[i][1]();
}
function key(e) {
  if (e.isComposing) return;
  if (e.key === "Enter") {
    e.preventDefault();
    run(index.value);
  }
  const n = results.value.length;
  if (!n || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
  e.preventDefault();
  index.value = (index.value + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
  nextTick(() =>
    dialog.value.querySelector(".active")?.scrollIntoView({ block: "nearest" }),
  );
}
function open() {
  query.value = "";
  index.value = 0;
  dialog.value.showModal();
}
defineExpose({ open });
</script>
<template>
  <dialog v-backdrop id="palette" ref="dialog" :aria-label="ui.palette">
    <input
      :aria-label="ui.search"
      :placeholder="ui.search + '…'"
      autofocus
      v-model="query"
      @input="index = 0"
      @keydown="key"
    />
    <div>
      <button
        v-for="([name], i) in results"
        :key="name"
        :class="{ active: i === index }"
        @click="run(i)"
      >
        {{ name }}
      </button>
      <p v-if="!results.length">{{ ui.empty }}</p>
    </div>
  </dialog>
</template>

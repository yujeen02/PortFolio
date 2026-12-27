<script setup>
import { ui } from "./i18n.js";
import { computed, ref } from "vue";
defineProps({ index: Number });
const walls = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
];
const open = ref(new Set()),
  query = ref(""),
  city = ref(0);
function toggle(i) {
  if (open.value.has(i)) open.value.delete(i);
  else open.value.add(i);
}
const rooms = computed(() => {
  const group = [0, 1, 2, 3];
  for (const i of open.value) {
    const [x, y] = walls[i],
      from = group[x],
      to = group[y];
    group.forEach((v, j) => {
      if (v === from) group[j] = to;
    });
  }
  return new Set(group).size;
});
const results = computed(() =>
  ui.value.menus
    .filter((t) => t.toLowerCase().includes(query.value.trim().toLowerCase()))
    .join(" / "),
);
</script>
<template>
  <div>
    <template v-if="index === 0">
      <div class="floor">
        <button
          v-for="(label, i) in ui.walls"
          :key="label"
          :aria-label="label"
          :aria-pressed="open.has(i)"
          @click="toggle(i)"
        ></button>
      </div>
      <p aria-live="polite">
        {{ open.size ? ui.passages.replace("#", open.size) : ui.hint }}
        · {{ ui.rooms.replace("#", rooms) }}
      </p>
    </template>
    <template v-else-if="index === 1">
      <input v-model="query" :placeholder="ui.food" :aria-label="ui.food" />
      <p aria-live="polite">{{ results || ui.empty }}</p>
    </template>
    <template v-else>
      <button @click="city = 0">{{ ui.cities[0] }}</button>
      <button @click="city = 1">{{ ui.cities[1] }}</button>
      <p aria-live="polite">
        {{ ui.cities[city] }} · {{ city ? 20 : 16.5 }}°C ·
        {{ ui.weather[city] }}
      </p>
    </template>
  </div>
</template>

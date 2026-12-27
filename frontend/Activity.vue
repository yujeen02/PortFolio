<script setup>
import { ui } from "./i18n.js";
import { ref, shallowRef, onMounted, onUnmounted } from "vue";
import snapshot from "./snapshot.json";
import { github } from "./data.js";
const data = shallowRef(snapshot),
  loading = ref(false),
  failed = ref(false);
let interval;
async function refresh() {
  if (loading.value) return;
  failed.value = false;
  loading.value = true;
  try {
    const r = await fetch("./api/github", {
      signal: AbortSignal.timeout(16000),
    });
    if (!r.ok) throw Error();
    const result = await r.json();
    if (!result.days?.length) throw Error();
    data.value = result;
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(() => {
  refresh();
  interval = setInterval(refresh, 900000);
});
onUnmounted(() => clearInterval(interval));
</script>
<template>
  <section class="panel activity">
    <h2>
      <Icon name="github" />{{ ui.activity
      }}<a :href="github" target="_blank" rel="noopener"
        >@yujeen02 <Icon name="arrow-up-right"
      /></a>
    </h2>
    <div id="grass" :class="{ loading }" :aria-busy="loading">
      <b v-for="n in new Date(data.days[0][0]).getUTCDay()" :key="n"></b>
      <b
        v-for="[date, level] in data.days"
        :key="date"
        :title="date"
        :class="'l' + level"
      ></b>
    </div>
    <div id="stats">
      <span
        ><strong>{{ data.total }}</strong> {{ ui.count }} ·
        {{ data.days.at(-1)[0] }}{{ ui.date }}</span
      ><small
        >{{ ui.less }} <b v-for="l in 5" :key="l" :class="'l' + (l - 1)"></b>
        {{ ui.more }}</small
      >
    </div>
    <div id="sync" role="status" v-if="failed">
      {{ ui.stored }} <button @click="refresh">{{ ui.retry }}</button>
    </div>
  </section>
</template>

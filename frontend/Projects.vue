<script setup>
import { ui, portfolio, lang } from "./i18n.js";
import { computed, ref, nextTick, onMounted, onUnmounted } from "vue";
import { github } from "./data.js";
import { stack, covers } from "./assets.js";
import MiniDemo from "./MiniDemo.vue";
import Activity from "./Activity.vue";
const filter = ref(),
  section = ref(),
  drawer = ref();
const selected = ref(""),
  menu = ref(false),
  dev = ref(localStorage.mode === "developer");
const index = ref(null),
  current = ref(0);
const project = computed(() => portfolio.value.projects[index.value]);
const visible = computed(() =>
  portfolio.value.projects
    .map((p, i) => ({ ...p, i }))
    .filter((p) => selected.value === "" || p.tags.includes(selected.value)),
);
function mode(value) {
  dev.value = value;
  localStorage.mode = value ? "developer" : "summary";
  menu.value = false;
}
function closeMenu() {
  menu.value = false;
  filter.value.focus();
}
function outside(e) {
  if (!e.target.closest(".heading")) menu.value = false;
}
onMounted(() => document.addEventListener("click", outside));
onUnmounted(() => document.removeEventListener("click", outside));
function scroll() {
  section.value.scrollIntoView({ block: "nearest" });
}
function choose(tag) {
  selected.value = tag === selected.value ? "" : tag;
  if (menu.value) closeMenu();
  nextTick(scroll);
}
function jump(i) {
  drawer.value.querySelectorAll("section")[i].scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
function track() {
  const el = drawer.value;
  let active = 0;
  el.querySelectorAll("section").forEach((s, i) => {
    if (s.getBoundingClientRect().top < 155) active = i;
  });
  current.value =
    el.scrollHeight - el.clientHeight - el.scrollTop < 2 ? 3 : active;
}
async function show(i) {
  index.value = i;
  await nextTick();
  drawer.value.showModal();
  drawer.value.scrollTop = 0;
  if (dev.value)
    drawer.value
      .querySelectorAll("section")[1]
      .scrollIntoView({ behavior: "instant" });
  track();
}
defineExpose({ scroll, show });
</script>
<template>
  <section class="panel skills">
    <h2><Icon name="layers" />{{ ui.stack }}</h2>
    <div id="tags">
      <button
        v-for="([name, color], tag) in stack"
        :key="tag"
        :style="{ '--brand': color }"
        :aria-pressed="tag === selected"
        @click="choose(tag)"
      >
        <Icon :name="name" />{{ tag || ui.all }}
      </button>
    </div>
  </section>
  <Activity />
  <section id="projects" ref="section" tabindex="-1">
    <div class="heading" @keydown.esc="closeMenu">
      <h2>
        <Icon name="folder-open" />{{
          lang === "ja" ? ui.projects : "Projects"
        }}
      </h2>
      <div id="modes" role="group" :aria-label="ui.mode">
        <button :aria-pressed="!dev" @click="mode(false)">
          {{ ui.summary }}</button><button
          :aria-pressed="dev"
          @click="mode(true)"
        >
          {{ ui.dev }}
        </button>
      </div>
      <button
        ref="filter"
        id="filter"
        aria-controls="options"
        :aria-expanded="menu"
        @click="menu = !menu"
      >
        {{ selected || ui.all }} <Icon name="chevron-down" />
      </button>
      <div id="options" :hidden="!menu">
        <button
          v-for="tag in ['', ...Object.keys(stack)]"
          :key="tag"
          @click="choose(tag)"
        >
          {{ tag || ui.all }}
        </button>
      </div>
    </div>
    <div id="cards">
      <div class="panel project" v-for="p in visible" :key="p.repo">
        <button
          class="open"
          :aria-label="p.name + ' · ' + ui.details"
          @click="show(p.i)"
        >
          <span class="cover" :class="'c' + p.i"
            ><svg
              aria-hidden="true"
              viewBox="0 0 400 180"
              v-html="covers[p.i]"
            ></svg
          ></span>
          <span class="summary"
            ><strong>{{ p.name }}<Icon name="arrow-up-right" /></strong
            ><span class="description">{{
              dev ? p.flow.join(" → ") : p.desc
            }}</span
            ><small v-for="t in p.tags" :key="t">{{ t }}</small></span
          >
        </button>
        <details :open="dev">
          <summary>
            <Icon name="folder-open" />{{ ui.demo }}
            <span>{{ ui.sample }}</span>
          </summary>
          <MiniDemo class="widget" :index="p.i" />
        </details>
      </div>
    </div>
  </section>
  <Teleport to="body">
    <dialog
      v-backdrop
      ref="drawer"
      id="drawer"
      :aria-label="ui.details"
      @scroll="track"
      @close="index = null"
    >
      <template v-if="project">
        <div class="bar">
          <h2>{{ project.name }}</h2>
          <button class="close" :aria-label="ui.close" @click="drawer.close()">
            <Icon name="x" />
          </button>
        </div>
        <aside>
          <button
            v-for="(name, i) in ui.toc"
            :key="name"
            :class="{ active: current === i }"
            @click="jump(i)"
          >
            {{ name }}
          </button>
        </aside>
        <section>
          <h3>{{ ui.toc[0] }}</h3>
          <p>{{ project.desc }}</p>
          <p>{{ project.detail }}</p>
          <a target="_blank" :href="github + '/' + project.repo">GitHub ↗</a
          ><a
            v-if="index === 2"
            target="_blank"
            :href="github + '/weatherAPI_BackEnd'"
          >
            · Backend ↗</a
          >
        </section>
        <section>
          <h3>{{ ui.toc[1] }}</h3>
          <template v-for="(node, i) in project.flow" :key="node"
            ><center v-if="i">↓</center>
            <div class="node">{{ node }}</div></template
          >
        </section>
        <section>
          <h3>{{ ui.demo }} · {{ ui.sample }}</h3>
          <MiniDemo id="demo" :index="index" />
        </section>
        <section>
          <h3>{{ ui.guide }}</h3>
          <p>{{ project.check }}</p>
        </section>
      </template>
    </dialog>
  </Teleport>
</template>

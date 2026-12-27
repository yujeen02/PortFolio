<template>
  <a class="skip" href="#projects">{{ ui.skip }}</a>
  <header>
    <a class="brand" href="#about"
      ><svg viewBox="0 0 24 20" width="32" fill="currentColor">
        <path d="M2 0h3v2h2v2h10V2h2V0h3v6h2v10h-2v2h-3v2H5v-2H2v-2H0V6h2Z" />
        <path fill="var(--bg)" d="M5 9h3v4H5zm11 0h3v4h-3zm-6 5h4v2h-4z" /></svg
      >Yujeen<span>.dev</span></a
    >
    <nav>
      <a href="#about">{{ ui.about }}</a><a href="#projects">{{
        ui.projects
      }}</a
      ><a href="#contact">{{ ui.contact }}</a>
    </nav>
    <select id="language" v-model="lang" :aria-label="ui.language">
      <option
        v-for="(name, code) in languages"
        :key="code"
        :value="code"
        :lang="code"
      >
        {{ name }}
      </option></select
    ><button id="command" @click="palette.open()" :aria-label="ui.palette">
      <Icon name="command" />K
    </button>
    <button id="theme" :aria-label="ui.theme" @click="light = !light">
      <Icon :name="light ? 'moon' : 'sun'" />
    </button>
  </header>
  <main @pointermove="spotlight">
    <section class="hero panel">
      <canvas ref="sky" width="340" height="160" :aria-label="ui.art"></canvas>
      <div class="intro">
        <div class="role"><b></b>Full Stack Developer</div>
        <h1>
          {{ ui.hello }}<em>{{ ui.name }}</em
          >{{ ui.end }}<span>{{ ui.period }}</span>
        </h1>
        <p>{{ ui.intro }}<br />{{ ui.intro2 }}</p>
        <div class="actions">
          <button class="primary copy" @click="copy">
            <Icon name="mail" />{{ ui.copy }}</button
          ><a
            ref="resume"
            :href="lang === 'ko' ? './resume.pdf' : './resume-' + lang + '.pdf'"
            :download="'Yujeen-Choi-' + lang + '.pdf'"
            ><Icon name="download" />{{ ui.resume }}</a
          >
        </div>
      </div>
    </section>
    <Projects ref="gallery" />
    <section id="contact" class="panel">
      <h2><Icon name="send" />{{ lang === "ja" ? ui.contact : "Contact" }}</h2>
      <button class="copy" @click="copy">
        {{ email }} <Icon name="copy" />
      </button>
    </section>
  </main>
  <footer>© 2026 Yujeen Choi</footer>
  <button id="ask" @click="chat.open()">
    <Icon name="sparkles" />{{ ui.ask }}
  </button>
  <Palette ref="palette" :commands="commands" />
  <Chat ref="chat" />
  <div role="status" id="toast">{{ toast }}</div>
</template>
<script setup>
import { ui, lang, languages } from "./i18n.js";
import { computed, ref, onMounted, onUnmounted, watchEffect } from "vue";
import Projects from "./Projects.vue";
import Chat from "./Chat.vue";
import Palette from "./Palette.vue";
import { email, projects } from "./data.js";
import { landscape } from "./art.js";
import { motion } from "./play.js";
const sky = ref(),
  gallery = ref(),
  resume = ref(),
  chat = ref(),
  palette = ref();
const toast = ref(""),
  light = ref(localStorage.theme === "light");
watchEffect(() => {
  document.body.classList.toggle("light", light.value);
  localStorage.theme = light.value ? "light" : "dark";
});
let timer;
async function copy() {
  try {
    await navigator.clipboard.writeText(email);
    toast.value = ui.value.copied;
  } catch {
    toast.value = ui.value.manual + " · " + email;
  }
  clearTimeout(timer);
  timer = setTimeout(() => (toast.value = ""), 3000);
}
const commands = computed(() => [
  [ui.value.go, () => gallery.value.scroll()],
  ...projects.map((p, i) => [p.name, () => gallery.value.show(i)]),
  [ui.value.download, () => resume.value.click()],
  [ui.value.copy, copy],
  [ui.value.theme, () => (light.value = !light.value)],
  [ui.value.ask, () => chat.value.open()],
]);
function spotlight(e) {
  const panel = e.target.closest(".panel");
  if (!panel) return;
  const r = panel.getBoundingClientRect();
  panel.style.setProperty("--x", e.clientX - r.left + "px");
  panel.style.setProperty("--y", e.clientY - r.top + "px");
}
const controller = new AbortController();
onMounted(() => {
  landscape(sky.value);
  motion(controller.signal);
  document.addEventListener(
    "keydown",
    (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const active = document.querySelector("dialog[open]");
        active?.close();
        if (active?.id !== "palette") palette.value.open();
      }
    },
    { signal: controller.signal },
  );
});
onUnmounted(() => {
  controller.abort();
  clearTimeout(timer);
});
</script>

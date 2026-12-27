<script setup>
import { ui, lang } from "./i18n.js";
import { ref, nextTick } from "vue";
import { retrieve } from "./data.js";
const dialog = ref(),
  input = ref(),
  log = ref(),
  query = ref(""),
  messages = ref([]);
function open() {
  dialog.value.showModal();
  input.value.focus();
}
function scroll() {
  nextTick(() => (log.value.scrollTop = log.value.scrollHeight));
}
async function ask(text) {
  const q = text.trim();
  if (!q) return;
  query.value = "";
  const language = lang.value;
  const reply = messages.value.push({ q, answer: ui.value.loading }) - 1;
  scroll();
  try {
    const res = await fetch("./api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q, lang: language }),
    });
    if (!res.ok) throw Error();
    messages.value[reply].answer = (await res.json()).answer;
  } catch {
    messages.value[reply].answer = retrieve(q, language);
  }
  scroll();
}
defineExpose({ open });
</script>
<template>
  <dialog v-backdrop ref="dialog" id="chat" :aria-label="ui.chat">
    <h2>
      <Icon name="sparkles" />{{ ui.chat
      }}<button :aria-label="ui.close" class="close" @click="dialog.close()">
        <Icon name="x" />
      </button>
    </h2>
    <div id="messages" ref="log" aria-live="polite">
      <p>{{ ui.chatIntro }}</p>
      <button v-for="q in ui.prompts" :key="q" @click="ask(q)">
        {{ q }}
      </button>
      <template v-for="(m, i) in messages" :key="i"
        ><p class="user">{{ m.q }}</p>
        <p>{{ m.answer }}</p></template
      >
    </div>
    <form @submit.prevent="ask(query)">
      <input
        ref="input"
        v-model="query"
        required
        maxlength="300"
        :placeholder="ui.question"
        :aria-label="ui.question"
      /><button :aria-label="ui.send"><Icon name="send" /></button>
    </form>
  </dialog>
</template>

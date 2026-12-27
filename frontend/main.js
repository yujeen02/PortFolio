import { createApp, h } from "vue";
import "@fontsource-variable/noto-sans-kr";
import App from "./App.vue";
import icons from "./icons.json";
const app = createApp(App);
app.component("Icon", ({ name }) =>
  h("i", { "aria-hidden": true, innerHTML: icons[name] }),
);
app.directive("backdrop", {
  mounted(dialog) {
    dialog.onclick = (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    };
  },
});
app.mount("#app");

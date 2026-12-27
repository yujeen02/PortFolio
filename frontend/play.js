export function motion(signal) {
  const hero = document.querySelector(".hero");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const states = new WeakMap();
  function spring(el, x, y) {
    let s = states.get(el);
    if (!s) {
      s = { x: 0, y: 0, vx: 0, vy: 0 };
      states.set(el, s);
    }
    s.tx = x;
    s.ty = y;
    if (s.running) return;
    s.running = true;
    function frame() {
      for (const k of ["x", "y"]) {
        s["v" + k] = (s["v" + k] + 0.14 * (s["t" + k] - s[k])) * 0.74;
        s[k] += s["v" + k];
      }
      el.style.transform =
        "perspective(480px) rotateY(" + s.x + "deg) rotateX(" + s.y + "deg)";
      s.running =
        Math.abs(s.tx - s.x) +
          Math.abs(s.ty - s.y) +
          Math.abs(s.vx) +
          Math.abs(s.vy) >
        0.02;
      if (s.running) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  document.addEventListener(
    "pointermove",
    (e) => {
      if (reduce.matches || e.pointerType !== "mouse") return;
      const host = e.target.closest(".hero,.cover");
      if (!host) return;
      const r = host.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      if (host === hero)
        hero.style.setProperty("--weight", Math.round(660 + 180 * x));
      else spring(host.querySelector("svg"), 24 * x - 12, 12 - 24 * y);
    },
    { signal },
  );
  document.addEventListener(
    "pointerout",
    (e) => {
      const host = e.target.closest(".hero,.cover");
      if (!host || host.contains(e.relatedTarget)) return;
      if (host === hero) hero.style.removeProperty("--weight");
      else if (!reduce.matches) spring(host.querySelector("svg"), 0, 0);
    },
    { signal },
  );
}

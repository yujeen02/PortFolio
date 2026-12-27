// Draw at a fixed low resolution to keep the skyline and sprites on a pixel grid.
export function landscape(canvas) {
  const c = canvas.getContext("2d");
  let seed = 489;
  const random = (n) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function disc(x, y, r, color) {
    for (let i = -r; i <= r; i++) {
      const dx = Math.round(Math.sqrt(r * r - i * i));
      box(x - dx, y + i, dx * 2 + 1, 1, color);
    }
  }
  const sky = c.createLinearGradient(0, 0, 0, 140);
  ["#171737", "#353475", "#7854bb", "#ed99ce", "#ffbf98"].forEach((color, i) =>
    sky.addColorStop(i / 4, color),
  );
  box(0, 0, 340, 160, sky);
  for (let i = 0; i < 180; i++) {
    let x = random(340),
      y = random(93);
    box(x, y, 1, 1, ["#ffc8fa", "#ac9af7", "#ffffff77"][random(3)]);
    if (i % 13 === 0) {
      box(x - 1, y, 3, 1, "#ffebfe");
      box(x, y - 2, 1, 5, "#ffebfe");
    }
  }
  for (let [x, y] of [
    [121, 37],
    [208, 17],
    [303, 54],
  ]) {
    for (let i = 0; i < 16; i++)
      box(x + 2 * i, y - i, 2, 1, "rgba(255,220,255," + (1 - i / 16) + ")");
  }
  const glow = c.createRadialGradient(247, 33, 4, 247, 33, 40);
  glow.addColorStop(0, "#ffbef882");
  glow.addColorStop(1, "#ffbcff00");
  box(205, 0, 85, 80, glow);
  for (let y = -14; y <= 14; y++)
    for (let x = -14; x <= 14; x++) {
      if (x * x + y * y < 205 && (x - 6) ** 2 + (y + 5) ** 2 > 174)
        box(247 + x, 33 + y, 1, 1, "#fff4d4");
    }
  function cloud(x, y, w, color, light) {
    let h = 0;
    for (let i = 0; i < w; i += 3) {
      h = Math.max(1, Math.min(17, h + random(7) - 3, Math.ceil((w - i) / 2)));
      box(x + i, y - h, 3, h, color);
      box(x + i, y - h, 3, 1, light);
      if (random(4) === 0) box(x + i, y + 2 + random(4), random(14), 1, color);
    }
  }
  cloud(265, 65, 80, "#9767c8", "#ce90dc");
  cloud(75, 74, 103, "#9965c9", "#ce88dc");
  cloud(162, 86, 55, "#db8cd5", "#ffb6df");
  cloud(290, 83, 50, "#d88acf", "#ffb9d3");
  for (let layer = 0; layer < 3; layer++) {
    const color = ["#9964ae", "#59468c", "#292556"][layer];
    for (let x = 0; x < 340;) {
      let w = 6 + random(10 + layer * 4),
        y = 91 + layer * 14 + random(24) - random(21);
      if (layer === 1 && x > 170 && x < 191) y -= 21;
      box(x, y, w, 160 - y, color);
      box(x + 2, y - 3, w - 5, 4, color);
      if (random(3) === 0) {
        box(x + 4, y - 12, 1, 11, color);
        box(x + 4, y - 13, 1, 1, "#ff9cae");
      }
      box(x, y, 1, 160 - y, "#fc9ad04d");
      for (let j = y + 3; j < 151; j += 4)
        for (let k = x + 2; k < x + w - 1; k += 4)
          if (random(3) === 0)
            box(
              k,
              j,
              2,
              2,
              ["#f4acbb", "#ffc289", "#a98aec", "#736bba"][random(4)],
            );
      x += w + random(4);
    }
  }
  // Foreground utility pole and hanging wires.
  const ink = "#111126";
  for (let i = 0; i < 3; i++)
    for (let x = 0; x < 340; x++) {
      const t = (x - 153) / 163;
      box(x, 76 - i * 5 + 55 * t * (1 - t) - 19 * t + i * 4 * t, 1, 1, ink);
    }
  for (let [x, y] of [
    [153, 67],
    [316, 47],
  ]) {
    box(x, y, 3, 110, ink);
    for (let j of [2, 9]) {
      box(x - 8, y + j, 19, 2, ink);
      for (let k of [-6, 6]) box(x + k, y + j - 3, 2, 4, ink);
    }
    box(x - 5, y + 16, 6, 10, ink);
  }
  for (let x = 0; x < 340; x += 26) {
    box(x, 121, 2, 30, ink);
    box(x, 121, 1, 20, "#54457c");
  }
  box(0, 120, 340, 2, ink);
  box(0, 119, 340, 1, "#bc82be");
  box(0, 141, 340, 20, ink);
  box(0, 140, 340, 1, "#b485ce");
  box(0, 144, 340, 2, "#302650");
  // Cat looking out over the city.
  const cat = "#0c0b1d";
  for (let i = 0; i < 10; i++) {
    box(235, i + 97, i + 1, 1, cat);
    box(254 - i, i + 97, i + 1, 1, cat);
  }
  disc(245, 111, 11, cat);
  disc(245, 131, 12, cat);
  box(237, 115, 17, 26, cat);
  for (let i = 0; i < 33; i++)
    disc(254 + i, 138 + Math.sin(i / 7) * 4 - i / 4, 2, cat);
  for (let i = 0; i < 8; i++) {
    box(235 + i, 97 + i, 1, 1, "#f1aad8");
    box(254 - i, 97 + i, 1, 1, "#bc8de9");
  }
  box(234, 106, 1, 8, "#dfa1ce");
  box(236, 119, 18, 2, "#9968d6");
  for (let i = 0; i < 120; i++) {
    const x = random(2) ? 300 + random(40) : 90 + random(65);
    disc(x, 142 - random(17), random(5) + 1, ink);
  }
}

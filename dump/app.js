(function () {
  const cfg = window.DUMP_CONFIG || { photos: [], scribbles: [] };
  const kicker = document.getElementById("from");
  const title = document.getElementById("title");
  const tape = document.getElementById("tape");
  const note = document.getElementById("note");
  const foot = document.getElementById("footer");
  const wall = document.getElementById("wall");
  const empty = document.getElementById("empty");
  const box = document.getElementById("lightbox");
  const boxImg = document.getElementById("lightbox-img");
  const boxCap = document.getElementById("lightbox-cap");
  const IMAGE = /\.(jpe?g|png|webp|gif)$/i;
  const scribbles = cfg.scribbles || [];

  title.textContent = cfg.title || "Memories that feel like home.";
  tape.textContent = cfg.tape || "";
  note.textContent = cfg.note || "";
  foot.textContent = cfg.footer || "THE BESTIE BOOKLET";

  function toSrc(name) {
    const file = decodeURIComponent(String(name).split("/").pop());
    return "../photos/" + encodeURIComponent(file);
  }

  async function fromFolder() {
    try {
      const res = await fetch("../photos/?ts=" + Date.now());
      if (!res.ok) return [];
      const html = await res.text();
      const names = new Set();
      for (const match of html.matchAll(/href=["']([^"']+)["']/gi)) {
        let href = match[1];
        if (href.startsWith("?") || href.startsWith("/") || href.includes("..")) continue;
        href = href.split("?")[0];
        if (!IMAGE.test(href)) continue;
        names.add(toSrc(href));
      }
      return [...names].map((src) => ({ src, caption: "" }));
    } catch (err) {
      return [];
    }
  }

  async function collect() {
    if (Array.isArray(window.HARSHITA_PHOTOS) && window.HARSHITA_PHOTOS.length) {
      return window.HARSHITA_PHOTOS.map((name) => ({ src: toSrc(name), caption: "" }));
    }
    const fromDir = await fromFolder();
    if (fromDir.length) return fromDir;
    if (cfg.photos && cfg.photos.length) {
      return cfg.photos.map((p) => ({ ...p, src: toSrc(p.src.replace("../photos/", "")) }));
    }
    return [];
  }

  function scatterDoodles() {
    const layer = document.getElementById("doodles");
    const marks = ["♡", "♥", "★", "+", "✧", "♡"];
    for (let i = 0; i < 22; i++) {
      const el = document.createElement("span");
      el.className = "mark" + (i % 4 === 0 ? " pink" : "");
      el.textContent = marks[i % marks.length];
      el.style.left = 4 + Math.random() * 92 + "%";
      el.style.top = 8 + Math.random() * 88 + "%";
      el.style.fontSize = 0.7 + Math.random() * 1.1 + "rem";
      el.style.transform = `rotate(${-25 + Math.random() * 50}deg)`;
      el.style.opacity = 0.18 + Math.random() * 0.35;
      layer.appendChild(el);
    }
  }

  function render(photos) {
    wall.innerHTML = "";
    kicker.textContent = `${cfg.kicker || "PHOTO ARCHIVE"} / ${photos.length}`;
    if (!photos.length) {
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    photos.forEach((p, i) => {
      const piece = document.createElement("div");
      piece.className = "piece rot-" + (i % 6);
      const fig = document.createElement("button");
      fig.type = "button";
      fig.className = "shot";
      const img = document.createElement("img");
      img.src = p.src;
      img.alt = "";
      img.loading = i < 8 ? "eager" : "lazy";
      fig.appendChild(img);
      if (i % 3 === 0) {
        const tapeBit = document.createElement("span");
        tapeBit.className = "photo-tape";
        fig.appendChild(tapeBit);
      }
      fig.addEventListener("click", () => {
        boxImg.src = p.src;
        const scribble = scribbles[i % scribbles.length] || p.caption || "";
        boxCap.textContent = scribble.replace(/\n/g, " · ");
        box.classList.remove("hidden");
      });
      piece.appendChild(fig);
      if (scribbles.length && (i % 2 === 1 || i % 5 === 0)) {
        const cap = document.createElement("p");
        cap.className = "scribble";
        cap.textContent = scribbles[i % scribbles.length];
        piece.appendChild(cap);
      }
      wall.appendChild(piece);
    });
  }

  box.addEventListener("click", () => box.classList.add("hidden"));
  document.getElementById("lightbox-close").addEventListener("click", (e) => {
    e.stopPropagation();
    box.classList.add("hidden");
  });

  scatterDoodles();
  collect().then(render);

  let audio = null;
  let muted = false;
  function ensureSong() {
    if (!cfg.song) return;
    if (!audio) {
      audio = new Audio(cfg.song);
      audio.loop = true;
      audio.volume = cfg.musicVolume ?? 0.35;
    }
    if (muted) return;
    audio.play().then(() => {
      document.getElementById("mute-btn").textContent = "🔊";
    }).catch(() => {});
  }
  document.getElementById("mute-btn").addEventListener("click", () => {
    muted = !muted;
    document.getElementById("mute-btn").textContent = muted ? "🔇" : "🔊";
    if (audio) {
      if (muted) audio.pause();
      else audio.play().catch(() => {});
    } else ensureSong();
  });
  document.body.addEventListener("pointerdown", ensureSong, { once: true });
})();

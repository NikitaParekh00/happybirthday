(function () {
  const cfg = window.BIRTHDAY_CONFIG || {
    recipientName: "Harshita",
    senderName: "Someone special",
    petName: "beautiful",
    reasons: [],
    memories: [],
    letter: "Happy birthday!",
    backgroundMusic: null,
    musicVolume: 0.35,
  };

  const scenes = [...document.querySelectorAll(".scene")];
  let sceneIndex = 0;
  let audio = null;
  let resetBowScene = null;

  function goToScene(id) {
    const next = scenes.findIndex((s) => s.dataset.scene === id);
    if (next === -1) return;
    if (scenes[sceneIndex]?.dataset.scene === "bow" && id !== "bow") {
      cleanupBow();
    }
    scenes[sceneIndex]?.classList.remove("active");
    sceneIndex = next;
    scenes[sceneIndex].classList.add("active");
    document.body.classList.toggle("stars-on", sceneIndex >= 2);
    if (id === "bow") resetBowScene?.();
    if (id === "cake") burstConfetti(40);
    if (id === "memories") wakeMemoryPhotos();
    if (id === "finale") burstConfetti(80);
  }

  function applyConfig() {
    document.title = `For ${cfg.recipientName} — a birthday surprise`;
    document.getElementById("unwrap-name").textContent = cfg.recipientName;
    document.getElementById("unwrap-from").textContent =
      `${cfg.senderName} made this — just for you.`;
    document.getElementById("balloon-sub").textContent =
      `${cfg.reasons.length} balloons. Each one holds a reason you're loved. Pop them all 🎈`;
    document.getElementById("letter-heading").textContent =
      `One last thing, ${cfg.recipientName}…`;
    document.getElementById("letter-sub").textContent =
      `${cfg.senderName} wrote you a letter.`;
    document.getElementById("paper-dear").textContent =
      `Dear ${cfg.recipientName},`;
    document.getElementById("paper-head").textContent =
      `Happy Birthday ❤️ ${cfg.petName}`;
    document.getElementById("paper-body").textContent = cfg.letter.trim();
    document.getElementById("paper-sign").textContent = `— ${cfg.senderName}`;
    document.getElementById("finale-name").textContent = `${cfg.recipientName}!`;

    buildBalloons();
    buildMemories();
    buildStars();
    buildIntroDecor();
    setupMusicUI();
  }

  function buildBalloons() {
    const row = document.getElementById("balloon-row");
    const list = document.getElementById("reason-list");
    const btn = document.getElementById("btn-after-balloons");
    row.innerHTML = "";
    list.innerHTML = "";
    let popped = 0;

    cfg.reasons.forEach((text, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "balloon";
      b.addEventListener("click", () => {
        if (b.classList.contains("popped")) return;
        b.classList.add("popped");
        burstConfetti(12);
        const card = document.createElement("div");
        card.className = "reason-card";
        card.innerHTML = `<div class="reason-badge">REASON NO. ${i + 1}</div><div class="reason-text">${escapeHtml(text)}</div>`;
        list.appendChild(card);
        popped += 1;
        if (popped === cfg.reasons.length) btn.classList.remove("hidden");
      });
      row.appendChild(b);
    });
  }

  function photoSrc(name) {
    const file = decodeURIComponent(String(name).split("/").pop());
    return "../photos/" + encodeURIComponent(file);
  }

  function memoryList() {
    if (Array.isArray(window.HARSHITA_PHOTOS) && window.HARSHITA_PHOTOS.length) {
      return window.HARSHITA_PHOTOS.map((name) => ({ src: name, caption: "" }));
    }
    if (cfg.memories && cfg.memories.length) return cfg.memories;
    return [];
  }

  function wakeMemoryPhotos() {
    document.querySelectorAll("#polaroid-track img").forEach((img) => {
      if (!img.complete || img.naturalWidth === 0) {
        img.src = img.getAttribute("src");
      }
    });
  }

  function buildMemories() {
    const track = document.getElementById("polaroid-track");
    const dots = document.getElementById("memory-dots");
    track.innerHTML = "";
    dots.innerHTML = "";

    memoryList().forEach((mem, i) => {
      const fig = document.createElement("figure");
      fig.className = "polaroid";
      const img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.src = photoSrc(mem.src);
      fig.appendChild(img);
      if (mem.caption) {
        const cap = document.createElement("figcaption");
        cap.textContent = mem.caption;
        fig.appendChild(cap);
      }
      track.appendChild(fig);
      const dot = document.createElement("span");
      dot.className = "dot" + (i === 0 ? " active" : "");
      dots.appendChild(dot);
    });

    track.addEventListener(
      "scroll",
      () => {
        const children = track.querySelectorAll(".polaroid");
        if (!children.length) return;
        const w = children[0].offsetWidth + 16;
        const idx = Math.round(track.scrollLeft / w);
        dots.querySelectorAll(".dot").forEach((d, i) => {
          d.classList.toggle("active", i === idx);
        });
      },
      { passive: true }
    );
  }

  function buildStars() {
    const layer = document.getElementById("stars");
    layer.innerHTML = "";
    for (let i = 0; i < 80; i++) {
      const s = document.createElement("span");
      s.className = "star";
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 100}%`;
      s.style.animationDelay = `${Math.random() * 3}s`;
      layer.appendChild(s);
    }
  }

  function buildIntroDecor() {
    const bokeh = document.getElementById("bokeh-field");
    const flowers = document.getElementById("flower-field");
    const colors = [
      "rgba(255, 220, 120, 0.45)",
      "rgba(180, 220, 255, 0.4)",
      "rgba(200, 255, 180, 0.35)",
    ];
    for (let i = 0; i < 12; i++) {
      const b = document.createElement("div");
      b.className = "bokeh";
      const size = 60 + Math.random() * 100;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${Math.random() * 100}%`;
      b.style.top = `${Math.random() * 100}%`;
      b.style.background = colors[i % colors.length];
      bokeh.appendChild(b);
    }
    ["🌸", "✿", "🌼", "🌺"].forEach((emoji, i) => {
      for (let j = 0; j < 4; j++) {
        const f = document.createElement("span");
        f.className = "flower";
        f.textContent = emoji;
        f.style.left = `${Math.random() * 92}%`;
        f.style.top = `${Math.random() * 88}%`;
        flowers.appendChild(f);
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function burstConfetti(count) {
    const layer = document.getElementById("confetti-layer");
    const colors = ["#f4a4b8", "#e8c547", "#fff", "#a8d4f0", "#f76b1c"];
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.left = `${Math.random() * 100}%`;
      p.style.top = "-10px";
      p.style.background = colors[i % colors.length];
      p.style.borderRadius = Math.random() > 0.5 ? "50%" : "0";
      p.style.animationDuration = `${1.8 + Math.random() * 1.2}s`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 3500);
    }
  }

  function cleanupBow() {
    document.querySelectorAll(".bow-arrow.flying").forEach((n) => n.remove());
    resetBowScene?.();
  }

  document.getElementById("scene-intro").addEventListener("click", () => {
    goToScene("bow");
    tryStartMusic();
  });

  (function initBow() {
    const widget = document.getElementById("bow-widget");
    const arrow = document.getElementById("bow-arrow");
    const string = document.getElementById("bow-string");
    const hint = document.getElementById("pull-hint");
    const heart = document.getElementById("target-heart");
    const arrowHit = document.getElementById("arrow-hit");
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let done = false;

    resetBowScene = function () {
      done = false;
      dragging = false;
      widget.classList.remove("is-done");
      arrowHit.hidden = true;
      heart.classList.remove("hit");
      hint.textContent = "PULL & RELEASE";
      arrow.style.visibility = "";
      arrow.style.transform = "";
      string.style.height = "0";
    };

    function completeBow() {
      if (done) return;
      done = true;
      widget.classList.add("is-done");
      arrow.style.visibility = "hidden";
      arrowHit.hidden = false;
      heart.classList.add("hit");
      burstConfetti(20);
      setTimeout(() => goToScene("unwrap"), 900);
    }

    function onStart(e) {
      if (done) return;
      dragging = true;
      const p = e.touches ? e.touches[0] : e;
      startX = p.clientX;
      startY = p.clientY;
    }

    function onMove(e) {
      if (!dragging || done) return;
      const p = e.touches ? e.touches[0] : e;
      const dx = startX - p.clientX;
      const dy = startY - p.clientY;
      const pull = Math.min(Math.hypot(dx, dy), 120);
      const angle = Math.atan2(dy, dx);
      string.style.height = `${pull * 0.4}px`;
      arrow.style.transform = `rotate(${angle}rad) translateX(${pull * 0.35}px)`;
      if (e.cancelable) e.preventDefault();
    }

    function onEnd() {
      if (!dragging || done) return;
      dragging = false;
      const pull = parseFloat(string.style.height) || 0;
      string.style.height = "0";
      if (pull > 25) {
        hint.textContent = "";
        flyArrow();
      } else {
        arrow.style.transform = "";
      }
    }

    function flyArrow() {
      const heartRect = heart.getBoundingClientRect();
      const arrowRect = arrow.getBoundingClientRect();
      const flying = arrow.cloneNode(true);
      flying.classList.add("flying");
      flying.style.position = "fixed";
      flying.style.left = `${arrowRect.left}px`;
      flying.style.top = `${arrowRect.top}px`;
      document.body.appendChild(flying);
      arrow.style.visibility = "hidden";

      const tx = heartRect.left + heartRect.width / 2 - arrowRect.left;
      const ty = heartRect.top + heartRect.height / 2 - arrowRect.top;
      const angle = Math.atan2(ty, tx);

      requestAnimationFrame(() => {
        flying.style.transition = "transform 0.45s cubic-bezier(0.2, 0.8, 0.3, 1)";
        flying.style.transform = `translate(${tx}px, ${ty}px) rotate(${angle}rad)`;
      });

      setTimeout(() => {
        flying.remove();
        completeBow();
      }, 480);
    }

    widget.addEventListener("mousedown", onStart);
    widget.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("mouseup", onEnd);
    window.addEventListener("touchend", onEnd);
  })();

  document.getElementById("btn-unwrap").addEventListener("click", runLoading);
  document.querySelector('[data-scene="unwrap"]').addEventListener("click", (e) => {
    if (e.target.closest("#btn-unwrap")) return;
    runLoading();
  });

  function runLoading() {
    goToScene("loading");
    const bar = document.getElementById("progress-bar");
    const texts = ["Baking something sweet…", "Adding extra love…", "Almost ready…"];
    let p = 0;
    const iv = setInterval(() => {
      p += 2 + Math.random() * 4;
      if (p >= 100) {
        clearInterval(iv);
        setTimeout(() => goToScene("cake"), 400);
      }
      bar.style.width = `${Math.min(p, 100)}%`;
      document.getElementById("loading-text").textContent =
        texts[Math.min(Math.floor(p / 34), texts.length - 1)];
    }, 80);
  }

  document.getElementById("btn-wish").addEventListener("click", () => {
    document.getElementById("flame").classList.add("out");
    burstConfetti(30);
    setTimeout(() => goToScene("balloons"), 800);
  });

  document.getElementById("btn-after-balloons").addEventListener("click", () => {
    goToScene("memories");
  });

  document.getElementById("btn-after-memories").addEventListener("click", () => {
    goToScene("envelope");
  });

  document.getElementById("btn-envelope").addEventListener("click", () => {
    document.querySelector(".envelope").classList.add("open");
    setTimeout(() => goToScene("letter"), 700);
  });

  document.getElementById("btn-finish").addEventListener("click", () => {
    goToScene("finale");
  });

  function ensureMusic() {
    if (!cfg.backgroundMusic) return null;
    if (!audio) {
      audio = new Audio(cfg.backgroundMusic);
      audio.loop = true;
      audio.volume = cfg.musicVolume ?? 0.35;
    }
    return audio;
  }

  function setupMusicUI() {
    if (!cfg.backgroundMusic) return;
    const btn = document.getElementById("mute-btn");
    btn.hidden = false;
    ensureMusic();
  }

  function tryStartMusic() {
    ensureMusic()?.play().then(() => {
      document.getElementById("mute-btn").textContent = "🔊";
    }).catch(() => {});
  }

  document.getElementById("mute-btn").addEventListener("click", () => {
    const a = ensureMusic();
    if (!a) return;
    if (a.paused) {
      a.play();
      document.getElementById("mute-btn").textContent = "🔊";
    } else {
      a.pause();
      document.getElementById("mute-btn").textContent = "🔇";
    }
  });

  applyConfig();
})();

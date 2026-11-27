(function () {
  const cfg = window.MARRIAGE_CONFIG || {
    brideName: "Harshita",
    partnerName: "Ansh",
    senderName: "Nikita",
    monogram: "H",
    vows: [],
    memories: [],
    letter: "",
    schedule: [],
    backgroundMusic: null,
    musicVolume: 0.28,
  };

  const scenes = [...document.querySelectorAll(".scene")];
  let sceneIndex = 0;
  let audio = null;

  function goToScene(id) {
    const next = scenes.findIndex((s) => s.dataset.scene === id);
    if (next === -1) return;
    scenes[sceneIndex]?.classList.remove("active");
    sceneIndex = next;
    scenes[sceneIndex].classList.add("active");
    document.body.classList.toggle("stars-on", sceneIndex >= 2);
    if (id === "finale") burstConfetti(70);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function burstConfetti(count) {
    const layer = document.getElementById("confetti-layer");
    const colors = ["#e8c4ca", "#d4b56a", "#fff", "#c9b6ba"];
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

  function buildVows() {
    const row = document.getElementById("vow-row");
    const list = document.getElementById("vow-list");
    const btn = document.getElementById("btn-after-vows");
    row.innerHTML = "";
    list.innerHTML = "";
    let opened = 0;

    cfg.vows.forEach((text, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "heart-btn";
      b.textContent = "♡";
      b.addEventListener("click", () => {
        if (b.classList.contains("popped")) return;
        b.classList.add("popped");
        burstConfetti(10);
        const card = document.createElement("div");
        card.className = "reason-card";
        card.innerHTML = `<div class="reason-badge">FROM ME · ${i + 1}</div><div>${escapeHtml(text)}</div>`;
        list.appendChild(card);
        opened += 1;
        if (opened === cfg.vows.length) btn.classList.remove("hidden");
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
    return cfg.memories || [];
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
      img.src = mem.src.startsWith("http") ? mem.src : photoSrc(mem.src);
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

  function buildTimeline() {
    const ol = document.getElementById("timeline");
    ol.innerHTML = "";
    cfg.schedule.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `<time>${escapeHtml(item.time)}</time><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.note || "")}</span>`;
      ol.appendChild(li);
    });
  }

  function applyConfig() {
    document.title = `For ${cfg.brideName} — she's getting married`;
    document.getElementById("bride-name").textContent = cfg.brideName;
    document.getElementById("partner-name").textContent = cfg.partnerName;
    document.getElementById("finale-name").textContent = cfg.brideName;
    document.getElementById("date-venue").innerHTML = `${escapeHtml(cfg.dateLabel)}<br />${escapeHtml(cfg.venueName)} · ${escapeHtml(cfg.venueCity)}`;
    document.getElementById("vow-sub").textContent =
      `${cfg.vows.length} notes from ${cfg.senderName}. Open them all.`;
    document.getElementById("letter-heading").textContent = `One last thing, ${cfg.brideName}…`;
    document.getElementById("letter-sub").textContent = `${cfg.senderName} wrote you a letter.`;
    document.getElementById("paper-dear").textContent = `Dear ${cfg.brideName},`;
    document.getElementById("paper-body").textContent = cfg.letter.trim();
    document.getElementById("paper-sign").textContent = `— ${cfg.senderName}`;
    document.getElementById("day-sub").textContent = `${cfg.venueName} · ${cfg.venueCity}`;
    document.getElementById("dress-note").textContent = cfg.dressNote || "";
    const maps = document.getElementById("maps-link");
    if (cfg.mapsUrl) {
      maps.href = cfg.mapsUrl;
      maps.classList.remove("hidden");
    }

    buildStars();
    buildVows();
    buildMemories();
    buildTimeline();
    setupMusicUI();
  }

  document.getElementById("wax-seal").addEventListener("click", () => {
    document.getElementById("wax-seal").classList.add("opening");
    tryStartMusic();
    setTimeout(() => goToScene("ribbon"), 650);
  });

  document.getElementById("silk-bow").addEventListener("click", () => {
    const bow = document.getElementById("silk-bow");
    if (bow.classList.contains("untied")) return;
    bow.classList.add("untied");
    document.getElementById("bow-hint").textContent = "";
    burstConfetti(18);
    setTimeout(() => goToScene("names"), 800);
  });

  document.getElementById("btn-begin").addEventListener("click", runLoading);

  function runLoading() {
    goToScene("loading");
    const bar = document.getElementById("progress-bar");
    const texts = ["Folding the letter…", "Saving you a seat in the front row…", "Almost ready…"];
    let p = 0;
    const iv = setInterval(() => {
      p += 2 + Math.random() * 4;
      if (p >= 100) {
        clearInterval(iv);
        setTimeout(() => goToScene("vows"), 400);
      }
      bar.style.width = `${Math.min(p, 100)}%`;
      document.getElementById("loading-text").textContent =
        texts[Math.min(Math.floor(p / 34), texts.length - 1)];
    }, 80);
  }

  document.getElementById("btn-after-vows").addEventListener("click", () => goToScene("memories"));
  document.getElementById("btn-after-memories").addEventListener("click", () => goToScene("envelope"));
  document.getElementById("btn-envelope").addEventListener("click", () => {
    document.querySelector(".envelope").classList.add("open");
    setTimeout(() => goToScene("letter"), 700);
  });
  document.getElementById("btn-after-letter").addEventListener("click", () => goToScene("day"));
  document.getElementById("btn-finish").addEventListener("click", () => goToScene("finale"));

  function ensureMusic() {
    if (!cfg.backgroundMusic) return null;
    if (!audio) {
      audio = new Audio(cfg.backgroundMusic);
      audio.loop = true;
      audio.volume = cfg.musicVolume ?? 0.28;
    }
    return audio;
  }

  function setupMusicUI() {
    if (!cfg.backgroundMusic) return;
    document.getElementById("mute-btn").hidden = false;
    ensureMusic();
  }

  function tryStartMusic() {
    ensureMusic()
      ?.play()
      .then(() => {
        document.getElementById("mute-btn").textContent = "🔊";
      })
      .catch(() => {});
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

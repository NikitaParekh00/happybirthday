(function () {
  const cfg = window.LETTERS_CONFIG;
  const letters = cfg.letters;
  let audio = null;
  let currentKey = null;
  let muted = false;
  let audioCtx = null;
  let tuneTimer = null;

  const hub = document.getElementById("hub");
  const quiz = document.getElementById("quiz");
  const letterScene = document.getElementById("letter");
  const mail = document.getElementById("mail");
  const mailLid = document.getElementById("mail-lid");
  const mailSheet = document.getElementById("mail-sheet");
  const openStage = document.getElementById("open-stage");
  const paper = document.getElementById("paper");
  const ps = document.getElementById("ps");
  const btnBack = document.getElementById("btn-back");
  const noBtn = document.getElementById("btn-no");
  const stage = document.getElementById("quiz-stage");
  let openTl = null;

  function show(el) {
    [hub, quiz, letterScene].forEach((s) => s.classList.remove("active"));
    el.classList.add("active");
  }

  function burstConfetti(count) {
    const layer = document.getElementById("confetti-layer");
    const colors = ["#f4a4b8", "#e8c547", "#fff", "#a8d4f0"];
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.left = `${Math.random() * 100}%`;
      p.style.top = "-8px";
      p.style.background = colors[i % colors.length];
      p.style.borderRadius = Math.random() > 0.5 ? "50%" : "0";
      layer.appendChild(p);
      setTimeout(() => p.remove(), 2800);
    }
  }

  function stopMusic() {
    if (audio) {
      audio.pause();
      audio.src = "";
      audio = null;
    }
    if (tuneTimer) {
      clearInterval(tuneTimer);
      tuneTimer = null;
    }
    if (audioCtx) {
      audioCtx.close();
      audioCtx = null;
    }
    document.getElementById("mute-btn").textContent = "🔇";
  }

  function playTune(mood) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioCtx = new AudioCtx();
    const master = audioCtx.createGain();
    master.gain.value = muted ? 0 : cfg.musicVolume ?? 0.32;
    master.connect(audioCtx.destination);

    const songs = {
      happy: { notes: [523, 659, 784, 1046, 784, 659], gap: 220 },
      sad: { notes: [349, 392, 440, 392, 330, 294], gap: 420 },
      fight: { notes: [392, 494, 587, 698, 587, 523, 440], gap: 260 },
      miss: { notes: [440, 523, 494, 392, 440], gap: 360 },
      laugh: { notes: [659, 784, 988, 784, 1046, 784], gap: 180 },
      hug: { notes: [330, 392, 440, 523, 440, 392], gap: 380 },
      remember: { notes: [392, 440, 494, 523, 494, 440], gap: 340 },
    };
    const song = songs[mood] || songs.happy;
    let i = 0;

    function beep() {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = mood === "sad" ? "sine" : "triangle";
      osc.frequency.value = song.notes[i % song.notes.length];
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + song.gap / 1000);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(audioCtx.currentTime + song.gap / 1000 + 0.05);
      i += 1;
    }

    beep();
    tuneTimer = setInterval(beep, song.gap);
    document.getElementById("mute-btn").textContent = muted ? "🔇" : "🔊";
  }

  function playSong(path, mood) {
    stopMusic();
    audio = new Audio(path);
    audio.loop = true;
    audio.volume = cfg.musicVolume ?? 0.35;
    let usedFallback = false;
    const goTune = () => {
      if (usedFallback) return;
      usedFallback = true;
      audio = null;
      playTune(mood);
    };
    audio.addEventListener("error", goTune, { once: true });
    audio
      .play()
      .then(() => {
        document.getElementById("mute-btn").textContent = muted ? "🔇" : "🔊";
        if (muted) audio.pause();
      })
      .catch(goTune);
  }

  function resetMail() {
    openTl?.kill();
    openTl = null;
    letterScene.classList.remove("lit", "revealed");
    const g = window.gsap;
    if (!g) return;
    g.set(mail, { y: 28, scale: 0.96, rotate: -2, opacity: 1, transformPerspective: 1100 });
    g.set(mailLid, { rotateX: 0, zIndex: 6 });
    g.set(mailSheet, { y: 78, scale: 1, opacity: 1 });
    g.set(openStage, { autoAlpha: 1, height: 280 });
    g.set(paper, { autoAlpha: 0, y: 36, scale: 0.97 });
    g.set(btnBack, { autoAlpha: 0 });
    g.set(ps, { autoAlpha: 0, y: 10 });
  }

  function openLetter(key) {
    currentKey = key;
    const item = letters[key];
    document.body.className = `mood-${key}`;
    resetMail();
    document.getElementById("mail-when").textContent = item.title;
    document.getElementById("paper-kicker").textContent = item.title;
    document.getElementById("paper-head").textContent = item.heading;
    document.getElementById("paper-body").textContent = item.body.trim();
    document.getElementById("paper-sign").textContent =
      item.sign || `with all of me,\n${cfg.senderName}`;
    document.getElementById("ps").textContent = item.surprise || "";
    const video = document.getElementById("letter-video");
    const videoNote = document.getElementById("video-note");
    const videoWrap = document.getElementById("video-wrap");
    const videoPlay = document.getElementById("video-play");
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.classList.add("hidden");
    videoPlay.classList.remove("hidden");
    if (item.video) {
      video.dataset.src = item.video;
      videoNote.textContent = item.videoNote || "If you are still sad, play this.";
      videoWrap.classList.remove("hidden");
    } else {
      video.removeAttribute("data-src");
      videoWrap.classList.add("hidden");
    }
    const callBtn = document.getElementById("call-btn");
    if ((key === "sad" || item.call) && cfg.phoneNumber) {
      const digits = String(cfg.phoneNumber).replace(/\D/g, "");
      const tel = digits.length === 10 ? `+91${digits}` : `+${digits}`;
      callBtn.href = `tel:${tel}`;
      callBtn.textContent = `Call ${cfg.senderName}`;
      callBtn.classList.remove("hidden");
    } else {
      callBtn.classList.add("hidden");
    }
    show(letterScene);
    playSong(item.song, key);
    playOpen(key);
  }

  function playOpen(key) {
    const g = window.gsap;
    if (!g) {
      letterScene.classList.add("lit", "revealed");
      gsapFallback();
      return;
    }
    resetMail();
    openTl = g.timeline({ defaults: { ease: "power3.out" } });
    openTl
      .to(mail, { y: -40, scale: 1.08, rotate: 0, duration: 0.7 })
      .to(mailLid, { rotateX: -158, duration: 0.75, ease: "power2.inOut", zIndex: 1 }, "-=0.12")
      .to(mailSheet, { y: -118, duration: 0.85, ease: "power3.out" }, "-=0.28")
      .add(() => letterScene.classList.add("lit"))
      .to(mailSheet, { y: -210, scale: 1.18, opacity: 0, duration: 0.55 }, "+=0.12")
      .to(mail, { y: 90, scale: 0.82, opacity: 0, duration: 0.5, ease: "power2.in" }, "<")
      .to(openStage, { autoAlpha: 0, height: 0, duration: 0.35 }, "-=0.15")
      .to(paper, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7 })
      .to(btnBack, { autoAlpha: 1, duration: 0.3 }, "-=0.25")
      .to(ps, { autoAlpha: 1, y: 0, duration: 0.45 }, "-=0.1")
      .add(() => {
        letterScene.classList.add("revealed");
        if (key === "happy" || key === "laugh") burstConfetti(50);
        if (key === "fight" || key === "hug") burstConfetti(18);
      });
  }

  function gsapFallback() {
    paper.style.visibility = "visible";
    paper.style.opacity = "1";
    btnBack.classList.remove("hidden");
    ps.classList.remove("hidden");
  }

  function startFight() {
    currentKey = "fight";
    document.body.className = "mood-fight";
    document.getElementById("quiz-q").textContent = letters.fight.question;
    document.getElementById("btn-yes").textContent = letters.fight.yesLabel;
    noBtn.textContent = letters.fight.noLabel;
    noBtn.style.left = "50%";
    noBtn.style.top = "88px";
    show(quiz);
  }

  function fleeNo() {
    const stageBox = stage.getBoundingClientRect();
    const btnBox = noBtn.getBoundingClientRect();
    const pad = 8;
    const maxX = Math.max(pad, stageBox.width - btnBox.width - pad);
    const maxY = Math.max(pad, stageBox.height - btnBox.height - pad);
    let x = Math.random() * maxX;
    let y = Math.random() * maxY;
    const yes = document.getElementById("btn-yes").getBoundingClientRect();
    const yesRelX = yes.left - stageBox.left;
    const yesRelY = yes.top - stageBox.top;
    if (Math.abs(x - yesRelX) < 90 && Math.abs(y - yesRelY) < 50) {
      x = x < maxX / 2 ? maxX - pad : pad;
      y = y < maxY / 2 ? maxY - pad : pad;
    }
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
    noBtn.style.transform = "none";
  }

  document.querySelectorAll("[data-letter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.letter;
      if (key === "fight") startFight();
      else openLetter(key);
    });
  });

  document.getElementById("btn-yes").addEventListener("click", () => openLetter("fight"));

  noBtn.addEventListener("mouseenter", fleeNo);
  noBtn.addEventListener("pointerenter", fleeNo);
  stage.addEventListener(
    "pointermove",
    (e) => {
      if (!quiz.classList.contains("active")) return;
      const r = noBtn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist < 90) fleeNo();
    },
    { passive: true }
  );
  noBtn.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      fleeNo();
    },
    { passive: false }
  );
  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    fleeNo();
  });

  const letterVideo = document.getElementById("letter-video");
  const videoPlay = document.getElementById("video-play");
  videoPlay.addEventListener("click", () => {
    const src = letterVideo.dataset.src;
    if (!src) return;
    videoPlay.classList.add("hidden");
    letterVideo.src = src;
    letterVideo.classList.remove("hidden");
    letterVideo.play().catch(() => {});
  });
  letterVideo.addEventListener("play", () => {
    if (audio) audio.pause();
    if (audioCtx) audioCtx.suspend();
  });
  letterVideo.addEventListener("error", () => {
    letterVideo.classList.add("hidden");
    videoPlay.classList.remove("hidden");
  });

  document.getElementById("btn-back").addEventListener("click", () => {
    letterVideo.pause();
    letterVideo.classList.add("hidden");
    videoPlay.classList.remove("hidden");
    resetMail();
    stopMusic();
    document.body.className = "";
    currentKey = null;
    show(hub);
  });

  document.getElementById("mute-btn").addEventListener("click", () => {
    muted = !muted;
    document.getElementById("mute-btn").textContent = muted ? "🔇" : "🔊";
    if (audio) {
      if (muted) audio.pause();
      else audio.play().catch(() => {});
    }
    if (audioCtx) {
      audioCtx.suspend();
      if (!muted) audioCtx.resume();
    }
  });

  const start = new URLSearchParams(location.search).get("letter");
  if (start && letters[start]) {
    if (start === "fight") startFight();
    else openLetter(start);
  }
})();

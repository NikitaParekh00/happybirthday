(function () {
  const layer = document.getElementById("petals");
  if (!layer || layer.dataset.ready) return;
  layer.dataset.ready = "1";
  const marks = ["✿", "❀", "♡", "·"];
  for (let i = 0; i < 20; i++) {
    const el = document.createElement("span");
    el.textContent = marks[i % marks.length];
    el.style.left = Math.random() * 100 + "%";
    el.style.animationDuration = 9 + Math.random() * 10 + "s";
    el.style.animationDelay = -Math.random() * 12 + "s";
    el.style.fontSize = 0.7 + Math.random() * 1.15 + "rem";
    el.style.opacity = 0.22 + Math.random() * 0.4;
    layer.appendChild(el);
  }
})();

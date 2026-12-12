const demos = {
  lock: [
    [257008190, "Lake at dusk"],
    [257008187, "Sunset at sea"],
    [257008189, "Neon tunnel"],
  ],
  desktop: [
    [257032309, "Rocky coast"],
    [257032310, "City at night"],
    [257032307, "Astronaut"],
    [257032308, "Color in motion"],
  ],
};

const preview = document.querySelector("#preview");
const video = document.querySelector("#wallpaper-preview");
const screen = preview.querySelector(".preview-screen");
const title = preview.querySelector(".demo-title");
const surfaceButtons = preview.querySelectorAll("[data-surface][aria-pressed]");
const play = document.querySelector("#preview-play");
const next = document.querySelector("#preview-next");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 1000px)");
let surface = "lock";
let index = 0;
let visible = false;
let wantsPlayback = !motion.matches;

function render() {
  video.pause();
  if (video.hasAttribute("src")) {
    video.removeAttribute("src");
    video.load();
  }
  const [id, name] = demos[surface][index];
  const label = surface === "lock" ? "Lock screen" : "Desktop";
  video.poster = `media/demo-${id}.webp`;
  video.setAttribute("aria-label", `${name} — ${label} wallpaper preview`);
  screen.dataset.surface = surface;
  const detail = document.createElement("span");
  detail.textContent = ` · ${label} ${index + 1}/${demos[surface].length}`;
  title.replaceChildren(name, detail);
  for (const button of surfaceButtons) {
    button.setAttribute("aria-pressed", button.dataset.surface === surface);
  }
  updatePlayback();
}

function updatePlayback() {
  if (!wantsPlayback || !visible || document.hidden) {
    video.pause();
    return;
  }
  if (!video.hasAttribute("src")) {
    const [id] = demos[surface][index];
    if (id === 257008190) {
      // The short hero loop holds on the lock screen.
      video.src = `media/${wide.matches ? "lake-hd.webm" : "lake-480.webm"}`;
    } else {
      video.src = `https://cdn.akamai.steamstatic.com/steam/apps/${id}/movie480_vp9.webm`;
    }
  }
  video.play().catch(error => {
    // Switching demos or leaving the viewport can interrupt play().
    if (error.name === "AbortError") return;
    wantsPlayback = false;
    play.textContent = "Play";
  });
}

for (const button of surfaceButtons) {
  button.addEventListener("click", () => {
    if (button.dataset.surface === surface) return;
    surface = button.dataset.surface;
    index = 0;
    render();
  });
}
next.addEventListener("click", () => {
  index = (index + 1) % demos[surface].length;
  render();
});
play.addEventListener("click", () => {
  wantsPlayback = video.paused;
  updatePlayback();
});
video.addEventListener("playing", () => { play.textContent = "Pause"; });
video.addEventListener("pause", () => { play.textContent = "Play"; });
document.addEventListener("visibilitychange", updatePlayback);
motion.addEventListener("change", () => {
  if (motion.matches) wantsPlayback = false;
  updatePlayback();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updatePlayback();
}).observe(video);

preview.querySelector(".preview-tabs").hidden = false;
preview.querySelector(".preview-controls").hidden = false;
render();

"use strict";

const tiles = [...document.querySelectorAll(".game-tile")];
const startButton = document.getElementById("game-start");
const scoreOutput = document.getElementById("game-score");
const timeOutput = document.getElementById("game-time");
const bestOutput = document.getElementById("game-best");
const status = document.getElementById("game-status");
const duration = 20;
let score = 0;
let best = 0;
let bugIndex = -1;
let endTime = 0;
let timer = null;

try {
  best = Math.max(0, Number(localStorage.getItem("filipe-bug-hunt-best")) || 0);
} catch {
  // The game also works when browser storage is disabled.
}
bestOutput.textContent = best;

function placeBug() {
  const previous = bugIndex;
  let next = Math.floor(Math.random() * tiles.length);
  if (next === previous) {
    next = (next + 1) % tiles.length;
  }
  bugIndex = next;
  tiles.forEach((tile, index) => {
    tile.classList.toggle("is-bug", index === bugIndex);
    tile.setAttribute("aria-label", index === bugIndex ? "Bug na casa " + (index + 1) : "Casa " + (index + 1));
  });
}

function finishGame() {
  clearInterval(timer);
  timer = null;
  bugIndex = -1;
  tiles.forEach((tile, index) => {
    tile.classList.remove("is-bug", "is-hit");
    tile.disabled = true;
    tile.setAttribute("aria-label", "Casa " + (index + 1));
  });
  timeOutput.textContent = "0s";
  startButton.disabled = false;
  startButton.focus();
  startButton.textContent = "Jogar de novo";
  if (score > best) {
    best = score;
    bestOutput.textContent = best;
    try {
      localStorage.setItem("filipe-bug-hunt-best", String(best));
    } catch {
      // Keep the record in memory for this visit.
    }
    status.textContent = "Novo recorde! Você capturou " + score + (score === 1 ? " bug." : " bugs.");
  } else {
    status.textContent = "Fim de jogo! Você capturou " + score + (score === 1 ? " bug." : " bugs.");
  }
}

function updateTime() {
  const seconds = Math.max(0, Math.ceil((endTime - performance.now()) / 1000));
  timeOutput.textContent = seconds + "s";
  if (seconds === 0) {
    finishGame();
  }
}

startButton.addEventListener("click", () => {
  if (timer !== null) return;
  score = 0;
  scoreOutput.textContent = "0";
  timeOutput.textContent = duration + "s";
  startButton.disabled = true;
  tiles.forEach(tile => { tile.disabled = false; });
  status.textContent = "Capture os bugs nas casas destacadas!";
  endTime = performance.now() + duration * 1000;
  placeBug();
  tiles[0].focus();
  timer = setInterval(updateTime, 100);
});

tiles.forEach((tile, index) => {
  tile.addEventListener("click", () => {
    if (timer === null) return;
    if (performance.now() >= endTime) {
      finishGame();
      return;
    }
    if (index !== bugIndex) return;
    score++;
    scoreOutput.textContent = score;
    tile.classList.add("is-hit");
    setTimeout(() => tile.classList.remove("is-hit"), 200);
    placeBug();
    status.textContent = score + (score === 1 ? " bug capturado!" : " bugs capturados!");
  });
});
const gallery = document.querySelector(".project-preview");
const previewWindow = gallery.querySelector(".preview-window");
const previewImage = document.getElementById("preview-image");
const previewName = document.getElementById("preview-name");
const previewCategory = document.getElementById("preview-category");
const previewCount = document.getElementById("preview-count");
const previewLink = document.getElementById("preview-link");
const previewTabs = [...gallery.querySelectorAll(".preview-tab")];
const featuredProjects = [...document.querySelectorAll(".project-grid .project:not(.product)")].map(card => ({
  name: card.querySelector("h3").textContent,
  category: card.querySelector(".category").textContent,
  image: card.querySelector("img").getAttribute("src"),
  alt: card.querySelector("img").alt,
  href: card.querySelector(".project-bottom a").href
}));
let selectedProject = 0;

function showProject(index) {
  selectedProject = (index + featuredProjects.length) % featuredProjects.length;
  const project = featuredProjects[selectedProject];
  previewImage.src = project.image;
  previewImage.alt = project.alt;
  previewName.textContent = project.name;
  previewCategory.textContent = project.category;
  previewCount.textContent = String(selectedProject + 1).padStart(2, "0") + " / " + String(featuredProjects.length).padStart(2, "0");
  previewLink.href = project.href;
  previewLink.setAttribute("aria-label", "Testar " + project.name);
  previewTabs.forEach((tab, number) => {
    tab.setAttribute("aria-pressed", String(number === selectedProject));
  });
  previewImage.classList.remove("preview-change");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => previewImage.classList.add("preview-change"));
  });
}

document.getElementById("preview-prev").addEventListener("click", () => showProject(selectedProject - 1));
document.getElementById("preview-next").addEventListener("click", () => showProject(selectedProject + 1));
previewTabs.forEach((tab, index) => tab.addEventListener("click", () => showProject(index)));

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
previewWindow.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || reducedMotion.matches) return;
  const rect = previewWindow.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  gallery.style.setProperty("--tilt-x", (-y * 6) + "deg");
  gallery.style.setProperty("--tilt-y", (x * 6) + "deg");
});
previewWindow.addEventListener("pointerleave", () => {
  gallery.style.setProperty("--tilt-x", "0deg");
  gallery.style.setProperty("--tilt-y", "0deg");
});

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("reveal-on-scroll");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: .12 });
  document.querySelectorAll(".project, .service-grid article, .about, .lab-copy").forEach(element => revealObserver.observe(element));
}
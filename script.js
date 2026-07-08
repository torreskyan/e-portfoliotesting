const body = document.body;
const canvas = document.querySelector("#atmosphere");
const ctx = canvas.getContext("2d");
const themeButtons = document.querySelectorAll("[data-theme]");
const modal = document.querySelector("#raven-modal");
const ravenOpen = document.querySelector("#summon-raven");
const ravenClose = document.querySelector("#raven-close");
const musicToggle = document.querySelector("#music-toggle");
const backgroundMusic = document.querySelector("#background-music");
const houseStatus = document.querySelector("#house-status");
const projectRevealButtons = document.querySelectorAll(".project-reveal");
const councilSeats = document.querySelectorAll(".council-seat");
const councilMessage = document.querySelector("#council-message");

let width = 0;
let height = 0;
let particles = [];
let isPlaying = false;

const themeMessages = {
  winter: "Winter mode: snow, steel, and quiet focus.",
  ember: "Ember mode: warm firelight, gold accents, and bold energy.",
  dragon: "Dragon mode: flames rise, dragons cross the sky, and the page burns brighter.",
};

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  particles = Array.from({ length: Math.min(130, Math.floor(width / 9)) }, createParticle);
}

function createParticle() {
  const dragonTheme = body.dataset.theme === "dragon";
  const emberTheme = body.dataset.theme === "ember" || dragonTheme;

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: dragonTheme
      ? Math.random() * 4 + 1.4
      : emberTheme
      ? Math.random() * 2.4 + 0.8
      : Math.random() * 2.8 + 1,
    speed: dragonTheme
      ? Math.random() * -1.5 - 0.6
      : emberTheme
      ? Math.random() * -0.7 - 0.25
      : Math.random() * 0.8 + 0.25,
    drift: dragonTheme ? Math.random() * 1.1 - 0.55 : Math.random() * 0.7 - 0.35,
    opacity: dragonTheme ? Math.random() * 0.65 + 0.3 : Math.random() * 0.55 + 0.2,
  };
}

function drawAtmosphere() {
  const dragonTheme = body.dataset.theme === "dragon";
  const emberTheme = body.dataset.theme === "ember" || dragonTheme;
  ctx.clearRect(0, 0, width, height);

  particles.forEach((particle) => {
    ctx.beginPath();
    ctx.fillStyle = dragonTheme
      ? `rgba(255, 128, 56, ${particle.opacity})`
      : emberTheme
      ? `rgba(223, 109, 55, ${particle.opacity})`
      : `rgba(225, 237, 244, ${particle.opacity})`;
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();

    particle.x += particle.drift;
    particle.y += particle.speed;

    if (emberTheme && particle.y < -10) {
      particle.y = height + 10;
      particle.x = Math.random() * width;
    }

    if (!emberTheme && particle.y > height + 10) {
      particle.y = -10;
      particle.x = Math.random() * width;
    }

    if (particle.x < -20) particle.x = width + 20;
    if (particle.x > width + 20) particle.x = -20;
  });

  requestAnimationFrame(drawAtmosphere);
}

function setTheme(theme) {
  body.dataset.theme = theme;
  themeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.theme === theme);
  });
  houseStatus.textContent = themeMessages[theme];
  particles = particles.map(createParticle);
}

async function startMusic() {
  backgroundMusic.volume = 0.55;
  await backgroundMusic.play();
  isPlaying = true;
  musicToggle.textContent = "Pause Music";
  musicToggle.setAttribute("aria-pressed", "true");
}

function stopMusic() {
  backgroundMusic.pause();
  isPlaying = false;
  musicToggle.textContent = "Play Music";
  musicToggle.setAttribute("aria-pressed", "false");
}

themeButtons.forEach((button) => {
  button.addEventListener("click", () => setTheme(button.dataset.theme));
});

ravenOpen.addEventListener("click", () => {
  modal.hidden = false;
});

ravenClose.addEventListener("click", () => {
  modal.hidden = true;
});

modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.hidden = true;
});

musicToggle.addEventListener("click", () => {
  if (isPlaying) {
    stopMusic();
  } else {
    startMusic().catch(() => {
      musicToggle.textContent = "Click Again";
      musicToggle.setAttribute("aria-pressed", "false");
    });
  }
});

projectRevealButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const project = button.closest(".project");
    project.classList.toggle("revealed");
    button.textContent = project.classList.contains("revealed") ? "Hide Strength" : "Reveal Strength";
  });
});

councilSeats.forEach((seat) => {
  seat.addEventListener("click", () => {
    councilSeats.forEach((item) => item.classList.remove("active"));
    seat.classList.add("active");
    councilMessage.textContent = seat.dataset.message;
  });
});

window.addEventListener("resize", resizeCanvas);

setTheme("winter");
resizeCanvas();
drawAtmosphere();

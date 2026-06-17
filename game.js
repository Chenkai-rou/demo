const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const stats = {
  score: document.querySelector("#score"),
  light: document.querySelector("#light"),
  health: document.querySelector("#health"),
};

const keys = new Set();
let state;

const random = (min, max) => min + Math.random() * (max - min);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function reset() {
  state = {
    player: { x: 480, y: 310, radius: 14, speed: 4.2 },
    light: 0,
    score: 0,
    health: 100,
    frame: 0,
    sparks: [],
    debris: [],
    blooms: [],
    over: false,
  };
}

function spawn() {
  if (state.frame % 42 === 0) {
    state.sparks.push({
      x: random(28, canvas.width - 28),
      y: random(28, canvas.height - 28),
      radius: 7,
      value: 6,
    });
  }

  if (state.frame % Math.max(26, 70 - state.score / 120) === 0) {
    state.debris.push({
      x: random(0, canvas.width),
      y: -20,
      radius: random(10, 20),
      vx: random(-1.2, 1.2),
      vy: random(1.8, 3.8 + state.score / 900),
    });
  }
}

function plantBloom() {
  if (state.light < 18 || state.over) return;
  state.light -= 18;
  state.blooms.push({
    x: state.player.x,
    y: state.player.y,
    radius: 8,
    orbit: random(0, Math.PI * 2),
    reach: random(26, 54),
  });
}

function update() {
  if (state.over) return;
  state.frame += 1;
  spawn();

  const player = state.player;
  if (keys.has("ArrowLeft") || keys.has("a")) player.x -= player.speed;
  if (keys.has("ArrowRight") || keys.has("d")) player.x += player.speed;
  if (keys.has("ArrowUp") || keys.has("w")) player.y -= player.speed;
  if (keys.has("ArrowDown") || keys.has("s")) player.y += player.speed;
  player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));

  state.debris.forEach((rock) => {
    rock.x += rock.vx;
    rock.y += rock.vy;
  });
  state.debris = state.debris.filter((rock) => rock.y < canvas.height + 40);

  state.sparks = state.sparks.filter((spark) => {
    if (distance(player, spark) < player.radius + spark.radius) {
      state.light += spark.value;
      state.score += 20;
      return false;
    }
    return true;
  });

  state.debris = state.debris.filter((rock) => {
    if (distance(player, rock) < player.radius + rock.radius) {
      state.health -= 14;
      return false;
    }
    return true;
  });

  state.blooms.forEach((bloom) => {
    bloom.orbit += 0.025;
    state.debris = state.debris.filter((rock) => {
      const guard = {
        x: bloom.x + Math.cos(bloom.orbit) * bloom.reach,
        y: bloom.y + Math.sin(bloom.orbit) * bloom.reach,
      };
      if (distance(guard, rock) < rock.radius + bloom.radius + 4) {
        state.score += 35;
        return false;
      }
      return true;
    });
  });

  if (state.health <= 0) state.over = true;
}

function drawCircle(x, y, radius, fill) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = fill;
  context.fill();
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#090d12";
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 80; i += 1) {
    const x = (i * 127 + state.frame * 0.35) % canvas.width;
    const y = (i * 71) % canvas.height;
    drawCircle(x, y, 1.2, "rgba(246, 241, 223, 0.28)");
  }

  state.sparks.forEach((spark) => drawCircle(spark.x, spark.y, spark.radius, "#ffd166"));
  state.debris.forEach((rock) => drawCircle(rock.x, rock.y, rock.radius, "#d5573b"));

  state.blooms.forEach((bloom) => {
    drawCircle(bloom.x, bloom.y, bloom.radius, "#2fc4b2");
    drawCircle(
      bloom.x + Math.cos(bloom.orbit) * bloom.reach,
      bloom.y + Math.sin(bloom.orbit) * bloom.reach,
      5,
      "#f6f1df",
    );
  });

  drawCircle(state.player.x, state.player.y, state.player.radius, "#7bdff2");

  if (state.over) {
    context.fillStyle = "rgba(9, 13, 18, 0.72)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#f6f1df";
    context.font = "800 54px system-ui";
    context.textAlign = "center";
    context.fillText("Garden Lost", canvas.width / 2, canvas.height / 2 - 8);
    context.font = "600 20px system-ui";
    context.fillText("Press R to restart", canvas.width / 2, canvas.height / 2 + 34);
    context.textAlign = "left";
  }

  stats.score.textContent = state.score;
  stats.light.textContent = state.light;
  stats.health.textContent = Math.max(0, state.health);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

document.addEventListener("keydown", (event) => {
  if (event.key === " ") plantBloom();
  if (event.key.toLowerCase() === "r") reset();
  keys.add(event.key);
});

document.addEventListener("keyup", (event) => keys.delete(event.key));
document.querySelector("#restart").addEventListener("click", reset);
document.querySelectorAll("[data-key]").forEach((button) => {
  button.addEventListener("pointerdown", () => {
    const key = button.dataset.key;
    if (key === " ") plantBloom();
    else keys.add(key);
  });
  button.addEventListener("pointerup", () => keys.delete(button.dataset.key));
  button.addEventListener("pointerleave", () => keys.delete(button.dataset.key));
});

reset();
loop();

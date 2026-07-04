const discordId = "1522833205290598603";
const lanyardUrl = `https://api.lanyard.rest/v1/users/${discordId}`;
const bio = "51 \u{1F500}\n\nyour average femboy!\n\n(i code lua html and a bit of python!!!)";
const pronouns = "he/him";

const fallback = {
  displayName: "zdxxyzz",
  username: "_zdxx.",
  status: "offline",
  customStatus: "discord status unavailable",
  bio,
  pronouns,
  avatarUrl: ""
};

const els = {
  avatar: document.getElementById("avatarImage"),
  avatarFallback: document.getElementById("avatarFallback"),
  name: document.getElementById("displayName"),
  username: document.getElementById("username"),
  pronouns: document.getElementById("pronounsText"),
  id: document.getElementById("discordId"),
  bio: document.getElementById("bioText"),
  status: document.getElementById("statusText"),
  bubble: document.getElementById("floatingStatus"),
  presence: document.getElementById("presenceText"),
  platform: document.getElementById("platformText"),
  dot: document.getElementById("statusDot"),
  audio: document.getElementById("profileAudio"),
  play: document.getElementById("audioToggle"),
  audioHint: document.getElementById("audioHint"),
  volume: document.getElementById("volumeSlider"),
  canvas: document.getElementById("backgroundCanvas")
};

els.id.textContent = discordId;

function avatarUrl(user) {
  if (!user?.avatar) return "";
  const ext = user.avatar.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
}

function customStatus(activities = []) {
  const custom = activities.find((activity) => activity.type === 4);
  return custom?.state || custom?.name || "";
}

function activePlatform(data) {
  if (data.active_on_discord_desktop) return "Desktop";
  if (data.active_on_discord_mobile) return "Mobile";
  if (data.active_on_discord_web) return "Web";
  if (data.active_on_discord_embedded) return "Embedded";
  if (data.active_on_discord_vr) return "VR";
  return "Discord";
}

function statusText(status) {
  return {
    online: "online",
    idle: "idle",
    dnd: "do not disturb",
    offline: "offline"
  }[status] || "unknown";
}

function setDot(status) {
  els.dot.classList.remove("status-loading", "status-idle", "status-dnd", "status-offline");
  els.dot.classList.add(`status-${status || "offline"}`);
  els.dot.title = statusText(status);
}

function drawProfile(profile) {
  const firstLetter = profile.displayName?.trim()?.charAt(0)?.toUpperCase() || "?";
  const line = profile.customStatus || `${profile.displayName} is ${statusText(profile.status)}`;

  els.name.textContent = profile.displayName;
  els.username.textContent = `@${profile.username}`;
  els.status.textContent = line;
  els.bubble.textContent = profile.customStatus || statusText(profile.status);
  els.bio.textContent = profile.bio || "";
  els.bio.hidden = !profile.bio;
  els.pronouns.textContent = profile.pronouns || "";
  els.pronouns.hidden = !profile.pronouns;
  els.presence.textContent = statusText(profile.status);
  els.platform.textContent = profile.platform || "Discord";
  els.avatarFallback.textContent = firstLetter;
  setDot(profile.status);

  if (profile.avatarUrl) {
    els.avatar.src = profile.avatarUrl;
    els.avatar.hidden = false;
    els.avatarFallback.hidden = true;
  } else {
    els.avatar.hidden = true;
    els.avatarFallback.hidden = false;
  }
}

async function loadProfile() {
  drawProfile(fallback);

  try {
    const response = await fetch(lanyardUrl, { cache: "no-store" });
    const json = await response.json();

    if (!json.success || !json.data?.discord_user) return;

    const user = json.data.discord_user;
    drawProfile({
      displayName: user.global_name || user.display_name || user.username,
      username: user.username,
      status: json.data.discord_status || "offline",
      customStatus: customStatus(json.data.activities),
      bio,
      pronouns,
      avatarUrl: avatarUrl(user),
      platform: activePlatform(json.data)
    });
  } catch {
    els.status.textContent = fallback.customStatus;
  }
}

function setPlayIcon(icon) {
  els.play.innerHTML = `<i data-lucide="${icon}"></i>`;
  window.lucide?.createIcons();
}

async function playSong() {
  try {
    await els.audio.play();
    els.audioHint.textContent = "playing";
    setPlayIcon("pause");
  } catch {
    els.audioHint.textContent = "tap play to start";
    setPlayIcon("play");
  }
}

function setupMusic() {
  els.audio.volume = Number(els.volume.value) / 100;
  els.audio.autoplay = true;

  els.play.addEventListener("click", () => {
    if (els.audio.paused) {
      playSong();
      return;
    }

    els.audio.pause();
    els.audioHint.textContent = "paused";
    setPlayIcon("play");
  });

  els.volume.addEventListener("input", () => {
    els.audio.volume = Number(els.volume.value) / 100;
  });

  window.addEventListener("load", playSong, { once: true });
  window.addEventListener("pageshow", playSong, { once: true });
  document.addEventListener("pointerdown", () => {
    if (els.audio.paused) playSong();
  }, { once: true });

  playSong();
}

function setupBackground() {
  const root = document.documentElement;
  const ctx = els.canvas.getContext("2d");
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const ripples = [];
  const dots = Array.from({ length: 56 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.34,
    vy: (Math.random() - 0.5) * 0.34,
    size: Math.random() * 1.8 + 0.4
  }));
  const streaks = Array.from({ length: 18 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    length: 80 + Math.random() * 190,
    speed: 0.26 + Math.random() * 0.44,
    alpha: 0.1 + Math.random() * 0.18,
    angle: -0.74 + (Math.random() - 0.5) * 0.18,
    drift: Math.random() * Math.PI * 2
  }));

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    els.canvas.width = window.innerWidth * ratio;
    els.canvas.height = window.innerHeight * ratio;
    els.canvas.style.width = `${window.innerWidth}px`;
    els.canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    root.style.setProperty("--cursor-x", `${event.clientX}px`);
    root.style.setProperty("--cursor-y", `${event.clientY}px`);
  });

  window.addEventListener("pointerdown", (event) => {
    ripples.push({ x: event.clientX, y: event.clientY, radius: 0, alpha: 0.45 });
  });

  window.addEventListener("resize", resize);
  resize();

  function paint() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.lineCap = "round";

    for (const streak of streaks) {
      const pullX = (pointer.x - streak.x) / window.innerWidth;
      const pullY = (pointer.y - streak.y) / window.innerHeight;
      const wave = Math.sin(Date.now() / 900 + streak.drift) * 0.18;
      const angle = streak.angle + wave + pullX * 0.28 - pullY * 0.16;

      streak.x += Math.cos(angle) * streak.speed;
      streak.y += Math.sin(angle) * streak.speed;

      if (streak.x < -260 || streak.y < -220) {
        streak.x = window.innerWidth + Math.random() * 240;
        streak.y = Math.random() * (window.innerHeight + 220);
      }

      const endX = streak.x + Math.cos(angle) * streak.length;
      const endY = streak.y + Math.sin(angle) * streak.length;
      const gradient = ctx.createLinearGradient(streak.x, streak.y, endX, endY);
      gradient.addColorStop(0, "rgba(255,255,255,0)");
      gradient.addColorStop(0.5, `rgba(255,255,255,${streak.alpha})`);
      gradient.addColorStop(1, "rgba(255,255,255,0)");

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(streak.x, streak.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }

    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      const ripple = ripples[i];
      ripple.radius += 5.6;
      ripple.alpha *= 0.94;

      ctx.strokeStyle = `rgba(255,255,255,${ripple.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (ripple.alpha < 0.02) ripples.splice(i, 1);
    }

    ctx.fillStyle = "rgba(255,255,255,0.54)";
    ctx.strokeStyle = "rgba(255,255,255,0.18)";

    for (const dot of dots) {
      const dx = pointer.x - dot.x;
      const dy = pointer.y - dot.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 170) {
        dot.x -= dx * 0.0025;
        dot.y -= dy * 0.0025;
      }

      dot.x += dot.vx;
      dot.y += dot.vy;

      if (dot.x < 0 || dot.x > window.innerWidth) dot.vx *= -1;
      if (dot.y < 0 || dot.y > window.innerHeight) dot.vy *= -1;

      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
      ctx.fill();

      if (distance < 150) {
        ctx.beginPath();
        ctx.moveTo(dot.x, dot.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
      }
    }

    requestAnimationFrame(paint);
  }

  paint();
}

window.lucide?.createIcons();
loadProfile();
setupMusic();
setupBackground();

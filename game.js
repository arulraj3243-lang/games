(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const FLOOR = 468;
  const palettes = [
    { name: "First Beat", bpm: 80, sky: "#10152d", glow: "#69f4d0", accent: "#b9ffe8", danger: "#ff748d", inactive: "#57617e" },
    { name: "Pulse Factory", bpm: 95, sky: "#1b1127", glow: "#ffb454", accent: "#ffe0a7", danger: "#ff6075", inactive: "#6d5879" },
    { name: "Neon Switch", bpm: 110, sky: "#0d1d2b", glow: "#66e7ff", accent: "#c5f8ff", danger: "#ff718e", inactive: "#516d86" },
    { name: "Sync Chamber", bpm: 125, sky: "#20122d", glow: "#d68aff", accent: "#f0d1ff", danger: "#ff596d", inactive: "#715781" },
    { name: "Tempo Summit", bpm: 140, sky: "#251728", glow: "#ffe174", accent: "#fff2a8", danger: "#ff667a", inactive: "#74687b" }
  ];

  // Every room is authored here: platform coordinates are in the 960 x 540 canvas.
  const room = (platforms, hazards = [], exitAt = null, spawnAt = null) => ({
    platforms, hazards, exit: exitAt, spawn: spawnAt
  });
  const solid = (x, y, w, h = 16) => ({ x, y, w, h, kind: "solid" });
  const shortcut = (x, y, w, h = 16) => ({ ...solid(x, y, w, h), shortcut: true });
  const practice = (x, y, w, h) => ({ ...solid(x, y, w, h), practice: true });
  const waitZone = (x, y, w, h) => ({ ...solid(x, y, w, h), waitZone: true });
  const moving = (x, y, w, h, axis, range, beats = 4, dwell = 0, reverseStart = false, phaseOffset = 0) => ({
    x, y, w, h, kind: "moving", axis, range, beats, dwell, reverseStart, phaseOffset
  });
  const timed = (x, y, w, h, pattern, offset = 0) => ({
    x, y, w, h, kind: "timed", pattern, offset
  });
  const spike = (x, y, w, period = 4, activeBeats = 2, offset = 0) => ({
    x, y, w, h: 22, period, activeBeats, offset
  });

  const levels = [
    {
      rooms: [
        room([
          solid(0, 468, 340, 72), solid(390, 438, 140), solid(580, 428, 140),
          solid(770, 468, 190, 72)
        ]),
        room([
          solid(0, 468, 170, 72), solid(220, 468, 150, 72),
          solid(445, 468, 160, 72), solid(705, 468, 255, 72)
        ]),
        room([
          solid(0, 468, 960, 72), solid(220, 430, 155), solid(475, 365, 175)
        ], [], { x: 900, y: 390 }),
        room([
          solid(0, 468, 160, 72), solid(220, 430, 145), solid(415, 390, 85),
          solid(300, 350, 100), solid(430, 310, 135), solid(610, 270, 80),
          solid(735, 230, 85), solid(855, 190, 105), shortcut(515, 255, 85)
        ], [], { x: 900, y: 112 }),
        room([
          solid(0, 468, 120, 72), solid(190, 430, 70),
          practice(350, 420, 610, 120), solid(770, 330, 190)
        ], [], { x: 900, y: 252 })
      ]
    },
    {
      rooms: [
        room([
          solid(0, 468, 650, 72), solid(0, 420, 180, 48),
          moving(390, 390, 140, 16, "x", 115, 4), solid(650, 340, 310)
        ], [], { x: 900, y: 262 }, { x: 62, y: 380 }),
        room([
          solid(0, 468, 450, 72), solid(0, 420, 180, 48),
          moving(315, 390, 125, 16, "y", 50, 8, 2, true), solid(450, 320, 510)
        ], [], { x: 900, y: 242 }, { x: 62, y: 380 }),
        room([
          solid(0, 468, 165, 72), moving(220, 425, 120, 16, "x", 40, 4),
          solid(400, 380, 140), moving(625, 380, 120, 16, "x", 65, 4, 0, false, 2),
          solid(810, 468, 150, 72)
        ]),
        room([
          solid(0, 468, 170, 72),
          moving(210, 400, 120, 16, "y", 40, 8, 2, true),
          solid(410, 340, 120),
          moving(650, 300, 120, 16, "y", 40, 8, 2, true, 5),
          solid(430, 240, 120),
          moving(210, 200, 120, 16, "y", 40, 8, 2, true, 10),
          solid(410, 140, 550)
        ], [], { x: 650, y: 62 }),
        room([
          solid(0, 468, 220, 72), moving(300, 420, 120, 16, "x", 85, 6, 1.5),
          solid(520, 380, 130), moving(690, 325, 120, 16, "y", 55, 8, 2, true, 7),
          solid(850, 250, 110)
        ], [], { x: 900, y: 172 })
      ]
    },
    {
      rooms: [
        room([
          waitZone(0, 468, 280, 72), solid(280, 468, 680, 72),
          timed(420, 390, 160, 16, [true, true, false, false])
        ]),
        room([
          solid(0, 468, 160, 72),
          timed(210, 430, 100, 16, [true, true, false, false]),
          timed(350, 390, 100, 16, [true, true, false, false]),
          solid(470, 370, 120),
          timed(620, 390, 100, 16, [true, true, false, false], 2),
          timed(755, 430, 100, 16, [true, true, false, false], 2),
          solid(860, 468, 100, 72)
        ]),
        room([
          solid(0, 468, 160, 72), timed(220, 430, 100, 16, [true, true, true, true, false, false]),
          solid(370, 390, 110), timed(530, 350, 100, 16, [true, true, true, true, false, false], 4),
          solid(680, 310, 110), timed(830, 270, 100, 16, [true, true, true, true, false, false], 2)
        ], [], { x: 860, y: 192 }),
        room([
          solid(0, 468, 180, 72),
          moving(220, 390, 120, 16, "y", 50, 8, 2, true),
          timed(410, 330, 120, 16, [false, false, false, false, false, true, true, true, false, false, false, false]),
          solid(590, 280, 370)
        ], [], { x: 900, y: 202 }),
        room([
          solid(0, 468, 160, 72),
          timed(210, 430, 100, 16, [true, true, true, true, false, false, false, false]),
          solid(350, 390, 110),
          timed(500, 350, 100, 16, [true, true, true, true, false, false, false, false]),
          timed(650, 310, 100, 16, [true, true, true, true, false, false, false, false], 4),
          solid(500, 290, 120),
          timed(390, 250, 100, 16, [true, true, true, true, false, false, false, false], 4),
          solid(540, 210, 420)
        ], [], { x: 900, y: 132 })
      ]
    },
    {
      rooms: [
        room([
          waitZone(0, 468, 360, 72), solid(360, 468, 140, 72), waitZone(500, 468, 460, 72)
        ], [spike(370, 446, 120, 8, 2)]),
        room([
          solid(0, 468, 125, 72), solid(125, 468, 70, 72), waitZone(195, 468, 150, 72),
          solid(345, 468, 75, 72), waitZone(420, 468, 150, 72),
          solid(570, 468, 75, 72), solid(645, 468, 315, 72)
        ], [
          spike(130, 446, 60, 8, 2, 0),
          spike(352, 446, 60, 8, 2, 5),
          spike(577, 446, 60, 8, 2, 2)
        ]),
        room([
          solid(0, 468, 240, 72), waitZone(45, 420, 190, 16),
          moving(300, 380, 110, 16, "y", 60, 8, 2, true),
          solid(500, 280, 460)
        ], [spike(315, 360, 80, 12, 3, 6)], { x: 900, y: 202 }),
        room([
          solid(0, 468, 160, 72),
          timed(205, 425, 90, 16, [true, true, true, true, true, true, false, false]),
          timed(325, 390, 90, 16, [true, true, true, true, true, true, false, false], 4),
          waitZone(445, 370, 130, 16),
          timed(600, 390, 90, 16, [true, true, true, true, true, true, false, false], 4),
          timed(720, 425, 90, 16, [true, true, true, true, true, true, false, false]),
          solid(850, 468, 110, 72)
        ], [spike(245, 446, 155, 8, 2, 6), spike(640, 446, 155, 8, 2, 2)]),
        room([
          waitZone(0, 468, 165, 72), solid(165, 468, 135, 72),
          waitZone(300, 420, 130, 16),
          moving(470, 390, 100, 16, "x", 50, 8, 2),
          waitZone(620, 390, 140, 16),
          timed(780, 350, 75, 16, [true, true, true, true, true, true, false, false]),
          timed(865, 310, 75, 16, [true, true, true, true, true, true, false, false], 4)
        ], [spike(175, 446, 115, 8, 2)], { x: 900, y: 232 })
      ]
    },
    {
      rooms: [
        room([
          solid(0, 468, 300, 72), solid(250, 420, 80),
          waitZone(370, 420, 120, 16), solid(410, 320, 70),
          waitZone(520, 325, 120, 16), solid(555, 225, 70),
          solid(685, 175, 75), solid(805, 125, 155)
        ], [], { x: 900, y: 47 }),
        room([
          solid(0, 468, 210, 72), waitZone(35, 420, 145, 16),
          moving(305, 390, 100, 16, "x", 135, 8, 3),
          moving(530, 420, 100, 16, "y", 30, 8, 3, true),
          solid(700, 420, 260, 120)
        ]),
        room([
          solid(0, 468, 120, 72),
          timed(160, 430, 80, 16, [true, true, true, true, true, true, false, false]),
          waitZone(280, 400, 110, 16),
          timed(430, 360, 75, 16, [true, true, true, true, false, false, false, false]),
          timed(535, 320, 75, 16, [true, true, true, true, false, false, false, false], 4),
          waitZone(640, 300, 95, 16),
          timed(775, 260, 70, 16, [true, true, true, true, true, true, false, false]),
          timed(855, 220, 70, 16, [true, true, true, true, false, false, false, false], 4)
        ], [
          spike(160, 430, 80, 8, 2, 4),
          spike(430, 360, 75, 8, 2),
          spike(535, 320, 75, 8, 2, 4),
          spike(775, 260, 150, 8, 2, 2)
        ], { x: 900, y: 142 }),
        room([
          solid(0, 468, 130, 72), moving(200, 425, 82, 16, "x", 23, 2),
          timed(340, 385, 82, 16, [true, false, true, true]), timed(480, 420, 82, 16, [true, true, false, true], 1),
          moving(620, 380, 82, 16, "y", 20, 2), timed(755, 420, 82, 16, [true, false, true, true], 2),
          solid(865, 468, 95, 72)
        ], [spike(710, 446, 42, 4, 2)]),
        room([
          solid(0, 468, 170, 72), waitZone(20, 420, 140, 16),
          moving(180, 380, 100, 16, "y", 50, 8, 2, true),
          waitZone(320, 330, 110, 16),
          timed(480, 290, 70, 16, [true, true, true, true, false, false, false, false]),
          waitZone(600, 270, 90, 16),
          timed(740, 230, 70, 16, [true, true, true, true, false, false, false, false], 4),
          waitZone(830, 210, 90, 16),
          solid(820, 110, 140, 16)
        ], [], { x: 900, y: 32 })
      ]
    }
  ];

  const savedLevel = Number(localStorage.getItem("tempoTowerUnlocked") || 1);
  let unlockedLevel = Math.min(5, Math.max(1, Number.isFinite(savedLevel) ? savedLevel : 1));
  let screen = "title";
  let levelIndex = 0;
  let phaseIndex = 0;
  let levelSelectFrom = "title";
  let audio = null;
  let muted = false;
  let beatStart = 0;
  let beatNumber = -1;
  let lastFrame = 0;
  let transitionTimer = 0;
  let beatBoostTimer = 0;
  let toastTimer = 0;
  let toastText = "";
  const held = new Set();
  const buttons = [];

  const player = {
    x: 62, y: FLOOR - 40, w: 26, h: 40, vx: 0, vy: 0, grounded: false,
    coyote: 0, jumpBuffer: 0, beatBoosted: false, shortcutRewarded: false, platform: null
  };
  let currentPlatforms = [];
  let currentHazards = [];
  let exit = { x: 900, y: 390, w: 34, h: 78 };

  function getPalette() { return palettes[levelIndex]; }
  function beatDuration() { return 60 / getPalette().bpm; }
  function elapsed() {
    return audio
      ? Math.max(0, audio.currentTime - beatStart)
      : Math.max(0, performance.now() / 1000 - beatStart);
  }
  function beatPhase() { return (elapsed() / beatDuration()) % 1; }

  async function startAudio() {
    if (!audio) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audio = new AudioContext();
    }
    if (audio && audio.state === "suspended") await audio.resume();
  }

  function playBeat(time) {
    if (!audio || muted || audio.state !== "running") return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(beatNumber % 4 === 0 ? 110 : 160, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(beatNumber % 4 === 0 ? 0.11 : 0.055, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(time);
    oscillator.stop(time + 0.13);
  }

  function resetRoom(resetBeat = true) {
    const data = levels[levelIndex].rooms[phaseIndex];
    currentPlatforms = data.platforms.map((p) => ({ ...p, baseX: p.x, baseY: p.y, dx: 0, dy: 0 }));
    currentHazards = data.hazards.map((h) => ({ ...h }));
    player.x = data.spawn ? data.spawn.x : 62;
    player.y = data.spawn ? data.spawn.y : FLOOR - player.h;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.platform = null;
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.beatBoosted = false;
    player.shortcutRewarded = false;
    beatBoostTimer = 0;
    exit = { x: 900, y: 390, w: 34, h: 78, ...(data.exit || {}) };
    if (resetBeat && audio) {
      beatStart = audio.currentTime;
      beatNumber = -1;
    } else if (resetBeat) {
      beatStart = performance.now() / 1000;
      beatNumber = -1;
    }
    transitionTimer = 0;
  }

  async function begin(level = 0, phase = 0) {
    await startAudio();
    levelIndex = level;
    phaseIndex = phase;
    screen = "playing";
    beatNumber = -1;
    beatStart = audio ? audio.currentTime : performance.now() / 1000;
    resetRoom(false);
    lastFrame = performance.now();
  }

  function restart() {
    if (screen !== "playing") return;
    resetRoom(true);
    toast("Phase restarted");
  }

  function pauseGame() {
    if (screen === "playing") {
      pausedBeatOffset = elapsed();
      screen = "paused";
      held.clear();
    } else if (screen === "paused") {
      screen = "playing";
      if (audio) beatStart = audio.currentTime - pausedBeatOffset;
      else beatStart = performance.now() / 1000 - pausedBeatOffset;
      lastFrame = performance.now();
    }
  }
  let pausedBeatOffset = 0;

  function toast(text) { toastText = text; toastTimer = 1.1; }

  function platformState(p, beat) {
    if (p.kind !== "timed") return true;
    const step = Math.floor(beat) + (p.offset || 0);
    return !!p.pattern[((step % p.pattern.length) + p.pattern.length) % p.pattern.length];
  }

  function updatePlatforms(beat) {
    for (const p of currentPlatforms) {
      if (p.kind !== "moving") continue;
      const period = p.beats || 4;
      const travel = period / 2;
      const dwell = p.dwell || 0;
      const cycle = period + dwell * 2;
      const phase = (((beat + (p.phaseOffset || 0)) % cycle) + cycle) % cycle;
      let progress;
      if (phase < dwell) progress = 0;
      else if (phase < dwell + travel) progress = (phase - dwell) / travel;
      else if (phase < dwell * 2 + travel) progress = 1;
      else progress = 1 - (phase - dwell * 2 - travel) / travel;
      if (p.reverseStart) progress = 1 - progress;
      const offset = (progress * 2 - 1) * p.range;
      const previousX = p.x;
      const previousY = p.y;
      p.x = p.baseX + (p.axis === "x" ? offset : 0);
      p.y = p.baseY + (p.axis === "y" ? offset : 0);
      p.dx = p.x - previousX;
      p.dy = p.y - previousY;
    }
  }

  function update(dt) {
    if (screen !== "playing") return;
    if (transitionTimer > 0) {
      transitionTimer -= dt;
      if (transitionTimer <= 0) advance();
      return;
    }
    beatBoostTimer = Math.max(0, beatBoostTimer - dt);
    const beat = elapsed() / beatDuration();
    const supportPlatform = player.grounded ? player.platform : null;
    updatePlatforms(beat);
    if (supportPlatform && supportPlatform.kind === "moving") {
      player.x += supportPlatform.dx;
      player.y += supportPlatform.dy;
    }
    const newBeat = Math.floor(beat);
    if (newBeat !== beatNumber) {
      beatNumber = newBeat;
      playBeat(audio ? audio.currentTime : 0);
    }

    const left = held.has("ArrowLeft") || held.has("a") || held.has("A");
    const right = held.has("ArrowRight") || held.has("d") || held.has("D");
    const dir = (right ? 1 : 0) - (left ? 1 : 0);
    const acceleration = player.grounded ? 2100 : 1350;
    player.vx += dir * acceleration * dt;
    if (!dir) player.vx *= Math.pow(player.grounded ? 0.0008 : 0.12, dt);
    player.vx = Math.max(-275, Math.min(275, player.vx));
    if (player.grounded) player.coyote = 0.12;
    else player.coyote = Math.max(0, player.coyote - dt);
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

    if (player.jumpBuffer > 0 && player.coyote > 0) {
      const phase = beatPhase();
      const distance = Math.min(phase, 1 - phase);
      const boost = distance < 0.14;
      player.vy = boost ? -545 : -475;
      player.grounded = false;
      player.platform = null;
      player.coyote = 0;
      player.jumpBuffer = 0;
      player.beatBoosted = boost;
      if (boost) {
        beatBoostTimer = 0.75;
        toast("BEAT BOOST!  + HEIGHT");
      }
    }

    player.x += player.vx * dt;
    player.x = Math.max(0, Math.min(W - player.w, player.x));
    const oldBottom = player.y + player.h;
    player.vy += 1350 * dt;
    player.y += player.vy * dt;
    player.grounded = false;
    player.platform = null;

    const activePlatforms = currentPlatforms.filter((p) => p.kind !== "timed" || platformState(p, beat));
    for (const p of activePlatforms) {
      const overlapsX = player.x + player.w > p.x && player.x < p.x + p.w;
      const newBottom = player.y + player.h;
      if (player.vy >= 0 && overlapsX && oldBottom <= p.y + 4 && newBottom >= p.y) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.grounded = true;
        player.platform = p;
        if (p.shortcut && player.beatBoosted && !player.shortcutRewarded) {
          player.shortcutRewarded = true;
          toast("BEAT-BOOST SHORTCUT!");
        }
        player.beatBoosted = false;
      }
    }

    if (player.y > H + 55) {
      resetRoom(true);
      toast("Back to the start");
      return;
    }

    for (const h of currentHazards) {
      const phase = ((beat + h.offset) % h.period + h.period) % h.period;
      const active = phase >= 0.8 && phase < h.activeBeats;
      if (active && player.x + player.w > h.x && player.x < h.x + h.w &&
          player.y + player.h > h.y && player.y < h.y + h.h + 12) {
        resetRoom(true);
        toast("Hazard hit — try again");
        return;
      }
    }

    if (player.x + player.w > exit.x && player.x < exit.x + exit.w &&
        player.y + player.h > exit.y - 36 && player.y < exit.y + exit.h) {
      transitionTimer = 0.65;
      toastText = "ROOM CLEAR";
      toastTimer = 0.65;
    }
    toastTimer = Math.max(0, toastTimer - dt);
  }

  function advance() {
    if (phaseIndex < 4) {
      phaseIndex++;
      screen = "playing";
      resetRoom(true);
      toast("Phase " + (phaseIndex + 1));
      return;
    }
    if (levelIndex < 4) {
      unlockedLevel = Math.max(unlockedLevel, levelIndex + 2);
      localStorage.setItem("tempoTowerUnlocked", String(unlockedLevel));
      screen = "levelComplete";
    } else {
      unlockedLevel = 5;
      localStorage.setItem("tempoTowerUnlocked", "5");
      localStorage.setItem("tempoTowerCompleted", "true");
      screen = "victory";
    }
  }

  function roundedRect(x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function drawBackground(palette) {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, palette.sky);
    gradient.addColorStop(1, "#080b17");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = "#080a15";
    const towers = [
      [18, 178, 92, 362], [115, 95, 115, 445], [742, 142, 106, 398],
      [850, 65, 92, 475], [652, 220, 60, 320], [264, 242, 64, 298]
    ];
    for (const [x, y, w, h] of towers) {
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = palette.glow;
      for (let wy = y + 28; wy < y + h - 14; wy += 35) {
        for (let wx = x + 15; wx < x + w - 10; wx += 26) {
          ctx.globalAlpha = 0.07;
          ctx.fillRect(wx, wy, 5, 9);
        }
      }
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = "#080a15";
    }
    ctx.restore();

    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = palette.glow;
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 16; y < H; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawBeat(palette) {
    const phase = beatPhase();
    const pulse = screen === "playing" ? Math.max(0, 1 - phase / 0.42) : 0;
    ctx.save();
    roundedRect(28, 20, 165, 52, 11, "rgba(7, 10, 23, .76)", "rgba(255,255,255,.1)");
    ctx.fillStyle = "#9ba3c1";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText("BEAT", 43, 41);
    ctx.fillStyle = palette.glow;
    ctx.font = "600 12px 'DM Mono', monospace";
    ctx.fillText(String(palette.bpm) + " BPM", 43, 58);
    ctx.beginPath();
    ctx.arc(164, 46, 12 + pulse * 4, 0, Math.PI * 2);
    ctx.fillStyle = palette.glow;
    ctx.globalAlpha = 0.16 + pulse * 0.65;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(164, 46, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#f3fffc";
    ctx.fill();
    ctx.restore();
  }

  function drawPlatform(p, beat, palette) {
    let active = true;
    let warning = false;
    if (p.kind === "timed") {
      active = platformState(p, beat);
      const offset = p.offset || 0;
      const phase = (((beat + offset) % 1) + 1) % 1;
      const nextStep = Math.floor(beat) + 1 + offset;
      const next = !!p.pattern[((nextStep % p.pattern.length) + p.pattern.length) % p.pattern.length];
      warning = active !== next && phase > 0.5;
    }
    if (!active) {
      ctx.save();
      ctx.globalAlpha = warning ? 0.86 : 0.58;
      ctx.strokeStyle = warning ? "#ffd381" : palette.inactive;
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.setLineDash([]);
      ctx.fillStyle = warning ? "rgba(255, 211, 129, .08)" : "rgba(8, 11, 23, .8)";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.restore();
      return;
    }

    const isBase = p.y >= 460;
    ctx.save();
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = p.kind === "moving" ? 16 : 9;
    ctx.fillStyle = isBase ? "#171e35" : "#1b2340";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.shadowBlur = 0;
    ctx.fillStyle = p.shortcut || p.practice || p.waitZone
      ? palette.accent : warning ? "#fff0a0" : palette.glow;
    ctx.fillRect(p.x, p.y, p.w, 4);
    ctx.fillStyle = "rgba(255,255,255,.16)";
    ctx.fillRect(p.x + 5, p.y + 7, Math.max(0, p.w - 10), 1);
    if (p.kind === "moving") {
      ctx.fillStyle = palette.accent;
      for (let sx = p.x + 10; sx < p.x + p.w - 5; sx += 17) {
        ctx.beginPath();
        if (p.axis === "y") {
          ctx.moveTo(sx - 3, p.y + 10); ctx.lineTo(sx, p.y + 7); ctx.lineTo(sx + 3, p.y + 10);
          ctx.moveTo(sx - 3, p.y + 12); ctx.lineTo(sx, p.y + 15); ctx.lineTo(sx + 3, p.y + 12);
        } else {
          ctx.moveTo(sx, p.y + 10); ctx.lineTo(sx + 5, p.y + 13); ctx.lineTo(sx, p.y + 15);
        }
        ctx.fill();
      }
    } else if (p.kind === "timed") {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.6;
      for (let sx = p.x + 8; sx < p.x + p.w; sx += 14) {
        ctx.beginPath(); ctx.moveTo(sx, p.y + 6); ctx.lineTo(sx + 8, p.y + p.h - 2); ctx.stroke();
      }
    } else if (p.practice) {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.24;
      for (let sx = p.x + 14; sx < p.x + p.w - 8; sx += 24) {
        ctx.beginPath();
        ctx.moveTo(sx, p.y + 14);
        ctx.lineTo(sx + 6, p.y + 20);
        ctx.lineTo(sx, p.y + 26);
        ctx.stroke();
      }
    } else if (p.waitZone) {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.3;
      for (let sx = p.x + 14; sx < p.x + p.w - 8; sx += 24) {
        ctx.beginPath();
        ctx.moveTo(sx, p.y + 13);
        ctx.lineTo(sx + 7, p.y + 20);
        ctx.stroke();
      }
    }
    if (p.practice) {
      ctx.fillStyle = palette.accent;
      ctx.font = "9px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("SAFE PRACTICE", p.x + p.w / 2, p.y - 7);
      ctx.textAlign = "left";
    }
    if (p.waitZone) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = palette.accent;
      ctx.font = "9px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("WAIT HERE", p.x + p.w / 2, p.y - 15);
      ctx.textAlign = "left";
    }
    if (p.shortcut) {
      ctx.fillStyle = palette.accent;
      ctx.font = "9px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("BEAT SHORTCUT", p.x + p.w / 2, p.y - 7);
      ctx.textAlign = "left";
    }
    ctx.restore();
  }

  function drawHazards(beat, palette) {
    for (const h of currentHazards) {
      const phase = ((beat + h.offset) % h.period + h.period) % h.period;
      const active = phase >= 0.8 && phase < h.activeBeats;
      const warning = !active && phase < 0.8 && phase > 0.35;
      const warningPulse = warning ? 0.5 + 0.5 * Math.sin(((phase - 0.35) / 0.45) * Math.PI) : 0;
      const base = h.y + h.h;
      ctx.save();
      const color = active ? palette.danger : warning ? "#ffd381" : "#713b64";
      ctx.fillStyle = color;
      ctx.globalAlpha = active ? 0.96 : warning ? 0.55 + warningPulse * 0.35 : 0.48;
      ctx.shadowColor = color;
      ctx.shadowBlur = active ? 15 : warning ? 4 + warningPulse * 12 : 4;
      ctx.beginPath();
      const count = Math.max(2, Math.floor(h.w / 16));
      for (let i = 0; i < count; i++) {
        const x = h.x + i * (h.w / count);
        const stepW = h.w / count;
        ctx.moveTo(x, base);
        ctx.lineTo(x + stepW / 2, h.y);
        ctx.lineTo(x + stepW, base);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawExit(palette) {
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 250);
    ctx.save();
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 14 + pulse * 12;
    ctx.strokeStyle = palette.glow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(exit.x + exit.w / 2, exit.y + exit.h / 2, 15 + pulse * 2, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.06)";
    ctx.beginPath();
    ctx.ellipse(exit.x + exit.w / 2, exit.y + exit.h / 2, 9, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = palette.accent;
    ctx.font = "10px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("EXIT", exit.x + exit.w / 2, exit.y - 11);
    ctx.textAlign = "left";
  }

  function drawPlayer(palette) {
    ctx.save();
    if (beatBoostTimer > 0) {
      const progress = 1 - beatBoostTimer / 0.75;
      ctx.globalAlpha = 1 - progress;
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2;
      ctx.shadowColor = palette.glow;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(
        player.x + player.w / 2,
        player.y + player.h / 2,
        player.w / 2 + 5 + progress * 14,
        player.h / 2 + 5 + progress * 10,
        0, 0, Math.PI * 2
      );
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 18;
    roundedRect(player.x, player.y, player.w, player.h, 7, palette.glow);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#10202a";
    ctx.fillRect(player.x + 6, player.y + 10, 4, 4);
    ctx.fillRect(player.x + 17, player.y + 10, 4, 4);
    ctx.fillStyle = palette.accent;
    ctx.fillRect(player.x + 7, player.y + 23, 12, 3);
    ctx.restore();
  }

  function drawWorld() {
    buttons.length = 0;
    const palette = getPalette();
    const beat = elapsed() / beatDuration();
    drawBackground(palette);
    for (const p of currentPlatforms) drawPlatform(p, beat, palette);
    drawHazards(beat, palette);
    drawExit(palette);
    drawPlayer(palette);
    roundedRect(710, 20, 220, 52, 10, "rgba(6, 8, 18, .8)", "rgba(255,255,255,.1)");
    ctx.fillStyle = "#eef0ff";
    ctx.font = "600 13px 'Space Grotesk', sans-serif";
    ctx.fillText(palettes[levelIndex].name.toUpperCase(), 726, 42);
    ctx.fillStyle = "#929ab9";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText("LEVEL " + (levelIndex + 1) + "  /  PHASE " + (phaseIndex + 1) + " OF 5", 726, 59);
    button(muted ? "MUTED" : "SOUND ON", 475, 27, 112, 38, toggleMute, true);
    drawBeat(palette);
    if (levelIndex === 0 && phaseIndex === 0) drawTutorial(palette);
    if (toastTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, toastTimer * 2);
      roundedRect(369, 91, 222, 38, 9, "rgba(8,11,23,.82)", "rgba(255,255,255,.15)");
      ctx.fillStyle = palette.accent;
      ctx.font = "600 12px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(toastText, 480, 115);
      ctx.restore();
      ctx.textAlign = "left";
    }
  }

  function drawTutorial(palette) {
    ctx.save();
    roundedRect(24, 278, 205, 116, 10, "rgba(7,10,23,.86)", "rgba(255,255,255,.14)");
    ctx.fillStyle = palette.glow;
    ctx.font = "600 11px 'DM Mono', monospace";
    ctx.fillText("YOUR FIRST STEPS", 39, 302);
    ctx.fillStyle = "#e1e5fa";
    ctx.font = "12px 'Space Grotesk', sans-serif";
    ctx.fillText("A / D  or  ← / →  to move", 39, 326);
    ctx.fillText("SPACE  to jump the low ledges", 39, 347);
    ctx.fillStyle = "#9ea7c5";
    ctx.font = "10px 'DM Mono', monospace";
    ctx.fillText("Jump anytime. Near the beat = higher.", 39, 375);
    ctx.restore();
  }

  function button(label, x, y, w, h, action, secondary = false, disabled = false) {
    buttons.push({ x, y, w, h, action, disabled });
    const hovering = pointer.x >= x && pointer.x <= x + w && pointer.y >= y && pointer.y <= y + h;
    const fill = disabled ? "#171a2a" : secondary ? (hovering ? "#252a45" : "#171b31") : (hovering ? "#a3ffe6" : "#70f3d0");
    roundedRect(x, y, w, h, 9, fill, secondary ? "#424967" : null);
    ctx.fillStyle = disabled ? "#606680" : secondary ? "#d9def8" : "#101a25";
    ctx.font = "600 13px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  function heading(kicker, title, subtitle) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#9aa4c6";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText(kicker, W / 2, 145);
    ctx.fillStyle = "#f2f4ff";
    ctx.font = "700 39px 'Space Grotesk', sans-serif";
    ctx.fillText(title, W / 2, 194);
    ctx.fillStyle = "#a8afca";
    ctx.font = "14px 'Space Grotesk', sans-serif";
    ctx.fillText(subtitle, W / 2, 222);
    ctx.textAlign = "left";
  }

  function drawMenuBackdrop() {
    drawBackground(palettes[levelIndex] || palettes[0]);
    ctx.fillStyle = "rgba(5, 7, 17, .45)";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#73f4d2";
    ctx.font = "600 11px 'DM Mono', monospace";
    ctx.fillText("A RHYTHM PLATFORMER", W / 2, 93);
    ctx.textAlign = "left";
  }

  function drawTitle() {
    buttons.length = 0;
    drawMenuBackdrop();
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2f3ff";
    ctx.font = "700 61px 'Space Grotesk', sans-serif";
    ctx.fillText("TEMPO TOWER", W / 2, 190);
    ctx.fillStyle = "#a5aecb";
    ctx.font = "16px 'Space Grotesk', sans-serif";
    ctx.fillText("Find the beat. Find your footing. Climb.", W / 2, 228);
    button("PLAY", 356, 280, 248, 52, () => begin(0, 0));
    button("LEVEL SELECT", 356, 345, 248, 46, () => { levelSelectFrom = "title"; screen = "select"; }, true);
    button(muted ? "SOUND OFF" : "SOUND ON", 399, 411, 162, 38, toggleMute, true);
    ctx.fillStyle = "#7e86a4";
    ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText("5 LEVELS  ·  25 PHASES  ·  NO TWO ROOMS THE SAME", W / 2, 489);
    ctx.textAlign = "left";
  }

  function drawSelect() {
    buttons.length = 0;
    drawMenuBackdrop();
    heading("CHOOSE YOUR ALTITUDE", "LEVEL SELECT", "The tower opens one level at a time.");
    for (let i = 0; i < 5; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 195 + col * 195;
      const y = 260 + row * 96;
      const unlocked = i < unlockedLevel;
      const label = (unlocked ? (i + 1) + "  " + palettes[i].name : "LOCKED") + (unlocked ? "  ·  " + palettes[i].bpm + " BPM" : "");
      button(label, x, y, 174, 62, () => unlocked && begin(i, 0), true, !unlocked);
    }
    button("BACK", 397, 456, 166, 42, () => { screen = levelSelectFrom; }, true);
  }

  function drawPause() {
    buttons.length = 0;
    drawWorld();
    ctx.fillStyle = "rgba(5,7,17,.76)";
    ctx.fillRect(0, 0, W, H);
    heading("TAKE A BREATH", "PAUSED", "Your place in the beat is saved.");
    button("RESUME", 370, 255, 220, 48, pauseGame);
    button("RESTART PHASE", 370, 315, 220, 44, restart, true);
    button("LEVEL SELECT", 370, 370, 220, 44, () => { levelSelectFrom = "paused"; screen = "select"; }, true);
  }

  function drawComplete() {
    buttons.length = 0;
    drawMenuBackdrop();
    heading("FLOOR " + (levelIndex + 1) + " CLEARED", palettes[levelIndex].name.toUpperCase(), "Every phase in this level is in sync.");
    button(levelIndex < 4 ? "UNLOCK LEVEL " + (levelIndex + 2) : "VIEW VICTORY", 344, 292, 272, 52, () => {
      if (levelIndex < 4) begin(levelIndex + 1, 0);
      else screen = "victory";
    });
    button("LEVEL SELECT", 390, 359, 180, 42, () => { levelSelectFrom = "levelComplete"; screen = "select"; }, true);
  }

  function drawVictory() {
    buttons.length = 0;
    drawMenuBackdrop();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe174";
    ctx.font = "600 11px 'DM Mono', monospace";
    ctx.fillText("140 BPM · 25 PHASES · ONE TOWER", W / 2, 132);
    ctx.fillStyle = "#f7f4ff";
    ctx.font = "700 47px 'Space Grotesk', sans-serif";
    ctx.fillText("YOU FOUND THE SUMMIT", W / 2, 194);
    ctx.fillStyle = "#b8bed8";
    ctx.font = "15px 'Space Grotesk', sans-serif";
    ctx.fillText("Every jump, every beat, every climb — yours.", W / 2, 228);
    button("CLIMB AGAIN", 366, 294, 228, 50, () => begin(0, 0));
    button("LEVEL SELECT", 390, 359, 180, 42, () => { levelSelectFrom = "victory"; screen = "select"; }, true);
    ctx.textAlign = "left";
  }

  function toggleMute() { muted = !muted; }

  const pointer = { x: -1, y: -1 };
  function render() {
    if (screen === "playing") drawWorld();
    else if (screen === "title") drawTitle();
    else if (screen === "select") drawSelect();
    else if (screen === "paused") drawPause();
    else if (screen === "levelComplete") drawComplete();
    else if (screen === "victory") drawVictory();
  }

  function loop(now) {
    const dt = Math.min(0.033, Math.max(0, (now - (lastFrame || now)) / 1000));
    lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) * W / rect.width;
    pointer.y = (event.clientY - rect.top) * H / rect.height;
  });

  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * W / rect.width;
    const y = (event.clientY - rect.top) * H / rect.height;
    for (const item of [...buttons].reverse()) {
      if (!item.disabled && x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h) {
        item.action();
        break;
      }
    }
  });

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "Space", "ArrowUp"].includes(event.code)) event.preventDefault();
    if (event.code === "Escape") {
      if (screen === "playing" || screen === "paused") pauseGame();
      return;
    }
    if ((event.key === "m" || event.key === "M") && (screen === "playing" || screen === "paused")) {
      toggleMute();
      return;
    }
    if ((event.key === "r" || event.key === "R") && screen === "playing") {
      restart();
      return;
    }
    if (event.code === "Space" && screen === "playing" && !event.repeat) {
      player.jumpBuffer = 0.14;
      return;
    }
    held.add(event.key);
  });
  window.addEventListener("keyup", (event) => held.delete(event.key));
  window.addEventListener("blur", () => held.clear());

  requestAnimationFrame(loop);
})();

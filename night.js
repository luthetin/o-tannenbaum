(() => {
  "use strict";

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const mod = (v, n) => ((v % n) + n) % n;

  function mulberry32(a) {
    return function () {
      let t = a += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  const C = {
    snow: "#f1ead8",
    snowDim: "#a9bfbb",
    snowBlue: "#87afae",
    moon: "#d9cda8",
    moonLight: "#fff1c4",
    gold: "#e5bd73",
    goldBright: "#ffe7ad",
    amber: "#c28a4b",
    bark: "#86552f",
    barkDark: "#54341e",
    dark: "#17110c",
    stone: "#73786d",
    red: "#c64c3f",
    green: "#365f45",
    greenDark: "#1d4432",
    greenBright: "#4f7c5c",
    teal: "#5bb6ac",
    auroraGreen: "#7fd2a2",
    auroraTeal: "#74cbd0",
    auroraGold: "#dec17e",
    smoke: "#aab8b0",
    ink: "#eee6d2"
  };

  const CABIN_ROWS = [
    '....................................',
    '..................s.................',
    '................sssss.....ssss......',
    '...............sssssss....mmmm......',
    '.............sssssssssss..mmmm......',
    '...........sssssssssssssssmmmm......',
    '..........ssssssssssssssssmmmm......',
    '........ssssssssssssssssssmmmm......',
    '......ssssssssssssssssssssmmmms.....',
    '.....BBBBBBBBBBBBBBBBBBBBBBBBBBB....',
    '...sssssssssssssssssssssssssssssss..',
    '.....BBBBBBBBBBBBBBBBBBBBBBBBBBB....',
    '.......bbbkkkkkkbbbbbbkkkkkkbb......',
    '.......BBBkgBggkBBBBBBkGBGGkBB......',
    '.......bbbkgBggkkkekkbkGBGGkbb......',
    '.......BBBkBBBBkBerekBkBBBBkBB......',
    '.......bbbkgBggkBerekbkGBGGkbb......',
    '.......BBBkkkkkkBBeBkBkkkkkkBB......',
    '.......bbbbbbbbbBBBBkbbbbbbbbb......',
    '.......BBBBBBBBBBBBBkBBBBBBBBB......',
    '.......bbbbbbbbbBBBBkbbbbbbbbb......',
    '....sssssssssssssssssssssssssssss...',
    '....................................'
  ];

  const SLEIGH_ROWS = [
    '............r.........................a..aa.',
    '.........w.rrrr......................a.a.aaa',
    '........wwwrrrr.....................tttaaa..',
    '..........kpppp.......................bbkb..',
    '..ssssss..ppwwww..........b..........bbbbbbn',
    '..sssssss.rwwwww........bbb.bbbbbbb...bbbbn.',
    '..swwwwssrrwwwwwrrgggggggbbggggggggggggg....',
    '..ssrrrrsrrrrwwwrrrr.....bbbttttttttbbbb....',
    '..ssrrggrwwwwwrrggggggrrr.bbbdbttbbbddb.....',
    '....r.rrrrkkkrrrrrrrrrrrrrbbdd.....bbbdd....',
    '.gggggrgrrrrrrrrrgrrrrrrggkkdk......bbkkk...'
  ];

  const PINE_ROWS = [
    '.....s.....',
    '....sEs....',
    '....EEE....',
    '...sEEEs...',
    '...EEEEE...',
    '..sEEEEEs..',
    '..EEEEEEE..',
    '.sEEEEEEEs.',
    '.eEEEEEEEe.',
    '..sEEEEEs..',
    '..EEEEEEE..',
    '.eEEEEEEEe.',
    'ssEEEEEEss.',
    '.eEEEEEEEe.',
    '..sEEEEEs..',
    '...EEEEE...',
    '....bBb....'
  ];


  const CABIN_STYLE = {
    s: { g: "o", c: C.snow },
    b: { g: "#", c: C.bark },
    B: { g: "#", c: C.barkDark },
    g: { g: "*", c: C.gold },
    G: { g: "*", c: C.goldBright },
    k: { g: ":", c: C.dark },
    r: { g: "@", c: C.red },
    m: { g: "#", c: C.stone },
    e: { g: "#", c: C.green }
  };

  const PINE_STYLE = {
    e: { g: "#", c: "#173c2d" },
    E: { g: "#", c: "#2a5b42" },
    s: { g: "o", c: C.snow },
    b: { g: "#", c: C.barkDark },
    B: { g: ":", c: C.barkDark }
  };

  const SLEIGH_STYLE = {
    b: { g: "#", c: C.bark },
    d: { g: "#", c: C.barkDark },
    t: { g: "+", c: C.amber },
    w: { g: "o", c: C.snow },
    a: { g: "*", c: C.gold },
    r: { g: "@", c: C.red },
    R: { g: "@", c: C.red },
    p: { g: "o", c: "#e9b58d" },
    k: { g: ":", c: C.barkDark },
    g: { g: "*", c: C.goldBright },
    s: { g: "#", c: C.bark },
    n: { g: "O", c: "#ffb7a1" }
  };

  const SCENES = [
    { duration: 13.5, draw: drawCabinScene },
    { duration: 12.5, draw: drawAuroraScene },
    { duration: 15.0, draw: drawMoonSleighScene }
  ];

  const view = {
    w: 0, h: 0, dpr: 1,
    fontSize: 12, cellW: 7, cellH: 13.4,
    mono: "", font: ""
  };

  const state = {
    open: false,
    closing: false,
    scene: 0,
    sceneStart: 0,
    raf: 0,
    pausedMain: false,
    last: 0
  };

  const stars = [];
  const snow = [];
  const field = [];

  let layer = null;
  let canvas = null;
  let ctx = null;
  let closeButton = null;
  let dots = null;
  let hint = null;
  let skyGradient = null;

  function ensureStyle() {
    if (document.getElementById("nightLayerStyle")) return;
    const style = document.createElement("style");
    style.id = "nightLayerStyle";
    style.textContent = `
      .night-layer {
        position: fixed;
        inset: 0;
        z-index: 40;
        background: #010605;
        color: var(--ink);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity 0.8s ease, visibility 0s linear 0.8s;
        overflow: hidden;
        touch-action: none;
        overscroll-behavior: contain;
        font-family: var(--cn-serif);
        -webkit-tap-highlight-color: transparent;
      }
      .night-layer.is-open {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transition: opacity 0.8s ease, visibility 0s;
      }
      .night-layer[hidden] { display: none; }
      .night-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        touch-action: none;
      }
      .night-vignette {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background: radial-gradient(ellipse at 50% 45%, transparent 42%, rgba(1, 6, 4, 0.48) 100%);
      }
      .night-close {
        position: absolute;
        top: max(18px, env(safe-area-inset-top));
        right: max(18px, env(safe-area-inset-right));
        z-index: 3;
        height: 34px;
        padding: 0 12px;
        border: 1px solid rgba(208, 223, 207, 0.18);
        border-radius: 2px;
        background: rgba(3, 14, 11, 0.35);
        color: rgba(232, 229, 213, 0.72);
        font-family: var(--mono);
        font-size: 9px;
        letter-spacing: 0.14em;
        cursor: pointer;
        -webkit-backdrop-filter: none;
        backdrop-filter: none;
      }
      .night-close:hover {
        color: #f2ead7;
        border-color: rgba(216, 181, 109, 0.55);
      }
      .night-close:focus-visible { outline: 1px solid var(--gold); outline-offset: 3px; }
      .night-dots {
        position: absolute;
        left: 50%;
        bottom: max(24px, env(safe-area-inset-bottom));
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 9px;
        transform: translateX(-50%);
        pointer-events: none;
      }
      .night-dots span {
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: rgba(232, 225, 203, 0.18);
        transition: background 0.4s ease, box-shadow 0.4s ease;
      }
      .night-dots span.is-active {
        background: var(--gold);
        box-shadow: 0 0 8px rgba(216, 181, 109, 0.75);
      }
      .night-hint {
        position: absolute;
        left: 50%;
        bottom: calc(max(24px, env(safe-area-inset-bottom)) + 21px);
        z-index: 2;
        transform: translateX(-50%);
        color: rgba(222, 220, 201, 0.38);
        font-family: var(--mono);
        font-size: 8px;
        letter-spacing: 0.15em;
        white-space: nowrap;
        pointer-events: none;
        transition: opacity 0.5s ease;
      }
      .night-hint.is-hidden { opacity: 0; }
      @media (max-width: 700px) {
        .night-close { height: 36px; font-size: 8px; padding: 0 10px; }
        .night-hint { bottom: calc(max(24px, env(safe-area-inset-bottom)) + 24px); font-size: 7px; }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureDom() {
    if (layer) return;
    ensureStyle();
    layer = document.getElementById("nightLayer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "nightLayer";
      layer.className = "night-layer";
      layer.hidden = true;
      layer.setAttribute("role", "dialog");
      layer.setAttribute("aria-modal", "true");
      layer.setAttribute("aria-label", "雪夜夜航");
      layer.innerHTML = `
        <canvas class="night-canvas" aria-hidden="true"></canvas>
        <div class="night-vignette" aria-hidden="true"></div>
        <button class="night-close" type="button" aria-label="回到圣诞树">回到树</button>
        <div class="night-hint" aria-hidden="true">轻触画面 · 继续</div>
        <div class="night-dots" aria-hidden="true"><span></span><span></span><span></span></div>
      `;
      document.body.appendChild(layer);
    }
    canvas = layer.querySelector(".night-canvas");
    ctx = canvas.getContext("2d", { alpha: false });
    closeButton = layer.querySelector(".night-close");
    dots = Array.from(layer.querySelectorAll(".night-dots span"));
    hint = layer.querySelector(".night-hint");

    closeButton.addEventListener("click", (event) => {
      event.stopPropagation();
      close();
    });
    layer.addEventListener("click", (event) => {
      if (event.target.closest && event.target.closest("button")) return;
      advanceScene();
    });
  }

  function resize() {
    if (!layer || layer.hidden) return;
    view.w = window.innerWidth;
    view.h = window.innerHeight;
    view.dpr = Math.min(window.devicePixelRatio || 1, view.w < 700 ? 1.5 : 2);
    canvas.width = Math.round(view.w * view.dpr);
    canvas.height = Math.round(view.h * view.dpr);
    canvas.style.width = view.w + "px";
    canvas.style.height = view.h + "px";
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

    let size = Math.min(view.w / 100, view.h / 60);
    size = clamp(size, 10, 15);
    view.fontSize = Math.round(size * 2) / 2;
    view.mono = getComputedStyle(document.documentElement).getPropertyValue("--mono").trim() ||
      '"Cascadia Mono", Consolas, monospace';
    view.font = `600 ${view.fontSize}px ${view.mono}`;
    ctx.font = view.font;
    view.cellW = Math.max(4, ctx.measureText("MMMMMMMMMM").width / 10);
    view.cellH = view.fontSize * 1.12;

    skyGradient = ctx.createLinearGradient(0, 0, 0, view.h);
    skyGradient.addColorStop(0, "#061813");
    skyGradient.addColorStop(0.45, "#04100d");
    skyGradient.addColorStop(1, "#010504");

    buildParticles();
  }

  function buildParticles() {
    const rand = mulberry32(0x51ee7a);
    const area = view.w * view.h;
    const starCount = Math.round(clamp(area / 5000, 84, 230));
    const snowCount = Math.round(clamp(area / 6200, 52, 170));
    const fieldCount = Math.round(clamp(area / 9000, 36, 120));

    stars.length = 0;
    for (let i = 0; i < starCount; i++) {
      const bright = 0.35 + rand() * 0.65;
      stars.push({
        x: rand(),
        y: rand() * 0.82,
        phase: rand() * TAU,
        speed: 0.35 + rand() * 1.1,
        alpha: 0.22 + bright * 0.7,
        glyph: bright > 0.78 ? "*" : (bright > 0.42 ? "+" : "."),
        color: rand() > 0.86 ? C.gold : (rand() > 0.55 ? C.ink : C.snowBlue),
        large: bright > 0.82
      });
    }

    snow.length = 0;
    for (let i = 0; i < snowCount; i++) {
      const layerId = i % 3;
      const glyph = layerId === 0 ? (rand() < 0.5 ? "." : "'") :
        (layerId === 1 ? (rand() < 0.5 ? "+" : "*") : (rand() < 0.5 ? "*" : "+"));
      snow.push({
        x: rand(),
        y: rand(),
        layer: layerId,
        glyph,
        speed: 0.035 + rand() * 0.06 + layerId * 0.016,
        drift: -0.022 + rand() * 0.044,
        sway: 0.005 + rand() * 0.018,
        phase: rand() * TAU,
        freq: 0.5 + rand() * 0.9
      });
    }

    field.length = 0;
    for (let i = 0; i < fieldCount; i++) {
      field.push({
        x: rand(),
        y: rand(),
        glyph: rand() < 0.55 ? "." : (rand() < 0.8 ? "'" : "*"),
        alpha: 0.25 + rand() * 0.45,
        size: 0.72 + rand() * 0.25
      });
    }
  }

  function open(startScene = 0) {
    ensureDom();
    if (state.open) return;
    state.open = true;
    state.closing = false;
    state.scene = clamp(Math.floor(startScene) || 0, 0, SCENES.length - 1);
    state.sceneStart = performance.now();
    state.last = state.sceneStart;

    layer.hidden = false;
    layer.classList.remove("is-open");
    closeButton.blur();
    hint.classList.remove("is-hidden");
    updateDots();
    resize();

    const pause = document.getElementById("pauseToggle");
    state.pausedMain = false;
    if (pause && pause.getAttribute("aria-pressed") !== "true") {
      pause.click();
      state.pausedMain = true;
    }

    requestAnimationFrame(() => {
      if (state.open && !state.closing) {
        layer.classList.add("is-open");
        try { closeButton.focus({ preventScroll: true }); } catch (_) {}
      }
    });

    window.addEventListener("keydown", onKey, true);
    cancelAnimationFrame(state.raf);
    state.raf = requestAnimationFrame(loop);
  }

  function close() {
    if (!state.open || state.closing) return;
    state.closing = true;
    window.removeEventListener("keydown", onKey, true);
    cancelAnimationFrame(state.raf);
    state.raf = 0;
    layer.classList.remove("is-open");
    const pausedByNight = state.pausedMain;
    state.pausedMain = false;
    setTimeout(() => {
      if (!state.open) return;
      layer.hidden = true;
      layer.classList.remove("is-open");
      state.open = false;
      state.closing = false;
      if (pausedByNight) {
        const pause = document.getElementById("pauseToggle");
        if (pause && pause.getAttribute("aria-pressed") === "true") pause.click();
      }
      const star = document.getElementById("starButton");
      if (star && !star.hidden) {
        try { star.focus({ preventScroll: true }); } catch (_) {}
      }
    }, 850);
  }

  function updateDots() {
    if (!dots || !dots.length) return;
    for (let i = 0; i < dots.length; i++) {
      dots[i].classList.toggle("is-active", i === state.scene);
    }
  }

  function advanceScene() {
    if (!state.open || state.closing) return;
    hint.classList.add("is-hidden");
    if (state.scene >= SCENES.length - 1) {
      close();
      return;
    }
    state.scene++;
    state.sceneStart = performance.now();
    state.last = state.sceneStart;
    updateDots();
  }

  function onKey(event) {
    if (!state.open || state.closing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      event.stopPropagation();
      advanceScene();
      return;
    }
    if (event.key === " " && !(event.target && event.target.closest && event.target.closest("button"))) {
      event.preventDefault();
      event.stopPropagation();
      advanceScene();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      try { closeButton.focus({ preventScroll: true }); } catch (_) {}
    }
  }

  function loop(now) {
    if (!state.open || state.closing) return;
    const elapsed = (now - state.sceneStart) / 1000;
    const sceneDef = SCENES[state.scene];
    if (elapsed >= sceneDef.duration) {
      if (state.scene < SCENES.length - 1) {
        state.scene++;
        state.sceneStart = now;
        updateDots();
      } else {
        close();
        return;
      }
    }

    const local = (now - state.sceneStart) / 1000;
    const duration = SCENES[state.scene].duration;
    drawBackground();
    SCENES[state.scene].draw(now / 1000, local);
    const fade = Math.min(
      smoothstep(0, 0.75, local),
      1 - smoothstep(duration - 0.9, duration, local)
    );
    if (fade < 1) {
      ctx.save();
      ctx.fillStyle = `rgba(1, 5, 4, ${(1 - fade).toFixed(3)})`;
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.restore();
    }

    state.raf = requestAnimationFrame(loop);
  }

  function drawBackground() {
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, view.w, view.h);
  }

  function useText() {
    ctx.font = view.font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
  }

  function glow(cx, cy, radius, color, alpha) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function drawStars(time, density = 1) {
    ctx.save();
    useText();
    const limit = Math.floor(stars.length * density);
    for (let i = 0; i < limit; i++) {
      const s = stars[i];
      const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = s.color;
      ctx.fillText(s.glyph, s.x * view.w, s.y * view.h);
    }
    ctx.restore();
  }

  function drawSnowfall(time, density = 1) {
    const layers = [
      { size: view.fontSize * 0.78, color: C.snowDim, alpha: 0.36 },
      { size: view.fontSize * 1.2, color: C.snow, alpha: 0.42 },
      { size: view.fontSize * 1.7, color: C.snow, alpha: 0.50 }
    ];
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let layerId = 0; layerId < layers.length; layerId++) {
      const L = layers[layerId];
      ctx.font = `600 ${L.size}px ${view.mono}`;
      ctx.fillStyle = L.color;
      for (let i = 0; i < snow.length; i++) {
        const p = snow[i];
        if (p.layer !== layerId) continue;
        const y = mod(p.y + time * p.speed, 1.1) * (view.h + 120) - 60;
        const x = mod(p.x + time * p.drift + Math.sin(time * p.freq + p.phase) * p.sway, 1.1) * (view.w + 120) - 60;
        ctx.globalAlpha = L.alpha * density;
        ctx.fillText(p.glyph, x, y);
      }
    }
    ctx.restore();
  }

  function drawField(horizon, time, density = 1) {
    ctx.save();
    const ground = ctx.createLinearGradient(0, horizon, 0, view.h);
    ground.addColorStop(0, "rgba(5, 19, 14, 0)");
    ground.addColorStop(0.3, "rgba(3, 13, 10, 0.40)");
    ground.addColorStop(1, "rgba(1, 6, 4, 0.82)");
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, view.w, view.h - horizon);
    useText();
    ctx.font = `600 ${view.fontSize * 0.85}px ${view.mono}`;
    for (let i = 0; i < field.length; i++) {
      const p = field[i];
      const twinkle = 0.62 + 0.38 * Math.sin(time * 0.8 + p.y * 16 + p.x * 9);
      ctx.globalAlpha = p.alpha * density * twinkle;
      ctx.fillStyle = p.glyph === "*" ? C.gold : C.snowDim;
      ctx.fillText(p.glyph, p.x * view.w, horizon + p.y * (view.h - horizon));
    }
    ctx.restore();
  }

  function drawHorizonLine(horizon, time) {
    ctx.save();
    useText();
    ctx.font = `600 ${view.fontSize * 0.78}px ${view.mono}`;
    ctx.fillStyle = C.snowDim;
    for (let x = -view.cellW; x <= view.w + view.cellW; x += view.cellW * 1.35) {
      const wave = Math.sin(x * 0.011 + time * 0.18) + 0.5 * Math.sin(x * 0.027 + 1.7);
      const y = horizon + wave * view.cellH * 0.46;
      ctx.globalAlpha = 0.16 + 0.08 * (0.5 + 0.5 * Math.sin(x * 0.019 - time * 0.25));
      ctx.fillText(wave > 0 ? "~" : ".", x, y);
    }
    ctx.restore();
  }

  function drawSprite(rows, style, x, y, scale, alpha = 1) {
    if (!rows || !rows.length) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    useText();
    ctx.globalAlpha = alpha;
    for (let row = 0; row < rows.length; row++) {
      const line = rows[row];
      for (let col = 0; col < line.length; col++) {
        const s = style[line[col]];
        if (!s) continue;
        ctx.fillStyle = s.c;
        ctx.fillText(s.g, (col + 0.5) * view.cellW, (row + 0.5) * view.cellH);
      }
    }
    ctx.restore();
  }

  function drawPine(cx, baseY, height, alpha = 1) {
    const scale = height / (PINE_ROWS.length * view.cellH);
    const width = PINE_ROWS[0].length * view.cellW * scale;
    drawSprite(PINE_ROWS, PINE_STYLE, cx - width / 2, baseY - height, scale, alpha);
  }

  function drawMoon(cx, cy, radius, alpha = 1) {
    ctx.save();
    useText();
    const ramp = ".:-=+*#%@";
    const craters = [
      [-0.30, 0.16, 0.18, -0.10],
      [0.14, -0.20, 0.14, -0.07],
      [0.32, 0.25, 0.15, -0.06],
      [-0.10, -0.34, 0.11, -0.045],
      [-0.06, 0.35, 0.10, -0.035],
      [0.46, -0.04, 0.09, -0.05]
    ];
    const stepX = view.cellW * 0.95;
    const stepY = view.cellH * 0.95;
    for (let py = cy - radius; py <= cy + radius; py += stepY) {
      for (let px = cx - radius; px <= cx + radius; px += stepX) {
        const dx = (px - cx) / radius;
        const dy = (py - cy) / radius;
        if (dx * dx + dy * dy > 1) continue;
        const limb = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        let light = 0.49 + 0.40 * limb - 0.06 * dx - 0.03 * dy;
        for (let i = 0; i < craters.length; i++) {
          const c = craters[i];
          const d2 = ((dx - c[0]) * (dx - c[0]) + (dy - c[1]) * (dy - c[1])) / (c[2] * c[2]);
          light += c[3] * Math.exp(-d2 * 1.6);
        }
        light += 0.012 * Math.sin(dx * 5.2 + dy * 2.4);
        light = clamp(light, 0, 1);
        const glyph = ramp[clamp(Math.floor(light * (ramp.length - 1)), 0, ramp.length - 1)];
        ctx.globalAlpha = alpha * (0.48 + 0.52 * limb);
        ctx.fillStyle = light > 0.68 ? C.moonLight : C.moon;
        ctx.fillText(glyph, px, py);
      }
    }
    ctx.restore();
  }

  function drawSmoke(t, x, y, scale) {
    ctx.save();
    useText();
    ctx.fillStyle = C.smoke;
    for (let i = 0; i < 18; i++) {
      const p = mod(t * 0.11 + i / 18, 1);
      const dx = Math.sin(i * 2.1 + t * 0.35) * (view.w * 0.018) * p;
      const dy = -p * (view.h * 0.28);
      const alpha = (p < 0.12 ? p / 0.12 : 1) * (1 - p) * 0.25;
      ctx.globalAlpha = alpha;
      ctx.fillText(i % 3 === 0 ? "~" : "o", x + dx, y + dy);
    }
    ctx.restore();
  }

  function drawCabinScene(time, local) {
    drawStars(time, 0.75);

    const horizon = view.h * 0.62;
    drawField(horizon, time, 0.9);
    drawHorizonLine(horizon, time);

    // Distant trees
    drawPine(view.w * 0.17, view.h * 0.8, view.h * 0.22, 0.82);
    drawPine(view.w * 0.79, view.h * 0.79, view.h * 0.2, 0.82);

    // Cabin
    const targetW = view.w < 700 ? view.w * 0.64 : view.w * 0.3;
    const scale = targetW / (CABIN_ROWS[0].length * view.cellW);
    const artW = CABIN_ROWS[0].length * view.cellW * scale;
    const artH = CABIN_ROWS.length * view.cellH * scale;
    const cabinX = view.w * 0.5 - artW / 2;
    const cabinY = view.w < 700 ? view.h * 0.36 : view.h * 0.28;

    const leftWinX = cabinX + 12.5 * view.cellW * scale;
    const rightWinX = cabinX + 24.5 * view.cellW * scale;
    const winY = cabinY + 14.5 * view.cellH * scale;
    glow(leftWinX, winY, artW * 0.34, "rgba(255, 196, 92, 0.17)", 0.85);
    glow(rightWinX, winY, artW * 0.34, "rgba(255, 196, 92, 0.13)", 0.85);
    drawSprite(CABIN_ROWS, CABIN_STYLE, cabinX, cabinY, scale, 1);
    glow(leftWinX, winY, artW * 0.16, "rgba(255, 219, 134, 0.18)", 1);
    glow(rightWinX, winY, artW * 0.16, "rgba(255, 219, 134, 0.15)", 1);

    // Chimney smoke
    const chimneyX = cabinX + 27.5 * view.cellW * scale;
    const chimneyY = cabinY + 2 * view.cellH * scale;
    drawSmoke(time, chimneyX, chimneyY, scale);

    // Foreground trees
    drawPine(view.w * 0.07, view.h * 0.95, view.h * 0.34, 1);
    drawPine(view.w * 0.93, view.h * 0.94, view.h * 0.28, 1);
    drawPine(view.w * 0.87, view.h * 0.88, view.h * 0.17, 0.9);

    // A few faint footprints leaving the doorway.
    ctx.save();
    useText();
    ctx.fillStyle = C.snowDim;
    for (let i = 0; i < 6; i++) {
      const px = cabinX + artW * 0.46 + i * view.cellW * 1.1;
      const py = cabinY + artH * 0.93 + i * view.cellH * 0.55;
      ctx.globalAlpha = 0.22 - i * 0.025;
      ctx.fillText(i % 2 ? "." : "'", px, py);
    }
    ctx.restore();

    drawSnowfall(time, 0.92);

    // A quiet shooting star in the last quarter.
    if (local > 9.4 && local < 10.6) {
      const u = (local - 9.4) / 1.2;
      const sx = view.w * (0.18 + u * 0.22);
      const sy = view.h * (0.14 + u * 0.12);
      ctx.save();
      useText();
      for (let k = 0; k < 7; k++) {
        ctx.globalAlpha = (1 - u) * (1 - k / 7) * 0.55;
        ctx.fillStyle = k === 0 ? C.snow : C.gold;
        ctx.fillText(k === 0 ? "*" : ".", sx - k * view.cellW * 0.9, sy - k * view.cellH * 0.55);
      }
      ctx.restore();
    }
  }

  function drawAurora(time) {
    ctx.save();
    useText();
    ctx.globalCompositeOperation = "lighter";

    const bands = [
      { cx: 0.29, span: 0.26, top: 0.09, amp: 0.05, thick: 0.40, color: C.auroraGreen, edge: "#c7f5d7", phase: 0.2, speed: 0.30, alpha: 0.66 },
      { cx: 0.50, span: 0.30, top: 0.16, amp: 0.07, thick: 0.44, color: C.auroraTeal, edge: "#c6f3f1", phase: 1.9, speed: 0.25, alpha: 0.70 },
      { cx: 0.66, span: 0.20, top: 0.21, amp: 0.05, thick: 0.34, color: C.auroraGreen, edge: "#baf0cf", phase: 3.2, speed: 0.34, alpha: 0.52 },
      { cx: 0.45, span: 0.32, top: 0.35, amp: 0.05, thick: 0.26, color: C.auroraTeal, edge: "#b3edcd", phase: 5.4, speed: 0.22, alpha: 0.32 },
      { cx: 0.74, span: 0.13, top: 0.07, amp: 0.04, thick: 0.26, color: C.auroraGold, edge: "#f3dfae", phase: 4.4, speed: 0.38, alpha: 0.46 }
    ];
    const stepX = view.cellW * 1.15;
    const stepY = view.cellH * 1.1;

    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      const xStart = view.w * (b.cx - b.span);
      const xEnd = view.w * (b.cx + b.span);
      for (let x = xStart; x <= xEnd; x += stepX) {
        const xn = (x / view.w - b.cx) / b.span;
        if (Math.abs(xn) >= 1) continue;
        const colIndex = Math.floor(x / view.cellW);
        const colHash = Math.abs(Math.sin(colIndex * 12.9898 + bi * 78.233) * 43758.5453) % 1;
        const envelope = Math.pow(1 - xn * xn, 0.65) *
          (0.78 + 0.22 * Math.sin(x * 0.012 + time * 0.23 + b.phase));
        if (envelope < 0.025) continue;
        const topY = view.h * (
          b.top +
          b.amp * Math.sin((x / view.w) * 8.5 + time * b.speed + b.phase) +
          b.amp * 0.35 * Math.sin((x / view.w) * 17 - time * b.speed * 0.6 + b.phase * 1.6)
        );
        const thickness = view.h * b.thick *
          (0.38 + 0.62 * Math.pow(0.5 + 0.5 * Math.sin((x / view.w) * 6.2 + b.phase + time * 0.17), 2)) *
          (0.58 + 0.42 * colHash);
        const bottomY = Math.min(topY + thickness, view.h * 0.67);

        // A thin, bright ribbon along the curtain's upper edge.
        if (colHash >= 0.09) {
          const edgeX = x + Math.sin(topY * 0.016 + time * 0.5 + b.phase) * view.cellW * 0.28;
          ctx.globalAlpha = Math.min(envelope * b.alpha * 0.92, 0.9);
          ctx.fillStyle = b.edge;
          ctx.fillText(colHash < 0.45 ? "*" : (colHash < 0.8 ? "+" : "^"), edgeX, topY);
          if (envelope > 0.25) {
            ctx.globalAlpha = Math.min(envelope * b.alpha * 0.48, 0.65);
            ctx.fillStyle = b.color;
            ctx.fillText(colHash < 0.5 ? "|" : ":", edgeX, topY + stepY * 0.95);
          }
        }

        // Loose rays hanging below the bright edge.
        if (colHash < 0.34) continue;
        const rayThickness = thickness * (0.34 + 0.66 * (0.5 + 0.5 * Math.sin(x * 0.031 + time * 0.24 + b.phase)));
        const rayBottom = Math.min(topY + Math.min(rayThickness, thickness), view.h * 0.67);
        let row = 2;
        for (let y = topY + stepY * 2; y <= rayBottom; y += stepY, row++) {
          const depth = (y - topY) / thickness;
          const rowHash = Math.abs(Math.sin(colIndex * 12.9898 + row * 78.233 + bi * 3.1) * 43758.5453) % 1;
          if (rowHash < 0.30) continue;
          const xJitter = x + Math.sin(y * 0.012 + time * 0.45 + b.phase) * view.cellW * 0.5;
          const a = envelope * b.alpha * 0.44 *
            Math.pow(1 - Math.min(1, depth), 1.3) *
            (0.62 + 0.38 * Math.sin(y * 0.03 + time * 0.7 + b.phase));
          if (a < 0.012) continue;
          ctx.globalAlpha = Math.min(a, 0.55);
          ctx.fillStyle = b.color;
          const glyph = depth < 0.34 ? (rowHash < 0.45 ? "|" : ":") : (rowHash < 0.4 ? ":" : ".");
          ctx.fillText(glyph, xJitter, y);
        }
      }
    }
    ctx.restore();
  }

  function drawAuroraScene(time, local) {
    drawStars(time, 0.95);
    const glowUnit = Math.min(view.w, view.h);
    glow(view.w * 0.42, view.h * 0.30, glowUnit * 0.78, "rgba(58, 127, 108, 0.18)", 1);
    glow(view.w * 0.30, view.h * 0.24, glowUnit * 0.50, "rgba(97, 201, 152, 0.11)", 1);
    glow(view.w * 0.61, view.h * 0.34, glowUnit * 0.55, "rgba(90, 186, 199, 0.10)", 1);
    glow(view.w * 0.72, view.h * 0.19, glowUnit * 0.36, "rgba(222, 193, 126, 0.06)", 1);
    drawAurora(time);

    const horizon = view.h * 0.7;
    drawField(horizon, time, 1);
    drawHorizonLine(horizon, time);
    const pines = [
      [0.06, 0.91, 0.18], [0.18, 0.90, 0.14], [0.31, 0.94, 0.25],
      [0.48, 0.91, 0.19], [0.64, 0.95, 0.28], [0.78, 0.90, 0.16],
      [0.91, 0.94, 0.22]
    ];
    for (let i = 0; i < pines.length; i++) {
      const p = pines[i];
      drawPine(p[0] * view.w, p[1] * view.h, p[2] * view.h, 0.95 - (i % 2) * 0.08);
    }

    drawSnowfall(time, 0.76);

    if (local > 7.0 && local < 8.2) {
      const u = (local - 7.0) / 1.2;
      const sx = view.w * (0.74 - u * 0.18);
      const sy = view.h * (0.08 + u * 0.13);
      ctx.save();
      useText();
      for (let k = 0; k < 6; k++) {
        ctx.globalAlpha = (1 - u) * (1 - k / 6) * 0.55;
        ctx.fillStyle = k === 0 ? C.snow : C.gold;
        ctx.fillText(k === 0 ? "*" : ".", sx + k * view.cellW * 0.9, sy - k * view.cellH * 0.4);
      }
      ctx.restore();
    }
  }

  function drawMoonSleighScene(time, local) {
    drawStars(time, 0.8);

    const moonX = view.w * (view.w < 700 ? 0.58 : 0.63);
    const moonY = view.h * (view.w < 700 ? 0.29 : 0.35);
    const radius = Math.min(view.w * 0.25, view.h * 0.185);
    glow(moonX, moonY, radius * 2.7, "rgba(255, 228, 166, 0.15)", 1);
    glow(moonX, moonY, radius * 1.45, "rgba(255, 233, 180, 0.11)", 1);
    drawMoon(moonX, moonY, radius, 1);

    const horizon = view.h * 0.73;
    drawField(horizon, time, 0.9);
    drawHorizonLine(horizon, time);

    // Sleigh crossing.
    const targetW = view.w < 700 ? view.w * 0.58 : Math.min(view.w * 0.28, 370);
    const scale = targetW / (SLEIGH_ROWS[0].length * view.cellW);
    const artW = SLEIGH_ROWS[0].length * view.cellW * scale;
    const artH = SLEIGH_ROWS.length * view.cellH * scale;
    const p = clamp((local - 0.9) / (SCENES[state.scene].duration - 2.0), 0, 1);
    const sx = -artW - 24 + p * (view.w + artW + 78);
    const sy = moonY + radius + artH * 0.2 - artH * 0.5 + Math.sin(time * 1.8) * 3.5;

    // A small halo under the sleigh.
    glow(sx + artW * 0.33, sy + artH * 0.54, artW * 0.3, "rgba(255, 206, 120, 0.10)", 0.9);
    glow(sx + artW * 0.74, sy + artH * 0.54, artW * 0.24, "rgba(255, 220, 164, 0.08)", 0.8);

    // Star trail behind the sleigh.
    ctx.save();
    useText();
    ctx.fillStyle = C.gold;
    for (let k = 1; k <= 22; k++) {
      const f = k / 22;
      const tx = sx - f * (artW * 0.55 + 70 * scale) + Math.sin(time * 1.4 + k * 1.2) * 2.2;
      const ty = sy + artH * 0.56 + Math.sin(time * 1.7 + k * 2.0) * (6 + 9 * f) * scale + (k % 3 - 1) * artH * 0.07;
      ctx.globalAlpha = 0.34 * (1 - f);
      ctx.fillText(k % 3 === 0 ? "*" : (k % 2 === 0 ? "+" : "."), tx, ty);
    }
    ctx.restore();

    drawSprite(SLEIGH_ROWS, SLEIGH_STYLE, sx, sy, scale, 1);

    // Foreground trees and snow.
    drawPine(view.w * 0.055, view.h * 0.97, view.h * 0.28, 1);
    drawPine(view.w * 0.94, view.h * 0.96, view.h * 0.25, 1);
    drawPine(view.w * 0.86, view.h * 0.9, view.h * 0.14, 0.9);
    drawSnowfall(time, 0.6);

    if (local > 0.8 && local < 2.0) {
      const u = (local - 0.8) / 1.2;
      const sx2 = view.w * (0.2 + u * 0.16);
      const sy2 = view.h * (0.12 + u * 0.1);
      ctx.save();
      useText();
      ctx.fillStyle = C.snow;
      for (let k = 0; k < 7; k++) {
        ctx.globalAlpha = (1 - u) * (1 - k / 7) * 0.55;
        ctx.fillText(k === 0 ? "*" : ".", sx2 - k * view.cellW * 0.9, sy2 - k * view.cellH * 0.5);
      }
      ctx.restore();
    }
  }

  window.NightJourney = {
    open,
    close,
    isOpen: () => state.open
  };
})();

(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // Logical 2D game resolution (16:9 HD)
  const GAME_WIDTH = 1280;
  const GAME_HEIGHT = 720;

  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Offscreen canvas for caching the static illuminated manuscript background
  const bgCanvas = document.createElement("canvas");
  const bgCtx = bgCanvas.getContext("2d");

  /**
   * Deterministic pseudo-random generator for consistent paper grain & foxing.
   */
  function createRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /**
   * Draw a medieval corner flourish (interlaced gold & crimson knotwork).
   */
  function drawCornerFlourish(c, x, y, scaleX, scaleY) {
    c.save();
    c.translate(x, y);
    c.scale(scaleX, scaleY);

    // Outer foliate curl
    c.strokeStyle = "#7a231d";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(0, 48);
    c.bezierCurveTo(0, 14, 14, 0, 48, 0);
    c.stroke();

    // Inner gold leaf accent
    c.strokeStyle = "#c9972c";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(8, 36);
    c.bezierCurveTo(8, 16, 16, 8, 36, 8);
    c.stroke();

    // Corner rosette
    c.fillStyle = "#c9972c";
    c.strokeStyle = "#5c1a15";
    c.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(14, 14);
      c.rotate((i * Math.PI) / 2);
      c.beginPath();
      c.ellipse(5, 0, 4.5, 2.2, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.restore();
    }

    c.fillStyle = "#7a231d";
    c.beginPath();
    c.arc(14, 14, 3, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  /**
   * Pre-render the illuminated manuscript parchment background.
   */
  function buildManuscriptBackground() {
    bgCanvas.width = Math.floor(GAME_WIDTH * dpr);
    bgCanvas.height = Math.floor(GAME_HEIGHT * dpr);

    bgCtx.save();
    bgCtx.scale(dpr, dpr);

    const rng = createRng(1453);

    // 1. Base warm parchment gradient
    const baseGrad = bgCtx.createRadialGradient(
      GAME_WIDTH * 0.5,
      GAME_HEIGHT * 0.48,
      80,
      GAME_WIDTH * 0.5,
      GAME_HEIGHT * 0.5,
      GAME_WIDTH * 0.65
    );
    baseGrad.addColorStop(0, "#f5e8c8");
    baseGrad.addColorStop(0.65, "#e6d2a4");
    baseGrad.addColorStop(1, "#c8ab77");
    bgCtx.fillStyle = baseGrad;
    bgCtx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 2. Antique paper fibers & subtle foxing spots
    for (let i = 0; i < 1600; i++) {
      const x = rng() * GAME_WIDTH;
      const y = rng() * GAME_HEIGHT;
      const r = 0.5 + rng() * 1.6;
      const alpha = 0.03 + rng() * 0.05;
      bgCtx.fillStyle = rng() > 0.5 ? `rgba(110, 75, 35, ${alpha})` : `rgba(255, 248, 230, ${alpha})`;
      bgCtx.beginPath();
      bgCtx.arc(x, y, r, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // Subtle age stains / foxing patches
    for (let i = 0; i < 28; i++) {
      const x = rng() * GAME_WIDTH;
      const y = rng() * GAME_HEIGHT;
      const radius = 18 + rng() * 65;
      const stain = bgCtx.createRadialGradient(x, y, 0, x, y, radius);
      stain.addColorStop(0, "rgba(138, 96, 46, 0.07)");
      stain.addColorStop(1, "rgba(138, 96, 46, 0)");
      bgCtx.fillStyle = stain;
      bgCtx.beginPath();
      bgCtx.arc(x, y, radius, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // 3. Aged vignette around the manuscript edges
    const vignette = bgCtx.createRadialGradient(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_HEIGHT * 0.35,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH * 0.62
    );
    vignette.addColorStop(0, "rgba(62, 38, 16, 0)");
    vignette.addColorStop(1, "rgba(62, 38, 16, 0.42)");
    bgCtx.fillStyle = vignette;
    bgCtx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 4. Subtle faint ruled manuscript lines
    bgCtx.strokeStyle = "rgba(122, 86, 48, 0.09)";
    bgCtx.lineWidth = 1;
    for (let y = 88; y <= GAME_HEIGHT - 88; y += 36) {
      bgCtx.beginPath();
      bgCtx.moveTo(72, y);
      bgCtx.lineTo(GAME_WIDTH - 72, y);
      bgCtx.stroke();
    }

    // 5. Decorative double-ruled medieval borders (crimson & gold leaf)
    const outerPad = 24;
    const innerPad = 36;

    // Outer crimson border
    bgCtx.strokeStyle = "#7a231d";
    bgCtx.lineWidth = 3;
    bgCtx.strokeRect(outerPad, outerPad, GAME_WIDTH - outerPad * 2, GAME_HEIGHT - outerPad * 2);

    // Inner gold-leaf border
    bgCtx.strokeStyle = "#c9972c";
    bgCtx.lineWidth = 1.8;
    bgCtx.strokeRect(innerPad, innerPad, GAME_WIDTH - innerPad * 2, GAME_HEIGHT - innerPad * 2);

    // Fine inner ink rule
    bgCtx.strokeStyle = "rgba(58, 38, 20, 0.55)";
    bgCtx.lineWidth = 1;
    bgCtx.strokeRect(innerPad + 6, innerPad + 6, GAME_WIDTH - (innerPad + 6) * 2, GAME_HEIGHT - (innerPad + 6) * 2);

    // 6. Medieval corner flourishes
    drawCornerFlourish(bgCtx, innerPad + 6, innerPad + 6, 1, 1);
    drawCornerFlourish(bgCtx, GAME_WIDTH - (innerPad + 6), innerPad + 6, -1, 1);
    drawCornerFlourish(bgCtx, innerPad + 6, GAME_HEIGHT - (innerPad + 6), 1, -1);
    drawCornerFlourish(bgCtx, GAME_WIDTH - (innerPad + 6), GAME_HEIGHT - (innerPad + 6), -1, -1);

    // 7. Subtle celestial / horological watermark in center
    bgCtx.save();
    bgCtx.translate(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    bgCtx.strokeStyle = "rgba(122, 86, 48, 0.14)";
    bgCtx.lineWidth = 1.2;
    bgCtx.beginPath();
    bgCtx.arc(0, 0, 170, 0, Math.PI * 2);
    bgCtx.stroke();
    bgCtx.beginPath();
    bgCtx.arc(0, 0, 152, 0, Math.PI * 2);
    bgCtx.stroke();

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      bgCtx.beginPath();
      bgCtx.moveTo(Math.cos(angle) * 152, Math.sin(angle) * 152);
      bgCtx.lineTo(Math.cos(angle) * 170, Math.sin(angle) * 170);
      bgCtx.stroke();
    }
    bgCtx.restore();

    bgCtx.restore();
  }

  /**
   * Resize the canvas display size to fit the viewport while preserving
   * the 16:9 aspect ratio, and scale the backing store by devicePixelRatio.
   */
  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const targetAspect = GAME_WIDTH / GAME_HEIGHT;
    const viewportAspect = vw / vh;

    let displayWidth;
    let displayHeight;

    if (viewportAspect > targetAspect) {
      displayHeight = vh;
      displayWidth = vh * targetAspect;
    } else {
      displayWidth = vw;
      displayHeight = vw / targetAspect;
    }

    canvas.style.width = `${Math.floor(displayWidth)}px`;
    canvas.style.height = `${Math.floor(displayHeight)}px`;

    canvas.width = Math.floor(GAME_WIDTH * dpr);
    canvas.height = Math.floor(GAME_HEIGHT * dpr);

    buildManuscriptBackground();
  }

  let lastTime = 0;

  function update(dt) {
    // Game state updates will go here
  }

  function render() {
    ctx.save();
    ctx.scale(dpr, dpr);

    // Draw cached illuminated manuscript parchment background
    ctx.drawImage(bgCanvas, 0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Manuscript header title
    ctx.fillStyle = "#4a1c16";
    ctx.font = "700 30px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CHRONICLE CHRONOGRAPH", GAME_WIDTH / 2, 74);

    ctx.restore();
  }

  function gameLoop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  requestAnimationFrame((ts) => {
    lastTime = ts;
    requestAnimationFrame(gameLoop);
  });
})();

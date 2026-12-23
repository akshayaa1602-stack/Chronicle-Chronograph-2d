(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // Logical 2D game resolution (16:9 HD)
  const GAME_WIDTH = 1280;
  const GAME_HEIGHT = 720;

  let dpr = Math.min(window.devicePixelRatio || 1, 2);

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
  }

  let lastTime = 0;

  function update(dt) {
    // Game state updates will go here
  }

  function render() {
    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear logical frame
    ctx.fillStyle = "#0e131d";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle reference grid & title
    ctx.strokeStyle = "rgba(212, 175, 55, 0.08)";
    ctx.lineWidth = 1;
    const gridSize = 64;
    for (let x = 0; x <= GAME_WIDTH; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GAME_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= GAME_HEIGHT; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(GAME_WIDTH, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#d4af37";
    ctx.font = "600 28px Inter, Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CHRONICLE CHRONOGRAPH", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 14);

    ctx.fillStyle = "#8f9bb3";
    ctx.font = "400 16px Inter, Segoe UI, sans-serif";
    ctx.fillText(`${GAME_WIDTH} × ${GAME_HEIGHT} · Ready`, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20);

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

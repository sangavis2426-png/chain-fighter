(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const CONFIG = {
    logicalWidth: 1280,
    logicalHeight: 720,
    groundHeight: 110,
  };

  const STATE = {
    width: CONFIG.logicalWidth,
    height: CONFIG.logicalHeight,
    dpr: 1,
    lastTime: 0,
    elapsed: 0,
  };

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Backing store matches rendered size × DPR for crisp graphics
    const displayWidth = Math.max(1, Math.round(rect.width * dpr));
    const displayHeight = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth;
      canvas.height = displayHeight;
    }

    STATE.dpr = dpr;

    // Map drawing coordinates to the fixed 1280x720 logical game space
    const scaleX = displayWidth / CONFIG.logicalWidth;
    const scaleY = displayHeight / CONFIG.logicalHeight;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  }

  function update(dt) {
    STATE.elapsed += dt;
  }

  function render() {
    ctx.clearRect(0, 0, STATE.width, STATE.height);

    // Arena background
    ctx.fillStyle = "#161a22";
    ctx.fillRect(0, 0, STATE.width, STATE.height);

    // Subtle ground line placeholder
    const groundY = STATE.height - CONFIG.groundHeight;
    ctx.fillStyle = "#222834";
    ctx.fillRect(0, groundY, STATE.width, CONFIG.groundHeight);

    ctx.strokeStyle = "#3b4456";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(STATE.width, groundY);
    ctx.stroke();

    // Setup status text
    ctx.fillStyle = "#e6e9ef";
    ctx.font = "600 36px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHAIN FIGHTER", STATE.width / 2, STATE.height / 2 - 20);

    ctx.fillStyle = "#94a0b8";
    ctx.font = "400 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `Logical Resolution: ${CONFIG.logicalWidth} × ${CONFIG.logicalHeight} (Responsive 16:9)`,
      STATE.width / 2,
      STATE.height / 2 + 22
    );
  }

  function gameLoop(timestamp) {
    const dt = STATE.lastTime ? Math.min((timestamp - STATE.lastTime) / 1000, 0.05) : 0;
    STATE.lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function init() {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    render();
    requestAnimationFrame(gameLoop);
  }

  init();
})();

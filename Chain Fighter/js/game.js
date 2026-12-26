(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const STATE = {
    width: canvas.width,
    height: canvas.height,
    lastTime: 0,
    elapsed: 0,
  };

  function update(dt) {
    STATE.elapsed += dt;
  }

  function render() {
    ctx.clearRect(0, 0, STATE.width, STATE.height);

    // Arena background
    ctx.fillStyle = "#161a22";
    ctx.fillRect(0, 0, STATE.width, STATE.height);

    // Subtle ground line placeholder
    const groundY = STATE.height - 80;
    ctx.fillStyle = "#222834";
    ctx.fillRect(0, groundY, STATE.width, STATE.height - groundY);

    ctx.strokeStyle = "#3b4456";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(STATE.width, groundY);
    ctx.stroke();

    // Setup status text
    ctx.fillStyle = "#e6e9ef";
    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHAIN FIGHTER", STATE.width / 2, STATE.height / 2 - 16);

    ctx.fillStyle = "#94a0b8";
    ctx.font = "400 16px system-ui, -apple-system, sans-serif";
    ctx.fillText("Phase 1 Setup Complete — Ready for Phase 2", STATE.width / 2, STATE.height / 2 + 18);
  }

  function gameLoop(timestamp) {
    const dt = STATE.lastTime ? Math.min((timestamp - STATE.lastTime) / 1000, 0.05) : 0;
    STATE.lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function init() {
    render();
    requestAnimationFrame(gameLoop);
  }

  init();
})();

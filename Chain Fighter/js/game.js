(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const CONFIG = {
    logicalWidth: 1280,
    logicalHeight: 720,
    groundHeight: 110,
    arenaLeft: 54,
    arenaRight: 1280 - 54,
  };

  const GROUND_Y = CONFIG.logicalHeight - CONFIG.groundHeight;

  const STATE = {
    width: CONFIG.logicalWidth,
    height: CONFIG.logicalHeight,
    dpr: 1,
    lastTime: 0,
    elapsed: 0,
  };

  const player = {
    x: 260,
    y: GROUND_Y - 120,
    width: 56,
    height: 120,
    vx: 0,
    vy: 0,
    speed: 360,
    jumpForce: 680,
    facing: 1, // 1 = right, -1 = left
    onGround: true,
    health: 100,
    maxHealth: 100,
    color: "#38bdf8",
    accentColor: "#f59e0b",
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

  const keys = {
    left: false,
    right: false,
  };

  function handleKeyChange(event, isPressed) {
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") {
      keys.left = isPressed;
      event.preventDefault();
    } else if (key === "arrowright" || key === "d") {
      keys.right = isPressed;
      event.preventDefault();
    }
  }

  function update(dt) {
    STATE.elapsed += dt;

    // Horizontal movement
    let moveDir = 0;
    if (keys.left) moveDir -= 1;
    if (keys.right) moveDir += 1;

    player.vx = moveDir * player.speed;
    player.x += player.vx * dt;

    if (moveDir !== 0) {
      player.facing = moveDir;
    }

    // Clamp player within arena boundaries
    const maxX = CONFIG.arenaRight - player.width;
    if (player.x < CONFIG.arenaLeft) player.x = CONFIG.arenaLeft;
    if (player.x > maxX) player.x = maxX;
  }

  function drawBackground(groundY) {
    // Sky / interior atmosphere gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, "#0e121a");
    skyGrad.addColorStop(0.5, "#19202e");
    skyGrad.addColorStop(1, "#2a2632");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, STATE.width, groundY);

    // Subtle warm horizon glow
    const horizonGlow = ctx.createRadialGradient(
      STATE.width / 2,
      groundY - 40,
      40,
      STATE.width / 2,
      groundY - 40,
      540
    );
    horizonGlow.addColorStop(0, "rgba(255, 148, 66, 0.16)");
    horizonGlow.addColorStop(0.6, "rgba(255, 108, 48, 0.06)");
    horizonGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = horizonGlow;
    ctx.fillRect(0, 0, STATE.width, groundY);

    // Distant silhouette skyline / foundry arches
    ctx.fillStyle = "#121620";
    const structures = [
      { x: 0, w: 120, h: 250 },
      { x: 140, w: 80, h: 310 },
      { x: 250, w: 150, h: 190 },
      { x: 430, w: 110, h: 260 },
      { x: 580, w: 130, h: 220 },
      { x: 740, w: 100, h: 290 },
      { x: 870, w: 145, h: 200 },
      { x: 1040, w: 95, h: 320 },
      { x: 1160, w: 120, h: 240 },
    ];
    for (const s of structures) {
      ctx.fillRect(s.x, groundY - s.h, s.w, s.h);
    }

    // Distant glowing window slits
    ctx.fillStyle = "rgba(255, 178, 92, 0.25)";
    for (let i = 0; i < 6; i++) {
      const wx = 162 + i * 190;
      ctx.fillRect(wx, groundY - 210, 10, 26);
      ctx.fillRect(wx + 22, groundY - 210, 10, 26);
    }
  }

  function drawHangingChain(anchorX, length, linkSize, phaseOffset) {
    const sway = Math.sin(STATE.elapsed * 0.9 + phaseOffset) * 8;
    const links = Math.floor(length / linkSize);

    ctx.save();
    for (let i = 0; i < links; i++) {
      const t = i / links;
      const x = anchorX + sway * t * t;
      const y = i * linkSize;
      const isVertical = i % 2 === 0;

      ctx.strokeStyle = i % 2 === 0 ? "#4a5366" : "#373f4f";
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (isVertical) {
        ctx.ellipse(x, y + linkSize / 2, 4, linkSize * 0.55, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(x, y + linkSize / 2, 6, linkSize * 0.35, 0, 0, Math.PI * 2);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLantern(x, y, phaseOffset) {
    const flicker = 0.85 + Math.sin(STATE.elapsed * 5.2 + phaseOffset) * 0.1;

    // Warm radial glow
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 95 * flicker);
    glow.addColorStop(0, "rgba(255, 190, 92, 0.45)");
    glow.addColorStop(0.5, "rgba(255, 128, 48, 0.12)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 95 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Lantern bracket & housing
    ctx.fillStyle = "#2b3240";
    ctx.fillRect(x - 10, y - 14, 20, 4);
    ctx.fillRect(x - 8, y + 10, 16, 4);

    // Inner flame core
    ctx.fillStyle = "#ffd180";
    ctx.fillRect(x - 6, y - 10, 12, 20);
  }

  function drawMidground(groundY) {
    // Overhead steel beam
    ctx.fillStyle = "#1c222e";
    ctx.fillRect(0, 0, STATE.width, 28);
    ctx.fillStyle = "#31394a";
    ctx.fillRect(0, 24, STATE.width, 4);

    // Hanging swaying chains
    drawHangingChain(190, 195, 16, 0.0);
    drawHangingChain(310, 135, 15, 1.4);
    drawHangingChain(640, 120, 14, 2.2);
    drawHangingChain(970, 145, 15, 0.8);
    drawHangingChain(1090, 205, 16, 3.1);

    // Side arena steel pillars
    const pillarPositions = [70, STATE.width - 110];
    for (const px of pillarPositions) {
      ctx.fillStyle = "#232a38";
      ctx.fillRect(px, 28, 40, groundY - 28);
      ctx.fillStyle = "#364054";
      ctx.fillRect(px + 4, 28, 6, groundY - 28);
      ctx.fillStyle = "#181d27";
      ctx.fillRect(px + 30, 28, 10, groundY - 28);

      // Pillar rivets
      ctx.fillStyle = "#4b566e";
      for (let ry = 60; ry < groundY - 20; ry += 64) {
        ctx.beginPath();
        ctx.arc(px + 12, ry, 2.5, 0, Math.PI * 2);
        ctx.arc(px + 28, ry, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Side lanterns
    drawLantern(128, groundY - 260, 0.3);
    drawLantern(STATE.width - 128, groundY - 260, 2.5);
  }

  function drawGround(groundY) {
    // Base floor body
    const floorGrad = ctx.createLinearGradient(0, groundY, 0, STATE.height);
    floorGrad.addColorStop(0, "#353c4d");
    floorGrad.addColorStop(0.18, "#252b38");
    floorGrad.addColorStop(1, "#141820");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, groundY, STATE.width, CONFIG.groundHeight);

    // Top fighting surface bevel
    ctx.fillStyle = "#525c73";
    ctx.fillRect(0, groundY, STATE.width, 6);
    ctx.fillStyle = "#77839e";
    ctx.fillRect(0, groundY, STATE.width, 2);

    // Concrete slab dividers
    ctx.strokeStyle = "#1a1f29";
    ctx.lineWidth = 2;
    const slabWidth = 80;
    for (let x = slabWidth; x < STATE.width; x += slabWidth) {
      ctx.beginPath();
      ctx.moveTo(x, groundY + 6);
      ctx.lineTo(x, STATE.height);
      ctx.stroke();
    }

    // Horizontal trim line
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.beginPath();
    ctx.moveTo(0, groundY + 34);
    ctx.lineTo(STATE.width, groundY + 34);
    ctx.stroke();

    // Center arena marker
    const centerX = STATE.width / 2;
    ctx.fillStyle = "rgba(255, 168, 76, 0.55)";
    ctx.fillRect(centerX - 36, groundY + 1, 72, 4);
  }

  function drawArenaBounds(groundY) {
    // Left and right corner posts
    const posts = [38, STATE.width - 54];
    for (const x of posts) {
      ctx.fillStyle = "#2b3342";
      ctx.fillRect(x, groundY - 96, 16, 96);
      ctx.fillStyle = "#c9823c";
      ctx.fillRect(x - 2, groundY - 102, 20, 8);
    }

    // Subtle chain rope suggestion along left/right foreground edges
    ctx.strokeStyle = "#4f596e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 76);
    ctx.lineTo(38, groundY - 70);
    ctx.moveTo(STATE.width - 38, groundY - 70);
    ctx.lineTo(STATE.width, groundY - 76);
    ctx.stroke();
  }

  function drawPlayer(p) {
    const isMoving = Math.abs(p.vx) > 0;
    const walkCycle = isMoving ? Math.sin(STATE.elapsed * 12) : 0;
    const breathe = isMoving ? Math.abs(walkCycle) * 3 : Math.sin(STATE.elapsed * 3.5) * 2.5;
    const legSwing = walkCycle * 10;
    const armSwing = -walkCycle * 8;
    const centerX = p.x + p.width / 2;
    const footY = p.y + p.height;

    ctx.save();

    // Ground contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.beginPath();
    ctx.ellipse(centerX, GROUND_Y + 4, p.width * 0.62, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flip horizontally based on facing direction
    ctx.translate(centerX, footY);
    ctx.scale(p.facing, 1);

    // Back leg
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-16 - legSwing * 0.6, -42, 14, 42);
    // Front leg
    ctx.fillStyle = "#334155";
    ctx.fillRect(4 + legSwing * 0.6, -42, 15, 42);
    // Boots
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-18 - legSwing * 0.6, -10, 18, 10);
    ctx.fillRect(4 + legSwing * 0.6, -10, 20, 10);

    // Torso / jacket
    ctx.fillStyle = p.color;
    ctx.fillRect(-18, -88 + breathe, 36, 48);
    // Chest strap / chain accent
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, -86 + breathe);
    ctx.lineTo(16, -44 + breathe);
    ctx.stroke();

    // Belt
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-19, -46 + breathe * 0.4, 38, 7);
    ctx.fillStyle = p.accentColor;
    ctx.fillRect(-5, -46 + breathe * 0.4, 10, 7);

    // Back arm
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(-26 + armSwing * 0.5, -82 + breathe, 10, 34);
    ctx.fillStyle = "#94a3b8"; // metallic gauntlet
    ctx.fillRect(-27 + armSwing * 0.5, -54 + breathe, 12, 10);

    // Front arm with coiled chain cuff
    ctx.fillStyle = "#7dd3fc";
    ctx.fillRect(16 - armSwing * 0.5, -82 + breathe, 11, 32);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(15 - armSwing * 0.5, -56 + breathe, 13, 12);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.strokeRect(15 - armSwing * 0.5, -56 + breathe, 13, 12);

    // Head
    ctx.fillStyle = "#f1c27d";
    ctx.fillRect(-12, -114 + breathe, 24, 24);
    // Eye
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(3, -106 + breathe, 5, 4);

    // Hair / headband
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-13, -118 + breathe, 26, 8);
    ctx.fillStyle = p.accentColor;
    ctx.fillRect(-13, -112 + breathe, 26, 5);
    // Headband tail waving slightly
    ctx.fillStyle = p.accentColor;
    const tailWave = Math.sin(STATE.elapsed * 5) * 3;
    ctx.beginPath();
    ctx.moveTo(-13, -110 + breathe);
    ctx.lineTo(-27, -104 + breathe + tailWave);
    ctx.lineTo(-24, -99 + breathe + tailWave);
    ctx.lineTo(-13, -106 + breathe);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function render() {
    const groundY = GROUND_Y;
    ctx.clearRect(0, 0, STATE.width, STATE.height);

    drawBackground(groundY);
    drawMidground(groundY);
    drawGround(groundY);
    drawArenaBounds(groundY);
    drawPlayer(player);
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
    window.addEventListener("keydown", (e) => handleKeyChange(e, true));
    window.addEventListener("keyup", (e) => handleKeyChange(e, false));
    render();
    requestAnimationFrame(gameLoop);
  }

  init();
})();

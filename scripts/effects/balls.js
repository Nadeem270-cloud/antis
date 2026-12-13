(function (App) {
  const { dom, state, utils, effects, audio, ui } = App;

  const BALL_THEMES = [
    { color: '#00e5ff', core: '#e6ffff', rim: '#7ef6ff', label: 'Arc Sphere' },
    { color: '#ff2a3c', core: '#ffe6ea', rim: '#ff8590', label: 'Repulsor Core' },
    { color: '#ffd166', core: '#fff9e6', rim: '#ffe699', label: 'Stark Orb' },
  ];

  function initBalls() {
    if (!state.W || !state.H) return;
    const radius = Math.max(28, Math.min(40, Math.round(state.W * 0.026)));
    const positions = [
      { x: state.W * 0.28, y: state.H * 0.34, vx: 1.4, vy: -0.9 },
      { x: state.W * 0.50, y: state.H * 0.28, vx: -1.1, vy: 1.2 },
      { x: state.W * 0.72, y: state.H * 0.36, vx: 0.9, vy: 1.1 },
    ];

    state.balls = positions.map((pos, idx) => {
      const theme = BALL_THEMES[idx % BALL_THEMES.length];
      return {
        id: idx,
        x: pos.x,
        y: pos.y,
        vx: pos.vx,
        vy: pos.vy,
        radius,
        color: theme.color,
        core: theme.core,
        rim: theme.rim,
        label: theme.label,
        grabbedBy: null,
        trail: [],
        pulse: idx * 2.1,
      };
    });
  }

  function releaseBallWithThrow(ball, handIndex) {
    const history = state.pinchHistory[handIndex] || [];
    let tvx = 0;
    let tvy = 0;

    if (history.length >= 2) {
      const newest = history[history.length - 1];
      // Look back ~60-110ms for a smooth, responsive throw vector
      let oldest = history[0];
      for (let i = history.length - 2; i >= 0; i--) {
        if (newest.t - history[i].t >= 45) {
          oldest = history[i];
          break;
        }
      }
      const dtMs = Math.max(16, newest.t - oldest.t);
      const frameScale = (16.67 / dtMs) * 1.35;
      tvx = (newest.x - oldest.x) * frameScale;
      tvy = (newest.y - oldest.y) * frameScale;

      const maxSpeed = 42;
      const speed = Math.hypot(tvx, tvy);
      if (speed > maxSpeed) {
        tvx = (tvx / speed) * maxSpeed;
        tvy = (tvy / speed) * maxSpeed;
      }
    }

    ball.grabbedBy = null;
    ball.vx = tvx;
    ball.vy = tvy;

    const throwSpeed = Math.hypot(tvx, tvy);
    if (throwSpeed > 3.5) {
      effects.spawnRipple(ball.x, ball.y, ball.color);
      effects.spawnParticles(ball.x, ball.y, ball.color, 18);
      audio.playZap(760);
      ui.showToast('🚀 Repulsor Throw!', ball.color);
      ui.setGesture('🚀 Ball thrown!', true);
    } else {
      ball.vx *= 0.4;
      ball.vy *= 0.4;
      ui.setGesture('Ball released', false);
    }
  }

  function handleBallInteractions() {
    if (!state.balls.length) initBalls();
    const now = performance.now();
    const grabThreshold = 0.062;
    const releaseThreshold = 0.082;
    let anyGrabbed = false;
    let grabbedJustNow = false;

    // Release balls held by hands that disappeared
    state.balls.forEach(ball => {
      if (ball.grabbedBy !== null && ball.grabbedBy >= state.hands.length) {
        releaseBallWithThrow(ball, ball.grabbedBy);
      }
    });

    state.hands.forEach((hand, hi) => {
      const thumb = hand[4];
      const index = hand[8];
      const d = utils.ndist(thumb, index);
      const mid = utils.lm({ x: (thumb.x + index.x) / 2, y: (thumb.y + index.y) / 2 });

      // Record pinch midpoint history for velocity calculation on throw
      if (!state.pinchHistory[hi]) state.pinchHistory[hi] = [];
      state.pinchHistory[hi].push({ x: mid.x, y: mid.y, t: now });
      while (state.pinchHistory[hi].length > 1 && now - state.pinchHistory[hi][0].t > 130) {
        state.pinchHistory[hi].shift();
      }

      const heldBall = state.balls.find(b => b.grabbedBy === hi);

      if (heldBall) {
        if (d < releaseThreshold) {
          // Carry ball smoothly with pinch point
          heldBall.x += (mid.x - heldBall.x) * 0.72;
          heldBall.y += (mid.y - heldBall.y) * 0.72;
          heldBall.vx = 0;
          heldBall.vy = 0;
          heldBall.trail.push({ x: heldBall.x, y: heldBall.y });
          if (heldBall.trail.length > 10) heldBall.trail.shift();
          anyGrabbed = true;
          ui.setGesture(`✊ Holding ${heldBall.label} — move & release to throw`, true);
        } else {
          releaseBallWithThrow(heldBall, hi);
        }
        return;
      }

      // Try grabbing an ungrabbed ball if pinching
      if (d < grabThreshold && !state.pinchWas[hi]) {
        let closest = null;
        let bestDist = Infinity;
        state.balls.forEach(ball => {
          if (ball.grabbedBy !== null) return;
          const distToBall = utils.dist(mid, ball);
          if (distToBall <= ball.radius + 54 && distToBall < bestDist) {
            bestDist = distToBall;
            closest = ball;
          }
        });

        if (closest) {
          closest.grabbedBy = hi;
          closest.vx = 0;
          closest.vy = 0;
          closest.trail = [];
          anyGrabbed = true;
          grabbedJustNow = true;
          audio.playPop(740);
          effects.spawnParticles(closest.x, closest.y, closest.color, 10);
          ui.showToast('✊ Grabbed!', closest.color);
          ui.setGesture(`✊ Holding ${closest.label} — move & release to throw`, true);
        }
      }
    });

    // Clear stale history for absent hands
    for (let hi = state.hands.length; hi < 2; hi++) {
      state.pinchHistory[hi] = [];
    }

    return { anyGrabbed, grabbedJustNow };
  }

  function updateBalls() {
    if (!state.balls.length) initBalls();
    const { W, H, balls, time } = state;

    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (b.grabbedBy !== null) continue;

      b.x += b.vx;
      b.y += b.vy;

      // Gentle zero-G hover drift + air drag
      b.vx *= 0.991;
      b.vy *= 0.991;
      b.y += Math.sin(time * 2.2 + b.pulse) * 0.22;

      // Keep subtle ambient motion so balls never feel frozen
      const speed = Math.hypot(b.vx, b.vy);
      if (speed < 0.35) {
        b.vx += Math.cos(time + b.pulse) * 0.03;
        b.vy += Math.sin(time * 1.3 + b.pulse) * 0.03;
      }

      // Trail for fast throws
      if (speed > 3.2) {
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 14) b.trail.shift();
      } else if (b.trail.length > 0) {
        b.trail.shift();
      }

      // Wall bounce
      let bounced = false;
      if (b.x - b.radius < 0) {
        b.x = b.radius;
        b.vx = Math.abs(b.vx) * 0.84;
        bounced = true;
      } else if (b.x + b.radius > W) {
        b.x = W - b.radius;
        b.vx = -Math.abs(b.vx) * 0.84;
        bounced = true;
      }

      if (b.y - b.radius < 0) {
        b.y = b.radius;
        b.vy = Math.abs(b.vy) * 0.84;
        bounced = true;
      } else if (b.y + b.radius > H) {
        b.y = H - b.radius;
        b.vy = -Math.abs(b.vy) * 0.84;
        bounced = true;
      }

      if (bounced && speed > 4.5) {
        effects.spawnParticles(b.x, b.y, b.color, 8);
        audio.playPop(320 + Math.min(400, speed * 14));
      }
    }

    // Ball-to-ball elastic collisions
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i];
        const b = balls[j];
        if (a.grabbedBy !== null || b.grabbedBy !== null) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const minD = a.radius + b.radius;

        if (d > 0 && d < minD) {
          const nx = dx / d;
          const ny = dy / d;
          const overlap = (minD - d) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const dot = dvx * nx + dvy * ny;
          if (dot > 0) {
            a.vx -= dot * nx * 0.92;
            a.vy -= dot * ny * 0.92;
            b.vx += dot * nx * 0.92;
            b.vy += dot * ny * 0.92;

            if (dot > 3) {
              const cx = (a.x + b.x) / 2;
              const cy = (a.y + b.y) / 2;
              effects.spawnParticles(cx, cy, '#ffd166', 10);
              audio.playPop(540);
            }
          }
        }
      }
    }
  }

  function drawBalls() {
    const { fxCtx } = dom;
    const { balls, hands, time } = state;

    balls.forEach(b => {
      // Draw motion trail
      if (b.trail.length > 1) {
        fxCtx.save();
        for (let i = 0; i < b.trail.length; i++) {
          const t = b.trail[i];
          const frac = (i + 1) / b.trail.length;
          fxCtx.beginPath();
          fxCtx.arc(t.x, t.y, b.radius * frac * 0.65, 0, Math.PI * 2);
          fxCtx.fillStyle = b.color;
          fxCtx.globalAlpha = frac * 0.28;
          fxCtx.fill();
        }
        fxCtx.restore();
      }

      // Check if a hand pinch is hovering close to this ball
      let hovered = false;
      if (b.grabbedBy === null) {
        for (let hi = 0; hi < hands.length; hi++) {
          const mid = utils.lm({
            x: (hands[hi][4].x + hands[hi][8].x) / 2,
            y: (hands[hi][4].y + hands[hi][8].y) / 2,
          });
          if (utils.dist(mid, b) <= b.radius + 54) {
            hovered = true;
            break;
          }
        }
      }

      fxCtx.save();
      fxCtx.globalCompositeOperation = 'source-over';
      fxCtx.translate(b.x, b.y);

      const pulseR = b.radius * (1 + Math.sin(time * 4 + b.pulse) * 0.04);

      // Outer Stark glow
      fxCtx.shadowBlur = b.grabbedBy !== null ? 36 : 24;
      fxCtx.shadowColor = b.color;

      const grad = fxCtx.createRadialGradient(-pulseR * 0.25, -pulseR * 0.25, pulseR * 0.1, 0, 0, pulseR);
      grad.addColorStop(0, b.core);
      grad.addColorStop(0.45, b.color);
      grad.addColorStop(1, 'rgba(10, 8, 16, 0.85)');

      fxCtx.beginPath();
      fxCtx.arc(0, 0, pulseR, 0, Math.PI * 2);
      fxCtx.fillStyle = grad;
      fxCtx.fill();

      // Arc-reactor rim
      fxCtx.lineWidth = 2.2;
      fxCtx.strokeStyle = b.rim;
      fxCtx.stroke();

      // Inner spinning Stark ring
      fxCtx.save();
      fxCtx.rotate(time * (b.grabbedBy !== null ? 3.5 : 1.2) + b.pulse);
      fxCtx.beginPath();
      fxCtx.arc(0, 0, pulseR * 0.62, 0, Math.PI * 1.3);
      fxCtx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      fxCtx.lineWidth = 1.6;
      fxCtx.shadowBlur = 0;
      fxCtx.stroke();
      fxCtx.restore();

      // Targeting reticle when hovered or grabbed
      if (hovered || b.grabbedBy !== null) {
        const retR = pulseR + (b.grabbedBy !== null ? 12 : 8);
        fxCtx.save();
        fxCtx.rotate(-time * 1.8);
        fxCtx.setLineDash([8, 6]);
        fxCtx.beginPath();
        fxCtx.arc(0, 0, retR, 0, Math.PI * 2);
        fxCtx.strokeStyle = b.grabbedBy !== null ? '#ffd166' : '#ffffff';
        fxCtx.lineWidth = 1.8;
        fxCtx.globalAlpha = 0.85;
        fxCtx.stroke();
        fxCtx.restore();
      }

      fxCtx.restore();
    });
  }

  App.effects = App.effects || {};
  App.effects.initBalls = initBalls;
  App.effects.updateBalls = updateBalls;
  App.effects.handleBallInteractions = handleBallInteractions;
  App.effects.drawBalls = drawBalls;
})(window.HandyAI = window.HandyAI || {});

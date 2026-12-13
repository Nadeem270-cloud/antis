(function (App) {
  const { dom, state } = App;

  function spawnParticles(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd   = Math.random() * 6 + 2;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 1,
        size: Math.random() * 4 + 1.5,
        color,
      });
    }
  }

  function spawnRipple(x, y, color) {
    state.ripples.push({ x, y, r: 0, maxR: 160 + Math.random() * 80, life: 1, color });
  }

  function drawFX() {
    const { fxCtx } = dom;
    const { W, H, particles, ripples, hands, mode } = state;

    fxCtx.globalCompositeOperation = 'destination-out';
    fxCtx.fillStyle = 'rgba(0,0,0,0.18)';
    fxCtx.fillRect(0, 0, W, H);
    fxCtx.globalCompositeOperation = 'screen';

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x  += p.vx;
      p.y  += p.vy;
      p.vy += 0.15;
      p.life -= 0.022;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      fxCtx.fillStyle = p.color;
      fxCtx.globalAlpha = p.life;
      fxCtx.fill();
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.r   += (r.maxR - r.r) * 0.12;
      r.life -= 0.025;
      if (r.life <= 0) {
        ripples.splice(i, 1);
        continue;
      }
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      fxCtx.strokeStyle = r.color;
      fxCtx.lineWidth   = 3.5 * r.life;
      fxCtx.globalAlpha = r.life * 0.8;
      fxCtx.stroke();

      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, r.r * 0.55, 0, Math.PI * 2);
      fxCtx.globalAlpha = r.life * 0.35;
      fxCtx.stroke();
    }

    fxCtx.globalAlpha = 1;
    fxCtx.globalCompositeOperation = 'source-over';

    if (mode === 'play' && App.effects.updateBalls && App.effects.drawBalls) {
      App.effects.updateBalls();
      App.effects.drawBalls();
    }

    if (!hands.length) return;
    if (mode === 'play' && App.modes && App.modes.play) {
      App.modes.play.drawPlayMode();
    }
  }

  App.effects = App.effects || {};
  App.effects.spawnParticles = spawnParticles;
  App.effects.spawnRipple = spawnRipple;
  App.effects.drawFX = drawFX;
})(window.HandyAI = window.HandyAI || {});

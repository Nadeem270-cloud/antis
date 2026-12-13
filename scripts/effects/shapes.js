(function (App) {
  const { dom, state } = App;

  // Uses the standard parametric heart: x=16sin^3(t), y=13cos(t)-5cos(2t)-2cos(3t)-cos(4t)
  function drawHeart(x, y, size) {
    const { fxCtx } = dom;
    fxCtx.save();
    fxCtx.globalCompositeOperation = 'source-over';
    fxCtx.translate(x, y);
    fxCtx.globalAlpha = 1;

    const scale = (size / 17) * (1 + Math.sin(state.time * 5) * 0.05);
    const steps = 120;

    fxCtx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t  = (i / steps) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const px = hx * scale * size * 0.058;
      const py = hy * scale * size * 0.058;
      i === 0 ? fxCtx.moveTo(px, py) : fxCtx.lineTo(px, py);
    }
    fxCtx.closePath();

    const g = fxCtx.createRadialGradient(0, -size * 0.15, 0, 0, size * 0.1, size * 1.1);
    g.addColorStop(0,   '#ff9de0');
    g.addColorStop(0.4, '#ff3399');
    g.addColorStop(1,   '#99003d');
    fxCtx.fillStyle = g;
    fxCtx.shadowBlur = 55;
    fxCtx.shadowColor = '#ff3399';
    fxCtx.fill();

    fxCtx.strokeStyle = 'rgba(255,180,220,0.9)';
    fxCtx.lineWidth = 2.5;
    fxCtx.shadowBlur = 25;
    fxCtx.shadowColor = '#ff6bca';
    fxCtx.stroke();

    // Inner highlight shimmer
    fxCtx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t  = (i / steps) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const px = hx * scale * size * 0.058;
      const py = hy * scale * size * 0.058;
      i === 0 ? fxCtx.moveTo(px, py) : fxCtx.lineTo(px, py);
    }
    fxCtx.closePath();
    fxCtx.clip();
    const shine = fxCtx.createRadialGradient(-size * 0.2, -size * 0.3, 0, -size * 0.1, -size * 0.1, size * 0.55);
    shine.addColorStop(0,   'rgba(255,255,255,0.38)');
    shine.addColorStop(0.6, 'rgba(255,255,255,0.06)');
    shine.addColorStop(1,   'rgba(255,255,255,0)');
    fxCtx.fillStyle = shine;
    fxCtx.shadowBlur = 0;
    fxCtx.fill();

    fxCtx.restore();
  }

  function drawPeace(x, y, size, color) {
    const { fxCtx } = dom;
    fxCtx.save();
    fxCtx.globalCompositeOperation = 'source-over';
    fxCtx.translate(x, y);
    fxCtx.beginPath();
    fxCtx.arc(0, 0, size, 0, Math.PI * 2);
    fxCtx.strokeStyle = color;
    fxCtx.lineWidth = 4;
    fxCtx.shadowBlur = 30;
    fxCtx.shadowColor = color;
    fxCtx.stroke();

    fxCtx.beginPath();
    fxCtx.moveTo(0, -size);
    fxCtx.lineTo(0, size);
    fxCtx.moveTo(0, 0);
    fxCtx.lineTo(-size * 0.7, size * 0.7);
    fxCtx.moveTo(0, 0);
    fxCtx.lineTo(size * 0.7, size * 0.7);
    fxCtx.stroke();
    fxCtx.restore();
  }

  function drawStarBurst(x, y, size, color) {
    const { fxCtx } = dom;
    const spikes = 8;
    fxCtx.save();
    fxCtx.translate(x, y);
    fxCtx.rotate(state.time * 1.5);
    fxCtx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const angle = (i * Math.PI) / spikes;
      const r = i % 2 === 0 ? size : size * 0.4;
      const xi = Math.cos(angle) * r;
      const yi = Math.sin(angle) * r;
      i === 0 ? fxCtx.moveTo(xi, yi) : fxCtx.lineTo(xi, yi);
    }
    fxCtx.closePath();
    const g2 = fxCtx.createRadialGradient(0, 0, 0, 0, 0, size);
    g2.addColorStop(0, '#fff');
    g2.addColorStop(0.4, color);
    g2.addColorStop(1, 'transparent');
    fxCtx.fillStyle = g2;
    fxCtx.shadowBlur = 40;
    fxCtx.shadowColor = color;
    fxCtx.fill();
    fxCtx.restore();
  }

  App.effects = App.effects || {};
  App.effects.drawHeart = drawHeart;
  App.effects.drawPeace = drawPeace;
  App.effects.drawStarBurst = drawStarBurst;
})(window.HandyAI = window.HandyAI || {});

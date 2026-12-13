(function (App) {
  const { dom, state, config } = App;

  // Stark HUD data rain (Arc Cyan & Gold hues)
  function drawBackground() {
    const { bgCtx } = dom;
    const { W, H, handVel, time, maxCols, matCols } = state;

    bgCtx.globalCompositeOperation = 'destination-out';
    const fade = 0.14 + Math.min(handVel * 12, 0.55);
    bgCtx.fillStyle = `rgba(0,0,0,${fade})`;
    bgCtx.fillRect(0, 0, W, H);
    bgCtx.globalCompositeOperation = 'source-over';

    // Oscillate smoothly between Arc Reactor Cyan (188) and Stark Gold/Crimson
    const hue = 185 + Math.sin(time * 0.5) * 18;
    bgCtx.fillStyle = `hsla(${hue}, 100%, 60%, 0.65)`;
    bgCtx.font = config.FONT_SIZE + 'px DM Mono, monospace';

    const speedMult = 0.6 + handVel * 60;
    for (let i = 0; i < maxCols; i++) {
      if (Math.random() > 0.94) {
        const char = String.fromCharCode(0x30A0 + Math.random() * 96);
        bgCtx.fillText(char, i * config.FONT_SIZE, matCols[i] * config.FONT_SIZE);
      }
      matCols[i] += Math.random() * speedMult;
      if (matCols[i] * config.FONT_SIZE > H && Math.random() > 0.9) matCols[i] = 0;
    }
  }

  App.effects = App.effects || {};
  App.effects.drawBackground = drawBackground;
})(window.HandyAI = window.HandyAI || {});

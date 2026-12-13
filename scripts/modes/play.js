(function (App) {
  const { dom, state, config, utils, effects, audio, ui } = App;

  function drawPlayMode() {
    const { fxCtx } = dom;
    const { hands, time } = state;

    hands.forEach((hand, hi) => {
      const hue = hi === 0 ? 188 : 352; // Arc Cyan & Iron Man Crimson
      const glowColor = `hsl(${hue}, 100%, 60%)`;

      fxCtx.save();
      fxCtx.shadowBlur = 10;
      fxCtx.shadowColor = glowColor;
      HAND_CONNECTIONS.forEach(([a, b]) => {
        const pa = utils.lm(hand[a]);
        const pb = utils.lm(hand[b]);
        fxCtx.beginPath();
        fxCtx.moveTo(pa.x, pa.y);
        fxCtx.lineTo(pb.x, pb.y);
        fxCtx.strokeStyle = glowColor;
        fxCtx.lineWidth = 2;
        fxCtx.globalAlpha = 0.72;
        fxCtx.stroke();
      });

      config.FINGER_TIPS.forEach((ti, idx) => {
        const pt = utils.lm(hand[ti]);
        const tipHue = (hue + idx * 18) % 360;
        fxCtx.beginPath();
        fxCtx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
        fxCtx.fillStyle = `hsl(${tipHue}, 100%, 72%)`;
        fxCtx.shadowBlur = 18;
        fxCtx.shadowColor = `hsl(${tipHue}, 100%, 60%)`;
        fxCtx.globalAlpha = 1;
        fxCtx.fill();
        if (Math.random() > 0.72) {
          effects.spawnParticles(pt.x, pt.y, `hsl(${tipHue}, 100%, 65%)`, 1);
        }
      });
      fxCtx.restore();
    });

    if (hands.length >= 2) {
      config.FINGER_TIPS.forEach((ti, idx) => {
        const p1 = utils.lm(hands[0][ti]);
        const p2 = utils.lm(hands[1][ti]);
        const d  = utils.dist(p1, p2);
        const hue1 = (188 + idx * 14) % 360;

        const grad = fxCtx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
        grad.addColorStop(0, `hsl(${hue1}, 100%, 60%)`);
        grad.addColorStop(1, '#ffd166');
        fxCtx.beginPath();
        fxCtx.moveTo(p1.x, p1.y);
        fxCtx.lineTo(p2.x, p2.y);
        fxCtx.strokeStyle = grad;
        fxCtx.lineWidth = 3.5;
        fxCtx.globalAlpha = 0.6;
        fxCtx.shadowBlur = 12;
        fxCtx.shadowColor = `hsl(${hue1}, 100%, 60%)`;
        fxCtx.stroke();

        if (d < 140 && Math.random() > 0.45) {
          fxCtx.beginPath();
          fxCtx.moveTo(p1.x, p1.y);
          const mx = (p1.x + p2.x) / 2 + (Math.random() - 0.5) * 60;
          const my = (p1.y + p2.y) / 2 + (Math.random() - 0.5) * 60;
          fxCtx.lineTo(mx, my);
          fxCtx.lineTo(p2.x, p2.y);
          fxCtx.strokeStyle = '#ffffff';
          fxCtx.lineWidth = 1.5;
          fxCtx.globalAlpha = 0.9;
          fxCtx.shadowBlur = 25;
          fxCtx.shadowColor = '#00e5ff';
          fxCtx.stroke();
        }
      });

      const allTips = [
        ...config.FINGER_TIPS.map(t => utils.lm(hands[0][t])),
        ...config.FINGER_TIPS.map(t => utils.lm(hands[1][t])),
      ];
      const cx = allTips.reduce((s, p) => s + p.x, 0) / 10;
      const cy = allTips.reduce((s, p) => s + p.y, 0) / 10;
      fxCtx.save();
      fxCtx.translate(cx, cy);
      fxCtx.rotate(time * 0.6);
      fxCtx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = { x: allTips[i].x - cx, y: allTips[i].y - cy };
        const b = { x: allTips[(i + 3) % 10].x - cx, y: allTips[(i + 3) % 10].y - cy };
        fxCtx.moveTo(a.x, a.y);
        fxCtx.lineTo(b.x, b.y);
      }
      fxCtx.strokeStyle = 'rgba(255, 209, 102, 0.22)';
      fxCtx.lineWidth = 1;
      fxCtx.globalAlpha = 1;
      fxCtx.shadowBlur = 0;
      fxCtx.stroke();
      fxCtx.restore();
    }

    fxCtx.globalAlpha = 1;
    fxCtx.shadowBlur = 0;
  }

  function gesturePlay() {
    const ballState = effects.handleBallInteractions();

    state.hands.forEach((hand, hi) => {
      const thumb = hand[4];
      const index = hand[8];
      const d = utils.ndist(thumb, index);
      const pinching = d < 0.062;
      const holdingBall = state.balls.some(b => b.grabbedBy === hi);

      // Fire shockwave only when pinching empty space (not grabbing a ball)
      if (pinching && !state.pinchWas[hi] && !holdingBall && !ballState.grabbedJustNow) {
        const mid = utils.lm({ x: (thumb.x + index.x) / 2, y: (thumb.y + index.y) / 2 });
        effects.spawnRipple(mid.x, mid.y, config.MODES.play.accent);
        effects.spawnParticles(mid.x, mid.y, config.MODES.play.accent, 18);
        audio.playZap(600 + hi * 120);
        ui.showToast('⚡ Repulsor Pulse', config.MODES.play.accent);
        ui.setGesture('Pinch detected!', true);
      }
      state.pinchWas[hi] = pinching;
    });

    if (!ballState.anyGrabbed && state.hands[0]) {
      const sp = utils.ndist(state.hands[0][8], state.hands[0][20]);
      ui.setGesture(sp > 0.18 ? '✋ Open hand · Pinch ball to grab' : '✊ Fist', sp > 0.18);
    }
  }

  App.modes = App.modes || {};
  App.modes.play = { drawPlayMode, gesturePlay };
})(window.HandyAI = window.HandyAI || {});

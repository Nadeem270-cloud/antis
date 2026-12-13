(function (App) {
  const { dom, state, config, utils, audio, ui } = App;

  function strokePath(pts, hue) {
    const { drCtx } = dom;
    if (pts.length < 2) return;
    drCtx.beginPath();
    drCtx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1].x + pts[i].x) / 2;
      const my = (pts[i - 1].y + pts[i].y) / 2;
      drCtx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, mx, my);
    }
    drCtx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    drCtx.strokeStyle = `hsl(${hue}, 100%, 65%)`;
    drCtx.lineWidth   = 4.5;
    drCtx.lineCap     = 'round';
    drCtx.lineJoin    = 'round';
    drCtx.shadowBlur  = 16;
    drCtx.shadowColor = `hsl(${hue}, 100%, 55%)`;
    drCtx.stroke();
    drCtx.shadowBlur  = 0;
  }

  function renderDrawPaths() {
    dom.drCtx.clearRect(0, 0, state.W, state.H);

    state.drawPaths.forEach((pts, pi) => {
      strokePath(pts, (pi * 47) % 360);
    });

    if (state.activePath && state.activePath.length >= 2) {
      strokePath(state.activePath, (state.drawPaths.length * 47) % 360);
    }
  }

  function drawIndexCursor(tip) {
    const { fxCtx } = dom;
    fxCtx.save();
    fxCtx.globalCompositeOperation = 'source-over';
    const hue = (state.time * 80) % 360;
    fxCtx.beginPath();
    fxCtx.arc(tip.x, tip.y, 8, 0, Math.PI * 2);
    fxCtx.fillStyle = `hsl(${hue},100%,65%)`;
    fxCtx.shadowBlur = 20;
    fxCtx.shadowColor = `hsl(${hue},100%,60%)`;
    fxCtx.fill();

    fxCtx.beginPath();
    fxCtx.arc(tip.x, tip.y, 16, 0, Math.PI * 2);
    fxCtx.strokeStyle = `hsl(${hue},100%,65%)`;
    fxCtx.lineWidth = 1.5;
    fxCtx.globalAlpha = 0.4;
    fxCtx.stroke();
    fxCtx.restore();
  }

  function gestureWrite() {
    if (!state.hands.length) {
      state.penDown = false;
      state.isDrawing = false;
      ui.setGesture('Show your hand', false);
      return;
    }

    const hand = state.hands[0];
    const palmPt = hand[0];
    const idxDist = utils.ndist(hand[8], palmPt);
    const indexAlone = idxDist > 0.17 && utils.ndist(hand[4], hand[8]) > 0.08;
    const pinchLift = utils.ndist(hand[4], hand[8]) < 0.06;

    if (pinchLift) {
      if (state.isDrawing) {
        if (state.activePath && state.activePath.length > 1) {
          state.drawPaths.push(state.activePath);
        }
        state.activePath = null;
        state.isDrawing  = false;
      }
      state.penDown = false;
      ui.setGesture('✊ Pen up (pinch)', false);
      return;
    }

    if (indexAlone) {
      const tip = utils.lm(hand[8]);
      if (!state.isDrawing) {
        state.activePath = [{ x: tip.x, y: tip.y }];
        state.isDrawing  = true;
      } else {
        const last = state.activePath[state.activePath.length - 1];
        if (Math.hypot(tip.x - last.x, tip.y - last.y) > 3) {
          state.activePath.push({ x: tip.x, y: tip.y });
        }
      }
      state.penDown = true;
      ui.setGesture('✏️ Writing…', true);
      drawIndexCursor(tip);
    } else {
      if (state.isDrawing && state.activePath && state.activePath.length > 1) {
        state.drawPaths.push(state.activePath);
      }
      state.activePath = null;
      state.isDrawing  = false;
      state.penDown    = false;
      ui.setGesture('Point index finger to draw', false);
    }
  }

  function isOpenPalm(hand) {
    const pairs = [[8, 6], [12, 10], [16, 14], [20, 18]];
    let extended = 0;
    pairs.forEach(([tip, pip]) => {
      if (hand[tip].y < hand[pip].y) extended++;
    });
    return extended >= 3;
  }

  function detectShake() {
    if (state.mode !== 'write' || !state.hands.length) {
      state.shakeHist = [];
      state.shakeProgress = 0;
      state.shakeCooldown = Math.max(0, state.shakeCooldown - 1);
      return;
    }

    if (state.shakeCooldown > 0) {
      state.shakeCooldown--;
      return;
    }

    const hand = state.hands[0];
    const wristX = hand[0].x;

    if (!isOpenPalm(hand)) {
      if (state.shakeHist.length > 0) state.shakeHist.shift();
      state.shakeProgress = Math.max(0, state.shakeProgress - 3);
      ui.setGesture('✋ Open palm + shake to clear', false);
      return;
    }

    state.shakeHist.push(wristX);
    if (state.shakeHist.length > 30) state.shakeHist.shift();

    let reversals = 0;
    for (let i = 2; i < state.shakeHist.length; i++) {
      const d1 = state.shakeHist[i - 1] - state.shakeHist[i - 2];
      const d2 = state.shakeHist[i]     - state.shakeHist[i - 1];
      if (Math.abs(d1) > 0.008 && Math.abs(d2) > 0.008 && d1 * d2 < 0) {
        reversals++;
      }
    }

    state.shakeProgress = Math.min(100, Math.round((reversals / 6) * 100));

    if (state.shakeProgress >= 40) {
      ui.setGesture(`🌊 Shaking… ${state.shakeProgress}%`, true);
    } else {
      ui.setGesture('✋ Shake open palm fast to clear', false);
    }

    if (reversals >= 6) {
      clearCanvas();
      state.shakeHist     = [];
      state.shakeProgress = 0;
      state.shakeCooldown = 60;
    }
  }

  function clearCanvas() {
    state.drawPaths = [];
    state.activePath = null;
    state.isDrawing  = false;
    dom.drCtx.clearRect(0, 0, state.W, state.H);
    audio.playPop(330);
    ui.showToast('🌊 Canvas cleared', config.MODES.write.accent);
    ui.setGesture('Canvas cleared!', false);
  }

  App.modes = App.modes || {};
  App.modes.write = {
    strokePath,
    renderDrawPaths,
    gestureWrite,
    drawIndexCursor,
    isOpenPalm,
    detectShake,
    clearCanvas,
  };
})(window.HandyAI = window.HandyAI || {});

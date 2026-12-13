(function (App) {
  const { dom, state, config, utils, audio, ui } = App;

  function isThumbsUp(hand) {
    const handScale = Math.max(0.06, utils.ndist(hand[0], hand[9]));

    // Thumb must point cleanly upward and be above the rest of the hand
    const thumbUp =
      hand[4].y < hand[3].y &&
      hand[3].y < hand[2].y &&
      hand[4].y < hand[5].y - handScale * 0.28 &&
      hand[4].y < hand[8].y - 0.04 &&
      hand[4].y < hand[12].y - 0.04 &&
      utils.ndist(hand[4], hand[5]) > handScale * 0.65 &&
      utils.ndist(hand[4], hand[8]) > handScale * 0.65;

    if (!thumbUp) return false;

    const fingers = [
      [8, 6, 5],   // Index
      [12, 10, 9], // Middle
      [16, 14, 13],// Ring
      [20, 18, 17],// Pinky
    ];

    let curledCount = 0;
    let indexCurled = false;
    let middleCurled = false;

    fingers.forEach(([tip, pip, mcp], idx) => {
      const tipToWrist = utils.ndist(hand[tip], hand[0]);
      const pipToWrist = utils.ndist(hand[pip], hand[0]);
      const tipToMcp = utils.ndist(hand[tip], hand[mcp]);
      const curled = tipToWrist < pipToWrist * 1.15 || tipToMcp < handScale * 0.85;
      if (curled) {
        curledCount++;
        if (idx === 0) indexCurled = true;
        if (idx === 1) middleCurled = true;
      }
    });

    return indexCurled && middleCurled && curledCount >= 3;
  }

  function drawMirroredCoverVideo(ctx, video, W, H) {
    const vw = video.videoWidth || W;
    const vh = video.videoHeight || H;
    if (!vw || !vh) return;

    const scale = Math.max(W / vw, H / vh);
    const drawW = vw * scale;
    const drawH = vh * scale;
    const offsetX = (W - drawW) / 2;
    const offsetY = (H - drawH) / 2;

    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.filter = 'brightness(0.88) saturate(1.1) contrast(1.05)';
    ctx.drawImage(video, offsetX, offsetY, drawW, drawH);
    ctx.restore();
  }

  function capturePhoto() {
    const { W, H } = state;
    if (!W || !H) return;

    const snap = document.createElement('canvas');
    snap.width = W;
    snap.height = H;
    const ctx = snap.getContext('2d');

    ctx.fillStyle = '#070306';
    ctx.fillRect(0, 0, W, H);

    // 1. Webcam feed (mirrored & cover-fitted)
    if (dom.vid.readyState >= 2) {
      drawMirroredCoverVideo(ctx, dom.vid, W, H);
    }

    // 2. Composite all mirrored canvases (bg, fx, draw)
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(dom.bgCanvas, 0, 0, W, H);
    ctx.drawImage(dom.fxCanvas, 0, 0, W, H);
    ctx.drawImage(dom.drawCanvas, 0, 0, W, H);
    ctx.restore();

    // 3. Subtle Stark HUD corner stamp
    ctx.save();
    ctx.font = '500 12px "DM Mono", monospace';
    ctx.fillStyle = 'rgba(0, 229, 255, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText('HANDY AI · MARK HUD', W - 22, H - 20);
    ctx.restore();

    const dataUrl = snap.toDataURL('image/png');
    const filename = `handy-ai-stark-${Date.now()}.png`;

    // Flash + sound + toast
    audio.playShutter();
    dom.flashOverlay.classList.add('flash');
    requestAnimationFrame(() => {
      setTimeout(() => dom.flashOverlay.classList.remove('flash'), 80);
    });

    ui.showToast('📸 Photo Captured!', config.MODES[state.mode].accent);
    ui.setGesture('📸 Snapshot saved!', true);

    // Update preview card
    dom.photoThumb.src = dataUrl;
    dom.photoDl.href = dataUrl;
    dom.photoDl.download = filename;
    dom.photoCard.classList.add('visible');

    // Trigger automatic download
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function detectThumbsUp() {
    if (!state.hands.length) {
      state.thumbsUpFrames = Math.max(0, state.thumbsUpFrames - 2);
      return;
    }

    const now = performance.now();
    if (now < state.photoCooldownUntil) return;

    // Do not trigger while actively holding an energy ball
    if (state.balls.some(b => b.grabbedBy !== null)) {
      state.thumbsUpFrames = 0;
      return;
    }

    const found = state.hands.some(hand => isThumbsUp(hand));
    if (found) {
      state.thumbsUpFrames++;
      const pct = Math.min(100, Math.round((state.thumbsUpFrames / 12) * 100));
      ui.setGesture(`👍 Hold for photo… ${pct}%`, true);

      if (state.thumbsUpFrames >= 12) {
        state.thumbsUpFrames = 0;
        state.photoCooldownUntil = now + 3000;
        capturePhoto();
      }
    } else {
      state.thumbsUpFrames = Math.max(0, state.thumbsUpFrames - 2);
    }
  }

  App.tracking = App.tracking || {};
  App.tracking.detectThumbsUp = detectThumbsUp;
  App.tracking.capturePhoto = capturePhoto;
})(window.HandyAI = window.HandyAI || {});

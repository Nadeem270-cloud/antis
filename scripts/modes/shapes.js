(function (App) {
  const { state, config, utils, effects, audio, ui } = App;

  function isPeaceSign(hand) {
    const palmPt = hand[0];
    const idx = utils.ndist(hand[8], palmPt);
    const mid = utils.ndist(hand[12], palmPt);
    const rng = utils.ndist(hand[16], palmPt);
    const pnk = utils.ndist(hand[20], palmPt);
    return idx > 0.18 && mid > 0.18 && rng < 0.16 && pnk < 0.16;
  }

  function gestureShape() {
    const { hands, W, H, time } = state;

    if (hands.length < 2) {
      ui.setGesture('Show both hands', false);
      state.heartWas = false;
      state.peaceWas = false;
      state.fistBothWas = false;
      return;
    }

    const palm1 = hands[0][0];
    const palm2 = hands[1][0];
    const palmD = utils.ndist(palm1, palm2);
    const sp1 = utils.ndist(hands[0][8], hands[0][20]);
    const sp2 = utils.ndist(hands[1][8], hands[1][20]);

    // ♥ Heart: palms close + fingers open
    const isHeart = palmD < 0.35 && sp1 > 0.09 && sp2 > 0.09;
    if (isHeart) {
      if (!state.heartWas) {
        audio.playPop(880);
        ui.showToast('♥ Heart', config.MODES.drawshape.accent);
      }
      state.heartWas = true;
      const hx = (palm1.x + palm2.x) / 2 * W;
      const hy = (palm1.y + palm2.y) / 2 * H - 55;
      effects.drawHeart(hx, hy, 60);
      ui.setGesture('♥ Heart detected', true);
      return;
    }
    state.heartWas = false;

    // ✌ Peace
    const isPeace1 = isPeaceSign(hands[0]);
    const isPeace2 = isPeaceSign(hands[1]);
    if (isPeace1 || isPeace2) {
      if (!state.peaceWas) {
        audio.playPop(660);
        ui.showToast('✌ Peace', config.MODES.drawshape.accent2);
      }
      state.peaceWas = true;
      const hand = isPeace1 ? hands[0] : hands[1];
      const hx = hand[0].x * W;
      const hy = hand[0].y * H - 80;
      effects.drawPeace(hx, hy, 55 + Math.sin(time * 4) * 5, config.MODES.drawshape.accent2);
      ui.setGesture('✌ Peace sign', true);
      return;
    }
    state.peaceWas = false;

    // ⭐ Fist both: both hands closed
    const fist1 = sp1 < 0.09;
    const fist2 = sp2 < 0.09;
    if (fist1 && fist2) {
      if (!state.fistBothWas) {
        audio.playZap(300);
        ui.showToast('💥 Star Burst!', '#ffb86c');
        effects.spawnParticles(
          (palm1.x + palm2.x) / 2 * W,
          (palm1.y + palm2.y) / 2 * H,
          '#ffb86c',
          25
        );
      }
      state.fistBothWas = true;
      const cx = (palm1.x + palm2.x) / 2 * W;
      const cy = (palm1.y + palm2.y) / 2 * H;
      const sz = 50 + Math.sin(time * 3) * 8;
      effects.drawStarBurst(cx, cy, sz, '#ffb86c');
      ui.setGesture('💥 Star Burst', true);
      return;
    }
    state.fistBothWas = false;

    ui.setGesture('Awaiting gesture…', false);
  }

  App.modes = App.modes || {};
  App.modes.shapes = { gestureShape };
})(window.HandyAI = window.HandyAI || {});

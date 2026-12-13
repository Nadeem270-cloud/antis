(function (App) {
  const { state, ui, modes, effects, tracking } = App;

  function detectGestures() {
    if (!state.hands.length) {
      if (state.mode === 'play' && effects.handleBallInteractions) {
        effects.handleBallInteractions();
      }
      ui.setGesture('No hands detected', false);
      return;
    }

    if (state.mode === 'play')      modes.play.gesturePlay();
    if (state.mode === 'drawshape') modes.shapes.gestureShape();
    if (state.mode === 'write')     modes.write.gestureWrite();

    if (tracking.detectThumbsUp) {
      tracking.detectThumbsUp();
    }
  }

  App.tracking = App.tracking || {};
  App.tracking.detectGestures = detectGestures;
})(window.HandyAI = window.HandyAI || {});

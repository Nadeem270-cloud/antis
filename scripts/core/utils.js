(function (App) {
  const { dom, state, config } = App;

  function resize() {
    state.W = window.innerWidth;
    state.H = window.innerHeight;
    [dom.bgCanvas, dom.fxCanvas, dom.drawCanvas].forEach(c => {
      c.width = state.W;
      c.height = state.H;
    });
    state.maxCols = Math.floor(state.W / config.FONT_SIZE);
    state.matCols = Array.from({ length: state.maxCols }, () => Math.random() * (state.H / config.FONT_SIZE));
  }

  window.addEventListener('resize', resize);
  resize();

  function lm(pt) {
    // MediaPipe x is already mirrored-aware; canvas is CSS-flipped so coords match
    return { x: pt.x * state.W, y: pt.y * state.H };
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function ndist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y); // normalised-space distance
  }

  function calcVelocity(cur, prev) {
    if (!prev || !prev.length || !cur || !cur.length) return 0;
    return ndist(cur[0][8], prev[0][8]);
  }

  App.utils = { resize, lm, dist, ndist, calcVelocity };
})(window.HandyAI = window.HandyAI || {});

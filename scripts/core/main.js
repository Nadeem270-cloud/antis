(function (App) {
  const { dom, state, config, ui, audio, effects, modes, tracking } = App;

  function renderLoop(ts) {
    requestAnimationFrame(renderLoop);

    const dt = (ts - state.lastT) / 1000;
    state.lastT = ts;
    state.time += dt;

    // FPS
    state.fpsCounter++;
    if (ts - state.fpsLast > 1000) {
      state.fps = state.fpsCounter;
      state.fpsCounter = 0;
      state.fpsLast = ts;
      dom.fpsVal.textContent = state.fps;
      dom.camDot.classList.toggle('on', state.fps > 5);
    }

    effects.drawBackground();
    effects.drawFX();

    if (state.mode === 'write') {
      modes.write.renderDrawPaths();
    }

    tracking.detectGestures();
    modes.write.detectShake();
    ui.updateShakeRing();
    audio.updateHum();
    state.prevHands = state.hands;
  }

  ui.initUIEvents();

  dom.enterBtn.addEventListener('click', () => {
    dom.splash.classList.add('out');

    setTimeout(() => {
      dom.topbar.classList.add('visible');
      dom.hudEl.classList.add('visible');
      dom.helpEl.classList.add('visible');
      dom.modeStripe.classList.add('visible');
      dom.modeStripe.style.background = config.MODES[state.mode].stripe;
      effects.initBalls();
      audio.initAudio();
      tracking.initMediaPipe();
      requestAnimationFrame(renderLoop);
    }, 300);
  });
})(window.HandyAI = window.HandyAI || {});

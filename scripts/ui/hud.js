(function (App) {
  const { dom, state, config } = App;

  function showToast(text, color) {
    dom.toast.textContent = text;
    dom.toast.style.color = color || config.MODES[state.mode].accent;
    dom.toast.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 1600);
  }

  function setGesture(label, active) {
    dom.gestLabel.textContent = label;
    dom.gestDot.classList.toggle('on', !!active);
  }

  function updateShakeRing() {
    if (state.mode !== 'write') {
      dom.shakeRingEl.classList.remove('visible');
      return;
    }
    if (state.shakeProgress > 5) {
      dom.shakeRingEl.classList.add('visible');
      const offset = config.RING_TOTAL - (config.RING_TOTAL * state.shakeProgress / 100);
      dom.ringFillEl.style.strokeDashoffset = offset;
      // Colour shifts green->yellow->orange as progress builds
      const hue = 200 - state.shakeProgress * 1.5;
      dom.ringFillEl.style.stroke = `hsl(${hue}, 100%, 65%)`;
      dom.shakeRingEl.style.filter = state.shakeProgress > 60
        ? `drop-shadow(0 0 12px hsl(${hue},100%,55%))`
        : '';
    } else {
      dom.shakeRingEl.classList.remove('visible');
      dom.ringFillEl.style.strokeDashoffset = config.RING_TOTAL;
    }
  }

  function switchMode(newMode) {
    state.mode = newMode;
    state.pinchWas = [false, false];
    state.heartWas = false;
    state.peaceWas = false;
    state.fistBothWas = false;
    state.isDrawing = false;
    state.activePath = null;

    if (state.mode !== 'write') {
      dom.drCtx.clearRect(0, 0, state.W, state.H);
      state.drawPaths = [];
    }

    dom.modeStripe.style.background = config.MODES[state.mode].stripe;

    const h = config.HELP[state.mode];
    dom.helpTitle.textContent = h.title;
    h.tips.forEach((t, i) => {
      if (dom.helpLines[i]) dom.helpLines[i].textContent = t;
    });

    dom.clearBtn.classList.toggle('visible', state.mode === 'write');
  }

  function initUIEvents() {
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        switchMode(btn.dataset.mode);
      });
    });

    dom.clearBtn.addEventListener('click', () => {
      if (App.modes && App.modes.write) {
        App.modes.write.clearCanvas();
      }
    });

    if (dom.photoClose) {
      dom.photoClose.addEventListener('click', () => {
        dom.photoCard.classList.remove('visible');
      });
    }
  }

  App.ui = { showToast, setGesture, updateShakeRing, switchMode, initUIEvents };
})(window.HandyAI = window.HandyAI || {});

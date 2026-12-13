(function (App) {
  const { state, utils } = App;

  function initAudio() {
    try {
      state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      state.humOsc   = state.audioCtx.createOscillator();
      state.humGain  = state.audioCtx.createGain();
      state.humOsc.type = 'sine';
      state.humOsc.frequency.value = 110;
      state.humGain.gain.value = 0;
      state.humOsc.connect(state.humGain);
      state.humGain.connect(state.audioCtx.destination);
      state.humOsc.start();
    } catch (e) {
      console.warn('Audio init failed', e);
    }
  }

  function playZap(freq = 700) {
    if (!state.audioCtx) return;
    const osc  = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, state.audioCtx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.35, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + 0.15);
  }

  function playPop(freq = 440) {
    if (!state.audioCtx) return;
    const osc  = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, state.audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.2, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + 0.15);
  }

  function playShutter() {
    if (!state.audioCtx) return;
    const now = state.audioCtx.currentTime;

    // Mechanical shutter click using short filtered noise burst + high chime
    const bufferSize = Math.floor(state.audioCtx.sampleRate * 0.06);
    const buffer = state.audioCtx.createBuffer(1, bufferSize, state.audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = state.audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = state.audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);

    const gain = state.audioCtx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(state.audioCtx.destination);
    noise.start(now);

    // Subtle Stark confirmation chime
    const osc = state.audioCtx.createOscillator();
    const oscGain = state.audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1046, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(1568, now + 0.14);
    oscGain.gain.setValueAtTime(0.14, now + 0.04);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(oscGain);
    oscGain.connect(state.audioCtx.destination);
    osc.start(now + 0.04);
    osc.stop(now + 0.19);
  }

  function updateHum() {
    if (!state.audioCtx || !state.humGain) return;
    if (state.hands.length < 2) {
      state.humGain.gain.setTargetAtTime(0, state.audioCtx.currentTime, 0.1);
      return;
    }
    const d = utils.ndist(state.hands[0][8], state.hands[1][8]);
    const intensity = Math.max(0, 1 - d * 2.2);
    state.humOsc.frequency.setTargetAtTime(80 + intensity * 280, state.audioCtx.currentTime, 0.15);
    state.humGain.gain.setTargetAtTime(intensity * 0.12, state.audioCtx.currentTime, 0.1);
  }

  App.audio = { initAudio, playZap, playPop, playShutter, updateHum };
})(window.HandyAI = window.HandyAI || {});

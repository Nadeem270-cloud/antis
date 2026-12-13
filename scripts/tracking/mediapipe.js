(function (App) {
  const { dom, state, utils } = App;

  async function initMediaPipe() {
    const mpHands = new Hands({
      locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`,
    });

    mpHands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.72,
      minTrackingConfidence: 0.72,
    });

    mpHands.onResults(results => {
      state.prevHands = state.hands;
      state.hands = results.multiHandLandmarks || [];
      dom.handsVal.textContent = state.hands.length;
      state.handVel = utils.calcVelocity(state.hands, state.prevHands);
    });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width:  { ideal: 1920, min: 1280 },
          height: { ideal: 1080, min: 720 },
          frameRate: { ideal: 30, min: 24 },
        },
      });
      dom.vid.srcObject = stream;
      await new Promise(r => (dom.vid.onloadedmetadata = r));
      dom.vid.play();
    } catch (e) {
      console.warn('High-res camera failed, falling back', e);
    }

    const cam = new Camera(dom.vid, {
      onFrame: async () => {
        await mpHands.send({ image: dom.vid });
      },
      width: 1920,
      height: 1080,
      facingMode: 'user',
    });
    cam.start();
  }

  App.tracking = App.tracking || {};
  App.tracking.initMediaPipe = initMediaPipe;
})(window.HandyAI = window.HandyAI || {});

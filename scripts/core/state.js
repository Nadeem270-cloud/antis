(function (App) {
  const vid        = document.getElementById('vid');
  const bgCanvas   = document.getElementById('bgCanvas');
  const fxCanvas   = document.getElementById('fxCanvas');
  const drawCanvas = document.getElementById('drawCanvas');

  App.dom = {
    vid,
    bgCanvas,
    fxCanvas,
    drawCanvas,
    bgCtx:        bgCanvas.getContext('2d'),
    fxCtx:        fxCanvas.getContext('2d'),
    drCtx:        drawCanvas.getContext('2d'),
    splash:       document.getElementById('splash'),
    enterBtn:     document.getElementById('enterBtn'),
    topbar:       document.getElementById('topbar'),
    hudEl:        document.getElementById('hud'),
    helpEl:       document.getElementById('help'),
    toast:        document.getElementById('toast'),
    clearBtn:     document.getElementById('clearBtn'),
    modeStripe:   document.getElementById('modeStripe'),
    gestDot:      document.getElementById('gestDot'),
    gestLabel:    document.getElementById('gestLabel'),
    camDot:       document.getElementById('camDot'),
    fpsVal:       document.getElementById('fpsVal'),
    handsVal:     document.getElementById('handsVal'),
    shakeRingEl:  document.getElementById('shakeRing'),
    ringFillEl:   document.getElementById('ringFill'),
    flashOverlay: document.getElementById('flashOverlay'),
    photoCard:    document.getElementById('photoCard'),
    photoThumb:   document.getElementById('photoThumb'),
    photoDl:      document.getElementById('photoDl'),
    photoClose:   document.getElementById('photoClose'),
    helpTitle:    document.getElementById('helpTitle'),
    helpLines: [
      document.getElementById('helpLine1'),
      document.getElementById('helpLine2'),
      document.getElementById('helpLine3'),
    ],
  };

  App.state = {
    W: 0,
    H: 0,
    mode: 'play',
    hands: [],
    prevHands: [],
    handVel: 0,
    time: 0,
    lastT: performance.now(),
    fps: 0,
    fpsCounter: 0,
    fpsLast: performance.now(),

    // Particles, ripples & interactive physics balls
    particles: [],
    ripples: [],
    balls: [],
    pinchHistory: [[], []],

    // Drawing
    drawPaths: [],
    activePath: null,
    isDrawing: false,
    drawColor: 0,
    penDown: false,

    // Pinch state
    pinchWas: [false, false],

    // Shape gesture state
    heartWas: false,
    peaceWas: false,
    fistBothWas: false,

    // Thumbs-up photo state
    thumbsUpFrames: 0,
    photoCooldownUntil: 0,

    // Shake detection state
    shakeVel: [0, 0],
    shakePrev: [null, null],
    shakeAccum: 0,
    shakeHist: [],
    shakeCooldown: 0,
    shakeProgress: 0,

    // Audio
    audioCtx: null,
    humOsc: null,
    humGain: null,

    // Matrix rain
    matCols: [],
    maxCols: 0,

    // Toast timer
    toastTimer: null,
  };
})(window.HandyAI = window.HandyAI || {});

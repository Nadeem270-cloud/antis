(function (App) {
  App.config = {
    FONT_SIZE: 15,
    RING_TOTAL: 157, // 2 * pi * 25
    FINGER_TIPS: [4, 8, 12, 16, 20],
    MODES: {
      play:      { accent: '#00e5ff', accent2: '#ff2a3c', stripe: 'linear-gradient(90deg,#00e5ff,#ffd166)' },
      drawshape: { accent: '#ff2a3c', accent2: '#ffd166', stripe: 'linear-gradient(90deg,#ff2a3c,#ffd166)' },
      write:     { accent: '#ffd166', accent2: '#00e5ff', stripe: 'linear-gradient(90deg,#ffd166,#00e5ff)' },
    },
    HELP: {
      play: {
        title: 'Mark HUD · Play',
        tips: [
          'Pinch on an energy ball to grab it',
          'Let go while moving hand to throw it',
          'Thumbs up 👍 anytime to snap a photo',
        ],
      },
      drawshape: {
        title: 'Mark HUD · Shapes',
        tips: [
          'Hold both hands close, fingers open = ♥ Heart',
          'Peace sign (2 fingers) = ✌ · Fist both = ⭐',
          'Thumbs up 👍 anytime to snap a photo',
        ],
      },
      write: {
        title: 'Mark HUD · Write',
        tips: [
          'Point with index finger to draw',
          'Pinch to lift pen · Shake open palm to clear',
          'Thumbs up 👍 anytime to snap a photo',
        ],
      },
    },
  };
})(window.HandyAI = window.HandyAI || {});

// Original media is retained in Azile/. These web copies preserve the footage.
// Master excerpts use Talal’s clip mappings and start times. Each is trimmed
// to its gameplay clip’s duration, keeping both switches and loop boundaries aligned.
export const paleTitleLoop = {
  src: '/media/the-pale/title-loop-clean.mp4',
  poster: '/media/the-pale/title-loop-clean.jpg',
}

export const paleWorldStills = [
  { src: '/media/the-pale/world/world-01.jpg', width: 2560, height: 1440, alt: 'A hooded player faces a luminous machine embedded in the stone environment.' },
  { src: '/media/the-pale/world/world-02.jpg', width: 2560, height: 1430, alt: 'The player encounters a wall of symbols inside a stone chamber.' },
  { src: '/media/the-pale/world/world-03.jpg', width: 2560, height: 1434, alt: 'The player stands beside a circular sculptural structure in the rocky landscape.' },
]

const excerptSources = [
  {
    "gameplaySources": [
      "1.mov",
      "2.mov",
      "3.mov"
    ],
    "systemRanges": [
      [
        50,
        62.416667000000004
      ],
      [
        75,
        87.633333
      ],
      [
        111,
        122.533333
      ]
    ],
    "duration": 36.583333,
    "cutsAt": [
      12.416667,
      25.05
    ]
  },
  {
    "gameplaySources": [
      "4.mp4",
      "5.mov",
      "6.mov"
    ],
    "systemRanges": [
      [
        144,
        148.583333
      ],
      [
        179,
        188.0
      ],
      [
        244,
        250.4
      ]
    ],
    "duration": 19.983333000000002,
    "cutsAt": [
      4.583333,
      13.583333
    ]
  }
]
export const paleInteractionSequences = excerptSources.map((source, index) => {
  const number = index + 1
  const id = String(number).padStart(2, '0')
  return {
    id,
    source,
    gameplay: `/media/the-pale/interaction/gameplay-trio-${id}.mp4`,
    gameplayPoster: `/media/the-pale/interaction/gameplay-trio-${id}.jpg`,
    system: `/media/the-pale/interaction/system-trio-${id}.mp4`,
    systemPoster: `/media/the-pale/interaction/system-trio-${id}.jpg`,
  }
})

export const paleInstallation = {
  aspectRatio: '1280 / 480',
  src: '/media/the-pale/installation-panels-relaxed.mp4',
  poster: '/media/the-pale/installation-panels-relaxed.jpg',
}

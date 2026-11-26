/**
 * Organic topographic island geometries in a local 220x160 coordinate frame
 * (centered near [110, 80]), plus responsive placements for desktop and mobile charts.
 *
 * Each island defines:
 * - bathymetry: outer coastal shelf path
 * - coast: primary organic shoreline silhouette
 * - contours: concentric elevated topographic contour rings
 * - peak: [x, y] summit benchmark marker
 * - desktop: { x, y, labelPos: 'bottom' | 'top' } on 1000x500 canvas
 * - mobile: { x, y, labelSide: 'right' | 'left' } on 420x740 canvas
 */

export const ISLAND_SHAPES = {
  'competitive-programming': {
    bathymetry:
      'M 22,86 C 14,52 44,20 88,18 C 122,16 154,26 184,48 C 208,66 210,104 184,126 C 154,150 96,152 56,136 C 32,126 28,108 22,86 Z',
    coast:
      'M 34,84 C 28,58 54,30 90,28 C 120,26 148,36 174,56 C 194,72 194,102 172,118 C 146,138 96,140 64,126 C 42,116 38,102 34,84 Z',
    contours: [
      'M 48,82 C 44,62 64,40 94,39 C 118,38 142,48 160,64 C 174,76 172,96 156,108 C 134,124 94,124 68,112 C 54,104 50,94 48,82 Z',
      'M 64,80 C 62,66 76,52 96,51 C 114,50 132,58 144,70 C 154,80 150,92 138,99 C 120,108 92,108 76,99 C 68,94 65,88 64,80 Z',
      'M 80,78 C 80,68 90,62 102,62 C 114,62 126,68 128,76 C 130,84 120,90 106,91 C 92,92 80,86 80,78 Z',
    ],
    peak: [104, 76],
    desktop: { x: 190, y: 145, labelPos: 'bottom' },
    mobile: { x: 120, y: 100, labelSide: 'right' },
  },

  'web-development': {
    bathymetry:
      'M 18,78 C 22,38 66,18 112,20 C 162,22 204,48 202,90 C 200,126 164,148 122,140 C 98,136 92,116 72,116 C 48,116 14,114 18,78 Z',
    coast:
      'M 30,78 C 34,46 70,28 112,30 C 156,32 190,54 188,88 C 186,116 156,134 122,128 C 102,124 96,104 76,104 C 54,104 28,104 30,78 Z',
    contours: [
      'M 46,76 C 50,52 78,40 112,42 C 146,44 174,60 172,84 C 170,104 148,116 122,110 C 106,106 96,92 78,92 C 62,92 44,92 46,76 Z',
      'M 64,72 C 70,56 90,50 114,52 C 138,54 156,66 154,80 C 152,92 136,98 118,94 C 102,90 88,84 74,82 C 66,81 62,78 64,72 Z',
      'M 86,68 C 94,60 112,59 126,64 C 138,68 140,78 130,82 C 118,86 96,82 88,76 C 84,73 84,70 86,68 Z',
    ],
    peak: [112, 72],
    desktop: { x: 500, y: 120, labelPos: 'bottom' },
    mobile: { x: 295, y: 235, labelSide: 'left' },
  },

  'ai-ml': {
    bathymetry:
      'M 26,96 C 14,68 30,30 68,20 C 104,10 144,24 176,42 C 204,58 208,96 188,122 C 166,148 114,150 74,142 C 42,136 36,118 26,96 Z',
    coast:
      'M 38,94 C 28,70 42,38 72,30 C 104,22 140,34 166,48 C 190,62 194,94 176,114 C 156,136 112,138 78,130 C 52,124 46,110 38,94 Z',
    contours: [
      'M 52,90 C 44,70 56,48 80,42 C 106,36 134,46 154,58 C 172,68 174,90 160,104 C 144,120 110,122 82,116 C 64,112 56,102 52,90 Z',
      'M 68,86 C 64,72 72,56 90,52 C 110,48 130,56 144,66 C 154,74 154,88 144,96 C 130,106 104,108 86,102 C 74,98 70,94 68,86 Z',
      'M 88,80 C 86,70 94,64 106,63 C 118,62 128,68 130,76 C 132,84 122,90 108,90 C 96,90 88,86 88,80 Z',
    ],
    peak: [108, 76],
    desktop: { x: 810, y: 165, labelPos: 'bottom' },
    mobile: { x: 120, y: 370, labelSide: 'right' },
  },

  career: {
    bathymetry:
      'M 16,84 C 16,48 48,22 94,24 C 126,26 148,18 176,34 C 206,50 208,96 186,120 C 162,146 118,144 82,138 C 46,132 16,116 16,84 Z',
    coast:
      'M 28,84 C 28,54 56,32 96,34 C 124,36 144,28 168,42 C 192,56 194,94 174,112 C 152,132 114,132 84,126 C 54,120 28,108 28,84 Z',
    contours: [
      'M 42,84 C 42,60 64,44 96,46 C 120,48 138,42 156,54 C 174,64 176,88 160,102 C 142,116 110,118 86,112 C 62,106 42,98 42,84 Z',
      'M 60,82 C 62,64 78,56 102,56 C 122,56 138,56 148,66 C 158,76 154,90 142,96 C 126,104 98,104 80,98 C 66,94 60,88 60,82 Z',
      'M 84,78 C 88,68 102,66 116,67 C 130,68 136,76 130,82 C 122,88 100,88 90,84 C 84,82 82,80 84,78 Z',
    ],
    peak: [110, 76],
    desktop: { x: 340, y: 340, labelPos: 'bottom' },
    mobile: { x: 295, y: 505, labelSide: 'left' },
  },

  'gate-preparation': {
    bathymetry:
      'M 24,78 C 22,42 54,16 106,16 C 156,16 194,38 198,78 C 202,118 166,144 114,146 C 64,148 26,118 24,78 Z',
    coast:
      'M 36,78 C 34,48 62,28 106,28 C 148,28 182,46 186,78 C 190,112 158,132 114,134 C 70,136 38,110 36,78 Z',
    contours: [
      'M 52,78 C 52,54 74,40 108,40 C 142,40 166,54 170,78 C 172,102 146,118 112,120 C 78,122 52,102 52,78 Z',
      'M 70,78 C 70,60 88,50 110,50 C 134,50 150,60 152,78 C 154,94 134,104 112,106 C 88,108 70,94 70,78 Z',
      'M 88,78 C 88,68 98,62 112,62 C 126,62 134,68 134,78 C 134,86 124,92 112,92 C 98,92 88,86 88,78 Z',
    ],
    peak: [112, 76],
    desktop: { x: 675, y: 345, labelPos: 'bottom' },
    mobile: { x: 120, y: 635, labelSide: 'right' },
  },
};

export const DESKTOP_SEA_ROUTES = [
  ['competitive-programming', 'web-development'],
  ['web-development', 'ai-ml'],
  ['competitive-programming', 'career'],
  ['web-development', 'career'],
  ['web-development', 'gate-preparation'],
  ['ai-ml', 'gate-preparation'],
  ['career', 'gate-preparation'],
];

export const MOBILE_SEA_ROUTES = [
  ['competitive-programming', 'web-development'],
  ['web-development', 'ai-ml'],
  ['ai-ml', 'career'],
  ['career', 'gate-preparation'],
];

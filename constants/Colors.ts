// ============================================================
// ForkIt  Design System Colours (exact match to web app)
// ============================================================

export const Colors = {
  bg:     '#0f0d0a',   // primary background
  bg2:    '#1a1710',   // surface / card background
  bg3:    '#211f16',   // elevated surface
  fire:   '#f97316',   // primary accent (orange)
  ember:  '#ef4444',   // secondary accent (red)
  forest: '#22c55e',   // positive / success
  cream:  '#f5f0e8',   // primary text
  muted:  '#6b6454',   // secondary text
  border: 'rgba(255,255,255,0.07)',
} as const;

export type ColorKey = keyof typeof Colors;

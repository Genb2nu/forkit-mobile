// ============================================================
// ForkIt  Typography (loaded via expo-font in _layout.tsx)
// ============================================================

export const Fonts = {
  head:     'PlayfairDisplay_900Black',
  headItal: 'PlayfairDisplay_700Bold_Italic',
  body:     'DMSans_400Regular',
  bodyMed:  'DMSans_500Medium',
  bodySemi: 'DMSans_600SemiBold',
  mono:     'DMMono_400Regular',
} as const;

export type FontKey = keyof typeof Fonts;

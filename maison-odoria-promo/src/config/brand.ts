// ─────────────────────────────────────────────────────────────────────────────
// BRAND & ASSETS — the only file you need to touch to swap copy or placeholders.
// All paths are relative to /public. Replace the placeholder files with your own
// (same names, or change the paths here). PNG with transparency is recommended
// for the bottle (≈1200×2000, bottle centred, ~6% padding).
// ─────────────────────────────────────────────────────────────────────────────
export const BRAND = {
  house: 'MAISON ODORIA',
  houseLines: ['MAISON', 'ODORIA'] as const, // skeleton-glyph wordmark (letters: M A I S O N D R)
  product: 'OUD ÉTERNEL',
  productAr: 'عود الأبد',
  tagline: 'Eau de Parfum · 100 ml',
  notes: [
    { id: 'oud', latin: 'OUD', ar: 'العود', desc: 'خشب العود الكمبودي المعتّق', descLatin: 'Aged Cambodian agarwood' },
    { id: 'musk', latin: 'WHITE MUSK', ar: 'المسك الأبيض', desc: 'دفء ناعم يدوم على البشرة', descLatin: 'Soft, skin-close warmth' },
  ],
  cta: 'اطلب الآن',
  ctaLatin: 'ORDER NOW',
  url: 'maisonodoria.com',
} as const;

export const ASSETS = {
  bottle: 'images/bottle.svg', // hero product shot (placeholder)
  oud: 'images/oud.svg', // macro: oud wood chips (placeholder)
  musk: 'images/musk.svg', // macro: musk crystals / cotton (placeholder)
  monogram: 'images/monogram.svg', // brand monogram (placeholder)
  bgm: 'audio/bgm/placeholder-110bpm.mp3', // 110 BPM placeholder — replace with licensed track
} as const;

// Design tokens — Minimalist Luxury. Every colour, font and glow in the film comes from here.
// Fonts are bundled in /public/fonts (OFL, from Fontsource) and loaded with delayRender via
// one delayRender, so Studio preview and renders work offline and deterministically.
import { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

const ARABIC = 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0898-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';
const FACES: [family: string, file: string, weight: string, style: string, range?: string][] = [
  ['Cormorant Garamond', 'cormorant-garamond-latin-400-normal.woff2', '400', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-500-normal.woff2', '500', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-400-italic.woff2', '400', 'italic'],
  ['Amiri', 'amiri-arabic-400-normal.woff2', '400', 'normal', ARABIC],
  ['Amiri', 'amiri-arabic-700-normal.woff2', '700', 'normal', ARABIC],
  ['Amiri', 'amiri-latin-400-normal.woff2', '400', 'normal', 'U+0000-00FF'],
  ['Jost', 'jost-latin-300-normal.woff2', '300', 'normal'],
  ['Jost', 'jost-latin-400-normal.woff2', '400', 'normal'],
  ['Jost', 'jost-latin-500-normal.woff2', '500', 'normal'],
];

// Plain @font-face, loaded once per page; components gate rendering with useBundledFonts()
// (delayRender inside React state — module-level delayRender proved unreliable in renders).
let fontsPromise: Promise<unknown> | null = null;
const ensureFonts = () => {
  if (fontsPromise) return fontsPromise;
  if (typeof document === 'undefined') return (fontsPromise = Promise.resolve());
  const el = document.createElement('style');
  el.id = 'odoria-fonts';
  el.textContent = FACES.map(([family, file, weight, style, range]) =>
    `@font-face{font-family:"${family}";src:url("${staticFile(`fonts/${file}`)}") format("woff2");font-weight:${weight};font-style:${style};font-display:block;${range ? `unicode-range:${range};` : ''}}`,
  ).join('\n');
  document.head.appendChild(el);
  const loads = Promise.all(
    FACES.map(([family, , weight, style, range]) =>
      document.fonts.load(`${style === 'italic' ? 'italic ' : ''}${weight} 20px "${family}"`, range === ARABIC ? 'عود' : 'A').catch(() => null),
    ),
  );
  fontsPromise = Promise.race([loads, new Promise((r) => setTimeout(r, 8000))]);
  return fontsPromise;
};

/** Call at the top of every composition root: holds the frame until bundled fonts are ready. */
export const useBundledFonts = () => {
  const [handle] = useState(() => delayRender('Loading bundled fonts'));
  useEffect(() => {
    let done = false;
    ensureFonts().then(() => {
      if (!done) continueRender(handle);
      done = true;
    });
    return () => {
      if (!done) continueRender(handle);
      done = true;
    };
  }, [handle]);
};

export const C = {
  charcoal: '#0D0D0D', // base background
  charcoalLift: '#161513', // raised surfaces (plinth, panels)
  charcoalEdge: '#24211C', // hairline borders on dark
  gold: '#D4AF37', // primary accent
  goldSoft: '#B8942A', // gold in shadow
  goldLight: '#F1D98A', // gold highlight / beam core
  ivory: '#F8F5F0', // primary text on dark
  ivoryDim: 'rgba(248,245,240,0.62)', // secondary text
  ivoryFaint: 'rgba(248,245,240,0.28)', // tertiary / rules
} as const;

export const F = {
  serif: '"Cormorant Garamond", Georgia, serif',
  arabic: '"Amiri", "Noto Naskh Arabic", serif',
  sans: '"Jost", "Helvetica Neue", Arial, sans-serif',
} as const;

// Type scale (px @1080x1920). Q11: subtitles ≥ 5% frame height (96px) where they must be read;
// auxiliary ≥ 3% (58px). Hairline labels below that are decorative only.
export const T = {
  display: 132,
  title: 100,
  subtitle: 64,
  label: 40,
  micro: 28,
  trackingWide: '0.42em',
  trackingLabel: '0.28em',
} as const;

export const goldGlow = (strength = 1) =>
  `drop-shadow(0 0 ${6 * strength}px rgba(212,175,55,${0.55 * Math.min(1, strength)})) drop-shadow(0 0 ${22 * strength}px rgba(212,175,55,${0.25 * Math.min(1, strength)}))`;

/**
 * Brand colours from Site settings → Change colour.
 *
 * The admin picks three colours; every other colour token in index.css is
 * worked out from them here. While the colours are the defaults nothing is
 * overridden, so the hand-tuned values in index.css are used as they are.
 */
import { DEFAULT_SITE_CONTENT } from './data/defaultContent';

export type Theme = typeof DEFAULT_SITE_CONTENT.theme;

type Rgb = [number, number, number];

const HEX = /^#[0-9a-f]{6}$/i;
const STORAGE_KEY = 'siteTheme';
const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];
const GREY: Rgb = [138, 138, 138];
const LIGHT_GREY: Rgb = [160, 160, 160];

const toRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const toHex = (rgb: Rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
/** `amount` of `b` mixed into `a`. */
const mix = (a: Rgb, b: Rgb, amount: number): Rgb => a.map((v, i) => v + (b[i] - v) * amount) as Rgb;

function luminance([r, g, b]: Rgb): number {
  const [R, G, B] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const isValid = (theme: Partial<Theme> | null | undefined): theme is Theme =>
  !!theme && [theme.background, theme.primary, theme.accent].every((c) => typeof c === 'string' && HEX.test(c));

const isDefault = (theme: Theme) =>
  (Object.keys(DEFAULT_SITE_CONTENT.theme) as (keyof Theme)[]).every(
    (key) => theme[key].toLowerCase() === DEFAULT_SITE_CONTENT.theme[key].toLowerCase(),
  );

/** Every colour token index.css uses, derived from the three brand colours. */
function tokensFor(theme: Theme): Record<string, string> {
  const bg = toRgb(theme.background);
  const primary = toRgb(theme.primary);
  const accent = toRgb(theme.accent);
  const primaryDark = mix(primary, BLACK, 0.25);
  // Button text on the accent colour: whichever of dark/light reads better.
  const onAccent = contrast(accent, primaryDark) >= contrast(accent, bg) ? primaryDark : bg;

  return {
    '--bg': toHex(bg),
    '--bg-2': toHex(mix(bg, primary, 0.04)),
    '--bg-3': toHex(mix(bg, primary, 0.08)),
    '--surface': toHex(mix(bg, WHITE, 0.5)),
    '--line': toHex(mix(bg, accent, 0.4)),
    '--line-2': toHex(mix(bg, accent, 0.6)),
    '--ink': toHex(mix(primary, BLACK, 0.12)),
    '--ink-2': toHex(mix(primary, WHITE, 0.12)),
    '--muted': toHex(mix(primary, GREY, 0.55)),
    '--placeholder': toHex(mix(primary, LIGHT_GREY, 0.8)),
    '--teal': toHex(primary),
    '--teal-2': toHex(mix(primary, WHITE, 0.1)),
    '--teal-3': toHex(primaryDark),
    '--accent': toHex(accent),
    '--accent-hover': toHex(mix(accent, WHITE, 0.2)),
    '--gold-deep': toHex(mix(accent, BLACK, 0.35)),
    '--on-accent': toHex(onAccent),
    '--on-dark': toHex(bg),
    '--on-dark-2': toHex(mix(bg, primary, 0.25)),
    '--success-bg': toHex(mix(bg, primary, 0.1)),
    '--success-ink': toHex(primary),
  };
}

let applied: string[] = [];

export function applyTheme(theme: Partial<Theme> | null | undefined): void {
  const root = document.documentElement;
  applied.forEach((name) => root.style.removeProperty(name));
  applied = [];

  if (!isValid(theme) || isDefault(theme)) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  const tokens = tokensFor(theme);
  Object.entries(tokens).forEach(([name, value]) => root.style.setProperty(name, value));
  applied = Object.keys(tokens);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.primary);
  // Remembered so the next visit starts in the right colours instead of flashing the defaults.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
}

/** Call before the first render. */
export function applySavedTheme(): void {
  try {
    applyTheme(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

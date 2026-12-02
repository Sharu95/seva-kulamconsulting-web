// Derives the 12-step primitive color scales for each brand theme (OKLCH method,
// see DESIGN.md → Color). Prints JSON to paste into tokens.json → theme.
// Usage: node scripts/derive-palette.mjs
// Not part of the build: run it only when a brand color changes.

const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const linearToSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const rgbToHex = (rgb) =>
  "#" + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0")).join("");

function rgbToOklch(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

function oklchToLinear({ L, C, H }) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (lin) => lin.every((c) => c >= -0.0001 && c <= 1.0001);

// Reduce chroma until the color fits in sRGB.
function oklchToHex(color) {
  let { C } = color;
  while (C > 0 && !inGamut(oklchToLinear({ ...color, C }))) C -= 0.002;
  return rgbToHex(oklchToLinear({ ...color, C: Math.max(0, C) }).map(linearToSrgb));
}

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// Chroma profile per step, as a share of the brand chroma.
const CHROMA = [0.06, 0.1, 0.18, 0.28, 0.4, 0.52, 0.66, 0.85, 1, 1, 0.9, 0.6];
// Tints need a floor, or very dark brand colors (navy) give grey tints.
const MIN_TINT_CHROMA = [0.006, 0.01, 0.016, 0.022, 0.03, 0.038, 0.046, 0.06];

// lightHue: optional hue for steps 1–8 (tints), so light steps can lean warmer than the brand.
function scale(brandHex, lightness, { lightHue } = {}) {
  const brand = rgbToOklch(brandHex);
  return Object.fromEntries(
    lightness.map((L, i) => {
      const step = i + 1;
      const H = lightHue !== undefined && step <= 8 ? lightHue : brand.H;
      const C = Math.max(brand.C * CHROMA[i], MIN_TINT_CHROMA[i] ?? 0);
      return [step, step === 9 ? brandHex.toLowerCase() : oklchToHex({ L, C, H })];
    }),
  );
}

// Neutral: low chroma; lights and darks may use different hues (warm paper, cooler ink).
function neutral({ lightHue, darkHue, chroma }) {
  const L = [0.985, 0.97, 0.95, 0.925, 0.9, 0.87, 0.82, 0.74, 0.6, 0.55, 0.45, 0.22];
  return Object.fromEntries(L.map((l, i) => [i + 1, oklchToHex({ L: l, C: chroma[i], H: i < 8 ? lightHue : darkHue })]));
}

const DARK_BRAND = [0.985, 0.965, 0.94, 0.91, 0.87, 0.82, 0.75, 0.64, 0, 0.3, 0.27, 0.18];
const MID_BRAND = [0.985, 0.97, 0.945, 0.915, 0.88, 0.84, 0.78, 0.7, 0, 0.5, 0.45, 0.27];
const LIGHT_BRAND = [0.99, 0.975, 0.955, 0.93, 0.9, 0.86, 0.81, 0.75, 0, 0.6, 0.48, 0.3];

const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, "0");

function theme({ accent, secondary, highlight, neutral: n, spark }) {
  return {
    accent,
    secondary,
    highlight,
    neutral: n,
    alpha: {
      shadowSoft: alpha(n[12], 0.04),
      shadowEdge: alpha(n[12], 0.05),
      shadowDeep: alpha(n[12], 0.07),
      glass: alpha(n[1], 0.72),
      glassFallback: alpha(n[1], 0.95),
    },
    brand: { spark: spark(highlight) },
  };
}

const themes = {
  // Deep & premium: ink navy for action, champagne surfaces, brass spark, warm paper with cool ink.
  premium: theme({
    accent: scale("#1f3a5f", DARK_BRAND, { lightHue: 255 }),
    secondary: scale("#b08d57", MID_BRAND),
    highlight: scale("#c9a24a", LIGHT_BRAND),
    neutral: neutral({
      lightHue: 85,
      darkHue: 260,
      chroma: [0.007, 0.009, 0.011, 0.012, 0.013, 0.014, 0.014, 0.015, 0.016, 0.017, 0.018, 0.022],
    }),
    spark: (h) => h[9],
  }),
  // Earthy & warm: terracotta for action, olive surfaces, ochre spark, stone neutrals.
  earthy: theme({
    accent: scale("#a84b2a", MID_BRAND, { lightHue: 55 }),
    secondary: scale("#6f7a45", MID_BRAND),
    highlight: scale("#d99a3a", LIGHT_BRAND),
    neutral: neutral({
      lightHue: 70,
      darkHue: 50,
      chroma: [0.009, 0.011, 0.013, 0.015, 0.016, 0.017, 0.018, 0.019, 0.019, 0.019, 0.017, 0.013],
    }),
    // Ochre is too close to terracotta for the logo dot; use a light tint.
    spark: (h) => h[6],
  }),
};

const wrap = (obj) =>
  Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, typeof v === "string" ? { $type: "color", $value: v } : wrap(v)]),
  );

console.log(JSON.stringify(wrap(themes), null, 2));

const W = "#ffffff";
for (const [name, t] of Object.entries(themes)) {
  const { accent: a, secondary: s, highlight: h, neutral: n } = t;
  console.error(`\nContrast checks: ${name}`);
  const checks = [
    ["neutral.12 on neutral.1 (body)", n[12], n[1], 4.5],
    ["neutral.11 on neutral.1 (secondary)", n[11], n[1], 4.5],
    ["neutral.11 on neutral.2 (secondary on sunken: statement, footer)", n[11], n[2], 4.5],
    ["neutral.10 on neutral.1 (tertiary, page only)", n[10], n[1], 4.5],
    ["neutral.10 on white (tertiary in cards)", n[10], W, 4.5],
    ["neutral.9 on white (control border)", n[9], W, 3],
    ["white on accent.9 (primary button)", W, a[9], 4.5],
    ["white on accent.10 (button hover)", W, a[10], 4.5],
    ["accent.10 on neutral.1 (link)", a[10], n[1], 4.5],
    ["accent.11 on neutral.1 (eyebrow, statement emphasis)", a[11], n[1], 4.5],
    ["accent.11 on accent.3 (icon badge)", a[11], a[3], 4.5],
    ["secondary.11 on neutral.1 (chapter 02 label)", s[11], n[1], 4.5],
    ["secondary.11 on secondary.4 (warm badge)", s[11], s[4], 4.5],
    ["accent.9 on neutral.1 (chapter numbers, large)", a[9], n[1], 3],
    ["highlight.11 on neutral.1 (highlight text)", h[11], n[1], 4.5],
    ["highlight.10 on neutral.1 (focus ring)", h[10], n[1], 3],
  ];
  for (const [label, x, y, min] of checks) {
    const r = contrast(x, y);
    if (r < min) process.exitCode = 1;
    console.error(`${r.toFixed(2).padStart(6)} ${r >= min ? " " : "✗"} ${label}`);
  }
}

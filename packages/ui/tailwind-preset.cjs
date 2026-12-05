// Shared Tailwind v3 preset: brand colours resolve through CSS variables with
// each portal's current palette baked in as the parse-time fallback.
const {
  generateScale,
  SCALE_STEPS,
} = require("./src/branding/colorScale.cjs");

const DEFAULT_PRIMARY = "#0E9F9A";
const DEFAULT_SECONDARY = "#475569";

function scaleWithFallback(name, fallbackHex) {
  const fallback = generateScale(fallbackHex);
  const scale = {};
  for (const step of SCALE_STEPS) {
    scale[step] = `rgb(var(--brand-${name}-${step}, ${fallback[step].join(
      " "
    )}) / <alpha-value>)`;
  }
  return scale;
}

function createBrandPreset(options = {}) {
  const primary = options.primary || DEFAULT_PRIMARY;
  const secondary = options.secondary || DEFAULT_SECONDARY;

  return {
    theme: {
      extend: {
        colors: {
          primary: scaleWithFallback("primary", primary),
          secondary: scaleWithFallback("secondary", secondary),
        },
      },
    },
  };
}

module.exports = createBrandPreset;
module.exports.createBrandPreset = createBrandPreset;
module.exports.default = createBrandPreset;
module.exports.DEFAULT_PRIMARY = DEFAULT_PRIMARY;
module.exports.DEFAULT_SECONDARY = DEFAULT_SECONDARY;

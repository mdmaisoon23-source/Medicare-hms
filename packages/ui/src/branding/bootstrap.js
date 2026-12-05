/* Inlined before first paint by vite-plugin-branding. Must never throw. */
(function () {
  "use strict";
  try {
    var TENANT_KEY = "hms.tenant";
    var CACHE_PREFIX = "hms.branding.v1:";
    var STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
    var TINT = { 50: 0.95, 100: 0.9, 200: 0.75, 300: 0.6, 400: 0.3 };
    var SHADE = { 600: 0.12, 700: 0.27, 800: 0.42, 900: 0.57, 950: 0.72 };

    function clamp(value) {
      return Math.max(0, Math.min(255, Math.round(value)));
    }

    function hexToRgb(hex) {
      var value = String(hex).trim().replace(/^#/, "");
      if (/^[0-9a-fA-F]{3}$/.test(value)) {
        value = value
          .split("")
          .map(function (char) {
            return char + char;
          })
          .join("");
      }
      if (!/^[0-9a-fA-F]{6}$/.test(value)) {
        throw new Error("bad hex");
      }
      return [
        parseInt(value.slice(0, 2), 16),
        parseInt(value.slice(2, 4), 16),
        parseInt(value.slice(4, 6), 16),
      ];
    }

    function mix(a, b, amount) {
      return [
        clamp(a[0] * (1 - amount) + b[0] * amount),
        clamp(a[1] * (1 - amount) + b[1] * amount),
        clamp(a[2] * (1 - amount) + b[2] * amount),
      ];
    }

    function addScale(vars, name, hex) {
      if (!hex) return;
      var base;
      try {
        base = hexToRgb(hex);
      } catch (error) {
        return;
      }
      var scale = { 500: base };
      Object.keys(TINT).forEach(function (step) {
        scale[step] = mix(base, [255, 255, 255], TINT[step]);
      });
      Object.keys(SHADE).forEach(function (step) {
        scale[step] = mix(base, [0, 0, 0], SHADE[step]);
      });
      STEPS.forEach(function (step) {
        vars["--brand-" + name + "-" + step] = scale[step].join(" ");
      });
    }

    function channelLuminance(channel) {
      var srgb = channel / 255;
      return srgb <= 0.03928
        ? srgb / 12.92
        : Math.pow((srgb + 0.055) / 1.055, 2.4);
    }

    function luminance(hex) {
      var rgb = hexToRgb(hex);
      return (
        0.2126 * channelLuminance(rgb[0]) +
        0.7152 * channelLuminance(rgb[1]) +
        0.0722 * channelLuminance(rgb[2])
      );
    }

    function contrast(a, b) {
      var la = luminance(a);
      var lb = luminance(b);
      return (
        (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
      );
    }

    function read(store, key) {
      try {
        return store.getItem(key);
      } catch (error) {
        return null;
      }
    }

    var store = null;
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        store = window.localStorage;
      }
    } catch (error) {
      store = null;
    }
    if (!store) return;

    var code = read(store, TENANT_KEY);
    var key =
      CACHE_PREFIX +
      (code && code.trim() ? code.trim().toLowerCase() : "default");
    var raw = read(store, key);
    if (!raw) return;

    var entry = JSON.parse(raw);
    var config = entry && entry.config ? entry.config : entry;
    if (!config || typeof config !== "object") return;

    var colors = config.colors || {};
    var vars = {};
    addScale(vars, "primary", colors.primary);
    addScale(vars, "secondary", colors.secondary);

    if (colors.primary) {
      try {
        vars["--brand-on-primary"] =
          contrast(colors.primary, "#FFFFFF") >=
          contrast(colors.primary, "#000000")
            ? "255 255 255"
            : "0 0 0";
      } catch (error) {
        // ignore invalid colour
      }
    }

    var root =
      typeof document !== "undefined" ? document.documentElement : null;
    if (root && root.style) {
      STEPS.forEach(function (step) {
        root.style.removeProperty("--brand-primary-" + step);
        root.style.removeProperty("--brand-secondary-" + step);
      });
      root.style.removeProperty("--brand-on-primary");
      Object.keys(vars).forEach(function (name) {
        root.style.setProperty(name, vars[name]);
      });
    }

    if (typeof document !== "undefined" && config.appName) {
      document.title = config.appName;
    }

    var link =
      typeof document !== "undefined" && document.getElementById
        ? document.getElementById("app-favicon")
        : null;
    var favicon = config.assets && config.assets.faviconUrl;
    if (link && link.setAttribute) {
      link.setAttribute("href", favicon || "/favicon.default.png");
    }

    var theme =
      typeof document !== "undefined" && document.getElementById
        ? document.getElementById("theme-color")
        : null;
    if (theme && theme.setAttribute && colors.primary) {
      theme.setAttribute("content", colors.primary);
    }
  } catch (error) {
    // Bootstrap is deliberately silent: a corrupt cache must not block paint.
  }
})();

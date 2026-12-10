import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import postcss from "postcss";
import postcssCascadeLayers from "@csstools/postcss-cascade-layers";
import postcssIsPseudoClass from "@csstools/postcss-is-pseudo-class";
import postcssLogical from "postcss-logical";
import * as lightningcss from "lightningcss";

const RGB_FALLBACK_TOKENS = new Set([
  "background",
  "foreground",
  "card",
  "popover",
  "primary",
  "secondary",
  "muted",
  "accent",
  "destructive",
  "border",
  "ring",
  "sidebar",
  "ai-primary",
  "ai-secondary",
  "ai-accent",
  "ai-success",
  "ai-warning",
]);

function chrome85CssPostcssPlugin(): postcss.Plugin {
  return {
    postcssPlugin: "chrome85-css-compat",
    Once(root) {
      root.walkAtRules("supports", (at) => {
        if (at.params.includes("-webkit-hyphens") && at.params.includes("-moz-orient")) {
          at.replaceWith(at.nodes || []);
        }
      });
    },
    Rule(rule) {
      if (rule.selector.includes(":where(")) {
        rule.selector = rule.selector.replace(/:where\(/g, ":is(");
      }
      if (/,\s*::backdrop\b/.test(rule.selector)) {
        rule.selector = rule.selector.replace(/,\s*::backdrop\b/g, "");
      }
    },
    Declaration(decl) {
      // Strip modern gradient color-space modifiers (Chrome 111+) so gradients render in Chrome 85+
      if (
        (decl.prop === "--tw-gradient-position" || decl.value.includes("linear-gradient(")) &&
        /\s+in\s+(?:oklab|oklch|lab|lch|srgb)\b/i.test(decl.value)
      ) {
        decl.value = decl.value.replace(/\s+in\s+(?:oklab|oklch|lab|lch|srgb)\b/gi, "");
      }

      // Expand inset shorthand -> top/right/bottom/left (inset requires Chrome 87+)
      if (decl.prop === "inset") {
        const parts = decl.value.trim().split(/\s+/);
        const [t, r = t, b = t, l = r] = parts;
        decl.replaceWith(
          { prop: "top", value: t },
          { prop: "right", value: r },
          { prop: "bottom", value: b },
          { prop: "left", value: l }
        );
        return;
      }

      // Add vh fallback before modern dynamic/small/large viewport units (Chrome 108+)
      if (/\b\d+(?:\.\d+)?[sdl]vh\b/.test(decl.value)) {
        const vhVal = decl.value.replace(/(\d+(?:\.\d+)?)[sdl]vh\b/g, "$1vh");
        decl.cloneBefore({ value: vhVal });
      }

      // Compose Chrome 85-safe transform chain when lowering standalone translate/scale/rotate or .transform
      const composedTransform =
        "var(--tw-tf-translate, translate3d(0, 0, 0)) var(--tw-tf-scale, scale3d(1, 1, 1)) var(--tw-tf-rotate, rotate(0deg))";

      if (decl.prop === "transform" && decl.value.includes("--tw-rotate-x")) {
        decl.value = composedTransform;
        return;
      }

      if (decl.prop === "translate") {
        decl.cloneBefore({
          prop: "--tw-tf-translate",
          value: "translate3d(var(--tw-translate-x, 0), var(--tw-translate-y, 0), var(--tw-translate-z, 0))",
        });
        decl.prop = "transform";
        decl.value = composedTransform;
        return;
      }
      if (decl.prop === "scale") {
        decl.cloneBefore({
          prop: "--tw-tf-scale",
          value: decl.value.includes("--tw-scale-x")
            ? "scale3d(var(--tw-scale-x, 1), var(--tw-scale-y, 1), var(--tw-scale-z, 1))"
            : `scale(${decl.value})`,
        });
        decl.prop = "transform";
        decl.value = composedTransform;
        return;
      }
      if (decl.prop === "rotate") {
        decl.cloneBefore({
          prop: "--tw-tf-rotate",
          value: `rotate(${decl.value})`,
        });
        decl.prop = "transform";
        decl.value = composedTransform;
      }
    },
  };
}

async function transformCssForLegacyWebView(rawCss: string, filename: string): Promise<string> {
  // Preserve alpha opacity in Tailwind v4 color-mix() fallbacks for theme CSS variables
  const withAlphaFallbacks = rawCss.replace(
    /(\.[^{]+)\{((?:--)?[a-z-]+):var\(--([a-z0-9-]+)\)\}@supports\s*\(color:\s*color-mix\([^)]+\)\)\{\1\{\2:color-mix\(in oklab,\s*var\(--\3\)\s*(\d+(?:\.\d+)?)%,\s*transparent\)\}\}/g,
    (full, sel, prop, token, pct) => {
      if (!RGB_FALLBACK_TOKENS.has(token)) return full;
      const alpha = Math.round((parseFloat(pct) / 100) * 1000) / 1000;
      return `${sel}{${prop}:rgba(var(--${token}-rgb),${alpha})}@supports (color:color-mix(in lab,red,red)){${sel}{${prop}:color-mix(in oklab,var(--${token}) ${pct}%,transparent)}}`;
    }
  );

  // Also handle inline @supports blocks inside the same selector rule (e.g. from-card/95)
  const withInlineFallbacks = withAlphaFallbacks.replace(
    /((?:--)?[a-z-]+):var\(--([a-z0-9-]+)\);?(@supports\s*\(color:\s*color-mix\([^)]+\)\)\{[^}]*\1:color-mix\(in oklab,\s*var\(--\2\)\s*(\d+(?:\.\d+)?)%,\s*transparent\)[^}]*\})/g,
    (full, prop, token, supportsBlock, pct) => {
      if (!RGB_FALLBACK_TOKENS.has(token)) return full;
      const alpha = Math.round((parseFloat(pct) / 100) * 1000) / 1000;
      return `${prop}:rgba(var(--${token}-rgb),${alpha});${supportsBlock}`;
    }
  );

  const postcssResult = await postcss([
    postcssCascadeLayers(),
    chrome85CssPostcssPlugin(),
    postcssLogical({ blockDirection: "top-to-bottom", inlineDirection: "left-to-right" }),
    postcssIsPseudoClass({ onComplexSelector: "warning" }),
  ]).process(withInlineFallbacks, { from: filename });

  const lc = lightningcss.transform({
    filename,
    code: Buffer.from(postcssResult.css),
    minify: true,
    targets: { chrome: 80 << 16 },
  });

  return lc.code.toString();
}

function chrome85BundleCompatPlugin(): Plugin {
  return {
    name: "chrome85-css-bundle-compat",
    enforce: "post",
    apply: "build",
    async generateBundle(_options, bundle) {
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (asset.type === "asset" && fileName.endsWith(".css")) {
          const source = typeof asset.source === "string" ? asset.source : Buffer.from(asset.source).toString("utf8");
          asset.source = await transformCssForLegacyWebView(source, fileName);
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), chrome85BundleCompatPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: ["chrome80", "es2020"],
    cssTarget: "chrome80",
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});

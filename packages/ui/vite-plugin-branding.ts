import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

export interface BrandingPluginOptions {
  /** Override the default packages/ui/src/branding/bootstrap.js path. */
  scriptPath?: string;
}

const DEFAULT_SCRIPT_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "src/branding/bootstrap.js"
);

/**
 * Inline the synchronous branding bootstrap into every portal's <head>.
 * Failure to read the script leaves the HTML untouched rather than breaking
 * the build.
 */
export function brandingPlugin(
  options: BrandingPluginOptions = {}
): Plugin {
  const scriptPath = options.scriptPath ?? DEFAULT_SCRIPT_PATH;

  return {
    name: "medi-care:branding-bootstrap",
    transformIndexHtml: {
      order: "pre",
      handler(html: string): string {
        if (html.includes("data-branding-bootstrap")) return html;

        let source: string;
        try {
          source = readFileSync(scriptPath, "utf8");
        } catch {
          return html;
        }

        const tag = `<script data-branding-bootstrap>${source}</script>`;
        return /<\/head>/i.test(html)
          ? html.replace(/<\/head>/i, `    ${tag}\n  </head>`)
          : `${tag}\n${html}`;
      },
    },
  };
}

export default brandingPlugin;

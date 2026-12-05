import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import brandingPlugin from "../../packages/ui/vite-plugin-branding";

export default defineConfig({
  plugins: [react(), brandingPlugin()],
  resolve: {
    dedupe: ["react", "react-dom", "react-router-dom", "lucide-react"],
    alias: {
      "react-router-dom": path.resolve(__dirname, "./node_modules/react-router-dom"),
      "lucide-react": path.resolve(__dirname, "./node_modules/lucide-react"),
      react: path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
      "@": path.resolve(__dirname, "./src"),
      "@medi-care/ui": path.resolve(__dirname, "../../packages/ui/src"),
      "@medi-care/api-client": path.resolve(__dirname, "../../packages/api-client/src"),
      "@medi-care/auth": path.resolve(__dirname, "../../packages/auth/src"),
      "@medi-care/types": path.resolve(__dirname, "../../packages/types/src"),
    },
  },
  server: {
    port: 3001,
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});

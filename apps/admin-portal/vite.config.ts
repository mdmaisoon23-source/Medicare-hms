import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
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

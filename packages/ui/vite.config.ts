import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const EXTERNALS = ["react", "react-dom", "react-router-dom", "lucide-react"];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@medi-care/types": path.resolve(__dirname, "../types/src/index.ts"),
      "@medi-care/api-client": path.resolve(
        __dirname,
        "../api-client/src/index.ts"
      ),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, "src/index.ts"),
      formats: ["es"],
      fileName: "index",
    },
    rollupOptions: {
      external: (id) =>
        EXTERNALS.some((name) => id === name || id.startsWith(`${name}/`)),
    },
  },
});

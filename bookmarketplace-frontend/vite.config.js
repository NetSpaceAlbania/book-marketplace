import { defineConfig } from "vite";
import { readFileSync } from "node:fs";

export default defineConfig({
  base: "/static/",
  plugins: [
    {
      name: "font-license",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "dm-sans-OFL.txt",
          source: readFileSync("node_modules/@fontsource-variable/dm-sans/LICENSE"),
        });
      },
    },
  ],
  build: {
    manifest: "manifest.json",
    rolldownOptions: {
      input: "src/index.jsx",
      output: {
        assetFileNames: (asset) =>
          asset.names.includes("dm-sans-latin-wght-normal.woff2")
            ? "dm-sans.woff2"
            : "assets/[name]-[hash][extname]",
      },
    },
  },
});

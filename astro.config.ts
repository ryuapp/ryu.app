import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://ryu.app",
  output: "static",
  integrations: [],
  markdown: {
    shikiConfig: {
      theme: {
        name: "ryu-dark",
        type: "dark",
        colors: {
          "editor.background": "#151816",
          "editor.foreground": "#e6e9e7",
        },
        tokenColors: [
          { scope: ["keyword", "storage"], settings: { foreground: "#79df89" } },
          { scope: "string", settings: { foreground: "#efcc91" } },
          {
            scope: ["entity.name.function", "support.function"],
            settings: { foreground: "#93cbed" },
          },
          {
            scope: ["entity.name.type", "support.type", "constant"],
            settings: { foreground: "#cfb6ed" },
          },
          { scope: "comment", settings: { foreground: "#909c94" } },
        ],
      },
    },
  },
  build: {
    format: "file",
  },
  devToolbar: {
    enabled: false,
  },
  vite: {
    plugins: [tailwind()],
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  server: {
    // during `npm run dev`, send /api requests to the live Worker on rankedgamer.com
    proxy: {
      "/api": { target: "https://rankedgamer.com", changeOrigin: true },
    },
  },
});
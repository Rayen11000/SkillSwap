import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Forward API calls and uploaded photos to the Express server in server/ (PORT in server/.env).
    // xfwd passes on the visitor's real address, so admin Quick access stays limited to this computer.
    proxy: {
      "/api": { target: "http://localhost:4000", xfwd: true },
      "/uploads": "http://localhost:4000",
      "/socket.io": { target: "http://localhost:4000", ws: true, xfwd: true },
    },
  },
});

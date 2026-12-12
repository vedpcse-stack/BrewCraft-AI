import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [".v0.build", ".vusercontent.net", "sb-5mfs0g65dvk4.vercel.run"],
  },
});

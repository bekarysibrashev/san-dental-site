import vinext from "vinext";
import { defineConfig } from "vite";
export default defineConfig({
  server: {
    host: "0.0.0.0",
    strictPort: true,
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**"],
    },
  },
  plugins: [vinext()],
});

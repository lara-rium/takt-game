// Import the Tailwind CSS v4 Vite plugin so CSS imports get compiled automatically.
import tailwindcss from "@tailwindcss/vite";
// Import the official React plugin to enable Fast Refresh and JSX transformation.
import react from "@vitejs/plugin-react";
// Import defineConfig for typed autocomplete and validation of Vite options.
import { defineConfig } from "vite";

// Export Vite configuration; skipping defineConfig still works but loses type checking.
export default defineConfig({
  // Register plugins; omitting react breaks JSX/HMR, omitting tailwindcss skips Tailwind compilation.
  plugins: [react(), tailwindcss()],
});

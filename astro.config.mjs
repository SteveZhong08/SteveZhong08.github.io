import ratingEditor from "./rating-editor.mjs";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [ratingEditor],
  site: "https://stevezhong08.github.io",
  base: process.env.SITE_BASE || "/",
  build: { format: "file" },
  devToolbar: { enabled: false },
});

import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

export default defineConfig({
  browser: "chrome",
  manifestVersion: 3,
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "WhoLeft",
    short_name: "WhoLeft",
    description:
      "Analyze Instagram followers and unfollows locally in your own browser session without sharing credentials.",
    permissions: ["activeTab", "scripting", "storage"],
    action: {
      default_title: "WhoLeft",
    },
    options_page: "options.html",
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});

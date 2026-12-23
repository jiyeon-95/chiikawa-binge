import stylex from "@stylexjs/unplugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages 프로젝트 사이트는 /<레포 이름>/ 아래에서 서빙된다
  base: "/chiikawa-binge/",
  plugins: [stylex.vite(), react()],
});

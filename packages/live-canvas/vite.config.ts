import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Vite 설정 파일
 * React 애플리케이션을 위한 Vite 빌드 도구 설정을 정의합니다.
 *
 * @returns {import('vite').UserConfig} Vite 설정 객체
 *
 * @see {@link https://vite.dev/config/ Vite 설정 문서}
 */
export default defineConfig({
  plugins: [react()],
});

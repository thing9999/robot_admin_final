import { atom } from "jotai";

/**
 * 색상 설정 인터페이스
 * 키-값 쌍으로 색상 정보를 저장합니다.
 */
export interface color {
  [key: string]: string;
}

/**
 * 커스텀 색상 설정을 관리하는 atom
 * 애플리케이션에서 사용하는 다양한 색상들을 정의합니다.
 */
export const ccc = atom<color>({
  dot: "#00FFFF",
  aim_dot: "#0FFFFF",
  arrow: "#ff0000",
  line: "#ffabc0",
});

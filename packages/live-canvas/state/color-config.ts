import { atom } from "jotai";

// CustomColorConfig

export interface color {
  [key: string]: string;
}

export const ccc = atom<color>({
  dot: "#00FFFF",
  aim_dot: "#0FFFFF",
  arrow: "#ff0000",
  line: "#ffabc0",
});

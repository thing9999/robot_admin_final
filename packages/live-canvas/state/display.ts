import { atom } from "jotai";

export const scanDataSWAtom = atom({
  scanAll: false,
  mousePosition: false,
  framse: false,
  submap: false,
  front: true,
  rear: true,
});

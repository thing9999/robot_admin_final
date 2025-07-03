import { atom } from "jotai";

export const scanDataSWAtom = atom({
  scanAll: true,
  mousePosition: false,
  front: true,
  rear: true,
  submap: true,
  framse: false,
});

export const FileModeAtom = atom("mapping");

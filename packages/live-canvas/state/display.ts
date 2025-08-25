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
export const MousePosAtom = atom({ x: 0, y: 0 });
export const MouseCoordAtom = atom({ x: 0, y: 0 });
export const GlobalRobotPositionAtom = atom({ x: 0, y: 0, yaw: 0 });

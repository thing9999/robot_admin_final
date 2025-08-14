import { atom } from "jotai";

export const CameraPoseAtom = atom([0, 0, 0]);
export const ZoomLevelAtom = atom(20);
export const TrackingModeAtom = atom(false);
export const InitPoseSWATOM = atom(false);
export const MovePositionAtom = atom();

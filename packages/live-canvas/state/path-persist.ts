import { atom } from "jotai";

export type Ipp = {
  idx: string;
  position: { x: number; y: number; z: number };
  angle: number;
  color: string;
  name: string;
  nid: number;
  children: string[];
  params: [{ key: string; val: string }];
  mesh: {};
};
export const CurrentAngleAtom = atom<Ipp>();
export const DeletePointAtom = atom<Ipp>();
export const MousePositionAtom = atom({
  x: 0,
  y: 0,
  idx: "",
});

export const PathListAtom = atom<Ipp[]>([]);

export const SelectedPoint = atom<Ipp>({
  idx: "",
  position: { x: 0, y: 0, z: 0 },
  angle: 0,
  color: "",
  name: "",
  children: [],
  params: [{ key: "", val: "" }],
  mesh: {},
});

export const LineListAtom = atom({});

export const PathMenuAtom = atom({
  open: false,
  x: 0,
  y: 0,
  draw: "none", // none , ow , rt
});

export const PathMenuToggle = atom({ open: false });

export const lineAtom = atom(true);

// 모드 atom 추가
export const DrawingModeAtom = atom<"point" | "line" | "select" | "lock">(
  "select"
);

export const PathDataAtom = atom({
  graph: {
    edges: [],
    nodes: [],
  },
});

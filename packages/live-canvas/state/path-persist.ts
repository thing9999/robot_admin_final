import { atom } from "jotai";

type Ipp = {
  idx: string;
  x: number;
  y: number;
  angle: number;
  color: string;
  name: string;
  prs: [{ key: string; val: string }];
};

export const PathListAtom = atom<Ipp[]>([]);
export const SelectedPath = atom({
  idx: 0,
  x: 0,
  y: 0,
  angle: 0,
  color: "",
  name: "",
});

export const PathMenuAtom = atom({
  open: false,
  x: 0,
  y: 0,
  draw: "none", // none , ow , rt
});

export const PathMenuToggle = atom({ open: false });

export const lineAtom = atom(true);

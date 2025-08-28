import { atom } from "jotai";

/**
 * 경로 포인트 인터페이스
 * 경로 상의 각 포인트의 정보를 정의합니다.
 */
export type Ipp = {
  /** 포인트 고유 식별자 */
  idx: string;
  /** 포인트의 3D 위치 */
  position: { x: number; y: number; z: number };
  /** 포인트의 각도 */
  angle: number;
  /** 포인트의 색상 */
  color: string;
  /** 포인트의 이름 */
  name: string;
  /** 포인트의 네트워크 ID */
  nid: number;
  /** 하위 포인트들의 ID 배열 */
  children: string[];
  /** 포인트의 추가 파라미터 */
  params: [{ key: string; val: string }];
  /** 3D 메시 객체 */
  mesh: {};
};

/**
 * 현재 각도를 관리하는 atom
 * 선택된 포인트의 각도 정보를 저장합니다.
 */
export const CurrentAngleAtom = atom<Ipp>();

/**
 * 삭제할 포인트를 관리하는 atom
 * 삭제 대상 포인트의 정보를 저장합니다.
 */
export const DeletePointAtom = atom<Ipp>();

/**
 * 마우스 위치를 관리하는 atom
 * 마우스의 위치와 관련 포인트 ID를 저장합니다.
 */
export const MousePositionAtom = atom({
  x: 0,
  y: 0,
  idx: "",
});

/**
 * 경로 목록을 관리하는 atom
 * 모든 경로 포인트들의 배열을 저장합니다.
 */
export const PathListAtom = atom<Ipp[]>([]);

/**
 * 선택된 포인트를 관리하는 atom
 * 현재 선택된 포인트의 정보를 저장합니다.
 */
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

/**
 * 라인 목록을 관리하는 atom
 * 경로 라인들의 정보를 저장합니다.
 */
export const LineListAtom = atom({});

/**
 * 경로 메뉴를 관리하는 atom
 * 경로 관련 메뉴의 상태를 저장합니다.
 */
export const PathMenuAtom = atom({
  open: false,
  x: 0,
  y: 0,
  draw: "none", // none , ow , rt
});

/**
 * 경로 메뉴 토글을 관리하는 atom
 * 경로 메뉴의 열림/닫힘 상태를 저장합니다.
 */
export const PathMenuToggle = atom({ open: false });

/**
 * 라인 표시를 관리하는 atom
 * 라인 표시 여부를 저장합니다.
 */
export const lineAtom = atom(true);

/**
 * 그리기 모드를 관리하는 atom
 * 현재 그리기 모드를 저장합니다.
 */
export const DrawingModeAtom = atom<"point" | "line" | "select" | "lock">(
  "select"
);

/**
 * 경로 데이터를 관리하는 atom
 * 전체 경로 그래프 데이터를 저장합니다.
 */
export const PathDataAtom = atom({
  graph: {
    edges: [],
    nodes: [],
  },
});

/**
 * 로봇의 경로 이동에 사용돼는 path 선택시 저장되는정보
 *
 */

export const PathNodeAtom = atom("");

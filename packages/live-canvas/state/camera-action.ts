import { atom } from "jotai";

/**
 * 카메라 위치를 관리하는 atom
 * 카메라의 3D 공간상 위치를 저장합니다.
 */
export const CameraPoseAtom = atom([0, 0, 0]);

/**
 * 줌 레벨을 관리하는 atom
 * 카메라의 줌 레벨을 저장합니다.
 */
export const ZoomLevelAtom = atom(20);

/**
 * 추적 모드를 관리하는 atom
 * 카메라 추적 모드의 활성화 상태를 저장합니다.
 */
export const TrackingModeAtom = atom(false);

/**
 * 초기 포즈 설정 스위치를 관리하는 atom
 * 초기 포즈 설정 모드의 활성화 상태를 저장합니다.
 */
export const InitPoseSWATOM = atom(false);

/**
 * 이동 위치를 관리하는 atom
 * 로봇의 이동할 위치 정보를 저장합니다.
 */
export const MovePositionAtom = atom();

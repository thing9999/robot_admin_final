import { atom } from "jotai";

/**
 * 스캔 데이터 표시 설정을 관리하는 atom
 * 각종 스캔 데이터의 표시 여부를 제어합니다.
 */
export const scanDataSWAtom = atom({
  scanAll: true,
  mousePosition: false,
  front: true,
  rear: true,
  submap: true,
  framse: false,
});

/**
 * 파일 모드를 관리하는 atom
 * 현재 애플리케이션의 파일 모드를 저장합니다.
 */
export const FileModeAtom = atom("mapping");

/**
 * 마우스 위치를 관리하는 atom
 * 화면상의 마우스 좌표를 저장합니다.
 */
export const MousePosAtom = atom({ x: 0, y: 0 });

/**
 * 마우스 월드 좌표를 관리하는 atom
 * 3D 공간상의 마우스 좌표를 저장합니다.
 */
export const MouseCoordAtom = atom({ x: 0, y: 0 });

/**
 * 전역 로봇 위치를 관리하는 atom
 * 로봇의 현재 위치와 방향을 저장합니다.
 */
export const GlobalRobotPositionAtom = atom({ x: 0, y: 0, yaw: 0 });

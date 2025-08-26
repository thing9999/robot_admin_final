/**
 * 라이브 캔버스 애플리케이션에서 사용하는 상수들
 */

/** 최대 포인트 개수 */
export const MAX_POINTS = 100000;

/** 웹소켓 재연결 간격 (밀리초) */
export const WS_RECONNECT_INTERVAL = 5000;

/** 디바운스 시간 (밀리초) */
export const DEBOUNCE_MS = 100;

/** 포인트 크기 */
export const POINT_SIZE = 0.1;

/** 선형 보간 계수 */
export const LERP_FACTOR = 0.1;

/**
 * 색상 상수 객체
 * 각종 스캔 데이터와 맵의 색상을 정의합니다.
 */
export const COLORS = {
  /** 서브맵 색상 */
  submap: "#66ccff",
  /** 후방 스캔 색상 */
  rearScan: "#33ff33",
  /** 전방 스캔 색상 */
  frontScan: "#ff3333",
  /** 글로벌 맵 색상 */
  globalMap: "#ffffff",
};

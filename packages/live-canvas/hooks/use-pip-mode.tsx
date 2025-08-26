import { useState, useEffect, useRef } from "react";

/**
 * Picture-in-Picture 모드를 관리하는 커스텀 훅
 * 캔버스를 PiP 모드로 전환하고 관리하는 기능을 제공합니다.
 *
 * @param {React.RefObject<HTMLCanvasElement>} canvasRef - 캔버스 요소 참조
 * @returns {Object} PiP 모드 상태와 제어 함수들
 * @returns {boolean} returns.isPiPActive - PiP 모드 활성화 상태
 * @returns {Function} returns.togglePiP - PiP 모드 토글 함수
 *
 * @example
 * ```tsx
 * const { isPiPActive, togglePiP } = usePictureInPicture(canvasRef);
 *
 * return (
 *   <button onClick={togglePiP}>
 *     {isPiPActive ? 'PiP 종료' : 'PiP 시작'}
 *   </button>
 * );
 * ```
 */
export const usePictureInPicture = (
  canvasRef: React.RefObject<HTMLCanvasElement>
) => {
  const [isPiPActive, setIsPiPActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  /**
   * PiP 모드를 토글하는 함수
   * 현재 상태에 따라 PiP 모드를 시작하거나 종료합니다.
   */
  const togglePiP = async () => {
    if (!canvasRef.current || !videoRef.current) {
      console.error("PiP: 캔버스 또는 비디오 요소가 없음");
      return;
    }

    try {
      if (isPiPActive) {
        await document.exitPictureInPicture();
        setIsPiPActive(false);
        console.log("PiP: 모드 종료");
      } else {
        const stream = canvasRef.current.captureStream(30);
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        await videoRef.current.requestPictureInPicture();
        setIsPiPActive(true);
        console.log("PiP: 모드 시작");
      }
    } catch (error) {
      console.error("PiP: 오류:", error);
    }
  };

  /**
   * 비디오 요소 초기화 및 이벤트 리스너 설정
   * PiP 모드 진입/종료 이벤트를 처리합니다.
   */
  useEffect(() => {
    const video = document.createElement("video");
    video.style.display = "none";
    video.autoplay = true;
    document.body.appendChild(video);
    videoRef.current = video;

    video.addEventListener("enterpictureinpicture", () => {
      setIsPiPActive(true);
      console.log("PiP: 모드 진입");
    });
    video.addEventListener("leavepictureinpicture", () => {
      setIsPiPActive(false);
      console.log("PiP: 모드 종료");
    });

    return () => {
      if (videoRef.current) {
        document.body.removeChild(videoRef.current);
        videoRef.current = null;
      }
    };
  }, []);

  return { isPiPActive, togglePiP };
};

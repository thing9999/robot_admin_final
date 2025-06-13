import { useState, useEffect, useRef } from "react";

export const usePictureInPicture = (
  canvasRef: React.RefObject<HTMLCanvasElement>
) => {
  const [isPiPActive, setIsPiPActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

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

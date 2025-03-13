/* Deprecated - Not being used anymore */
import React, { useState, useEffect, useRef } from 'react';

function WebcamCanvasQualityTest() {
    const [stream, setStream] = useState(null);
    const canvasRef = useRef(null);
    const videoRef = useRef(null);

    useEffect(() => {
        async function getStream() {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            setStream(stream);
        }
        getStream();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (canvasRef.current && stream) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();

            const drawFrame = () => {
                const canvas = canvasRef.current;
                const w = canvas.width;
                const h = canvas.height;

                const ctx = canvas.getContext('2d');
                const video = videoRef.current;


                const mycode = false;
                if (mycode) {
                    ctx.clearRect(0, 0, w, h);

                    const canvasAspectRatio = w / h;
                    const videoAspectRatio = video.videoWidth / video.videoHeight;
                    let renderWidth, renderHeight;

                    if (videoAspectRatio > canvasAspectRatio) {
                        renderWidth = w;
                        renderHeight = renderWidth / videoAspectRatio;
                    } else {
                        renderHeight = h;
                        renderWidth = renderHeight * videoAspectRatio;
                    }

                    const x = w / 2 - renderWidth / 2;
                    const y = h / 2 - renderHeight / 2;

                    ctx.drawImage(video, x, y, renderWidth, renderHeight);
                } else {
                    canvas.width = videoRef.current.videoWidth / 2;
                    canvas.height = videoRef.current.videoHeight / 2;
                    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                }

                requestAnimationFrame(drawFrame);
            };

            drawFrame();
        }
    }, [stream]);

    return (<>
        <canvas ref={canvasRef}></canvas>
        video:
        <video ref={videoRef} style={{ display: 'none' }}></video>
    </>);
}

export default WebcamCanvasQualityTest;

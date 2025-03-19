import * as fabric from "fabric";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import scan from "./scan.json";
import { getPosition } from "@common/calc";
import styled from "styled-components";

interface IuseCanvas {
  canvasId: string;
  size?: {
    width?: number;
    height?: number;
  };
}

const rainbow = ["#ffcc66", "#ccff66", "#66ccff", "#ff6fcf", "#ff6666"];
const rainbowEnd = rainbow.length - 1;

export const Canvas = (options: IuseCanvas) => {
  const canvasRef = useRef<any>(null);
  const [parentSize, setParentSize] = useState({ x: 0, y: 0 });
  const outterRef = useRef<any>(null);
  const [mousePosition, setMousePosition] = useState({ left: 0, top: 0 });
  const [crit, setCrit] = useState({
    x: 650,
    y: 350,
  });

  const handleResize = () => {
    // setParentSize({
    //   x: outterRef.current.offsetWidth,
    //   y: outterRef.current.offsetHeight,
    // });
    canvasRef.current.setWidth(outterRef.current?.offsetWidth);
    canvasRef.current.setHeight(outterRef.current?.offsetHeight);

    canvasRef.current.renderAll();
  };

  useLayoutEffect(() => {
    window.addEventListener(
      "resize",
      () => {
        handleResize();
      },
      false
    );
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // useEffect(() => {
  //   const ws = new WebSocket("ws://10.231.181.187:9090");
  //   ws.onmessage = (e: any) => {
  //     console.log(e);
  //     if (e.topic === "MAPPING") {
  //       console.log(Object.keys(e));
  //       // if(e.data.keys().includes('scan'))
  //       // e.data.tf.transforms[0].transform
  //     }
  //     // const position = JSON.parse(e.data);
  //     // console.log(position);
  //     // console.log(position.transforms[0].transform.translation);
  //   };
  // }, []);

  const keyDownEvent = (e: any) => {
    if (e.code === "Space") {
      canvasRef.current.space = true;
    }
  };

  const keyUpEvent = (e: any) => {
    if (e.code === "Space") {
      canvasRef.current.space = false;
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", keyDownEvent);

    return () => {
      window.addEventListener("keydown", keyDownEvent);
    };
  }, []);

  useEffect(() => {
    window.addEventListener("keyup", keyUpEvent);

    return () => {
      window.addEventListener("keyup", keyUpEvent);
    };
  }, []);

  const mouseMoveEvent = (e: any) => {
    setMousePosition({ left: e.pageX, top: e.pageY });
  };

  useLayoutEffect(() => {
    document.addEventListener("mousemove", mouseMoveEvent);

    return document.addEventListener("mousemove", mouseMoveEvent);
  }, []);

  useLayoutEffect(() => {
    canvasRef.current = new fabric.Canvas("live", {
      imageSmoothingEnabled: true,
    });

    handleResize();

    let gridSize = 50; // 현재 그리드 크기
    const fixedFontSize = 12; // 텍스트 크기 고정
    const initialGridSize = 50; // 초기 그리드 크기 (리셋 기준)
    const maxGridSize = 100; // 최대 그리드 크기
    const minGridSize = 10; // 최소 그리드 크기

    // 캔버스 원점을 중앙으로 이동
    canvasRef.current.viewportTransform = [
      1,
      0,
      0,
      1,
      canvasRef.current.width / 2,
      canvasRef.current.height / 2,
    ];

    const gridCenter = new fabric.Circle({
      left: 0,
      top: 0,
      fill: "#d4d4d",
      objectCaching: false,
      selectable: false,
      hasControls: false,
    });

    function createGrid(size: any) {
      canvasRef.current.getObjects().forEach((obj: any) => {
        if (obj.type === "line" || obj.type === "text")
          canvasRef.current.remove(obj);
      });

      const vpt = canvasRef.current.viewportTransform;
      const offsetX = -vpt[4]; // 뷰포트 x 오프셋
      const offsetY = -vpt[5]; // 뷰포트 y 오프셋

      // 수평선과 숫자 생성 (음수 포함)
      for (
        let i = Math.floor(offsetY / size) - 1;
        i <= Math.ceil((canvasRef.current.height + offsetY) / size) + 1;
        i++
      ) {
        const y = i * size;
        canvasRef.current.add(
          new fabric.Line(
            [
              offsetX - canvasRef.current.width,
              y,
              offsetX + canvasRef.current.width * 2,
              y,
            ],
            {
              stroke: "#ccc",
              selectable: false,
              evented: false,
            }
          )
        );
        if (i % 5 === 0) {
          canvasRef.current.add(
            new fabric.Text(`${y}`, {
              left: offsetX + 5,
              top: y - fixedFontSize / 2,
              fontSize: fixedFontSize,
              fill: "#000",
              selectable: false,
              evented: false,
              scaleX: 1,
              scaleY: 1,
            })
          );
        }
      }

      // 수직선과 숫자 생성 (음수 포함, bottom에 표시)
      for (
        let i = Math.floor(offsetX / size) - 1;
        i <= Math.ceil((canvasRef.current.width + offsetX) / size) + 1;
        i++
      ) {
        const x = i * size;
        canvasRef.current.add(
          new fabric.Line(
            [
              x,
              offsetY - canvasRef.current.height,
              x,
              offsetY + canvasRef.current.height * 2,
            ],
            {
              stroke: "#ccc",
              selectable: false,
              evented: false,
            }
          )
        );
        if (i % 5 === 0) {
          canvasRef.current.add(
            new fabric.Text(`${x}`, {
              left: x - fixedFontSize / 2,
              top: offsetY + canvasRef.current.height - fixedFontSize - 5, // bottom에 표시
              fontSize: fixedFontSize,
              fill: "#000",
              selectable: false,
              evented: false,
              scaleX: 1,
              scaleY: 1,
            })
          );
        }
      }
    }
    createGrid(gridSize);
    canvasRef.current.add(gridCenter);
    canvasRef.current.renderAll();

    canvasRef.current.wrapperEl.addEventListener("wheel", (event: any) => {
      event.preventDefault();

      const canvas = canvasRef.current;
      const zoomFactor = 1.1; // 줌 배율
      let currentZoom = canvas.getZoom();
      const maxZoom = 20;
      const minZoom = 0.1;

      // 마우스 포인터 위치
      const pointer = canvas.getPointer(event, true);
      const zoomPoint = { x: pointer.x, y: pointer.y };

      // 휠 방향에 따라 줌 조정
      if (event.deltaY > 0) {
        currentZoom /= zoomFactor; // 줌아웃
      } else {
        currentZoom *= zoomFactor; // 줌인
      }

      // 줌 범위 제한
      if (currentZoom > maxZoom) currentZoom = maxZoom;
      if (currentZoom < minZoom) currentZoom = minZoom;

      // 마우스 포인터 위치를 기준으로 줌 적용
      // canvas.zoomToPoint(zoomPoint, currentZoom);

      // 그리드 크기 조정
      if (event.deltaY > 0) {
        gridSize = Math.min(gridSize + 10, maxGridSize);
      } else {
        gridSize = Math.max(gridSize - 10, minGridSize);
      }

      // 최대/최소 크기에 도달하면 리셋
      if (gridSize === maxGridSize || gridSize === minGridSize) {
        gridSize = initialGridSize;
      }

      // 그리드와 숫자 업데이트
      createGrid(gridSize);
      canvas.renderAll();
    });

    canvasRef.current.on("mouse:down", (opt: any) => {
      var evt = opt.e;
      if (canvasRef.current.space === true) {
        canvasRef.current.isDragging = true;
        canvasRef.current.selection = false;
        canvasRef.current.lastPosX = evt.clientX;
        canvasRef.current.lastPosY = evt.clientY;
        canvasRef.current.setCursor("grab");
      }
    });
    canvasRef.current.on("mouse:move", function (opt: any) {
      if (canvasRef.current.isDragging) {
        const e = opt.e;
        const deltaX = e.clientX - canvasRef.current.lastPosX;
        const deltaY = e.clientY - canvasRef.current.lastPosY;
        const vpt = canvasRef.current.viewportTransform;

        vpt[4] += deltaX; // x축 이동
        vpt[5] += deltaY; // y축 이동
        canvasRef.current.setViewportTransform(vpt);

        canvasRef.current.lastPosX = e.clientX;
        canvasRef.current.lastPosY = e.clientY;
        createGrid(gridSize);
        canvasRef.current.renderAll();
      }
    });
    canvasRef.current.on("mouse:up", function (opt: any) {
      // on mouse up we want to recalculate new interaction
      // for all objects, so we call setViewportTransform
      // canvasRef.current.setViewportTransform(
      //   canvasRef.current.viewportTransform
      // );
      canvasRef.current.isDragging = false;
      // canvasRef.current.selection = false;
      canvasRef.current.setCursor("default");
    });

    return () => canvasRef.current.dispose();
  }, []);

  //  init
  useLayoutEffect(() => {
    handleResize();
  }, []);

  return (
    <>
      <div
        id={"cur"}
        style={{
          // border: "1px solid #000000",
          width: "100px",
          height: "100px",
          position: "fixed",
          left: mousePosition.left + 10,
          top: mousePosition.top + 10,
          zIndex: 100,
        }}
      >
        x : {mousePosition.left} <br /> y : {mousePosition.top}
      </div>

      <div
        id="outter"
        ref={outterRef}
        style={{ width: "100%", height: "100%", position: "relative" }}
      >
        <canvas
          id={"live"}
          // ref={canvasRef}
          // width={parentSize.x}
          // height={parentSize.y}
          // style={{ width: "1400px", height: "900px" }}
          // style={{ border: "1px solid #000" }}
        >
          {/* {console.log(outterRef.current.style)} */}
        </canvas>
      </div>
    </>
  );
};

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

  const outterRef = useRef<any>(null);
  const [mousePosition, setMousePosition] = useState({ left: 0, top: 0 });
  const [crit, setCrit] = useState({
    x: 650,
    y: 350,
  });

  useEffect(() => {
    const ws = new WebSocket("ws://10.231.181.187:9090");
    ws.onmessage = (e: any) => {
      console.log(e);
      if (e.data.includes("MAPPING")) {
        const originData = JSON.parse(e.data);
        const sc = originData.data.scan;
        // console.log(Object.keys(sc.ranges).length);

        for (let i = 0; i < Object.keys(sc.ranges).length; i++) {
          if (sc.ranges[i]) {
            const gp = getPosition({
              ranges: sc.ranges[i],
              rangesIdx: i,
              angleMin: sc.angel_min,
              angleIncrement: sc.angle_increment,
            });
          }

          // console.log(gp);
        }

        // if(e.data.keys().includes('scan'))
        // e.data.tf.transforms[0].transform
      }
      // const position = JSON.parse(e.data);
      // console.log(position);
      // console.log(position.transforms[0].transform.translation);
    };
  }, []);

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

  const handleResize = () => {
    canvasRef.current.setHeight(outterRef.current?.clientHeight);
    canvasRef.current.setWidth(outterRef.current?.clientWidth);
    canvasRef.current.renderAll();
  };

  const mouseMoveEvent = (e: any) => {
    setMousePosition({ left: e.pageX, top: e.pageY });
  };

  useLayoutEffect(() => {
    document.addEventListener("mousemove", mouseMoveEvent);

    return document.addEventListener("mousemove", mouseMoveEvent);
  }, []);

  useLayoutEffect(() => {
    canvasRef.current = new fabric.Canvas("live", {
      imageSmoothingEnabled: false,
      width: 1800,
      height: 900,
    });

    canvasRef.current.setWidth(window.innerWidth);
    canvasRef.current.setHeight(window.innerHeight);

    const ZOOM_MIN = 1;
    const ZOOM_MAX = 5;

    const options = {
      lineCount: 25,
      distance: 15,
      width: canvasRef.current.width,
      height: canvasRef.current.height,
      param: {
        stroke: "#ebebeb",
        strokeWidth: 1,
        selectable: false,
      },
    };

    const gridCenter = new fabric.Circle({
      left: 0,
      top: 0,
      fill: "#000000",
      objectCaching: false,
      selectable: false,
      hasControls: false,
    });

    canvasRef.current.add(gridCenter);

    const createGrid = (options: any, canvas: any) => {
      const lines: any = [];
      const gridNumberX: any = []; // X축 숫자
      const gridNumberY: any = []; // Y축 숫자

      const staticCanvas = new fabric.StaticCanvas();
      staticCanvas.setHeight(options.distance * options.lineCount);
      staticCanvas.setWidth(options.distance * options.lineCount);

      // 그리드 선 생성
      for (let i = 0; i < options.lineCount; i++) {
        const distance = i * options.distance;
        const horizontal = new fabric.Line(
          [distance, 0, distance, options.lineCount * options.distance],
          options.param
        );
        const vertical = new fabric.Line(
          [0, distance, options.lineCount * options.distance, distance],
          options.param
        );

        lines.push([vertical, horizontal]);

        if (i % 5 === 0) {
          horizontal.set({ stroke: "#cccccc" });
          vertical.set({ stroke: "#cccccc" });
        }
        staticCanvas.add(horizontal, vertical);
      }

      // X축 숫자 생성 (0을 중앙에, 상단 고정)
      const centerX = canvas.width / 2 - 18; // 캔버스 중앙 X 좌표
      // const fixedScreenX =  // 0이 중앙에
      console.log(canvas.width);
      console.log(centerX);
      // const zoom = canvas.getZoom();
      for (let i = -100; i <= 100; i++) {
        // if (i % 10 === 0) {
        const fixedScreenX = centerX + i * 15 * 5;
        const fixedScreenY = 20; // 상단에 고정
        const gridNoX = new fabric.IText(String(i), {
          left: fixedScreenX,
          top: 20,
          selectable: false,
          fontSize: 20,
          originX: "center",
          originY: "center",
          // axis: "x",
        });
        gridNoX.set("fixedScreenX", fixedScreenX);
        gridNoX.set("fixedScreenY", fixedScreenY);
        canvas.add(gridNoX);
        gridNumberX.push(gridNoX);
        // }
      }

      // Y축 숫자 생성 (0을 중앙에, 왼쪽 고정)
      const centerY = canvas.height / 2; // 캔버스 중앙 Y 좌표
      for (let i = -12; i <= 12; i++) {
        if (i % 5 === 0) {
          const fixedScreenX = 20; // 왼쪽에 고정
          const fixedScreenY = centerY + i * options.distance; // 0이 중앙에
          const gridNoY = new fabric.IText(String(i * 10), {
            left: 20,
            top: fixedScreenY,
            selectable: false,
            fontSize: 20,
            originX: "center",
            originY: "center",
            axis: "y",
          });
          gridNoY.set("fixedScreenX", fixedScreenX);
          gridNoY.set("fixedScreenY", fixedScreenY);
          canvas.add(gridNoY);
          gridNumberY.push(gridNoY);
        }
      }

      const getCoefficient = (zoom: any) => {
        let coefficient = options.distance;
        let min = ZOOM_MIN;
        let max = ZOOM_MAX;

        while (min < max) {
          if (min <= zoom) {
            coefficient = options.distance / min;
          }
          min *= 5;
        }
        return coefficient;
      };

      // 텍스트 위치 업데이트 함수
      const updateTextPosition = (zoom: number) => {
        const vpt = canvas.viewportTransform;
        // X축 숫자: 상단 고정, X축 패닝 반영
        gridNumberX.forEach((no: any, idx: number) => {
          const newFontSize = 20 / zoom;
          const newLeft = no.fixedScreenX; // X축 이동 반영
          const newTop = (no.fixedScreenY - vpt[5]) / zoom; // 상단 고정

          no.set({
            left: newLeft,
            top: newTop,
            fontSize: newFontSize,
          });
        });

        // Y축 숫자: 왼쪽 고정, Y축 중앙 기준
        gridNumberY.forEach((no: any) => {
          const newFontSize = 20 / zoom;
          const newLeft = no.fixedScreenX / zoom; // 왼쪽 고정
          const newTop = no.fixedScreenY / zoom; // Y축 위치 고정
          no.set({
            left: Math.max(newLeft, 10 / zoom), // 왼쪽 최소값
            top: Math.max(newTop, 10 / zoom), // 상단 최소값
            fontSize: newFontSize,
          });
          // bringToFront 안전하게 호출
          if (typeof no.bringToFront === "function") {
            no.bringToFront();
          } else {
            // console.warn("bringToFront is not available on:", no);
            // canvas.moveTo(no, canvas.getObjects().length - 1); // 대체 방법
          }
        });
      };

      return {
        updateOfZoom: (zoom: any) => {
          const coefficient = getCoefficient(zoom);
          const distance = coefficient * zoom;

          // 그리드 선 업데이트
          staticCanvas.setHeight(distance * options.lineCount);
          staticCanvas.setWidth(distance * options.lineCount);

          lines.forEach(([verticalLine, horizontalLine]: any, i: any) => {
            verticalLine.top = i * distance;
            verticalLine.width = distance * options.lineCount;
            verticalLine.setCoords();

            horizontalLine.left = i * distance;
            horizontalLine.height = distance * options.lineCount;
            horizontalLine.setCoords();
          });

          const pattern = new fabric.Pattern({
            source: staticCanvas.toCanvasElement(),
            repeat: "repeat",
          });
          pattern.patternTransform = [1 / zoom, 0, 0, 1 / zoom, 0, 0];
          canvas.set("backgroundColor", pattern);

          // 텍스트 위치 업데이트
          updateTextPosition(zoom);

          canvas.renderAll();
        },
      };
    };

    const grid = createGrid(options, canvasRef.current);
    grid.updateOfZoom(1);

    // 휠 이벤트: 마우스 위치 기준 줌
    canvasRef.current.on("mouse:wheel", (opt: any) => {
      const { deltaY, offsetX, offsetY } = opt.e;
      let zoom = canvasRef.current.getZoom();

      zoom *= 1.01 ** deltaY; // 줌 배율
      if (zoom > ZOOM_MAX) {
        zoom = ZOOM_MAX;
      }
      if (zoom < ZOOM_MIN) {
        zoom = ZOOM_MIN;
      }

      // 마우스 위치를 기준으로 줌
      canvasRef.current.zoomToPoint({ x: offsetX, y: offsetY }, zoom);
      grid.updateOfZoom(zoom);

      // 패닝 (휠로 이동)
      // canvasRef.current.relativePan({ x: -opt.e.deltaX, y: -opt.e.deltaY });
    });

    canvasRef.current.on("mouse:down", (opt: any) => {
      var evt = opt.e;
      if (canvasRef.current.space === true) {
        canvasRef.current.isDragging = true;
        canvasRef.current.selection = false;
        canvasRef.current.lastPosX = evt.clientX;
        canvasRef.current.lastPosY = evt.clientY;
      }
    });

    canvasRef.current.on("mouse:move", function (opt: any) {
      if (canvasRef.current.isDragging) {
        var e = opt.e;
        var vpt = canvasRef.current.viewportTransform;
        vpt[4] += e.clientX - canvasRef.current.lastPosX; // X축 이동
        vpt[5] += e.clientY - canvasRef.current.lastPosY; // Y축 이동
        canvasRef.current.requestRenderAll();
        canvasRef.current.lastPosX = e.clientX;
        canvasRef.current.lastPosY = e.clientY;

        grid.updateOfZoom(canvasRef.current.getZoom());
      }
    });

    canvasRef.current.on("mouse:up", function (opt: any) {
      canvasRef.current.setViewportTransform(
        canvasRef.current.viewportTransform
      );
      canvasRef.current.isDragging = false;
      canvasRef.current.selection = true;
    });

    return () => canvasRef.current.dispose();
  }, []);

  useLayoutEffect(() => {
    handleResize();
  }, []);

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
  {
    /* <div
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
      </div> */
  }
  return (
    <div
      id="outter"
      ref={outterRef}
      style={{
        height: "95%",
        width: "95%",
        // width: "1800px",
        // height: "850px",

        boxShadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px",
      }}
    >
      <canvas
        id={"live"}
        ref={canvasRef}
        // style={{ border: "1px solid #000" }}
      ></canvas>
    </div>
  );
};

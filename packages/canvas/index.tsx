import React, { useCallback } from "react";
import * as fabric from "fabric";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getPosition } from "@common/calc";
import center from "./center.png";
import target from "./target.png";
import zin from "./zin.png";
import zout from "./zout.png";
// import { Application, extend } from "@pixi/react";
// import { Container, Graphics, Sprite } from "pixi.js";

// extend({
//   Container,
//   Graphics,
//   Sprite,
// });

interface IuseCanvas {
  canvasId: string;
  size?: {
    width?: number;
    height?: number;
  };
}

interface Point {
  x: number;
  y: number;
}

const ZOOM_MIN = 0.05;
const ZOOM_MAX = 50;

// 상수 정의

export const Canvas = (options: IuseCanvas) => {
  const canvasRef = useRef<any>(null);
  const outterRef = useRef<any>(null);
  const centerRef = useRef<any>(null);

  const lefttopLcd = useState();
  const leftBottomLcd = useState();

  const rightTopLcd = useState();
  const rightBottomLcd = useState();

  const dotsRef = useRef<fabric.Circle[]>([]);
  const dotsRef2 = useRef<fabric.Circle[]>([]);
  const dotsRef3 = useRef<fabric.Circle[]>([]);

  const [zoom, setZoom] = useState();

  // Worker 참조 추가
  const workerRef = useRef<Worker | null>(null);

  // WebSocket 메시지 핸들러 내부 수정
  useEffect(() => {
    const ws = new WebSocket("ws://10.231.181.187:8001/ws");
    ws.onopen = () => {
      console.log("WebSocket connection opened");
      ws.send(
        JSON.stringify({ event: "events", data: "Hello from the client!" })
      );
    };
    ws.onmessage = (e: any) => {
      const tfsc = JSON.parse(e.data);
      const currentZoom = canvasRef.current.getZoom();

      const positions: { x: number; y: number }[] = [];
      const positions2: { x: number; y: number }[] = [];
      const positions3: { x: number; y: number }[] = [];

      if (Object.keys(tfsc).some((r: any) => r === "rear_scan")) {
        for (let i = 0; i < tfsc.rear_scan.length; i++) {
          positions.push({
            x: tfsc.rear_scan[i].x,
            y: -tfsc.rear_scan[i].y,
          });
        }
      } else if (Object.keys(tfsc).some((r: any) => r === "front_scan")) {
        for (let o = 0; o < tfsc.front_scan.length; o++) {
          positions2.push({
            x: tfsc.front_scan[o].x,
            y: -tfsc.front_scan[o].y,
          });
        }
      } else if (Object.keys(tfsc).some((r: any) => r === "robot")) {
        let gridCenter: any;
        if (!gridCenter) {
          gridCenter = new fabric.Circle({
            left: tfsc.robot.x,
            top: -tfsc.robot.y,
            fill: "#b3413c",
            radius: 0.6,
            scaleX: 1,
            scaleY: 1,
            originX: "center",
            originY: "center",
            objectCaching: false,
            selectable: false,
            hasControls: false,
          });
          canvasRef.current.add(gridCenter);
        } else {
          gridCenter.set({
            left: tfsc.robot.x,
            top: -tfsc.robot.y,
          });
          canvasRef.current.set(gridCenter);
        }
      } else if (Object.keys(tfsc).some((r: any) => r === "submap")) {
        const origin = {
          x: tfsc.submap.origin[0].x || 0,
          y: -tfsc.submap.origin[0].y || 0,
          yaw: tfsc.submap.origin[0].yaw * (Math.PI / 180),
        };

        for (let s = 0; s < tfsc.submap.points.length; s++) {
          const transformedPoint = transformPoint(
            {
              x: tfsc.submap.points[s].x,
              y: -tfsc.submap.points[s].y,
            },
            origin
          );

          positions3.push({
            x: transformedPoint.x,
            y: -transformedPoint.y,
          });
        }
      }

      // 점 생성/업데이트 로직
      if (dotsRef.current.length === 0) {
        positions.forEach((pos) => {
          const dot = new fabric.Circle({
            left: pos.x,
            top: pos.y,
            radius: 0.8 / currentZoom,
            fill: "red",
            selectable: false,
            objectCaching: false,
            originX: "center",
            originY: "center",
          });
          dotsRef.current.push(dot);
          canvasRef.current.add(dot);
        });
      } else {
        positions.forEach((pos, idx) => {
          if (idx < dotsRef.current.length) {
            dotsRef.current[idx].set({
              left: pos.x,
              top: pos.y,
              radius: 0.8 / currentZoom,
            });
          } else {
            const dot = new fabric.Circle({
              left: pos.x,
              top: pos.y,
              radius: 0.8 / currentZoom,
              fill: "red",
              selectable: false,
              objectCaching: false,
              originX: "center",
              originY: "center",
            });
            dotsRef.current.push(dot);
            canvasRef.current.add(dot);
          }
        });
      }

      if (dotsRef2.current.length === 0) {
        positions2.forEach((pos) => {
          const dot = new fabric.Circle({
            left: pos.x,
            top: pos.y,
            radius: 0.8 / currentZoom,
            fill: "blue",
            selectable: false,
            objectCaching: false,
            originX: "center",
            originY: "center",
          });
          dotsRef2.current.push(dot);
          canvasRef.current.add(dot);
        });
      } else {
        positions2.forEach((pos, idx) => {
          if (idx < dotsRef2.current.length) {
            dotsRef2.current[idx].set({
              left: pos.x,
              top: pos.y,
              radius: 0.8 / currentZoom,
            });
          } else {
            const dot = new fabric.Circle({
              left: pos.x,
              top: pos.y,
              radius: 0.8 / currentZoom,
              fill: "blue",
              selectable: false,
              objectCaching: false,
              originX: "center",
              originY: "center",
            });
            dotsRef2.current.push(dot);
            canvasRef.current.add(dot);
          }
        });
      }

      if (dotsRef3.current.length === 0) {
        positions3.forEach((pos) => {
          const dot = new fabric.Circle({
            left: pos.x,
            top: pos.y,
            radius: 0.8 / currentZoom,
            fill: "green",
            selectable: false,
            objectCaching: false,
            originX: "center",
            originY: "center",
          });
          dotsRef3.current.push(dot);
          canvasRef.current.add(dot);
        });
      } else {
        positions3.forEach((pos, idx) => {
          if (idx < dotsRef3.current.length) {
            dotsRef3.current[idx].set({
              left: pos.x,
              top: pos.y,
              radius: 0.8 / currentZoom,
            });
          } else {
            const dot = new fabric.Circle({
              left: pos.x,
              top: pos.y,
              radius: 0.8 / currentZoom,
              fill: "green",
              selectable: false,
              objectCaching: false,
              originX: "center",
              originY: "center",
            });
            dotsRef3.current.push(dot);
            canvasRef.current.add(dot);
          }
        });
      }

      canvasRef.current.requestRenderAll();
    };

    return () => ws.close();
  }, []);

  const handleResize = () => {
    canvasRef.current.setHeight(outterRef.current?.clientHeight);
    canvasRef.current.setWidth(outterRef.current?.clientWidth);
    const vpt = canvasRef.current.viewportTransform;
    vpt[4] = canvasRef.current.getWidth() / 2;
    vpt[5] = canvasRef.current.getHeight() / 2;
    canvasRef.current.setViewportTransform(vpt);
    canvasRef.current.renderAll();
  };

  useLayoutEffect(() => {
    canvasRef.current = new fabric.Canvas("live", {
      imageSmoothingEnabled: false,
      renderOnAddRemove: false,
      skipTargetFind: true,
      selection: false,
      preserveObjectStacking: false,
      enableRetinaScaling: false,
      objectCaching: false,
      stateful: false,
    });

    handleResize();

    const gridOptions = {
      lineCount: 25,
      distance: 15,
      param: {
        stroke: "#ebebeb",
        strokeWidth: 1,
        selectable: false,
      },
    };
    let center_dot = false;
    const createGrid = (options: any, canvas: any) => {
      const lines: any = [];
      const gridNumberX: any = [];
      const gridNumberY: any = [];

      const staticCanvas = new fabric.StaticCanvas();
      staticCanvas.setHeight(options.distance * options.lineCount);
      staticCanvas.setWidth(options.distance * options.lineCount);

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

      // X축 숫자: 중앙을 0으로 설정
      for (let i = -50; i <= 50; i++) {
        // lineCount에 맞게 범위 조정
        const fixedScreenX = i * options.distance * 10;
        const gridNoX = new fabric.IText(String(i * 10), {
          // 숫자를 5 단위로 표시
          left: fixedScreenX,
          top: 20,
          selectable: false,
          fontSize: 20,
          opacity: 0.2,
          originX: "center",
          originY: "center",
          objectCaching: false,
        });
        gridNoX.set("fixedScreenX", fixedScreenX);
        gridNoX.set("fixedScreenY", 20);
        canvas.add(gridNoX);
        gridNumberX.push(gridNoX);
      }

      // Y축 숫자: 중앙을 0으로 설정
      for (let i = -50; i <= 50; i++) {
        const fixedScreenY = i * options.distance * 10;
        const gridNoY = new fabric.IText(String(i * 10), {
          left: 20,
          top: fixedScreenY,
          selectable: false,
          fontSize: 20,
          opacity: 0.2,
          originX: "center",
          originY: "center",
          objectCaching: false,
        });
        gridNoY.set("fixedScreenX", 20);
        gridNoY.set("fixedScreenY", fixedScreenY);
        canvas.add(gridNoY);
        gridNumberY.push(gridNoY);
      }

      const getCoefficient = (zoom: any) => {
        let coefficient = options.distance;
        let min = ZOOM_MIN;
        let max = ZOOM_MAX;
        while (min < max) {
          if (min <= zoom) coefficient = options.distance / min;
          min *= 3;
        }
        return coefficient;
      };

      const updateTextPosition = (zoom: number) => {
        const vpt = canvas.viewportTransform;
        gridNumberX.forEach((no: any) => {
          const newFontSize = 20 / zoom;
          const newLeft = no.fixedScreenX;
          const newTop = (no.fixedScreenY - vpt[5]) / zoom;
          no.set({ left: newLeft, top: newTop, fontSize: newFontSize });
        });
        gridNumberY.forEach((no: any) => {
          const newFontSize = 20 / zoom;
          const newLeft = (no.fixedScreenX - vpt[4]) / zoom;
          const newTop = no.fixedScreenY;
          no.set({ left: newLeft, top: newTop, fontSize: newFontSize });
          if (typeof no.bringToFront === "function") no.bringToFront();
        });
      };

      return {
        updateOfZoom: (zoom: any) => {
          const coefficient = getCoefficient(zoom);
          const distance = coefficient * zoom;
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
          updateTextPosition(zoom);
          setZoom(zoom);
          canvas.requestRenderAll();
        },
      };
    };

    canvasRef.current.grid = createGrid(gridOptions, canvasRef.current);
    canvasRef.current.grid.updateOfZoom(1);

    canvasRef.current.on("mouse:wheel", (opt: any) => {
      opt.e.preventDefault();
      opt.e.stopPropagation();

      const { deltaY, offsetX, offsetY } = opt.e;
      let zoom = canvasRef.current.getZoom();
      zoom *= 1.005 ** deltaY;
      zoom = Math.min(Math.max(zoom, ZOOM_MIN), ZOOM_MAX);

      // 점 크기 업데이트 최적화
      const newRadius = 0.8 / zoom;
      const updateDots = (dots: fabric.Circle[]) => {
        for (let i = 0; i < dots.length; i++) {
          if (dots[i]) {
            dots[i].set({
              radius: newRadius,
              scaleX: 1,
              scaleY: 1,
            });
          }
        }
      };

      // 일괄 업데이트
      canvasRef.current.discardActiveObject();
      updateDots(dotsRef.current);
      updateDots(dotsRef2.current);
      updateDots(dotsRef3.current);

      canvasRef.current.zoomToPoint({ x: offsetX, y: offsetY }, zoom);

      // requestAnimationFrame을 사용하여 렌더링 최적화
      requestAnimationFrame(() => {
        canvasRef.current.grid.updateOfZoom(zoom);
        canvasRef.current.requestRenderAll();
      });
    });

    canvasRef.current.on("mouse:down", (opt: any) => {
      const evt = opt.e;
      canvasRef.current.isDragging = true;
      canvasRef.current.selection = false;
      canvasRef.current.lastPosX = evt.clientX;
      canvasRef.current.lastPosY = evt.clientY;
    });

    canvasRef.current.on("mouse:move", (opt: any) => {
      if (canvasRef.current.isDragging) {
        const e = opt.e;
        const vpt = canvasRef.current.viewportTransform;
        vpt[4] += e.clientX - canvasRef.current.lastPosX;
        vpt[5] += e.clientY - canvasRef.current.lastPosY;

        canvasRef.current.lastPosX = e.clientX;
        canvasRef.current.lastPosY = e.clientY;

        // 드래그 중 렌더링 최적화
        requestAnimationFrame(() => {
          canvasRef.current.requestRenderAll();
          canvasRef.current.grid.updateOfZoom(canvasRef.current.getZoom());
        });
      }
    });

    canvasRef.current.on("mouse:up", () => {
      canvasRef.current.setViewportTransform(
        canvasRef.current.viewportTransform
      );
      canvasRef.current.isDragging = false;
      canvasRef.current.selection = true;
    });

    return () => canvasRef.current.dispose();
  }, []);

  // 좌표 변환 함수 추가
  const transformPoint = (
    point: { x: number; y: number },
    origin: { x: number; y: number; yaw: number }
  ) => {
    // 원점으로 이동
    const dx = point.x;
    // - origin.x;
    const dy = point.y;
    // - origin.y;

    // yaw 각도로 회전 변환 (라디안 변환)
    const cosTheta = Math.cos(origin.yaw);
    const sinTheta = Math.sin(origin.yaw);

    return {
      x:
        Math.cos(origin.yaw) * point.x -
        Math.sin(origin.yaw) * point.y +
        origin.x,
      y:
        Math.sin(origin.yaw) * point.x +
        Math.cos(origin.yaw) * point.y +
        origin.y,
    };
  };

  useLayoutEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // addTestPoints 함수 수정
  const addTestPoints = useCallback(() => {
    const TEST_POINTS_COUNT = 10000;
    const currentZoom = canvasRef.current.getZoom();

    // 기존 점들 제거
    dotsRef.current.forEach((dot) => canvasRef.current.remove(dot));
    dotsRef.current = [];

    try {
      // Worker 생성
      if (!workerRef.current) {
        workerRef.current = new Worker(
          new URL("./pointsWorker.ts", import.meta.url),
          { type: "module" }
        );

        workerRef.current.onerror = (error) => {
          console.error("Worker error:", error);
        };

        // Worker 메시지 핸들러
        workerRef.current.onmessage = (e: MessageEvent) => {
          // Float32Array로 데이터 받기
          const points = new Float32Array(e.data);

          // 렌더링 일시 중지
          canvasRef.current.renderOnAddRemove = false;

          // 점들을 일괄 생성
          const circles = [];
          for (let i = 0; i < points.length; i += 2) {
            circles.push(
              new fabric.Circle({
                left: points[i],
                top: points[i + 1],
                radius: 0.8 / currentZoom,
                fill: "red",
                selectable: false,
                objectCaching: false,
                originX: "center",
                originY: "center",
                strokeWidth: 0,
              })
            );
          }

          // 모든 점을 한번에 추가
          canvasRef.current.add(...circles);
          dotsRef.current.push(...circles);

          // 메모리 최적화를 위해 requestAnimationFrame 사용
          requestAnimationFrame(() => {
            canvasRef.current.renderOnAddRemove = true;
            canvasRef.current.requestRenderAll();
          });
        };
      }

      // Worker에 작업 요청
      workerRef.current.postMessage({
        count: TEST_POINTS_COUNT,
        range: 100,
      });
    } catch (error) {
      console.error("Error in addTestPoints:", error);
    }
  }, []);

  // cleanup 추가
  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  return (
    <div
      id="outter"
      ref={outterRef}
      style={{
        background: "rgba(255, 255, 255, 0.2)",
        borderRadius: "5px",
        // boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
        backdropFilter: "blur(1px)",
        WebkitBackdropFilter: "blur(1px)",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        position: "relative",
        display: "flex",
        height: "100%",
        width: "100%",
        boxSizing: "content-box",
      }}
    >
      <div
        style={{
          background: "rgba(255, 255, 255, 0.2)",
          borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "450px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "10px",
          left: "20px",
          zIndex: "50",
        }}
      >
        <h3>Pose initialization</h3>
      </div>
      <div
        style={{
          background: "rgba(255, 255, 255, 0.2)",
          borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "200px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "480px",
          left: "20px",
          zIndex: "50",
        }}
      >
        <h3>System inputs</h3>
      </div>

      <div
        style={{
          background: "rgba(255, 255, 255, 0.2)",
          borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "150px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "10px",
          right: "20px",
          zIndex: "50",
          flexDirection: "column",
        }}
      >
        <h3>System</h3>
        2.6.0.28R
        <br />
        state : Configuration
        <br />
        CPU: 8%
        <br />
      </div>
      <div
        style={{
          background: "rgba(255, 255, 255, 0.2)",
          // borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "200px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "170px",
          right: "20px",
          zIndex: "50",
          flexDirection: "column",
        }}
      >
        <h3>Localization Outputs Localization</h3>
        <br /> - Map Matching: odom <br />- Pose: (-, -) m; - °
      </div>
      <div
        style={{
          background: "rgba(255, 255, 255, 0.2)",
          // borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "200px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "370px",
          right: "20px",
          zIndex: "50",
          flexDirection: "column",
        }}
      >
        <h3>View</h3>
        <br />
        Localization Outputs error message: - Map Matching: - Pose: (-, -) m;
        - °
      </div>

      <canvas id="live" ref={canvasRef} style={{ boxSizing: "content-box" }} />
      <div
        style={{
          boxShadow: "1px",
          border: "1px solid #4b4b4b4b",
          display: "flex",
          position: "fixed",
          bottom: "100px",
          left: "50%",
          padding: "10px",
          borderRadius: "5px",
          flexDirection: "row",
          justifyContent: "space-between",
          gap: "15px",
          background: "#ffffff",
          userSelect: "none",
        }}
      >
        <div
          style={{ cursor: "pointer" }}
          onClick={() => {
            let zoom = canvasRef.current.getZoom();
            const vpt = canvasRef.current.viewportTransform;
            vpt[4] = canvasRef.current.getWidth() / 2;
            vpt[5] = canvasRef.current.getHeight() / 2;
            canvasRef.current.setViewportTransform(vpt);
            canvasRef.current.renderAll();
            canvasRef.current.grid.updateOfZoom(zoom);
          }}
        >
          <img src={center} height={20} width={20} />
        </div>
        <div style={{ cursor: "pointer" }}>
          <img src={target} height={20} width={20} />
        </div>
        <div
          style={{ cursor: "pointer" }}
          onClick={() => {
            let zoom = canvasRef.current.getZoom();
            zoom *= 1.2 ** -1;
            if (zoom > ZOOM_MAX) zoom = ZOOM_MAX;
            if (zoom < ZOOM_MIN) zoom = ZOOM_MIN;
            canvasRef.current.zoomToPoint(
              {
                x: canvasRef.current.width / 2,
                y: canvasRef.current.height / 2,
              },
              zoom
            );
            canvasRef.current.grid.updateOfZoom(zoom);
          }}
        >
          <img src={zout} height={20} width={20} />
        </div>
        <div
          style={{ cursor: "pointer" }}
          onClick={() => {
            let zoom = canvasRef.current.getZoom();
            zoom *= 1.2;
            if (zoom > ZOOM_MAX) zoom = ZOOM_MAX;
            if (zoom < ZOOM_MIN) zoom = ZOOM_MIN;
            canvasRef.current.zoomToPoint(
              {
                x: canvasRef.current.width / 2,
                y: canvasRef.current.height / 2,
              },
              zoom
            );
            canvasRef.current.grid.updateOfZoom(zoom);
          }}
        >
          <img src={zin} height={20} width={20} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "20px",
          right: "20px",
          zIndex: 50,
        }}
      >
        <button
          onClick={addTestPoints}
          style={{
            padding: "8px 16px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Add 20K Test Points
        </button>
      </div>
    </div>
  );
};

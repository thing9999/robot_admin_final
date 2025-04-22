import React from "react";
import * as fabric from "fabric";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getPosition } from "@common/calc";
import center from "./center.png";
import target from "./target.png";
import zin from "./zin.png";
import zout from "./zout.png";

interface IuseCanvas {
  canvasId: string;
  size?: {
    width?: number;
    height?: number;
  };
}

const ZOOM_MIN = 0.05;
const ZOOM_MAX = 50;

// 상수 정의
const MAX_POINTS = 1000;
const BATCH_SIZE = 100;

// Point Pool 클래스 정의
class PointPool {
  private pool: fabric.Circle[] = [];
  private active: fabric.Circle[] = [];

  constructor(initialSize: number, canvas: fabric.Canvas) {
    for (let i = 0; i < initialSize; i++) {
      const dot = new fabric.Circle({
        radius: 0.8,
        selectable: false,
        objectCaching: false,
        originX: "center",
        originY: "center",
        visible: false,
      });
      canvas.add(dot);
      this.pool.push(dot);
    }
  }

  acquire(x: number, y: number, color: string, zoom: number) {
    let dot = this.pool.pop();
    if (!dot) {
      dot = new fabric.Circle({
        radius: 0.8,
        selectable: false,
        objectCaching: false,
        originX: "center",
        originY: "center",
      });
    }

    dot.set({
      left: x,
      top: y,
      fill: color,
      radius: 0.8 / zoom,
      visible: true,
    });

    this.active.push(dot);
    return dot;
  }

  release(dot: fabric.Circle) {
    const index = this.active.indexOf(dot);
    if (index > -1) {
      this.active.splice(index, 1);
      dot.set({ visible: false });
      this.pool.push(dot);
    }
  }

  releaseAll() {
    this.active.forEach((dot) => {
      dot.set({ visible: false });
      this.pool.push(dot);
    });
    this.active = [];
  }
}

// 디바운스 함수
const debounce = (func: Function, wait: number) => {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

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

  // WebSocket 메시지 핸들러 내부 수정
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8001/ws");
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
            top: tfsc.robot.y,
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
            top: tfsc.robot.y,
          });
          canvasRef.current.set(gridCenter);
        }
      } else if (Object.keys(tfsc).some((r: any) => r === "submap")) {
        const origin = {
          x: tfsc.submap.origin[0].x || 0,
          y: tfsc.submap.origin[0].y || 0,
          yaw: tfsc.submap.origin[0].yaw * (Math.PI / 180),
        };

        for (let s = 0; s < tfsc.submap.points.length; s++) {
          const transformedPoint = transformPoint(
            {
              x: tfsc.submap.points[s].x,
              y: tfsc.submap.points[s].y,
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
      renderOnAddRemove: true, // 자동 렌더링 비활성화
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
      const { deltaY, offsetX, offsetY } = opt.e;
      let zoom = canvasRef.current.getZoom();
      zoom *= 1.005 ** deltaY;
      if (zoom > ZOOM_MAX) zoom = ZOOM_MAX;
      if (zoom < ZOOM_MIN) zoom = ZOOM_MIN;

      // 모든 점들의 크기 업데이트
      const updateDots = (dots: fabric.Circle[]) => {
        dots.forEach((dot) => {
          if (dot) {
            dot.set({
              radius: 0.8 / zoom,
              scaleX: 1,
              scaleY: 1,
            });
            dot.setCoords();
          }
        });
      };

      // 각 dotsRef 업데이트
      updateDots(dotsRef.current);
      updateDots(dotsRef2.current);
      updateDots(dotsRef3.current);

      canvasRef.current.zoomToPoint({ x: offsetX, y: offsetY }, zoom);
      canvasRef.current.grid.updateOfZoom(zoom);

      // 모든 점들을 앞으로 가져오기
      [...dotsRef.current, ...dotsRef2.current, ...dotsRef3.current].forEach(
        (dot) => {
          if (dot) {
            dot.moveTo(999); // 높은 zIndex 값으로 이동
          }
        }
      );

      canvasRef.current.requestRenderAll();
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
        canvasRef.current.requestRenderAll();
        canvasRef.current.lastPosX = e.clientX;
        canvasRef.current.lastPosY = e.clientY;
        canvasRef.current.grid.updateOfZoom(canvasRef.current.getZoom());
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
    </div>
  );
};

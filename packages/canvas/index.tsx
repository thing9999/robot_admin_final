import * as fabric from "fabric";
import { useEffect, useLayoutEffect, useRef } from "react";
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

export const Canvas = (options: IuseCanvas) => {
  const canvasRef = useRef<any>(null);
  const outterRef = useRef<any>(null);
  const dotsRef = useRef<fabric.Circle[]>([]);

  const handleResize = () => {
    canvasRef.current.setHeight(outterRef.current?.clientHeight);
    canvasRef.current.setWidth(outterRef.current?.clientWidth);
    const vpt = canvasRef.current.viewportTransform;
    vpt[4] = canvasRef.current.getWidth() / 2;
    vpt[5] = canvasRef.current.getHeight() / 2;
    canvasRef.current.setViewportTransform(vpt);
    canvasRef.current.renderAll();
  };

  // 유클리드 거리로 중복 점 제거 함수
  const removeOverlappingDots = (
    positions: { x: number; y: number }[],
    threshold = 10
  ) => {
    const unique = [positions[0] || { x: 0, y: 0 }]; // 첫 번째 값이 없으면 기본값
    for (let i = 1; i < positions.length; i++) {
      const pos = positions[i];
      // const isUnique = unique.every((u) => {
      //   const dx = pos.x - u.x;
      //   const dy = pos.y - u.y;
      //   return Math.sqrt(dx * dx + dy * dy) > threshold; // 유클리드 거리 계산
      // });
      // if (isUnique) unique.push(pos);
    }
    return positions;
  };

  useLayoutEffect(() => {
    canvasRef.current = new fabric.Canvas("live", {
      imageSmoothingEnabled: false,
      renderOnAddRemove: false, // 자동 렌더링 비활성화
    });

    handleResize();

    const ZOOM_MIN = 1;
    const ZOOM_MAX = 5;

    const gridOptions = {
      lineCount: 25,
      distance: 15,
      param: {
        stroke: "#ebebeb",
        strokeWidth: 1,
        selectable: false,
      },
    };

    const gridCenter = new fabric.Circle({
      left: 0,
      top: 0,
      fill: "#da1b1b",
      radius: 5,
      originX: "center",
      originY: "center",
      objectCaching: false,
      selectable: false,
      hasControls: false,
    });
    canvasRef.current.add(gridCenter);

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
      for (let i = -12; i <= 12; i++) {
        // lineCount에 맞게 범위 조정
        const fixedScreenX = i * options.distance * 5;
        const gridNoX = new fabric.IText(String(i * 5), {
          // 숫자를 5 단위로 표시
          left: fixedScreenX,
          top: 20,
          selectable: false,
          fontSize: 20,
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
      for (let i = -12; i <= 12; i++) {
        const fixedScreenY = i * options.distance * 5;
        const gridNoY = new fabric.IText(String(i * 5), {
          left: 20,
          top: fixedScreenY,
          selectable: false,
          fontSize: 20,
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
          min *= 5;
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
          canvas.requestRenderAll();
        },
      };
    };

    const grid = createGrid(gridOptions, canvasRef.current);
    grid.updateOfZoom(1);

    canvasRef.current.on("mouse:wheel", (opt: any) => {
      const { deltaY, offsetX, offsetY } = opt.e;
      let zoom = canvasRef.current.getZoom();
      zoom *= 1.01 ** deltaY;
      if (zoom > ZOOM_MAX) zoom = ZOOM_MAX;
      if (zoom < ZOOM_MIN) zoom = ZOOM_MIN;
      canvasRef.current.zoomToPoint({ x: offsetX, y: offsetY }, zoom);
      grid.updateOfZoom(zoom);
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
        grid.updateOfZoom(canvasRef.current.getZoom());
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

  useEffect(() => {
    const ws = new WebSocket("ws://10.231.181.187:8080");
    ws.onmessage = (e: any) => {
      const sc = JSON.parse(e.data);
      const positions: { x: number; y: number }[] = [];

      // 모든 점의 위치 계산 (샘플링 적용)
      for (let i = 0; i < 1456; i++) {
        if (sc.ranges[i]) {
          const gp = getPosition({
            ranges: sc.ranges[i],
            rangesIdx: i,
            angleMin: sc.angle_min,
            angleIncrement: sc.angle_increment,
          });
          positions.push({ x: gp.x * 10, y: gp.y * 10 }); // 스케일 조정
        }
      }

      // 중복 점 제거
      const uniquePositions = removeOverlappingDots(positions, 10); // 10px 임계값

      if (dotsRef.current.length === 0) {
        // 초기 점 생성
        uniquePositions.forEach((pos) => {
          const dot = new fabric.Circle({
            left: pos.x,
            top: pos.y,
            radius: 1,
            fill: "red",
            selectable: false,
            objectCaching: false,
          });
          dotsRef.current.push(dot);
          canvasRef.current.add(dot);
        });
      } else {
        // 기존 점 업데이트
        uniquePositions.forEach((pos, idx) => {
          if (idx < dotsRef.current.length) {
            dotsRef.current[idx].set({ left: pos.x, top: pos.y });
          } else {
            const dot = new fabric.Circle({
              left: pos.x,
              top: pos.y,
              radius: 1,
              fill: "red",
              selectable: false,
              objectCaching: false,
            });
            dotsRef.current.push(dot);
            canvasRef.current.add(dot);
          }
        });

        // 남는 점 제거
        // while (dotsRef.current.length > uniquePositions.length) {
        //   const dot = dotsRef.current.pop();
        //   canvasRef.current.remove(dot);
        // }
      }

      canvasRef.current.requestRenderAll();
    };

    return () => ws.close();
  }, []);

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
        position: "relative",
        display: "flex",
        height: "95%",
        width: "100%",
        boxSizing: "content-box",
      }}
    >
      <canvas id="live" ref={canvasRef} style={{ boxSizing: "content-box" }} />
    </div>
  );
};

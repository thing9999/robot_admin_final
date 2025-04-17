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

  const [zoom, setZoom] = useState();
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
      canvasRef.current.zoomToPoint({ x: offsetX, y: offsetY }, zoom);
      canvasRef.current.grid.updateOfZoom(zoom);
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

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8001/ws");
    ws.onopen = () => {
      console.log("WebSocket connection opened");
      ws.send(
        JSON.stringify({ event: "events", data: "Hello from the client!" })
      );
    };
    ws.onmessage = (e: any) => {
      // const sc = JSON.parse(e.data).scan;
      // const originData = JSON.parse(e);
      const positions: { x: number; y: number }[] = [];
      const positions2: { x: number; y: number }[] = [];
      const tfsc = JSON.parse(e.data);
      console.log(Object.keys(tfsc));
      console.log(Object.keys(tfsc).some((r: any) => r === "rear_scan"));
      if (Object.keys(tfsc).some((r: any) => r === "rear_scan")) {
        console.log(tfsc.rear_scan);
        for (let i = 0; i < tfsc.rear_scan.length; i++) {
          positions.push({
            x: tfsc.rear_scan[i].x * 5,
            y: tfsc.rear_scan[i].y * 5,
          });
        }
      } else if (Object.keys(tfsc).some((r: any) => r === "front_scan")) {
        console.log(tfsc.front_scan);
        for (let o = 0; o < tfsc.front_scan.length; o++) {
          positions2.push({
            x: tfsc.front_scan[o].x * 5,
            y: tfsc.front_scan[o].y * 5,
          });
        }
      }

      // console.log(typeof tfsc.rear_scan);

      // 중복 점 제거
      if (dotsRef.current.length === 0) {
        // 초기 점 생성
        positions.forEach((pos) => {
          const dot = new fabric.Circle({
            left: pos.x,
            top: pos.y,
            radius: 0.8,
            fill: "red",
            selectable: false,
            objectCaching: false,
            scaleX: 1,
            scaleY: 1,
          });
          dotsRef.current.push(dot);
          canvasRef.current.add(dot);
        });
      } else {
        // 기존 점 업데이트
        positions.forEach((pos, idx) => {
          if (idx < dotsRef.current.length) {
            dotsRef.current[idx].set({ left: pos.x, top: pos.y });
          } else {
            const dot = new fabric.Circle({
              left: pos.x,
              top: pos.y,
              radius: 0.8,
              fill: "red",
              selectable: false,
              objectCaching: false,
            });
            dotsRef.current.push(dot);
            canvasRef.current.add(dot);
          }
        });
        if (dotsRef2.current.length === 0) {
          positions2.forEach((pos) => {
            const dot = new fabric.Circle({
              left: pos.x,
              top: pos.y,
              radius: 0.8,
              fill: "blue",
              selectable: false,
              objectCaching: false,
              scaleX: 1,
              scaleY: 1,
            });
            dotsRef2.current.push(dot);
            canvasRef.current.add(dot);
          });
        } else {
          positions2.forEach((pos, idx) => {
            if (idx < dotsRef2.current.length) {
              dotsRef2.current[idx].set({ left: pos.x, top: pos.y });
            } else {
              const dot = new fabric.Circle({
                left: pos.x,
                top: pos.y,
                radius: 0.8,
                fill: "blue",
                selectable: false,
                objectCaching: false,
              });
              dotsRef2.current.push(dot);
              canvasRef.current.add(dot);
            }
          });
        }
      }

      // const tf = JSON.parse(e.data).tf;

      // // if (center_point === false) {

      // const gridCenter = new fabric.Circle({
      //   left: tf.transforms[0].translation.x * 5,
      //   top: tf.transforms[0].translation.y * 5,
      //   fill: "blue",
      //   radius: 3,
      //   originX: "center",
      //   originY: "center",
      //   objectCaching: false,
      //   selectable: false,
      //   hasControls: false,
      // });

      // canvasRef.current.add(gridCenter);
      // }
      // else {
      //   gridCenter.set({
      //     left: tf.transforms[0].translation.x * 5,
      //     top: tf.transforms[0].translation.y * 5,
      //   });
      //   canvasRef.current.add(gridCenter);
      // }

      // if (sc.type === "tf_static") {
      //   // data.transforms.forEach((t) => {
      //   //   tfStaticTransforms[`${t.frame_id}:${t.child_frame_id}`] = t;
      //   //   if (t.child_frame_id === "laser_frame") {
      //   //     const px = canvas.width / 2 + t.translation.x * scale;
      //   //     const py = canvas.height / 2 - t.translation.y * scale;
      //   //     ctx.fillStyle = "red";
      //   //     ctx.beginPath();
      //   //     ctx.arc(px, py, 5, 0, Math.PI * 2);
      //   //     ctx.fill();
      //   //   }
      //   // });
      // }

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

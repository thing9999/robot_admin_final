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

  const handleResize = () => {
    canvasRef.current.setHeight(outterRef.current?.clientHeight);
    canvasRef.current.setWidth(outterRef.current?.clientWidth);
    canvasRef.current.renderAll();
  };

  const mouseMoveEvent = (e: any) => {
    setMousePosition({ left: e.pageX, top: e.pageY });
    // curRef.current.style.left = e.pageX + 10;
    // curRef.current.style.top = e.pageY + 10;
  };

  useLayoutEffect(() => {
    document.addEventListener("mousemove", mouseMoveEvent);

    return document.addEventListener("mousemove", mouseMoveEvent);
  }, []);

  useLayoutEffect(() => {
    canvasRef.current = new fabric.Canvas("live", {
      imageSmoothingEnabled: false,
    });

    canvasRef.current.setWidth(window.innerWidth);
    canvasRef.current.setHeight(window.innerHeight);

    const ZOOM_MIN = 1;
    const ZOOM_MAX = 20;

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
      // left: canvasRef.current.width / 15 / 2,
      top: canvasRef.current.height / 2,
      fill: "#000000",
      objectCaching: false,
      selectable: false,
      hasControls: false,
    });

    canvasRef.current.add(gridCenter);

    // const createRuler = () => {

    //   staticCanvas.setHeight(options.distance * options.lineCount);
    //   staticCanvas.setWidth(options.distance * options.lineCount);

    //   for (let i = 0; i < 500; i++) {
    //     const distance = i * options.distance;
    //     const gridNumber = new fabric.Textbox(String(i * 100), {
    //       left: (15 * 5 - 5) * i,
    //       top: 20,
    //       selectable: false,
    //       fontSize: 20,
    //       fixedWidth: 10,
    //     });
    //     canvasRef.current.add(gridNumber);
    //   }
    // };

    const createGrid = (options: any, canvas: any) => {
      const lines: any = [];
      const gridNumber: any = [];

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

        // for (let i = 0; i < gridWidth / options.distance; i++) {

        // }
        lines.push([vertical, horizontal]);

        if (i % 5 === 0) {
          horizontal.set({ stroke: "#cccccc" });
          vertical.set({ stroke: "#cccccc" });
        }
        staticCanvas.add(horizontal);
        staticCanvas.add(vertical);
      }

      for (let y = 1; y < options.lineCount; y++) {
        const zoom = canvasRef.current.getZoom();
        const gridNo = new fabric.IText(String(y), {
          left: (y * options.distance) / zoom,
          top: 50,
          selectable: false,
          fontSize: 20,
          originX: "center",
          originY: "center",
          scaleX: 1,
          scaleY: 1,
          // absolutePositioned: true,
          // lockMovementX: false,
          // lockMovementY: false,
          // lockScalingX: false,
          // lockScalingY: false,
          // lockScalingFlip: false,
        });

        canvasRef.current.add(gridNo);
        gridNumber.push(gridNo);
      }

      const getCoefficient = (zoom: any) => {
        let coefficient = options.distance;

        let min = ZOOM_MIN;
        const max = ZOOM_MAX;

        while (min < max) {
          if (min <= zoom) {
            coefficient = options.distance / min;
          }
          min *= 5;
        }

        return coefficient;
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
          const vpt = canvas.viewportTransform;
          gridNumber.forEach((no: any, idx: number) => {
            // no.textTransform = [1 / zoom, 0, 0, 1 / zoom, 0, 0];
            const newFontSize = 20 / zoom;
            no.set({
              top: (50 - vpt[5]) / zoom,
              left: (15 * 5 * idx - vpt[4]) / zoom,
            });
            // no.patternTransform = [1 / zoom, 0, 0, 1 / zoom, 0, 0];
            no.set("fontSize", newFontSize);
          });

          pattern.patternTransform = [1 / zoom, 0, 0, 1 / zoom, 0, 0];

          // canvas.fill = pattern;
          canvas.set("backgroundColor", pattern, () => {});

          canvas.renderAll();
        },
      };
    };

    const grid = createGrid(options, canvasRef.current);

    grid.updateOfZoom(1);

    canvasRef.current.on("mouse:wheel", (opt: any) => {
      const { deltaY, offsetX, offsetY } = opt.e;
      let zoom = canvasRef.current.getZoom();
      // if (opt.e.ctrlKey) {
      zoom *= 1.01 ** deltaY;
      if (zoom > ZOOM_MAX) zoom = ZOOM_MAX;
      if (zoom < ZOOM_MIN) zoom = ZOOM_MIN;

      canvasRef.current.zoomToPoint({ x: offsetX, y: offsetY }, zoom);
      console.log(zoom);
      grid.updateOfZoom(zoom);

      canvasRef.current.relativePan({ x: -opt.e.deltaX, y: -opt.e.deltaY });
    });

    // for (let i: any = 0; i < 1000; i++) {
    //   if (scan.ranges[`${i}`]) {
    //     const { x, y } = getPosition({
    //       ranges: scan.ranges[`${i}`],
    //       rangesIdx: i,
    //       angleMin: scan.angle_min,
    //       angleIncrement: scan.angle_increment,
    //     });

    //     const dot = new fabric.Circle({
    //       left: x * 10 + crit.x,
    //       top: y * 10 + crit.y,
    //       radius: 3,
    //       fill: "#000000",
    //       objectCaching: false,
    //     });
    //     canvasRef.current.add(dot);
    //   }
    // }

    // canvasRef.current.on("mouse:wheel", function (opt: any) {
    //   var delta = opt.e.deltaY;
    //   var zoom = canvasRef.current.getZoom();
    //   zoom *= 0.999 ** delta;
    //   if (zoom > 20) zoom = 20;
    //   if (zoom < 0.01) zoom = 0.01;
    //   canvasRef.current.setZoom(zoom);
    //   opt.e.preventDefault();
    //   opt.e.stopPropagation();
    // });

    canvasRef.current.on("mouse:down", (opt: any) => {
      var evt = opt.e;

      console.log();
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
        vpt[4] += e.clientX - canvasRef.current.lastPosX;
        vpt[5] += e.clientY - canvasRef.current.lastPosY;
        canvasRef.current.requestRenderAll();
        canvasRef.current.lastPosX = e.clientX;
        canvasRef.current.lastPosY = e.clientY;

        grid.updateOfZoom(canvasRef.current.getZoom());
      }
    });
    canvasRef.current.on("mouse:up", function (opt: any) {
      // on mouse up we want to recalculate new interaction
      // for all objects, so we call setViewportTransform
      canvasRef.current.setViewportTransform(
        canvasRef.current.viewportTransform
      );
      canvasRef.current.isDragging = false;
      canvasRef.current.selection = true;
    });

    return () => canvasRef.current.dispose();
  }, []);

  //  init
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

  return (
    <div
      id="outter"
      ref={outterRef}
      style={{ width: "100%", height: "100%", overflow: "hidden" }}
    >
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
      <canvas
        id={"live"}
        ref={canvasRef}
        // style={{ border: "1px solid #000" }}
      ></canvas>
    </div>
  );
};

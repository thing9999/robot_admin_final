import * as fabric from "fabric";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import scan from "./scan.json";
import styled from "styled-components";
// @ts-nocheck

interface IuseCanvas {
  canvasId: string;
  size?: {
    width?: number;
    height?: number;
  };
}

interface StockContainer {
  ratio: number;
}

const getRandomInt = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};
const rainbow = ["#ffcc66", "#ccff66", "#66ccff", "#ff6fcf", "#ff6666"];
const rainbowEnd = rainbow.length - 1;

export const Canvas = (options: IuseCanvas) => {
  const canvasRef = useRef<any>(null);
  const outterRef = useRef<any>(null);
  console.log(scan.ranges[0]);
  const [crit, setCrit] = useState({
    x: 50,
    y: 150,
  });

  useEffect(() => {}, []);

  const handleResize = () => {
    canvasRef.current.setHeight(outterRef.current?.clientHeight);
    canvasRef.current.setWidth(outterRef.current?.clientWidth);
    canvasRef.current.renderAll();
  };

  useLayoutEffect(() => {
    const rect = new fabric.Rect({
      width: 50,
      height: 50,
      left: 350,
      top: 100,
      stroke: "#aaf",
      strokeWidth: 5,
      fill: "#faa",
      selectable: false,
    });

    canvasRef.current = new fabric.Canvas(options.canvasId);

    for (let i = 0; i < 1000; i++) {
      const dot = new fabric.Circle({
        left: getRandomInt(270, 1000) + crit.x,
        top: getRandomInt(0, 350) + crit.y,
        radius: 3,
        fill: rainbow[getRandomInt(0, rainbowEnd)],
        objectCaching: false,
      });
      canvasRef.current.add(dot);
    }

    canvasRef.current.on("mouse:wheel", function (opt: any) {
      var delta = opt.e.deltaY;
      var zoom = canvasRef.current.getZoom();
      zoom *= 0.999 ** delta;
      if (zoom > 20) zoom = 20;
      if (zoom < 0.01) zoom = 0.01;
      canvasRef.current.setZoom(zoom);
      opt.e.preventDefault();
      opt.e.stopPropagation();
    });

    canvasRef.current.on("mouse:down", function (opt: any) {
      var evt = opt.e;

      // if (evt.altKey === true) {
      canvasRef.current.isDragging = true;
      canvasRef.current.selection = false;
      canvasRef.current.lastPosX = evt.clientX;
      canvasRef.current.lastPosY = evt.clientY;
      // }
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
      <canvas
        id={options.canvasId}
        ref={canvasRef}
        // style={{ border: "1px solid #000" }}
      ></canvas>
    </div>
  );
};

import { Canvas } from "@common/canvas";
import { getPosition, ILidar } from "@common/calc";
import scan from "./scan.json";
import { useEffect } from "react";

export const DotMap = () => {
  const requestData: ILidar = {
    ranges: scan.ranges[11],
    rangesIdx: 11,
    angleMin: scan.angle_min,
    angleIncrement: scan.angle_increment,
  };
  // useEffect(() => {}, []);
  return (
    <Canvas {...{ canvasId: "test", size: { width: 1400, height: 900 } }} />
  );
};

import { Canvas } from "@common/canvas";
import { getPosition, ILidar } from "@common/calc";
import scan from "./scan.json";
import { useEffect } from "react";
import LiveCanvas from "@common/live-canvas";

export const DotMap = () => {
  const requestData: ILidar = {
    ranges: scan.ranges[11],
    rangesIdx: 11,
    angleMin: scan.angle_min,
    angleIncrement: scan.angle_increment,
  };

  return <LiveCanvas />;
};

import { useEffect, useState } from "react";
import { Canvas } from "@common/canvas";

export const DotMap = () => {
  return (
    <Canvas {...{ canvasId: "test", size: { width: 300, height: 200 } }} />
  );
};

import { useEffect } from "react";

export const Playground = () => {
  useEffect(() => {
    const tr = {
      x: -55.403236389160156,
      y: 35.59292221069336,
      z: 0,
    };

    const rotation = {
      x: 0,
      y: 0,
      z: 0.8589599319985204,
      w: -0.5120428060436912,
    };

    // console.log(calcMatrix(tr, rotation));
  }, []);

  return <>playground</>;
};

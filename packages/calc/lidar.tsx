// point_n.x = ranges[index] * cos(angle_min + index * angle_increment);

// point_n.y = ranges[index] * sin(angle_min + index * angle_increment);

interface ILidar {
  ranges: number;
  rangesIdx: number;
  angleMin: number;
  angelIncrement: number;
}

export const Lidar = () => {
  const getPosX = ({ ranges, rangesIdx, angleMin, angelIncrement }: ILidar) => {
    return ranges * Math.cos(angleMin + rangesIdx * angelIncrement);
  };

  const getPosY = () => {};

  return {
    getPosX,
    getPosY,
  };
};

// point_n.x = ranges[index] * cos(angle_min + index * angle_increment);

// point_n.y = ranges[index] * sin(angle_min + index * angle_increment);

export interface ILidar {
  ranges: number;
  rangesIdx: number;
  angleMin: number;
  angleIncrement: number;
}

export const getPosition = ({
  ranges,
  rangesIdx,
  angleMin,
  angleIncrement,
}: ILidar) => {
  return {
    x: ranges * Math.cos(angleMin + rangesIdx * angleIncrement),
    y: ranges * Math.sin(angleMin + rangesIdx * angleIncrement),
  };
};

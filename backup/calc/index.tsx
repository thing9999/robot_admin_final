

export interface ILidar {
  ranges: number;
  rangesIdx: number;
  angleMin: number;
  angleIncrement: number;
}

export interface Itranslation {
  x: Number,
  y: Number,
  z : Number
}

export interface Irotation {
  x : number,
  y : number,
  z : number,
  w : number,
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


// Tf
// {
//     "timestamp": 1686756838.2027442,
//     "frame_id": "odom",
//     "child_frame_id": "base_footprint",
//     "translation": {
//         "x": -55.403236389160156,
//         "y": 35.59292221069336,
//         "z": 0
//     },
//     "rotation": {
//         "x": 0,
//         "y": 0,
//         "z": 0.8589599319985204,
//         "w": -0.5120428060436912
//     }
// }

// Var odom_to_base_footprint_tranform = new Transform(translation.x, translation.y, translation.z, rotation.x, rotation.y, rotation.z, rotation.w)

// Var base_footrpint_to_front_scan_tranform = new Transform(trans.x y, x, )

// Var Vector3 scan_data[1440]

// for (int i =0 ; i< 1440 ; i++)
// tranformed_scan_data[i] = t1 * t2 * scan_data[i]

// odom_front_scan  = T1 * T2
// Get translateion () x, y, z
// Get Euler() roll, pitch yaw;




export const calcMatrix = (translation : Itranslation , rotation : Irotation) => {
  const Transform = math3d.Transform
  const Vector3 = math3d.Vector3
  const Quaternion = math3d.Quaternion;
  const t1 = new Transform(Vector3(translation.x, translation.y, translation.z), Quaternion(rotation.x, rotation.y, rotation.z, rotation.w));
  return t1
}


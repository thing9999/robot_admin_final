export interface Pose {
  pitch: number;
  roll: number;
  x: number;
  y: number;
  yaw: number;
  z: number;
}

export interface Camera {
  camera_name: string;
  frame_id: string;
  pose: Pose;
  serial_no: string;
}

export interface Lidar {
  frame_id: string;
  ip_address: string;
  pose: Pose;
  topic_name: string;
  type: string;
}

export interface Wheel {
  frame_id: string;
  ip_address: string;
  radius: number;
  pose: {
    x: number;
    y: number;
    yaw: number;
  };
  topic_name: string;
  type: string;
}

export interface SensorStatus {
  camera: {
    front_camera: boolean;
    head_camera: boolean;
  };
  lidar: {
    front_scan: boolean;
    rear_scan: boolean;
  };
  odometry: boolean;
}

export interface Sensors {
  cameras: Array<Camera>;
  lidars: Array<Lidar>;
  wheels: Array<Wheel>;
  status: SensorStatus;
}

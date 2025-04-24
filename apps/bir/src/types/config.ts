export const CONFIG_INFO_SAVE = "CONFIG_INFO_SAVE";

export interface RobotData {
  engines: {
    localization: string;
    micom: string;
    navigation: string;
    perception: string;
  };
  robot: {
    base: {
      frame_id: string;
      geometry1: {
        center: {
          x?: number;
          y?: number;
        };
        radius?: number;
        type: string;
        length?: number;
        width?: number;
      };
      geometry2: {
        center: {
          x?: number;
          y?: number;
        };
        radius?: number;
        type: string;
        length?: number;
        width?: number;
      };
      geometry3: {
        center: {
          x?: number;
          y?: number;
        };
        radius?: number;
        type: string;
        length?: number;
        width?: number;
      };
      geometry4: {
        center: {
          x?: number;
          y?: number;
        };
        radius?: number;
        type: string;
        length?: number;
        width?: number;
      };
      geometry_id?: number;
      model: string;
      name: string;
    };
    extra: {
      frame_id: string;
      type: string;
    };
    pose: {
      x: number;
      y: number;
      yaw: number;
    };
    velocity: {
      x: number;
      y: number;
      yaw: number;
    };
  };
  sensors: {
    cameras: Array<{
      camera_name: string;
      frame_id: string;
      pose: {
        pitch: number;
        roll: number;
        x: number;
        y: number;
        yaw: number;
        z: number;
      };
      serial_no: string;
    }>;
    lidars: Array<{
      frame_id: string;
      ip_address: string;
      pose: {
        pitch: number;
        roll: number;
        x: number;
        y: number;
        yaw: number;
        z: number;
      };
      topic_name: string;
      type: string;
    }>;
    wheels: Array<{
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
    }>;
    status: {
      camera: {
        [key: string]: boolean;
      };
      lidar: {
        [key: string]: boolean;
      };
      odometry: boolean;
    };
  };
  system: {
    cpu: number;
    hdd: number;
    mem: number;
    state: string;
  };
}

export interface ModuleData {
  tab: string;
  module: string;
  index: number;
}

interface ConfigInfoAction {
  type: typeof CONFIG_INFO_SAVE;
  payload: RobotData;
}

export type ConfigActionTypes = ConfigInfoAction;

// 타입이 정의 되어 있다면 import @https://hulrud.tistory.com/102
import {
  CONFIG_INFO_SAVE,
  ConfigActionTypes,
  RobotData,
} from "../types/config";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Robot Data
interface RobotDataState {
  robotData: RobotData;
}

// 초기상태 정의
const initialState: RobotDataState = {
  robotData: {
    engines: {
      localization: "",
      micom: "",
      navigation: "",
      perception: "",
    },
    robot: {
      base: {
        frame_id: "",
        geometry: [],
        geometry_id: 0,
        model: "",
        name: "",
      },
      extra: {
        frame_id: "",
        type: "",
      },
      pose: {
        x: 0,
        y: 0,
        yaw: 0,
      },
      velocity: {
        x: 0,
        y: 0,
        yaw: 0,
      },
    },
    sensors: {
      cameras: [],
      lidars: [],
      status: {
        camera: {},
        lidar: {},
        odometry: false,
      },
    },
    system: {
      cpu: 0,
      hdd: 0,
      mem: 0,
      state: "",
    },
  },
};

// 리듀서 함수 정의
const configReducer = createSlice({
  name: "confInfo",
  initialState,
  reducers: {
    saveConfInfo: (state, action: PayloadAction<RobotData>) => {
      state.robotData = action.payload;
    },
  },
});

export const { saveConfInfo } = configReducer.actions;
export default configReducer.reducer;

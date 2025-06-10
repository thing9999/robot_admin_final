// import { RobotData } from "../types/config";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Robot Data
// interface RobotDataState {
//   robotData: RobotData;
// }

// Robot 초기상태 정의
const initialState: any = {
  // robotData: {
  //   engines: {
  //     localization: "",
  //     micom: "",
  //     navigation: "",
  //     perception: "",
  //   },
  //   robot: {
  //     base: {
  //       frame_id: "",
  //       geometry1: { center: { x: 0, y: 0 }, radius: 0, type: "" },
  //       geometry2: { center: { x: 0, y: 0 }, radius: 0, type: "" },
  //       geometry3: { center: { x: 0, y: 0 }, radius: 0, type: "" },
  //       geometry4: { center: { x: 0, y: 0 }, radius: 0, type: "" },
  //       geometry_id: 0,
  //       model: "",
  //       name: "",
  //     },
  //     extra: {
  //       frame_id: "",
  //       type: "",
  //     },
  //     pose: {
  //       x: 0,
  //       y: 0,
  //       yaw: 0,
  //     },
  //     velocity: {
  //       x: 0,
  //       y: 0,
  //       yaw: 0,
  //     },
  //   },
  //   sensors: {
  //     cameras: [],
  //     lidars: [],
  //     status: {
  //       camera: {},
  //       lidar: {},
  //       odometry: false,
  //     },
  //   },
  //   system: {
  //     cpu: 0,
  //     hdd: 0,
  //     mem: 0,
  //     state: "",
  //   },
  // },
};

// robot status reducer 정의
const configReducer = createSlice({
  name: "robotStatus",
  initialState,
  reducers: {
    savedRobotStatus: (state, action: PayloadAction<any>) => {
      state.robotData = action.payload;
    },
  },
});

export const { savedRobotStatus } = configReducer.actions;
export default configReducer.reducer;

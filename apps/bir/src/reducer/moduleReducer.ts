import { ModuleData } from "../types/config";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Module Data
// interface ModuleDataState {
//   moduleData: ModuleData;
// }

// Module Focus 초기상태 정의
const initialState: any = {
  // moduleData: {},
};

// Module status reducer 정의
const moduleReducer = createSlice({
  name: "moduleStatus",
  initialState,
  reducers: {
    savedModuleStatus: (state, action: PayloadAction<any>) => {
      state.moduleData = action.payload;
      // console.log("state.moduleData ::: ", state.moduleData);
    },
  },
});

export const { savedModuleStatus } = moduleReducer.actions;
export default moduleReducer.reducer;

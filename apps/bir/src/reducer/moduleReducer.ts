import { ModuleData } from "../types/config";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Robot Data
interface ModuleDataState {
  moduleData: ModuleData;
}

// Module Focus 초기상태 정의
const initialState: ModuleDataState = {
  moduleData: {
    tab: "",
    module: "",
    index: 0,
  },
};

// robot status reducer 정의
const moduleReducer = createSlice({
  name: "robotStatus",
  initialState,
  reducers: {
    savedModuleStatus: (state, action: PayloadAction<ModuleData>) => {
      state.moduleData = action.payload;
    },
  },
});

export const { savedModuleStatus } = moduleReducer.actions;
export default moduleReducer.reducer;

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Module Focus 초기상태 정의
const initialState: any = {};

// Module status reducer 정의
const moduleReducer = createSlice({
  name: "moduleStatus",
  initialState,
  reducers: {
    savedModuleStatus: (state, action: PayloadAction<any>) => {
      state.moduleData = action.payload;
    },
  },
});

export const { savedModuleStatus } = moduleReducer.actions;
export default moduleReducer.reducer;

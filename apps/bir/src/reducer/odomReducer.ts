import { OdomData } from "../types/odom";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Odom 초기상태 정의
const initialState: any = {};

// odom status reducer 정의
const odomReducer = createSlice({
  name: "odomStatus",
  initialState,
  reducers: {
    savedOdomStatus: (state, action: PayloadAction<any>) => {
      state.odomData = action.payload;
    },
  },
});

export const { savedOdomStatus } = odomReducer.actions;
export default odomReducer.reducer;

import { OdomData } from "../types/odom";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Odom Data
interface OdomDataState {
  odomData: OdomData;
}

// Odom 초기상태 정의
const initialState: OdomDataState = {
  odomData: {},
};

// odom status reducer 정의
const configReducer = createSlice({
  name: "odomStatus",
  initialState,
  reducers: {
    savedOdomStatus: (state, action: PayloadAction<OdomData>) => {
      state.odomData = action.payload;
    },
  },
});

export const { savedOdomStatus } = configReducer.actions;
export default configReducer.reducer;

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {};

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

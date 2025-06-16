// src/redux/store.ts
import { configureStore } from "@reduxjs/toolkit";
import configReducer from "../reducer/configReducer";
import moduleReducer from "../reducer/moduleReducer";
import odomReducer from "../reducer/odomReducer";

const store = configureStore({
  reducer: {
    robotInfo: configReducer,
    moduleInfo: moduleReducer,
    odomInfo: odomReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;

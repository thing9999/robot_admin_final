// src/redux/store.ts
import { configureStore } from "@reduxjs/toolkit";
import configReducer from "../reducer/configReducer";
import moduleReducer from "../reducer/moduleReducer";

const store = configureStore({
  reducer: {
    robotInfo: configReducer,
    moduleInfo: moduleReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;

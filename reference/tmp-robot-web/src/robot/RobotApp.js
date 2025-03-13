// redux
import { Provider as ReduxProvider } from 'react-redux';
// component
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import UIRobotApp from './app/UIRobotApp';
import { reducers } from './redux/rootReducer';

let wakeLock = null;
const requestWakeLock = async () => {
  try {
    wakeLock = await navigator.wakeLock.request();
    wakeLock.addEventListener('release', () => console.log('Screen Wake Lock released:', wakeLock));
    console.log('Screen Wake Lock:', wakeLock);
  } catch (err) {
    console.error(`${err.name}, ${err.message}`);
  }
};

await requestWakeLock(); // to release, wakeLock.release(); wakeLock = null;


function RobotApp({
  additionalReducers,
  children
}) {
  const r = { ...reducers, ...additionalReducers }

  const store = configureStore({
    reducer: combineReducers(r),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
        immutableCheck: false,
      }),
  });

  return (
    <>
      <ReduxProvider store={store}>
        {children || <UIRobotApp />}
      </ReduxProvider>
    </>
  );
}

export default RobotApp;

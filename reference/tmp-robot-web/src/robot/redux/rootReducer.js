import { combineReducers } from 'redux';
import storage from 'redux-persist/lib/storage';
// slices
import siteReducer from './slices/site';
import log from './slices/log';
import robot from './slices/robot';
import controllerReducer from './slices/controller';
import mapviewer from './slices/mapviewer'
import ros from './slices/ros';
import media from './slices/media';
import app from './slices/app';
import flow from './slices/flow';
import mapping from './slices/mapping';

// ----------------------------------------------------------------------

export const rootPersistConfig = {
  key: 'root',
  storage,
  keyPrefix: 'redux-',
  whitelist: [],
};

export const productPersistConfig = {
  key: 'product',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['sortBy', 'checkout'],
};

export const reducers = {
  site: siteReducer,
  log,
  ros,
  media,
  app,
  flow,
  robot,
  controller: controllerReducer,
  mapviewer,
  mapping
}

const rootReducer = combineReducers(reducers);

export default rootReducer;
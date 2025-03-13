/* eslint-disable no-unused-vars */
import { createSlice } from '@reduxjs/toolkit';
import axios from '../../util/axios';
//
import { dispatch } from '../store';

// ----------------------------------------------------------------------

const initialState = {
  isLoading: false,
  error: null,
  poiList: undefined,
};

const slice = createSlice({
  name: 'poi',
  initialState,
  reducers: {
    startLoading(state) {
      state.isLoading = true;
    },

    hasError(state, action) {
      state.isLoading = false;
      state.error = action.payload;
    },

    getPoiListSuccess(state, action) {
      state.isLoading = false;
      state.poiList = action.payload;
    },

    createPoiSuccess(state, action) {
      // const newPoi = action.payload;
      state.isLoading = false;
      // state.poiList = [...state.poiList, newPoi];
    },

    updatePoiSuccess(state, action) {
      dispatch(getPoiList());
    },

    deletePoiSuccess(state, action) {
      state.isLoading = false;
      // const { poiName } = action.payload;
      // const deletePoi = state.events.filter((poi) => poi.name !== poiName);
      // state.poiList = deletePoi;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { actions } = slice;

// ----------------------------------------------------------------------

export function getPoiList() {
  return async () => {
      const response = await axios.get('/api/pois');
      dispatch(slice.actions.getPoiListSuccess(response.data.pois));
  };
}


// ----------------------------------------------------------------------

export function createPoi(newPoi) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.post('/api/poi/list/new', newPoi);
      dispatch(slice.actions.createPoiSuccess(response.data.poi));
      dispatch(getPoiList());
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

// ----------------------------------------------------------------------

export function updatePoi(poi) {
  console.log('[updatePoi]', poi);
  return async () => {
    const response = await axios.post('/api/pois/update', poi);
    dispatch(slice.actions.updatePoiSuccess(response.data.poi));
  };
}

// ----------------------------------------------------------------------

export function deletePoi(poiName) {
  console.log("deletePoi", poiName);
  return async () => {
    // dispatch(slice.actions.startLoading());
    try {
      const response = await axios.post('/api/poi/list/delete', { name: poiName });
      console.log(response)
      dispatch(slice.actions.deletePoiSuccess(poiName));
      dispatch(getPoiList());
    } catch (error) {
      console.log(error)
      dispatch(slice.actions.hasError(error));
    }
  };
}

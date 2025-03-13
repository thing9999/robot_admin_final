/* eslint-disable no-unused-vars */
import { createSlice } from '@reduxjs/toolkit';
import axios from '../../util/axios';
//
import { dispatch } from '../store';

// ----------------------------------------------------------------------

const initialState = {
  isLoading: false,
  error: null,
  missionList: undefined,
};

const slice = createSlice({
  name: 'mission',
  initialState,
  reducers: {
    startLoading(state) {
      state.isLoading = true;
    },

    hasError(state, action) {
      state.isLoading = false;
      state.error = action.payload;
    },

    getMissionListSuccess(state, action) {
      state.isLoading = false;
      state.missionList = action.payload;
    },

    createMissionSuccess(state, action) {
      // const newMission = action.payload;
      state.isLoading = false;
      // state.missionList = [...state.missionList, newMission];
    },

    updateMissionSuccess(state, action) {
      // const mission = action.payload;
      // const updateMission = state.missionList.map((_mission) => {
      //   if (_mission.name === mission.name) {
      //     return mission;
      //   }
      //   return _mission;
      // });

      state.isLoading = false;
      // state.missionList = updateMission;
    },

    deleteMissionSuccess(state, action) {
      state.isLoading = false;
      // const { missionName } = action.payload;
      // const deleteMission = state.events.filter((mission) => mission.name !== missionName);
      // state.missionList = deleteMission;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { actions } = slice;

// ----------------------------------------------------------------------

export function getMissionList() {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      // console.log('getMissionList');
      const response = await axios.get('/api/mission/list');
      // console.log('response', response);
      dispatch(slice.actions.getMissionListSuccess(response.data.missionList));
    } catch (error) {
      dispatch(slice.action.hasError(error));
    }
  };
}


// ----------------------------------------------------------------------

export function createMission(newMission) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.post('/api/mission/list/new', newMission);
      dispatch(slice.actions.createMissionSuccess(response.data.mission));
      dispatch(getMissionList());
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

// ----------------------------------------------------------------------

export function updateMission(updateMission) {
  console.log('updateMission', updateMission)
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.post('/api/mission/list/update', updateMission);
      dispatch(slice.actions.updateMissionSuccess(response.data.event));
      dispatch(getMissionList());
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

// ----------------------------------------------------------------------

export function deleteMission(missionName) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      await axios.post('/api/mission/list/delete', { missionName });
      dispatch(slice.actions.deleteMissionSuccess({ missionName }));
      dispatch(getMissionList());
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

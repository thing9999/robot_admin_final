import axios from '../../util/axios';
//
// import { useDispatch as dispatch } from '../store';

const SET_CURRENT_MAP = "SET_CURRENT_MAP";
const CREATE_NODE = "CREATE_NODE";
const READ_NODE_LIST = "READ_NODE_LIST";
const UPDATE_NODE = "UPDATE_NODE";
const DELETE_NODE = "DELETE_NODE";

export const setMap = (id) => {
    return async (dispatch) => {
        const response = await axios.get('/api/maps/search', {
            params: { mapId: id },
        });
        const currentMap = response.data.map;
        console.log(`map is changed to ${currentMap.branch}${currentMap.building}${currentMap.floor} reloading POIs...`);
        // dispatch(_getPoiList(state.currentMap.mapId));
        // dispatch(_getWaypointList(state.currentMap.mapId));
        // dispatch(_getScheduleList(state.currentMap.mapId));
        // dispatch(_getActionList(state.currentMap.mapId));

        dispatch({ type: SET_CURRENT_MAP, currentMap });
    }
}

export const loadMapById = (mapId) => {
    return async (dispatch) => {
        const response = await axios.get('/api/maps/search', {
            params: { mapId },
        });
        dispatch({ type: SET_CURRENT_MAP, currentMap: response.data.map });
    }
}

export const createNode = (node, mapId) => {
    return async (dispatch) => {
        let response = await axios.post('/api/nodes/create', {
            node
        });
        dispatch({ type: CREATE_NODE, data: { ...response.data.result, refresh: !node.isReadOnly } });
        dispatch(readNodeList(mapId));
    }
}

export const readNodeList = (id) => {
    return async (dispatch) => {
        const response = await axios.get('/api/nodes/search', {
            params: { mapId: id },
        });
        dispatch({ type: READ_NODE_LIST, nodeList: response.data.nodes });
    }
}

export const updateNode = (update, mapId) => {
    return async (dispatch) => {
        const response = await axios.post('/api/nodes/update', {
            node: update
        });
        // response = await axios.get('/api/nodes/search', {
        //     params: { mapId },
        // });
        dispatch({ type: UPDATE_NODE, map: response.data.result });
        dispatch(readNodeList(mapId));
    }
}

export const deleteNode = (nodeId, mapId) => {
    return async (dispatch) => {
        const response = await axios.post('/api/nodes/delete', {
            nodeId
        });
        console.log(`response`, response);
        dispatch(readNodeList(mapId));
    }
}

const initialState = {
    currentMap: undefined,
    nodeList: undefined,

    pois: undefined,
    waypointList: undefined,
    actionList: undefined,
    scheduleList: undefined,
    selectedSchedule: undefined,
};


const site = (state = initialState, action) => {
    switch (action.type) {
        case SET_CURRENT_MAP:
            return {
                ...state,
                currentMap: action.currentMap
            }

        case READ_NODE_LIST:
            return {
                ...state,
                nodeList: action.nodeList
            }
        case CREATE_NODE:
        case UPDATE_NODE:
        case DELETE_NODE:
            return {
                ...state
            }
        default:
            return state;
    }
}

export default site;



// REMOVE BELOW
/* 
const slice = createSlice({
    name: 'site',
    initialState,
    reducers: {
        mapChanged(state, action) {
            state.currentMap = action.payload;
            DEBUG && console.log(`map is changed to ${state.currentMap.branch}${state.currentMap.building}${state.currentMap.floor} reloading POIs...`);
            dispatch(_getPoiList(state.currentMap.mapId));
            dispatch(_getWaypointList(state.currentMap.mapId));
            dispatch(_getScheduleList(state.currentMap.mapId));
            dispatch(_getActionList(state.currentMap.mapId));
        },

        getPoiListSuccess(state, action) {
            state.pois = action.payload;
        },

        updatePoiSuccess(state, action) {
            dispatch(_getPoiList(state.currentMap.mapId));
        },

        createPoiSuccess(state, action) {
            dispatch(_getPoiList(state.currentMap.mapId));
        },

        getWaypointListSuccess(state, action) {
            state.waypointList = action.payload;
        },

        updateWaypointSuccess(state, action) {
            dispatch(_getWaypointList(state.currentMap.mapId));
        },

        createWaypointSuccess(state, action) {
            dispatch(_getWaypointList(state.currentMap.mapId));
        },

        deleteWaypointSuccess(state, action) {
            dispatch(_getWaypointList(state.currentMap.mapId));
        },

        getNodeListSuccess(state, action) {
            state.nodeList = action.payload;
        },

        updateNodeSuccess(state, action) {
            dispatch(getNodeList(state.currentMap.mapId));
        },

        createNodeSuccess(state, action) {
            if (action.payload.refresh) {
                dispatch(getNodeList(state.currentMap.mapId));
            }
        },

        deleteNodeSuccess(state, action) {
            dispatch(getNodeList(state.currentMap.mapId));
        },

        getActionListSuccess(state, action) {
            state.actionList = action.payload;
        },

        updateActionSuccess(state, action) {
            dispatch(_getActionList(state.currentMap.mapId));
        },

        createActionSuccess(state, action) {
            dispatch(_getActionList(state.currentMap.mapId));
        },

        deleteActionSuccess(state, action) {
            dispatch(_getActionList(state.currentMap.mapId));
        },

        getScheduleListSuccess(state, action) {
            state.scheduleList = action.payload;
        },

        updateScheduleSuccess(state, action) {
            dispatch(_getScheduleList(state.currentMap.mapId));
        },

        createScheduleSuccess(state, action) {
            dispatch(_getScheduleList(state.currentMap.mapId));
        },

        deleteScheduleSuccess(state, action) {
            dispatch(_getScheduleList(state.currentMap.mapId));
        },

        setSelectedScheduleSuccess(state, action) {
            state.selectedSchedule = action.payload;
        }
    },
});

// Reducer
// export default slice.reducer;

// Actions
export const { actions } = slice;

// ----------------------------------------------------------------------
export function loadMapById(mapId) {
    DEBUG && console.log(`loadMapById ${mapId}`);
    return async () => {
        const response = await axios.get('/api/maps/search', {
            params: { mapId },
        });
        dispatch(slice.actions.mapChanged(response.data.map));
    }
}

export function _getPoiList(mapId) {
    return async () => {
        const response = await axios.get('/api/pois/search', {
            params: { mapId },
        });
        DEBUG && console.log(`_getPoiList(${mapId}) pois`, response.data.pois);
        dispatch(slice.actions.getPoiListSuccess(response.data.pois));
    }
}

export function updatePoi(poi) {
    return async () => {
        try {
            const response = await axios.post('/api/pois/update', {
                poi
            });
            DEBUG && console.log(`updatePoi ${response.data}`);
            dispatch(slice.actions.updatePoiSuccess(response.data.result));
        } catch (err) {
            console.error(err);
            dispatch(slice.actions.updatePoiSuccess(false));
        }
    }
}

export function createPoi(poi) {
    return async () => {
        try {
            const response = await axios.post('/api/pois/create', {
                poi
            });
            // DEBUG && console.log(response.data);
            dispatch(slice.actions.createPoiSuccess(response.data.result));
        } catch (err) {
            console.error(err);
            dispatch(slice.actions.createPoiSuccess(false));
        }
    }
}

export function _getWaypointList(mapId) {
    return async () => {
        const response = await axios.get('/api/waypoints/search', {
            params: { mapId },
        });
        dispatch(slice.actions.getWaypointListSuccess(response.data.waypoints));
    }
}

export function updateWaypoint(update, mapId) {
    return async () => {
        try {
            let response = await axios.post('/api/waypoints/update', {
                waypoint: update
            });
            response = await axios.get('/api/waypoints/search', {
                params: { mapId },
            });
            dispatch(slice.actions.updateWaypointSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function createWaypoint(waypoint, mapId) {
    return async () => {
        try {
            console.log(`createWaypoint`, waypoint);
            let response = await axios.post('/api/waypoints/create', {
                waypoint
            });
            response = await axios.get('/api/waypoints/search', {
                params: { mapId },
            });
            dispatch(slice.actions.createWaypointSuccess(response.data.result));
        } catch (err) {
            if (err.response?.status === 409) {
                console.log(`status ${err.response?.status} already exists data ok`);
            } else {
                console.error(err);
            }
        }
    }
}


export function deleteWaypoint(waypointId, mapId) {
    return async () => {
        try {
            let response = await axios.post('/api/waypoints/delete', {
                waypointId
            });
            response = await axios.get('/api/waypoints/search', {
                params: { mapId },
            });
            dispatch(slice.actions.deleteWaypointSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function createNode(node, mapId) {
    return async () => {
        try {
            let response = await axios.post('/api/nodes/create', {
                node
            });
            dispatch(slice.actions.createNodeSuccess({ ...response.data.result, refresh: !node.isReadOnly }));
        } catch (err) {
            if (err.response?.status === 409) {
                console.log(`status ${err.response?.status} already exists data ok`);
            } else {
                console.error(err);
            }
        }
    }
}

export function deleteNode(nodeId, mapId) {
    return async () => {
        try {
            console.log(`deleteNode ${nodeId}`);
            let response = await axios.post('/api/nodes/delete', {
                nodeId
            });
            dispatch(slice.actions.deleteNodeSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function _getScheduleList(mapId) {
    return async () => {

        const response = await axios.get('/api/schedules/search', {
            params: { mapId },
        });
        dispatch(slice.actions.getScheduleListSuccess(response.data.schedules));
    }
}

export function updateSchedule(update, mapId) {
    return async () => {
        try {
            let response = await axios.post('/api/schedules/update', {
                schedule: update
            });
            response = await axios.get('/api/schedules/search', {
                params: { mapId },
            });
            dispatch(slice.actions.updateScheduleSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function createSchedule(schedule, mapId) {
    return async () => {
        try {
            let response = await axios.post('/api/schedules/create', {
                schedule
            });
            response = await axios.get('/api/schedules/search', {
                params: { mapId },
            });
            dispatch(slice.actions.createScheduleSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function deleteSchedule(scheduleId, mapId) {
    return async () => {
        try {
            let response = await axios.post('/api/schedules/delete', {
                scheduleId
            });
            response = await axios.get('/api/schedules/search', {
                params: { mapId },
            });
            dispatch(slice.actions.deleteScheduleSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function _getActionList(mapId) {
    return async () => {

        const response = await axios.get('/api/actions/search', {
            params: { mapId },
        });
        dispatch(slice.actions.getActionListSuccess(response.data.actions));
    }
}

export function updateAction(update, mapId) {
    return async () => {
        try {
            let response = await axios.post('/api/actions/update', {
                action: update, mapId
            });
            dispatch(slice.actions.updateActionSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function createAction(action, mapId) {
    return async () => {
        try {
            let response = await axios.post('/api/actions/create', {
                action, mapId
            });
            dispatch(slice.actions.createActionSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function deleteAction(id) {
    return async () => {
        try {
            let response = await axios.post('/api/actions/delete', {
                id
            });
            dispatch(slice.actions.deleteActionSuccess(response.data.result));
        } catch (err) {
            console.error(err);
        }
    }
}

export function setSelectedSchedule(schedule) {
    return () => {
        try {
            dispatch(slice.actions.setSelectedScheduleSuccess(schedule));
        } catch (err) {
            console.error(err);
        }
    }
}

const DEBUG = false; */
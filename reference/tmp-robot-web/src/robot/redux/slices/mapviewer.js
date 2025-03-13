const SET_SELECTED_ROBOT_ID = "SET_SELECTED_ROBOT_ID";
const SET_SELECTED_NODE = "SET_SELECTED_NODE";
const SET_NODE_COORD = "SET_NODE_COORD";
const SET_SELECTED_NODE_FAB = "SET_SELECTED_NODE_FAB";
const SET_UPDATED_NODE_FAB = "SET_UPDATED_NODE_FAB";
const SET_NODE_FAB_LIST = "SET_NODE_FAB_LIST";
const SET_SELECTED_POI = "SET_SELECTED_POI";
const SET_SELECTED_POSE = "SET_SELECTED_POSE";
const SET_SELECTED_MULTI_POSE = "SET_SELECTED_MULTI_POSE";
const SET_MAP_VIEW_LOG = "SET_MAP_VIEW_LOG";
const SET_CONTEXT_MENU_COORD = "SET_CONTEXT_MENU_COORD";
const SET_IS_LOOP = "SET_IS_LOOP";

export const setSelectedRobotId = selectedRobotId => ({ type: SET_SELECTED_ROBOT_ID, selectedRobotId });
export const setSelectedNode = selectedNode => ({ type: SET_SELECTED_NODE, selectedNode });
export const setNodeCoord = nodeCoord => ({ type: SET_NODE_COORD, nodeCoord });
export const setSelectedNodeFab = selectedNodeFab => ({ type: SET_SELECTED_NODE_FAB, selectedNodeFab });
export const setUpdatedNodeFab = updatedNodeFab => ({ type: SET_UPDATED_NODE_FAB, updatedNodeFab });
export const setNodeFabList = nodeFabList => ({ type: SET_NODE_FAB_LIST, nodeFabList });
export const setSelectedPoi = selectedPoi => ({ type: SET_SELECTED_POI, selectedPoi });
export const setSelectedPose = selectedPose => ({ type: SET_SELECTED_POSE, selectedPose });
export const setSelectedMultiPose = selectedMultiPose => ({ type: SET_SELECTED_MULTI_POSE, selectedMultiPose });
export const setMapViewLog = mapViewLog => ({ type: SET_MAP_VIEW_LOG, mapViewLog });
export const setContextMenuCoord = contextMenuCoord => ({ type: SET_CONTEXT_MENU_COORD, contextMenuCoord });
export const setIsLoop = isLoop => ({ type: SET_IS_LOOP, isLoop });

const initialState = {
    selectedRobotId: undefined,
    selectedNode: undefined,
    nodeCoord: undefined,

    selectedNodeFab: undefined,
    updatedNodeFab: undefined,
    nodeFabList: undefined,

    selectedPoi: undefined,
    selectedPose: undefined,
    selectedMultiPose: undefined,

    mapViewLog: undefined,
    contextMenuCoord: undefined,

    isLoop: false,
};

const mapviewer = (state = initialState, action) => {
    switch (action.type) {
        case SET_SELECTED_ROBOT_ID:
            return {
                ...state,
                selectedRobotId: action.selectedRobotId
            }
        case SET_SELECTED_NODE:
            return {
                ...state,
                selectedNode: action.selectedNode
            }
        case SET_NODE_COORD:
            return {
                ...state,
                nodeCoord: action.nodeCoord
            }
        case SET_SELECTED_NODE_FAB:
            return {
                ...state,
                selectedNodeFab: action.selectedNodeFab
            }
        case SET_UPDATED_NODE_FAB:
            return {
                ...state,
                updatedNodeFab: action.updatedNodeFab
            }
        case SET_NODE_FAB_LIST:
            return {
                ...state,
                nodeFabList: action.nodeFabList
            }
        case SET_SELECTED_POI:
            return {
                ...state,
                selectedPoi: action.selectedPoi
            }
        case SET_SELECTED_POSE:
            return {
                ...state,
                selectedPose: action.selectedPose
            }
        case SET_SELECTED_MULTI_POSE:
            return {
                ...state,
                selectedMultiPose: action.selectedMultiPose
            }
        case SET_MAP_VIEW_LOG:
            return {
                ...state,
                mapViewLog: action.mapViewLog
            }
        case SET_CONTEXT_MENU_COORD:
            return {
                ...state,
                contextMenuCoord: action.contextMenuCoord
            }
        case SET_IS_LOOP:
            return {
                ...state,
                isLoop: action.isLoop
            }
        default:
            return state;
    }
}

export default mapviewer;
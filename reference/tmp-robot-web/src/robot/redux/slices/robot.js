import axios from '../../util/axios';

import { setMap } from './site';
// import { setGroupId } from '../../../embodied/redux/slices/signaling';

const SET_CURRENT_ROBOT_BY_ID = "SET_CURRENT_ROBOT_BY_ID";

export const setCurrentRobotById = (id) => {
    return async (dispatch) => {
        const response = await axios.get('/api/robots/search', {
            params: { robotId: id }
        });
        const currentRobot = response.data.robot;
        dispatch({ type: SET_CURRENT_ROBOT_BY_ID, currentRobot });
        dispatch(setMap(currentRobot.robotMap.mapId));
        // dispatch(setGroupId(currentRobot.robotId));'
    }
}


const initialState = {
    currentRobot: undefined,
    isRobot: true,
    userId: "robot",

    ticket: undefined,

    alertMessage: undefined,

    //----------------- Web <==> Server -----------------//
    robots: undefined,

    supportedRobotTypeList: undefined,
    isWebrtcConnected: false,
    isWebrtcFullscreen: false,

    //----------------- Robot Web-app -----------------//

    displayVideoUrl: localStorage.getItem("brohmsDisplay"),
    autorun: undefined,
};


//--------------------------------------TODO TBD remove unnecessary actions below
const SET_USER_ID = "SET_USER_ID";
const SET_TICKET = "SET_TICKET";
const SET_ALERT_MESSAGE = "SET_ALERT_MESSAGE";
const GET_ROBOTS = "GET_ROBOTS";
const SET_CURRENT_ROBOT = "SET_CURRENT_ROBOT";
const SET_SUPPORTED_ROBOT_TYPE_LIST = "SET_SUPPORTED_ROBOT_TYPE_LIST";
const SET_IS_WEBRTC_CONNECTED = "SET_IS_WEBRTC_CONNECTED";
const SET_IS_WEBRTC_FULLSCREEN = "SET_IS_WEBRTC_FULLSCREEN";
const SET_DISPLAY_VIDEO_URL = "SET_DISPLAY_VIDEO_URL";
const SET_AUTORUN = "SET_AUTORUN";


export const setUserId = userId => ({ type: SET_USER_ID, userId });
export const setTicket = ticket => ({ type: SET_TICKET, ticket });
export const setAlertMessage = alertMessage => ({ type: SET_ALERT_MESSAGE, alertMessage });
export const getRobotList = robots => ({ type: GET_ROBOTS, robots });
export const setCurrentRobot = currentRobot => ({ type: SET_CURRENT_ROBOT, currentRobot });
export const setSupportedRobotTypeList = supportedRobotTypeList => ({ type: SET_SUPPORTED_ROBOT_TYPE_LIST, supportedRobotTypeList });
export const setIsWebrtcConnected = isWebrtcConnected => ({ type: SET_IS_WEBRTC_CONNECTED, isWebrtcConnected });
export const setIsWebrtcFullscreen = isWebrtcFullscreen => ({ type: SET_IS_WEBRTC_FULLSCREEN, isWebrtcFullscreen });
export const setDisplayVideoUrl = displayVideoUrl => ({ type: SET_DISPLAY_VIDEO_URL, displayVideoUrl });
export const setAutorun = autorun => ({ type: SET_AUTORUN, autorun });


const _getRobotList = async () => {
    const response = await axios.get('/api/robots');
    return response.data.robots;
}


const robot = (state = initialState, action) => {
    switch (action.type) {
        case SET_CURRENT_ROBOT:
            return {
                ...state,
                currentRobot: action.currentRobot
            }
        case SET_USER_ID:
            return {
                ...state,
                userId: action.userId,
                isRobot: false
            }
        case SET_TICKET:
            const userId = action.userId || state.userId;
            return {
                ...state,
                ticket: { ...action.ticket, userId, updated: new Date() }
            }
        case SET_ALERT_MESSAGE:
            return {
                ...state,
                alertMessage: action.alertMessage
            }
        case GET_ROBOTS:
            const r = _getRobotList();
            console.log(r)
            return {
                ...state,
                robots: r
            }

        case SET_CURRENT_ROBOT_BY_ID:
            // console.log(`STEP-3 TODO SET_CURRENT_ROBOT_BY_ID setmap, setgroupid`, action);
            // const robotData = _setCurrentRobotById(action.id);
            // console.log(robotData);
            // dispatch(setMap(robot.robotMap));
            // dispatch(setGroupId(robot.robotId));
            return {
                ...state,
                currentRobot: action.currentRobot
                // currentRobot: robotData
            }
        case SET_SUPPORTED_ROBOT_TYPE_LIST:
            return {
                ...state,
                supportedRobotTypeList: action.supportedRobotTypeList
            }
        case SET_IS_WEBRTC_CONNECTED:
            return {
                ...state,
                isWebrtcConnected: action.isWebrtcConnected
            }
        case SET_IS_WEBRTC_FULLSCREEN:
            return {
                ...state,
                isWebrtcFullscreen: action.isWebrtcFullscreen
            }
        case SET_DISPLAY_VIDEO_URL:
            localStorage.setItem("brohmsDisplay", action.displayVideoUrl);
            return {
                ...state,
                displayVideoUrl: action.displayVideoUrl
            }
        case SET_AUTORUN:
            return {
                ...state,
                autorun: action.autorun
            }
        default:
            return state;
    }
}

export default robot;
export const SEND_TAKE_PICTURE_TO_APP = "ROS/SEND_TAKE_PICTURE_TO_APP";
export const SET_HEARTBEAT = "ROS/SET_HEARTBEAT";
export const SET_JOY = "ROS/SET_JOY";

export const sendTakePictureToApp = takePictureToApp => ({ type: SEND_TAKE_PICTURE_TO_APP, takePictureToApp });
export const setHeartbeat = heartbeat => ({ type: SET_HEARTBEAT, heartbeat });
export const setJoy = joy => ({ type: SET_JOY, joy });

const initialState = {
    takePictureToApp: undefined,
    heartbeat: undefined,
    joy: undefined,
};

const ros = (state = initialState, action) => {
    switch (action.type) {
        case SEND_TAKE_PICTURE_TO_APP:
            return {
                ...state,
                takePictureToApp: action.takePictureToApp
            }
        case SET_HEARTBEAT:
            return {
                ...state,
                heartbeat: action.heartbeat
            }
        case SET_JOY:
            return {
                ...state,
                joy: action.joy
            }
        default:
            return state;
    }
}

export default ros;
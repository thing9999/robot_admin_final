export const SET_LINEAR = "SET_LINEAR";
export const SET_ANGULAR = "SET_ANGULAR";
export const SET_ENABLE_FOLLOW_TARGET = "SET_ENABLE_FOLLOW_TARGET";
export const SET_DIRECTION_X = "SET_DIRECTION_X";
export const SET_DIRECTION_Y = "SET_DIRECTION_Y";
export const SET_DIRECTION_Z = "SET_DIRECTION_Z";
export const SET_ROTATE_Z = "SET_ROTATE_Z";
export const SET_FIRE_BUTTON = "SET_FIRE_BUTTON";
export const SET_TRIGGER_L2 = "SET_TRIGGER_L2";
export const SET_TRIGGER_R2 = "SET_TRIGGER_R2";
export const SET_FOLLOW_TARGET_POSE = "SET_FOLLOW_TARGET_POSE";
export const SET_JOINT_STATE = "SET_JOINT_STATE";
export const SET_OPEN_GRIPPER = "SET_OPEN_GRIPPER";

export const setLinear = (linear) => ({ type: SET_LINEAR, payload: linear });
export const setAngular = (angular) => ({ type: SET_ANGULAR, payload: angular });
export const setEnableFollowTarget = (enable) => ({ type: SET_ENABLE_FOLLOW_TARGET, payload: enable });
export const setDirectionX = (dx) => ({ type: SET_DIRECTION_X, payload: dx });
export const setDirectionY = (dy) => ({ type: SET_DIRECTION_Y, payload: dy });
export const setDirectionZ = (dz) => ({ type: SET_DIRECTION_Z, payload: dz });
export const setRotateZ = (rz) => ({ type: SET_ROTATE_Z, payload: rz });
export const setFireButton = (fireButton) => ({ type: SET_FIRE_BUTTON, payload: fireButton });
export const setTriggerL2 = (triggerL2) => ({ type: SET_TRIGGER_L2, payload: triggerL2 });
export const setTriggerR2 = (triggerR2) => ({ type: SET_TRIGGER_R2, payload: triggerR2 });
export const setFollowTargetPose = (pose) => ({ type: SET_FOLLOW_TARGET_POSE, payload: pose });
export const setJointState = (jointState) => ({ type: SET_JOINT_STATE, payload: jointState });
export const setOpenGripper = (open) => ({ type: SET_OPEN_GRIPPER, payload: open });

const initialState = {
    linear: 0,
    angular: 0,
    enableFollowTarget: false,
    dx: 0.0,
    dy: 0.0,
    dz: 0.0,
    rz: 0.0,
    fireButton: {},
    triggerL2: false,
    triggerR2: false,
    followTargetPose: {},
    jointState: { jointName: undefined, angle: 0 },
    openGripper: true
};

const controller = (state = initialState, action) => {
    switch (action.type) {
        case SET_LINEAR:
            return { ...state, linear: action.payload };
        case SET_ANGULAR:
            return { ...state, angular: action.payload };
        case SET_ENABLE_FOLLOW_TARGET:
            return { ...state, enableFollowTarget: action.payload };
        case SET_DIRECTION_X:
            return { ...state, dx: action.payload };
        case SET_DIRECTION_Y:
            return { ...state, dy: action.payload };
        case SET_DIRECTION_Z:
            return { ...state, dz: action.payload };
        case SET_ROTATE_Z:
            return { ...state, rz: action.payload };
        case SET_FIRE_BUTTON:
            return { ...state, fireButton: action.payload };
        case SET_TRIGGER_L2:
            return { ...state, triggerL2: action.payload };
        case SET_TRIGGER_R2:
            return { ...state, triggerR2: action.payload };
        case SET_FOLLOW_TARGET_POSE:
            return { ...state, followTargetPose: action.payload };
        case SET_JOINT_STATE:
            return { ...state, jointState: action.payload };
        case SET_OPEN_GRIPPER:
            return { ...state, openGripper: action.payload };
        default:
            return state;
    }
};

export default controller;
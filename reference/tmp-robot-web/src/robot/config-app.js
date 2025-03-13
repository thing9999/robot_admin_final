/* eslint-disable no-unused-vars */
export const APP_TITLE = process.env.REACT_APP_TITLE || "Rock";

export const MQTT_TOPIC_APP_TO_ROBOT = process.env.REACT_APP_MQTT_TOPIC_APP_TO_ROBOT || "/topic_app_to_robot";
export const MQTT_TOPIC_ROBOT_TO_APP = process.env.REACT_APP_MQTT_TOPIC_ROBOT_TO_APP || "/topic_robot_to_app";

export const MQTT_TOPIC_BRAIN_TO_ROBOT = process.env.REACT_APP_MQTT_TOPIC_BRAIN_TO_ROBOT || "/topic_brain_to_robot";
export const MQTT_TOPIC_ROBOT_TO_BRAIN = process.env.REACT_APP_MQTT_TOPIC_ROBOT_TO_BRAIN || "/topic_robot_to_brain";

export const MISSION_ID_OFFSET = 100;

export const NetworkStatus = {
    IDLE: 'IDLE',
    CONNECTED: 'CONNECTED',
    CONNECTING: 'CONNECTING',
    CLOSED: 'CLOSED',
    DISCONNECTED_BY_OTHERS: 'DISCONNECTED_BY_OTHERS',
}


//----------------------------- TICKET & TASK-----------------------------//

// const MSG_TYPE = {
//     TASK: "TASK",
// }

export const TASK = {
    TTS: "TTS",
    BEEP: "BEEP",
    FACE: "FACE",
    DISPLAY: "DISPLAY",
    MUSIC: "MUSIC",

    INITIAL_POSE: "INITIAL_POSE",
    NAVIGATE: "NAVIGATE",
    ACS_NAVIGATE: "ACS_NAVIGATE",

    PICTURE: "PICTURE",
    MANIPULATE: "MANIPULATE",
}


const ACS = {
    CONNECT: 'CONNECT',
    DISCONNECT: 'DISCONNECT',

    REQUEST_START: 'REQUEST_START',
    REQUEST_TEACH: 'REQUEST_TEACH',

    UPDATE_CONFIGURATION: "UPDATE_CONFIGURATION",

    TEST: "TEST",
    TEST_FORCE_TO_NEXT: "TEST_FORCE_TO_NEXT",

    SET_REGISTER: "SET_REGISTER",
}


// TODO remove ??
export const HMI = {
    JOB_CALL: 41002,
    FORCED_START: 41003,
    REMOVED_FROM_ACS: 41000,
    RETURN_HOME: 41001,

    ENABLE_LIDAR_SENSOR: 41116,
    DISABLE_LIDAR_SENSOR: 41115,
    CHARGING_TERMINAL_ON: 41100,
    CHARGING_TERMINAL_OFF: 41107,

    MOVE_FORWARD: 41101,
    MOVE_BACKWARD: 41102,
    ROTATE_LEFT: 41103,
    ROTATE_RIGHT: 41104,

    CV_2F_LOAD: 41108,
    CV_2F_UNLOAD: 41109,
    CV_2F_STOPPER_UP: 41113,
    CV_2F_STOPPER_DOWN: 41114,
    CV_1F_LOAD: 41105,
    CV_1F_UNLOAD: 41106,
    CV_1F_STOPPER_UP: 41111,
    CV_1F_STOPPER_DOWN: 41112,

    SET_WAYPOINT_BY_USER_INPUT: 41202,
    INITIAL_POSE: 41206,
    SET_SPEED_METER_PER_MIN_LV_1: 41207,
    SET_SPEED_METER_PER_MIN_LV_2: 41208,
    SET_SPEED_METER_PER_MIN_LV_3: 41209,
    SET_SPEED_METER_PER_MIN_LV_4: 41210,
    TEACHING: 41211,
    TEACHING_INTERLOCK_ENABLE: 41212,
    TEACHING_INTERLOCK_DISABLE: 41213,
    TEACHING_INTERLOCK: 40300,
}

//--------------------- ROBOT PROTOCOL : END ---------------------//

export const SOUND = {
    ALARM: `alarm.wav`,
    END: `panel_transition.wav`,
    CLOSED: `panel_closed.wav`,
    ERROR: `tts_error.wav`
}
export const MUSIC = {
    OPENING: 'music_opening.mp3',
    WORKING: 'ruben-draw-trajectory.mp3',
    MECHANICAL01: 'mechanical01.mp3',
    MECHANICAL02: 'mechanical02.mp3',
    MONOLITH: 'Monolith.mp3',
    FUNKY: 'funky.mp3',
}

export const FIREBASE_API = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APPID,
    measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};

export const COGNITO_API = {
    userPoolId: process.env.REACT_APP_AWS_COGNITO_USER_POOL_ID,
    clientId: process.env.REACT_APP_AWS_COGNITO_CLIENT_ID,
};

export const AUTH0_API = {
    clientId: process.env.REACT_APP_AUTH0_CLIENT_ID,
    domain: process.env.REACT_APP_AUTH0_DOMAIN,
};

export const MAP_API = process.env.REACT_APP_MAPBOX_API;

// ROOT PATH AFTER LOGIN SUCCESSFUL
// export const PATH_AFTER_LOGIN = PATH_DASHBOARD.general.app; // as "/dashboard/app"
// export const PATH_AFTER_LOGIN = PATH_DASHBOARD.robot.baseProfile;

// export const PATH_ROOT = PATH_DASHBOARD.root;

// LAYOUT
// ----------------------------------------------------------------------

export const HEADER = {
    H_MOBILE: 64,
    H_MAIN_DESKTOP: 88,
    H_DASHBOARD_DESKTOP: 92,
    H_DASHBOARD_DESKTOP_OFFSET: 92 - 32,
};

export const NAV = {
    W_BASE: 260,
    W_DASHBOARD: 280,
    W_DASHBOARD_MINI: 88,
    //
    H_DASHBOARD_ITEM: 48,
    H_DASHBOARD_ITEM_SUB: 36,
    //
    H_DASHBOARD_ITEM_HORIZONTAL: 32,
};

export const ICON = {
    NAV_ITEM: 24,
    NAV_ITEM_HORIZONTAL: 22,
    NAV_ITEM_MINI: 22,
};

export const ZINDEX = {
    ALERT: 999,
    MQTT_ICON: 3,

    WEBRTC: 3,
    WEBRTC_FULLSCREEN: 9,   // should be 999?
    WEBRTC_TOGGLE_BUTTON: 9,
    WEBRTC_REMOTE_CANVAS: 3,
    WEBRTC_LOCAL_CANVAS: 1,
    WEBRTC_CALL_BUTTON: 1,
    WEBRTC_STATUS: 3,

    CANVAS_HANDPOSE: 1,

    BLOCKLY_DIV: 0,
    BLOCKLY_TOOLBOX: 0,

    CONTROL_BAR: 9,
    GAMEPAD_CONNECTED_MESSAGE: 9,
    KEYBOARD_PRESSED_MESSAGE: 9,    // should be 10 ?
    VGAMEPAD: 9,        // should be 10 ?
    VGAMEPAD_ICON: 999,
    VGAMEPAD_CONTEXT_MENU: 9,
    CONTROL_BAR_OVERLAY: 3,

    URDF: 1,
    URDF_FULLSCREEN: 3,
    URDF_ICON: 3,
    URDF_LOG: 3,

    MUSIC_PERMISSION_REQUEST: 9,

    WEBXR: 0,
    WEBXR_GAMEPAD: 1,
    WEBXR_CONTEXT_MENU: 1,

    LEARNING: 3,

    MAPVIEW: 0,
    MAPVIEW_CONTEXT_MENU: 3,
    MAPVIEW_ICON: 3,
    MAPVIEW_EDITOR: 3,

    LOGGING: 3,
}

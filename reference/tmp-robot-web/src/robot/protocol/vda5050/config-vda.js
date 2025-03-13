const VDA_INFO = {
    TITLE: "VDA5050",
    VERSION: "2.0.0",
    MANUFACTURER: "LGE"
}

const VDA_SCHEME = {
    ORDER: 'Order Message',
    INSTANT_ACTIONS: 'instantActions',
    SCHEME: 'https://json-schema.org/draft/2020-12/schema'
}

const VDA_ACTION = {
    CONNECT_TO_ACS: 'connectToACS',
    DISCONNECT_TO_ACS: 'disconnectToACS',

    //--------------- LG NAVI ---------------//
    SET_BEHAVIOR_TREE: 'set-behavior-tree',
    SET_SPEED: 'set-speed',
    SET_SENSOR: 'set-sensor',
    SET_SOUND: 'set-sound',
    NAVIGATE: 'navigate',
    ROTATE: 'rotate',

    //--------------- LG CONVEYOR ---------------//
    CHARGE: 'charge',
    STOP_CHARGE: 'stop-charge',
    RESET_CHARGE: 'reset-charge',
    FULL_TRAY_LOAD: 'full-tray-load',
    FULL_TRAY_UNLOAD: 'full-tray-unload',
    EMPTY_TRAY_DISCHARGE: 'empty-tray-discharge',
    RESET_TRAY: 'reset-tray',

    //--------------- LG Embodied AI ---------------//
    VLA: 'vla',
    SPIN_WAIST: 'spin-waist',

    //--------------- LG Common ---------------//
    EXTERNAL: 'external',
    WAIT: 'wait',

    //--------------- VDA5050 Pre-defeind ---------------//
    // https://github.com/VDA5050/VDA5050/blob/main/VDA5050_EN.md#612-action-blocking-types-and-sequence
    //--------------- VDA5050 Pre-defeind : Instant Only ---------------//
    PRE_DEF_START_PAUSE: "startPause",
    PRE_DEF_STOP_PAUSE: "stopPause",
    PRE_DEF_DOWNLOAD_MAP: "downloadMap",
    PRE_DEF_DELETE_MAP: "deleteMap",
    PRE_DEF_START_REQUEST: "stateRequest",
    PRE_DEF_LOG_REPORT: "logReport",
    PRE_DEF_CANCEL_ORDER: "cancelOrder",
    PRE_DEF_FACTSHEET_REQUEST: "factsheetRequest",

    //--------------- VDA5050 Pre-defeind : Instant or Node/Edge ---------------//
    PRE_DEF_START_CHARGING: "startCharging",
    PRE_DEF_STOP_CHARGING: "stopCharging",
    PRE_DEF_INIT_POSITION: "initPosition",
    PRE_DEF_ENABLE_MAP: "enableMap",
    PRE_DEF_PICK: "pick",
    PRE_DEF_DROP: "drop",
    PRE_DEF_DETECT_OBJECT: "detectObject",
    PRE_DEF_FINE_POSITIONING: "finePositioning",
    PRE_DEF_WAIT_FOR_TRIGGER: "waitForTrigger",
    FORCE_TRIGGER: "forceTrigger"
}

const VDA_OPERATING_MODE = {
    AUTOMATIC: 'AUTOMATIC',
    SEMIAUTOMATIC: 'SEMIAUTOMATIC',
    MANUAL: 'MANUAL',
    SERVICE: 'SERVICE',
    TEACHIN: 'TEACHIN'
}

const BlockingType = {
    NONE: "NONE",
    SOFT: "SOFT",
    HARD: "HARD"
}

export {
    VDA_INFO,
    VDA_SCHEME,
    VDA_ACTION,
    VDA_OPERATING_MODE,

    BlockingType,
};
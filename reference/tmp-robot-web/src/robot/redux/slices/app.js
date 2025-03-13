import { ROBOT_TOKEN } from "../../../common/config-global";
import axios from "../../util/axios";

export const SET_NATIVE_URL = "APP/SET_NATIVE_URL";
export const SET_REST_API_URL = "APP/SET_REST_API_URL";
export const SET_MQTT_URL = "APP/SET_MQTT_URL";
export const SET_SPEECH_API_URL = "APP/SET_SPEECH_API_URL";
export const SET_VISION_API_URL = "APP/SET_VISION_API_URL";
export const SET_LANGCHAIN_URL = "APP/SET_LANGCHAIN_URL";
export const SET_FCM_URL = "APP/SET_FCM_URL";
export const SET_ROLE = "APP/SET_ROLE";
export const SET_FACE_URL = "APP/SET_FACE_URL";
export const SET_AUDIO_CONTEXT = "APP/SET_AUDIO_CONTEXT";
export const SET_AUDIO_FILE = "APP/SET_AUDIO_FILE";
export const SET_MUSIC_FILE = "APP/SET_MUSIC_FILE";
export const SET_TTS_TEXT = "APP/SET_TTS_TEXT";
export const SET_CURRENT_MENU = "APP/SET_CURRENT_MENU";

export const setNativeUrl = nativeUrl => ({ type: SET_NATIVE_URL, nativeUrl });
export const setRestApiUrl = restApiUrl => ({ type: SET_REST_API_URL, restApiUrl });
export const setMqttUrl = mqttUrl => ({ type: SET_MQTT_URL, mqttUrl });
export const setSpeechApiUrl = speechApiUrl => ({ type: SET_SPEECH_API_URL, speechApiUrl });
export const setVisionApiUrl = visionApiUrl => ({ type: SET_VISION_API_URL, visionApiUrl });
export const setLangChainUrl = langChainUrl => ({ type: SET_LANGCHAIN_URL, langChainUrl });
export const setFcmUrl = fcmUrl => ({ type: SET_FCM_URL, fcmUrl });
export const setRole = role => ({ type: SET_ROLE, role });
export const setAudioContext = audioContext => ({ type: SET_AUDIO_CONTEXT, audioContext });
export const setAudioFile = audioFile => ({ type: SET_AUDIO_FILE, audioFile });
export const setMusicFile = musicFile => ({ type: SET_MUSIC_FILE, musicFile });
export const setTTSText = ttsText => ({ type: SET_TTS_TEXT, ttsText });
export const setCurrentMenu = currentMenu => ({ type: SET_CURRENT_MENU, currentMenu });

// First priority - web URL includes role
window.location.search.replace(/[?&]+([^=&]+)=([^&]*)/gi,
    (str, key, value) => {
        if (key === 'role') {
            localStorage.setItem('brohmsAppRole', value);
            console.log(`[redux/app] set role to ${value} from the entry URL`);
        }
    }
);

// Second priority - skip if already set role
// Third priority - role web if accessed from outside (such as brohms.net), otherwise robot
if (localStorage.getItem('brohmsAppRole') === null) {
    if (window.location.hostname.includes('localhost') || window.location.hostname.includes('127.0.0.1')) {
        localStorage.setItem("brohmsAppRole", "robot");
    } else {
        localStorage.setItem("brohmsAppRole", "web");
    }
}

const DEFAULT_REST_API_URL = process.env.REACT_APP_REST_API_URL;
const DEFAULT_NATIVE_URL = process.env.REACT_APP_ROBOT_APP_URL || "ws://127.0.0.1:9090/ws";
const DEFAULT_MQTT_URL = process.env.REACT_APP_MQTT_URL;
const DEFAULT_SPEECH_API_URL = process.env.REACT_APP_SPEECH_API_URL;
const DEFAULT_LANGCHAIN_URL = process.env.REACT_APP_LANGCHAIN_URL;
const DEFAULT_VISION_API_URL = process.env.REACT_APP_VISION_API_URL;
const DEFAULT_FCM_URL = process.env.REACT_APP_FCM_URL;

localStorage.getItem("embodied-native-url") === null && localStorage.setItem("embodied-native-url", DEFAULT_NATIVE_URL);
localStorage.getItem("embodied-native-url-not-local") === null && localStorage.setItem("embodied-native-url-not-local", false);
// localStorage.getItem("brohmsRestApiUrl") === null && localStorage.setItem("brohmsRestApiUrl", DEFAULT_REST_API_URL);
// localStorage.getItem("brohmsMqttUrl") === null && localStorage.setItem("brohmsMqttUrl", DEFAULT_MQTT_URL);
localStorage.getItem("brohmsSpeechApiUrl") === null && localStorage.setItem("brohmsSpeechApiUrl", DEFAULT_SPEECH_API_URL);
localStorage.getItem("brohmsLangChainUrl") === null && localStorage.setItem("brohmsLangChainUrl", DEFAULT_LANGCHAIN_URL);
localStorage.getItem("brohmsVisionApiUrl") === null && localStorage.setItem("brohmsVisionApiUrl", DEFAULT_VISION_API_URL);
localStorage.getItem("brohmsFcmUrl") === null && localStorage.setItem("brohmsFcmUrl", DEFAULT_FCM_URL);

let baseAudioContext;
try {
    baseAudioContext = new (window.AudioContext || window.webkitAudioContext)()
} catch (err) {
    console.error(err);
}

const ROBOT_DATABASE_NAME = 'brohms_db';

const initialState = {
    isNativeUrlNotLocalhost: localStorage.getItem("embodied-native-url-not-local") !== "false",
    nativeUrl: localStorage.getItem("embodied-native-url"),

    restApiUrl: DEFAULT_REST_API_URL, // localStorage.getItem("brohmsRestApiUrl"),
    mqttUrl: DEFAULT_MQTT_URL, //localStorage.getItem("brohmsMqttUrl"),
    speechApiUrl: localStorage.getItem("brohmsSpeechApiUrl"),
    langChainUrl: localStorage.getItem("brohmsLangChainUrl"),
    visionApiUrl: localStorage.getItem("brohmsVisionApiUrl"),
    fcmUrl: localStorage.getItem("brohmsFcmUrl"),
    role: localStorage.getItem("brohmsAppRole"),   // robot, face, web

    audioContext: baseAudioContext,
    audioFile: undefined,
    musicFile: undefined,
    ttsText: undefined,
    currentMenu: undefined,
};

const _getUrl = (state, url) => {
    if (state.isNativeUrlNotLocalhost) {
        try {
            const ipAddress = state.nativeUrl.split(':')[1].substring(2);
            return url.replace('localhost', ipAddress);
        } catch (err) {
            return url;
        }
    }
    return url;
}

const app = (state = initialState, action) => {
    switch (action.type) {
        case SET_NATIVE_URL:
            localStorage.setItem("embodied-native-url", action.nativeUrl);
            const isNotLocal = !(action.nativeUrl.includes('localhost') || action.nativeUrl.includes('127.0.0.1'));
            localStorage.setItem("embodied-native-url-not-local", isNotLocal);
            return {
                ...state,
                nativeUrl: action.nativeUrl,
                isNativeUrlNotLocalhost: isNotLocal
            }
        case SET_REST_API_URL:
            const newRestApiUrl = _getUrl(state, action.restApiUrl);
            axios.defaults.headers.database_name = `${ROBOT_DATABASE_NAME}`;
            axios.defaults.baseURL = newRestApiUrl;
            axios.defaults.headers.common.Authorization = `Bearer ${ROBOT_TOKEN}`;
            console.log(`axios.defaults.baseURL changed to ${newRestApiUrl} >>> ${axios.defaults.baseURL}`, axios.defaults.headers);
            return {
                ...state,
                restApiUrl: newRestApiUrl   //action.restApiUrl
            }
        case SET_MQTT_URL:
            const newMqttUrl = _getUrl(state, action.mqttUrl);
            return {
                ...state,
                mqttUrl: newMqttUrl //action.mqttUrl
            }
        case SET_SPEECH_API_URL:
            localStorage.setItem("brohmsSpeechApiUrl", action.speechApiUrl);
            return {
                ...state,
                speechApiUrl: action.speechApiUrl
            }
        case SET_LANGCHAIN_URL:
            localStorage.setItem("brohmsLangChainUrl", action.langChainUrl);
            return {
                ...state,
                langChainUrl: action.langChainUrl
            }
        case SET_VISION_API_URL:
            localStorage.setItem("brohmsVisionApiUrl", action.visionApiUrl);
            return {
                ...state,
                visionApiUrl: action.visionApiUrl
            }
        case SET_FCM_URL:
            localStorage.setItem("brohmsFcmUrl", action.fcmUrl);
            return {
                ...state,
                fcmUrl: action.fcmUrl
            }
        case SET_ROLE:
            localStorage.setItem("brohmsAppRole", action.role);
            return {
                ...state,
                role: action.role
            }
        case SET_AUDIO_CONTEXT:
            return {
                ...state,
                audioContext: action.audioContext
            }
        case SET_AUDIO_FILE:
            return {
                ...state,
                audioFile: action.audioFile
            }
        case SET_MUSIC_FILE:
            return {
                ...state,
                musicFile: action.musicFile
            }
        case SET_TTS_TEXT:
            return {
                ...state,
                ttsText: action.ttsText
            }
        case SET_CURRENT_MENU:
            return {
                ...state,
                currentMenu: action.currentMenu
            }
        default:
            return state;
    }
}

export default app;
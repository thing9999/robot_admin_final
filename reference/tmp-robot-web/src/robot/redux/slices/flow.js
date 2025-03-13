import { NetworkStatus } from '../../config-app';

export const SET_NATIVE_SOCKET = "SET_NATIVE_SOCKET";
export const SET_NATIVE_STATUS = "SET_NATIVE_STATUS";
export const SET_NATIVE_SEND = "SET_NATIVE_SEND";
export const SET_NATIVE_RECEIVE = "SET_NATIVE_RECEIVE";
export const SET_PEERS = "SET_PEERS";
export const SET_WEBRTC_SEND = "SET_WEBRTC_SEND";
export const SET_MQTT_SOCKET = "SET_MQTT_SOCKET";
export const SET_MQTT_SEND = "SET_MQTT_SEND";
export const SET_DEDICATED_LISTENER = "SET_DEDICATED_LISTENER";

export const setNativeSocket = nativeSocket => ({ type: SET_NATIVE_SOCKET, nativeSocket });
export const setNativeStatus = nativeStatus => ({ type: SET_NATIVE_STATUS, nativeStatus });
export const setNativeSend = nativeSend => ({ type: SET_NATIVE_SEND, nativeSend });
export const setNativeReceive = nativeReceive => ({ type: SET_NATIVE_RECEIVE, nativeReceive });
export const addPeer = peers => ({ type: SET_PEERS, peers });
export const setWebrtcSendFunc = webrtcSendFunc => ({ type: SET_WEBRTC_SEND, webrtcSendFunc });
export const setMqttSocket = mqttSocket => ({ type: SET_MQTT_SOCKET, mqttSocket });
export const setMqttSendFunc = mqttSendFunc => ({ type: SET_MQTT_SEND, mqttSendFunc });
export const setDedicatedListener = dedicatedListener => ({ type: SET_DEDICATED_LISTENER, dedicatedListener });

const initialState = {
    nativeSocket: undefined,
    nativeStatus: NetworkStatus.IDLE,
    nativeSend: undefined,
    nativeReceive: undefined,

    peers: [],
    webrtcSendFunc: undefined,

    mqttSocket: undefined,
    mqttSendFunc: undefined,

    dedicatedListener: {},
};

const flow = (state = initialState, action) => {
    switch (action.type) {
        case SET_NATIVE_SOCKET:
            return {
                ...state,
                nativeSocket: action.nativeSocket
            }
        case SET_NATIVE_STATUS:
            return {
                ...state,
                nativeStatus: action.nativeStatus
            }
        case SET_NATIVE_SEND:
            return {
                ...state,
                nativeSend: action.nativeSend

            }
        case SET_NATIVE_RECEIVE:
            return {
                ...state,
                nativeReceive: action.nativeReceive
            }
        case SET_PEERS:
            return {
                ...state,
                peers: [...state.peers, action.peers]
                // [...state.peers, action.payload]
            }
        case SET_WEBRTC_SEND:
            return {
                ...state,
                webrtcSend: action.webrtcSend
            }
        case SET_MQTT_SOCKET:
            return {
                ...state,
                mqttSocket: action.mqttSocket
            }
        case SET_MQTT_SEND:
            return {
                ...state,
                mqttSend: action.mqttSend
            }
        case SET_DEDICATED_LISTENER:
            return {
                ...state,
                dedicatedListener: action.dedicatedListener.topics.forEach(topic => {
                    state.dedicatedListener[topic] = action.payload.listener;
                })
            }
        default:
            return state;

        // addPeerSuccess(state, action) {
        //     state.peers = [...state.peers, action.payload];
        // },


        // setDedicatedListenerSuccess(state, action) {
        //     action.payload.topics.forEach(topic => {
        //         state.dedicatedListener[topic] = action.payload.listener;
        //     })
        // },
    }
}

export default flow;
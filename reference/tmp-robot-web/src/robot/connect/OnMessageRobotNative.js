// redux
import { setAudioFile, setFcmUrl, setLangChainUrl, setMqttUrl, setRestApiUrl, setSpeechApiUrl, setVisionApiUrl } from "../redux/slices/app.js";
import { setNativeStatus } from "../redux/slices/flow.js";
import { setAlertMessage, setAutorun, setCurrentRobotById, setTicket } from "../redux/slices/robot.js";
import { sendTakePictureToApp, setHeartbeat } from "../redux/slices/ros.js";
// component
import { ACTION, DESTINATION, NOTIFICATION, STATUS, SUPERVISOR, TYPE_TO_APP } from '../../common/config-global.js';
import { NetworkStatus, SOUND } from '../config-app.js';
import { setScan, setTf } from "../redux/slices/mapping.js";

export default class OnMessageRobotNative {
    constructor(dispatch) {
        this.dispatch = dispatch;
    }

    setDedicatedListener = (dedicatedListener) => {
        this.dedicatedListener = dedicatedListener;
    }

    setStatusForward = (webrtcSend) => {
        this.webrtcSend = webrtcSend;
    }

    setParser = (parser) => {
        this.parser = parser;
    }

    _handleIntialize = (robotData) => {
        console.log(`_handleIntialize`, robotData);
        if (!robotData) {
            console.error(`robot app disconnected by someone else`);
            this.dispatch(setNativeStatus(NetworkStatus.DISCONNECTED_BY_OTHERS))
            return;
        }

        this.dispatch(setRestApiUrl(robotData.restApiUrl));

        this.dispatch(setMqttUrl(robotData.mqtt?.mqttUrl));
        this.dispatch(setSpeechApiUrl(robotData.speechApiUrl));
        this.dispatch(setLangChainUrl(robotData.langChainUrl));
        this.dispatch(setVisionApiUrl(robotData.visionApiUrl));
        robotData.fcmUrl && this.dispatch(setFcmUrl(robotData.fcmUrl));

        this.dispatch(setCurrentRobotById(robotData.robotId, true));
        this.dispatch(setAutorun(robotData.hwautorun));
    }

    _handleStatus = (parsed) => {
        switch (parsed.topic) {
            case STATUS.CAMERA_VIEWER_IMAGE:
            case STATUS.JOINT_STATES:
            case STATUS.FOLLOW_TARGET_STATES:
            case STATUS.PROXY:
                /* ✅ STATUS is too fast to use MQTT. Only WebRTC is allowed. For that,
               ✅ STATUS only sent to dedicated component (e.g. URDFViewer, CanvasLocal) */
                let isSent = false;
                if (this.webrtcSend) {
                    if (parsed.topic !== STATUS.CAMERA_VIEWER_IMAGE) {
                        DEBUG_INFO && console.log(`[_handleStatus] to Webrtc`, parsed);
                        this.webrtcSend(parsed);
                        isSent = true;
                    }
                }
                if (!isSent && this.dedicatedListener[parsed.topic]) {
                    DEBUG_INFO && console.log(`[_handleStatus] to Dedicated component`, parsed);
                    this.dedicatedListener[parsed.topic](parsed);
                }
                break;
            case STATUS.JOY:
                /* this should be moved to NOTIFICATION later
                   ... JOY can be sent via MQTT as well as WebRTC */
                this.dispatch(setTicket({ ...parsed, to: DESTINATION.APP }));
                this.dispatch(setAudioFile({ url: SOUND.ALARM }));
                break;
            case STATUS.ROBOT_STATE:
                // console.log(`parsed.data.heartbeat`, parsed.data.heartbeat)
                this.dispatch(setHeartbeat(parsed.data.heartbeat));
                break;
            case STATUS.NAV_FEEDBACK:
            case STATUS.NAV_PATH:
            default:
                console.error('handle error');
                break;
        }
    }

    receiveFromRobot = (msgData) => {
        try {
            const parsed = JSON.parse(msgData);

            DEBUG &&
                // parsed.type !== TYPE_TO_APP.STATUS &&
                parsed.topic !== STATUS.PROXY &&
                parsed.topic !== STATUS.CAMERA_VIEWER_IMAGE &&
                // parsed.topic !== STATUS.VDA_ORDER_STATE &&
                parsed.topic !== STATUS.ROBOT_STATE &&
                parsed.topic !== ACTION.MAPPING &&
                console.log(`🦾➜🤖`, parsed);

            switch (parsed.type) {
                case TYPE_TO_APP.INITIALIZE:
                    this._handleIntialize(parsed.data);
                    return;
                case TYPE_TO_APP.STATUS:
                    this._handleStatus(parsed);
                    return;

                case TYPE_TO_APP.RESPONSE:
                    switch (parsed.topic) {
                        case ACTION.BEEP:
                        case ACTION.SPEECH_TTS:
                        case ACTION.EXPRESSION_FACE:
                        case ACTION.EXPRESSION_DISPLAY:
                        case ACTION.EXPRESSION_MUSIC:
                        case ACTION.NAV_INITIAL_POSE:
                        case ACTION.NAV_TO_POSE:
                        case ACTION.NAV_THROUGH_POSES:
                            this.dispatch(setTicket({ ...parsed, to: DESTINATION.APP }));
                            break;

                        case ACTION.DEV_CAMERA_LOGGING:
                            // TODO
                            // ?? this.dispatch(setTicket({ ...parsed, to: DESTINATION.APP }));
                            this.dispatch(sendTakePictureToApp(JSON.parse(msgData)));
                            break;

                        case ACTION.MAPPING:
                            console.log('[_receiveFromRobotExt] MAPPING:', parsed.data);
                            parsed.data.tf && this.dispatch(setTf(parsed.data.tf));
                            parsed.data.scan && this.dispatch(setScan(parsed.data.scan));
                            break;

                        // case ACTION.OBJECT_DETECTION:
                        // case ACTION.INSTRUCT_VLA:
                        //     console.log(`parsed`, parsed);
                        //     if (parsed.userId === 'robot') {
                        //         this._receiveFromRobotExt(parsed);
                        //     } else {
                        //         this.dispatch(setTicket({ ...parsed, to: DESTINATION.APP }));
                        //     }
                        //     break;
                        // case ACTION.LEARNING_INIT_POSE:
                        // case ACTION.LEARNING_REQUEST_TRAJECTORY:
                        // case ACTION.LEARNING_GENERATE_RLDS:
                        // case ACTION.LEARNING_REQUEST_PLAY_RLDS:
                        // case ACTION.GELLO:
                        //     this.dispatch(setTicket({ ...parsed, to: DESTINATION.APP }));
                        //     break;
                        default:
                            break;
                    }
                    break;

                case TYPE_TO_APP.NOTIFICATION:
                    DEBUG_INFO && console.log(`got notification topic=${parsed.topic}`);
                    switch (parsed.topic) {
                        case NOTIFICATION.ERROR:
                            DEBUG_INFO && console.log(`ERROR`, parsed);
                            this.dispatch(setAlertMessage(parsed.data));
                            break;
                        case NOTIFICATION.VDA_ORDER:
                            const order = parsed.data.order;
                            if (order) {
                                this.dispatch(setTicket({
                                    to: DESTINATION.ROBOT,
                                    topic: SUPERVISOR.SET_VDA5050,
                                    data: { ...order }
                                }));
                            } else {
                                console.error(`VDA_ORDER error : no order`)
                            }
                            break;
                        case NOTIFICATION.DB_UPDATE:
                            DEBUG && console.log(`DB_UPDATE`, parsed);
                            this.dispatch(setTicket({
                                to: DESTINATION.APP,
                                topic: NOTIFICATION.DB_UPDATE,
                                data: { parsed }
                            }));
                            break;
                        default:
                            break;
                    }
                    break;
                default:
                    break;
            }
            this._receiveFromRobotExt(parsed);
        } catch (err) {
            console.error(err);
            console.error(msgData);
        }
    }

    _receiveFromRobotExt = (parsed) => {
        // this.dispatch(setAlertMessage(`App Status:${parsedData.data}`));
        // console.error(`[OnMessageRobotNative] error on ${parsed.topic}`)
        // console.error(parsed);
    }
}

const DEBUG = true;
const DEBUG_INFO = false;
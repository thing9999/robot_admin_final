// redux
// import { setBehaviorSerialized, setMissionSerialized, setObjectDetected } from '../../embodied/redux/slices/brain.js';
import { setTicket } from '../redux/slices/robot.js';
import { setJoy } from '../redux/slices/ros.js';
// component
import { ACTION, STATUS, SUPERVISOR, TYPE_TO_APP, DESTINATION } from '../../common/config-global.js';

// const TEST_ENABLE_INTERNAL_LOOP = true;

export default class AbstractOnMessage {
    constructor(dispatch, isWebrtc) {
        this.dispatch = dispatch;
        this.isWebrtc = isWebrtc;
    }

    setNativeSendFunc = (nativeSendFunc) => {
        this.nativeSendFunc = nativeSendFunc;
    }

    setDedicatedListener = (dedicatedListener) => {
        this.dedicatedListener = dedicatedListener;
    }

    _receiveFromApp = (msg) => {
        try {
            // msg.type !== TYPE_TO_APP.STATUS &&
            // msg.topic !== STATUS.JOINT_STATES &&
            //     msg.topic !== STATUS.TARGET_STATES &&
            //     msg.data?.topic !== STATUS.FOLLOW_TARGET_POSE &&
            DEBUG && console.log(`[${this.isWebrtc ? 'WebRTC' : 'MQTT'}]_receiveFromApp`, msg);

            switch (msg.topic) {
                case SUPERVISOR.SINGLE_ACTION:
                case SUPERVISOR.CONFIGURATION:
                    if (this.nativeSendFunc) {
                        this.nativeSendFunc(msg);
                    } else {
                        console.error(`🔥 no nativeSendFunc`);
                    }
                    break;
                // case SUPERVISOR.SET_MISSION:
                //     console.log(`SET_MISSION`, msg.data);
                //     this.dispatch(setMissionSerialized({ content: msg.data.mission, execute: true, timestamp: Date.now() }));
                //     this.dispatch(setBehaviorSerialized({ content: msg.data.behavior, execute: true, timestamp: Date.now() }));
                //     break;
                case SUPERVISOR.SET_VDA5050:
                    const data = msg.data;
                    console.log(`SUPERVISOR.SET_VDA5050`, msg)
                    if (data) {
                        this.dispatch(setTicket({
                            to: DESTINATION.ROBOT,
                            topic: SUPERVISOR.SET_VDA5050,
                            data: { ...data, fromWebApp: true }
                        }));
                        this.dispatch(setTicket(msg));
                    } else {
                        console.error(`VDA_ORDER error : no order`)
                    }
                    break;
                case SUPERVISOR.SET_ACS:
                    console.log(`[_receiveFromApp] SET_ACS sent to the robot directly`);
                    break;
                default:
                    console.error(`[_receiveFromApp] unknown topic-- - ${msg.topic} `);
                    console.error(msg);
                    break;
            }
        } catch (err) {
            console.error(err);
        }
    }

    _receiveFromRobot = (msg) => {
        try {
            DEBUG &&
                msg.type !== TYPE_TO_APP.STATUS &&
                console.log('receiveFromRobot:', msg);

            switch (msg.type) {
                case TYPE_TO_APP.RESPONSE:
                    switch (msg.topic) {
                        case ACTION.NAV_INITIAL_POSE:
                        case ACTION.NAV_TO_POSE:
                        case ACTION.NAV_THROUGH_POSES:
                        case ACTION.BEEP:
                        case ACTION.SPEECH_TTS:
                            this.dispatch(setTicket({ ...msg, to: DESTINATION.APP }));
                            break;

                        // case ACTION.OBJECT_DETECTION:
                        //     this.dispatch(setObjectDetected(msg));
                        //     break;

                        // case ACTION.INSTRUCT_VLA:
                        //     if (TEST_ENABLE_INTERNAL_LOOP) {
                        //         this.dispatch(setMusicFile({ url: MUSIC.FUNKY, loop: false }));
                        //         this.dispatch(setTTSText('Robot Action Completed'));
                        //         setTimeout(() => {
                        //             this.dispatch(increaseRobotActionIndex(1));
                        //         }, 3000);
                        //     } else {
                        //         this.dispatch(setLangChainStatus({
                        //             status: LLMStatus.ACTION_COMPLETED,
                        //             data: JSON.parse(msg.data)
                        //         }));
                        //     }
                        //     break;
                        // case ACTION.LEARNING_INIT_POSE:
                        //     this.dispatch(setLearningResult(msg));
                        //     break;
                        // case ACTION.GELLO:
                        //     this.dispatch(setGelloStatus(msg.data));
                        //     break;
                        // case ACTION.CLOUD_LANGCHAIN:
                        //     this.dispatch(setLangChainStatus({ status: LLMStatus.ACTING, data: msg.data }));
                        //     break;
                        default:
                            console.error(`[receiveFromRobot] error on ${msg.topic}`);
                            console.error(msg);
                            break;
                    }
                    break;
                case TYPE_TO_APP.STATUS:
                    this._handleStatusFromRobot(msg)
                    break;
                default:
                    console.error(`[receiveFromRobot] invalid type ${msg.type}`);
                    break;
            }
        } catch (err) {
            console.error(err);
        }
    }


    _handleStatusFromRobot = (msg) => {
        switch (msg.topic) {
            case STATUS.PROXY:
            case STATUS.JOINT_STATES:
            case STATUS.FOLLOW_TARGET_STATES:
                /* ✅ STATUS only sent to dedicated component (e.g. URDFViewer, CanvasLocal) */
                if (this.dedicatedListener[msg.topic]) {
                    this.dedicatedListener[msg.topic](msg);

                    DEBUG &&
                        msg.topic !== STATUS.FOLLOW_TARGET_STATES &&
                        console.log('handleStatus to Dedicated component', msg);
                }
                break;
            case STATUS.JOY:
                this.dispatch(setJoy({ joy: msg.data }));
                break;
            case STATUS.NAV_FEEDBACK:
            case STATUS.NAV_PATH:
                break;
            default:
                console.log('invalid status:', msg);
                break;
        }
    }
}

const DEBUG = true;
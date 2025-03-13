// redux
import { setDisplayVideoUrl } from "../redux/slices/robot";
// component
import { ACTION } from "../../common/config-global";
import { TASK } from "../config-app";
import { setMusicFile } from "../redux/slices/app";

export default class NativeWebsocketClientTaskParser {
    constructor(pois, dispatch) {
        this.pois = pois;
        this.poiHome = undefined;
        this.dispatch = dispatch;
    }

    parseTask = (item) => {
        DEBUG_INFO && console.log(`parse task`, item);
        try {
            let topic;
            let data = item.data;
            switch (item.topic) {
                case TASK.BEEP:
                    topic = ACTION.BEEP;
                    break;
                case TASK.TTS:
                    topic = ACTION.SPEECH_TTS;
                    break;
                case TASK.FACE:
                    topic = ACTION.EXPRESSION_FACE;
                    break;
                case TASK.DISPLAY:
                    this.dispatch(setDisplayVideoUrl(item.data));
                    topic = ACTION.EXPRESSION_DISPLAY;
                    break;
                case TASK.MUSIC:
                    this.dispatch(setMusicFile({ url: item.data }));
                    topic = ACTION.EXPRESSION_MUSIC;
                    break;
                case TASK.INITIAL_POSE:
                    topic = ACTION.NAV_INITIAL_POSE;
                    data = { pose: this._getPose(item.data) }
                    break;
                case TASK.NAVIGATE:
                    topic = ACTION.NAV_TO_POSE;
                    data = { pose: this._getPose(item.data) }
                    break;
                // case TASK.ACS_NAVIGATE:
                //     topic = ACTION.NAV_THROUGH_TRAJS;
                //     break;

                case TASK.PICTURE:
                    topic = ACTION.DEV_CAMERA_LOGGING;
                    break;
                case TASK.MANIPULATE:
                    topic = ACTION.MANIPULATE;
                    break;
                default:
                    console.error(`parseTask() Unknown topic ${topic}`);
                    break;
            }
            return { topic, data };
        } catch (err) {
            console.error(err);
        }
    }

    parseResponseAction = (response) => {
        DEBUG_INFO && console.log(`parse response action`, response);
        try {
            let topic;
            switch (response.topic) {
                case ACTION.BEEP:
                    topic = TASK.BEEP;
                    break;
                case ACTION.SPEECH_TTS:
                    topic = TASK.TTS;
                    break;
                case ACTION.EXPRESSION_FACE:
                    topic = TASK.FACE;
                    break;
                case ACTION.EXPRESSION_DISPLAY:
                    topic = TASK.DISPLAY;
                    break;
                case ACTION.EXPRESSION_MUSIC:
                    topic = TASK.MUSIC;
                    break;

                case ACTION.NAV_INITIAL_POSE:
                    topic = TASK.INITIAL_POSE;
                    break;
                case ACTION.NAV_TO_POSE:
                    topic = TASK.NAVIGATE;
                    break;
                // case ACTION.NAV_THROUGH_TRAJS:
                //     topic = TASK.ACS_NAVIGATE;
                //     break;
                case ACTION.NAV_THROUGH_POSES:
                    topic = TASK.ACS_NAVIGATE;
                    break;

                case ACTION.DEV_CAMERA_LOGGING:
                    topic = TASK.PICTURE;
                    break;
                case ACTION.MANIPULATE:
                    topic = TASK.MANIPULATE;
                    break;
                default:
                    console.error(`❌ Unknown response`, response);
                    return;
            }
            return { ...response, topic };
        } catch (err) {
            console.error(err);
        }
    }

    _getPose = (data) => {
        try {
            const poi = this.pois.filter(p => p.poiId === parseInt(data))[0];
            return {
                position: {
                    x: poi.poseOrigin.posX,
                    y: poi.poseOrigin.posY,
                    z: poi.poseOrigin.posZ,
                },
                orientation: {
                    x: poi.poseOrigin.orientX,
                    y: poi.poseOrigin.orientY,
                    z: poi.poseOrigin.orientZ,
                    w: poi.poseOrigin.orientW,
                }
            }
        } catch (err) {
            console.error(`ignored/failed to _getPose()`)
            return data;
        }
    }
}

const DEBUG_INFO = true;
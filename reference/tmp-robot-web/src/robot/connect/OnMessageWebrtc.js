// component
import AbstractOnMessage from './AbstractOnMessage.js';

export default class OnMessageWebrtc extends AbstractOnMessage {
    constructor(dispatch) {
        super(dispatch, true);
    }

    setNativeSendFunc = (nativeSendFunc) => {
        this.nativeSendFunc = nativeSendFunc;
    }

    setDedicatedListener = (dedicatedListener) => {
        this.dedicatedListener = dedicatedListener;
    }

    // _handleStatus = (msg) => {
    //     switch (msg.topic) {
    //         case STATUS.JOINT_STATES:
    //         case STATUS.FOLLOW_TARGET_STATES:
    //             /* ✅ STATUS only sent to dedicated component (e.g. URDFViewer, CanvasLocal) */
    //             if (this.dedicatedListener[msg.topic]) {
    //                 this.dedicatedListener[msg.topic](msg);

    //                 DEBUG &&
    //                     msg.topic !== STATUS.FOLLOW_TARGET_STATES &&
    //                     console.log('handleStatus to Dedicated component', msg);

    //             }
    //             break;
    //         case STATUS.NAV_FEEDBACK:
    //         case STATUS.NAV_PATH:
    //         case STATUS.PROXY:
    //         default:
    //             console.error('handle error');
    //             break;
    //     }
    // }

    receiveFromRobot = (msg) => {
        this._receiveFromRobot(msg);
        return;
    }

    receiveFromApp = (msg) => {
        this._receiveFromApp(msg);
        return;
    }
}

import AbstractOnMessage from "./AbstractOnMessage";

export default class OnMessageMqtt extends AbstractOnMessage {
    constructor(dispatch) {
        super(dispatch, false);
    }

    setNativeSendFunc = (nativeSendFunc) => {
        this.nativeSendFunc = nativeSendFunc;
    }

    setDedicatedListener = (dedicatedListener) => {
        this.dedicatedListener = dedicatedListener;
    }

    _decode = (topic, payload) => {
        try {
            const decoder = new TextDecoder('utf-8');
            const decodedPayload = decoder.decode(payload);
            return JSON.parse(decodedPayload);
        } catch (err) {
            console.error(`[OnMessageMqtt] decode error`, topic, payload);
        }
    }

    receiveFromApp = (topic, payload) => {
        const msg = this._decode(topic, payload);
        this._receiveFromApp(msg);
        return;
    }

    receiveFromRobot = (topic, payload) => {
        const msg = this._decode(topic, payload);
        this._receiveFromRobot(msg);
        return;
    }
}
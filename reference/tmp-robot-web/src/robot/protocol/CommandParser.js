import { CORE_EVENT } from "./config-command.js";
import { VDA_ACTION, VDA_INFO } from "./vda5050/config-vda.js";
import VDACommand from "./vda5050/VDACommand.js";

class CommandParser {
    constructor(robotId, type = `${VDA_INFO.TITLE}`) {
        switch (type) {
            case VDA_INFO.TITLE:
            default:
                this.parser = new VDACommand(robotId);
                break;
        }
    }

    cancel = () => {
        return this.parser.cancel();
    }

    pause = () => {
        return this.parser.pause();
    }

    resume = () => {
        return this.parser.resume();
    }

    connect = () => {
        return this.parser.connect();
    }

    disconnect = () => {
        return this.parser.disconnect();
    }

    parseVDAToCoreEvent = (action) => {
        let event;
        switch (action.actionType) {
            case VDA_ACTION.PRE_DEF_START_PAUSE:
                event = CORE_EVENT.PAUSE;
                break;
            case VDA_ACTION.PRE_DEF_STOP_PAUSE:
                event = CORE_EVENT.RESUME;
                break;
            case VDA_ACTION.PRE_DEF_CANCEL_ORDER:
                event = CORE_EVENT.CANCEL;
                break;
            case VDA_ACTION.CONNECT_TO_ACS:
                event = CORE_EVENT.CONNECT;
                break;
            case VDA_ACTION.DISCONNECT_TO_ACS:
                event = CORE_EVENT.DISCONNECT;
                break;
            default:
                break;
        }
        return { event, params: action.actionParameters };
    }
}

export default CommandParser;
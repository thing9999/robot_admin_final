import { BlockingType, VDA_ACTION, VDA_INFO, VDA_SCHEME } from "./config-vda.js";

class VDACommand {
    constructor(serialNumber = '0001') {
        this.serialNumber = serialNumber;
        this.headerId = 1;
    }

    _parseParams = (params) => {
        const trimParams = params?.filter(p => p.key !== '' && p.value !== '');
        // TODO - remove JSON stringify
        return trimParams && JSON.stringify(trimParams);
    }

    _getAction = ({ actionType, blockingType, params }) => {
        return {
            actionType,
            blockingType,
            actionParameters: this._parseParams(params)
        }
    }

    _instantActions = (actionArray) => {
        this.headerId++;
        if (this.headerId > 90000) {
            this.headerId = 0;
        }

        const actions = [];
        actionArray.forEach(action => {
            actions.push(this._getAction({
                actionType: action.actionType,
                blockingType: action.blockingType || BlockingType.HARD,
                params: action.params
            }))
        })
        return {
            schema: VDA_SCHEME.INSTANT_ACTIONS,
            headerId: this.headerId,
            timestamp: `${Date.now()}`,
            version: VDA_INFO.VERSION,
            manufacturer: VDA_INFO.MANUFACTURER,
            serialNumber: this.serialNumber,
            actions,
            fromWebApp: true
        }
    }

    cancel = () => {
        return this._instantActions([{
            actionType: VDA_ACTION.PRE_DEF_CANCEL_ORDER,
        }]);
    }

    pause = () => {
        const r = this._instantActions([{
            actionType: VDA_ACTION.PRE_DEF_START_PAUSE,
        }]);
        console.log(r);
        return r;
    }

    resume = () => {
        return this._instantActions([{
            actionType: VDA_ACTION.PRE_DEF_STOP_PAUSE,
        }]);
    }

    disconnect = () => {
        return this._instantActions([{
            actionType: VDA_ACTION.DISCONNECT_TO_ACS,
        }]);
    }

    connect = () => {
        return this._instantActions([{
            actionType: VDA_ACTION.CONNECT_TO_ACS,
        }]);
    }
}

export default VDACommand;
export default class VDAParser {
    hasError(robotState) {
        if (!robotState?.currentPose) {
            DEBUG && console.log(`🚨 No current pose 🚨`, robotState);
            return `No pose`;
        }

        if (this.getTrafficId(robotState)) {
            DEBUG_INFO && console.log(`🚨 Paused by traffic 🚨`);
            return `Traffic`;
        }
    }

    getTrafficId(robotState) {
        let trafficId;
        if (robotState?.information) {
            for (let i = 0; i < robotState.information.length; i++) {
                const info = robotState.information[i];
                switch (info.infoType) {
                    case 'traffic':
                        if (info.infoReferences) {
                            for (let j = 0; j < info.infoReferences.length; j++) {
                                const ref = info.infoReferences[j];
                                if (ref.referenceKey === 'cause') {
                                    trafficId = ref.referenceValue;
                                    break;
                                }
                            }
                        }
                        break;
                    default:
                        break;
                }
            }
        }
        return trafficId;
    }
}

const DEBUG = true;
const DEBUG_INFO = false;
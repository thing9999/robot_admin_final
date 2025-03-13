import iconElectricDevice from '../../assets/icons/electro-devices.svg';
import iconBase from '../../assets/icons/home-svgrepo-com.svg';
import iconPhotozone from '../../assets/icons/compact-camera-svgrepo-com.svg';
import iconCart from '../../assets/icons/luggage-tools-and-utensils-svgrepo-com.svg';
import iconTarget from '../../assets/icons/shooting-svgrepo-com.svg';
import iconRobotFace from '../../assets/icons/robot-face-svgrepo-com.svg';
// import iconMobileManipulator from '../../assets/icons/robot-ai-svgrepo-com.svg';
import iconWaypoint from '../../assets/icons/waypoint.svg';
import { WAYPOINT_TYPE } from '../core/config-fabric-vda';


export const getNodeIcon = (nodeType) => {
    let image;
    switch (nodeType) {
        case WAYPOINT_TYPE.BASE:
            image = iconBase;
            break;
        case WAYPOINT_TYPE.PHOTOZONE:
            image = iconPhotozone;
            break;
        case WAYPOINT_TYPE.CART:
            image = iconCart;
            break;
        case WAYPOINT_TYPE.NODE:
            image = iconTarget;
            break;
        case WAYPOINT_TYPE.ROBOT:
            image = iconRobotFace;
            // image = iconMobileManipulator;
            break;
        case WAYPOINT_TYPE.CHARGER:
            image = iconElectricDevice;
            break;
        default:
            image = iconWaypoint;
            break;
    }
    return image;
}
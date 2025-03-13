import { ROLE } from "../core/config-fabric-vda";
import AbstractPrimitive from "./AbstractPrimitive";

const COLOR_READ_ONLY = '#bfc3c9';
const COLOR_MODIFIABLE = '#4287f5';

export default class Node extends AbstractPrimitive {
    constructor(nodeId) {
        super(nodeId, 0.5);
    }

    createFabObj = async ({
        node,
        angleRadian = 0,
        useImage = false,
        isReadOnly = false,
    }) => {
        const userMapXY = this.matrix.translatePoseRobotToUser(node.x, node.y);
        
        DEBUG_INFO && console.log(`[Node] createFabObj[${node.nodeId}], node: ${node.x}, ${node.y} user: ${userMapXY.x}, ${userMapXY.y}`);

        let obj;
        let title = node.nodeId;
        try {
            title = parseInt(title);
            if (Number.isNaN(title)) {
                title = node.nodeId;
            }
        } catch (err) { }

        if (useImage) {
            obj = await this._createIcon({ type: node.type, title });
        } else {
            obj = this._createPoly({ angleRadian, color: isReadOnly ? COLOR_READ_ONLY : COLOR_MODIFIABLE, title });
        }

        obj.set({
            role: ROLE.NODE,
            node,
            isReadOnly,
            top: userMapXY.y,
            left: userMapXY.x,
            scaleX: this.scale,
            scaleY: this.scale,
            originX: 'center',
            originY: 'center',
            hasControls: false,
            hasBorders: false,
            // selectable: !isReadOnly,
            // evented: !isReadOnly,
            selectable: true,
            evented: true,
            lockMovementX: isReadOnly,
            lockMovementY: isReadOnly,

        })

        return obj;
    }
}

const DEBUG_INFO = false;
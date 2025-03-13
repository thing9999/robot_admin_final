import { fabric } from "fabric";
import FabricMatrix from "../core/FabricMaxtrix";
import { DEFAULT_STROKE_WIDTH } from "../core/config-fabric-vda";

export default class DrawVDAOrder {
    constructor(fab) {
        this.fab = fab;
        this.matrix = FabricMatrix.getInstance();
        this.edgeList = [];
    }

    deleteAll = () => {
        try {
            this.edgeList.forEach(obj => {
                if (!(this.isDrawingOrderGiven && obj.name !== 'CNS_ACS')) {
                    this.fab.remove(obj);
                }
            });
        } catch (err) {
            console.error(err);
        }
    }

    draw = (orderFabricObjectList, name, color) => {
        DEBUG_INFO && console.log(`orderFabricObjectList name=${name} color=${color}`, orderFabricObjectList);
        if (!this.isDrawingOrderGiven) {
            this.deleteAll();
        }
        for (let i = 0; i < orderFabricObjectList.length; i++) {
            if (i === 0) {
                this.prevObj = orderFabricObjectList[i];
                DEBUG_INFO && console.log(`this.prevObj`, this.prevObj)
            } else {
                const obj = orderFabricObjectList[i];
                DEBUG_INFO && console.log(`this.prevObj`, this.prevObj, obj)
                const edge = new fabric.Line([
                    this.prevObj.left,
                    this.prevObj.top,
                    obj.left,
                    obj.top
                ], {
                    stroke: color || 'blue',
                    strokeWidth: DEFAULT_STROKE_WIDTH * FabricMatrix.getInstance().getScale(),
                });
                edge.selectable = false;
                edge.evented = false;
                edge.edgeId = `${this.prevObj.title}_${obj.title}`;
                edge.name = name;
                DEBUG_INFO && console.log(`added path ${edge.edgeId}`);
                this.fab.add(edge);
                this.edgeList.push(edge);

                this.prevObj = orderFabricObjectList[i];
            }
        };
        this.fab.renderAll();
    }

    drawFromOrder = (orderJson, waypointList) => {
        DEBUG_INFO && console.log(`drawFromOrder`, orderJson, waypointList);
        this.isDrawingOrderGiven = true;
        this.draw(waypointList, 'CNS_ACS', 'red');
    }

    destroy = () => {
        DEBUG_INFO && console.log('destroy');
    }

    /* 
    updatePosition = ({ node, x, y }) => {
        const f = this.matrix.translatePoseRobotToUser(x, y);
        node.left = f.x;
        node.top = f.y;

        console.log(node)

        node.lineIn && node.lineIn.set({ 'x2': node.left + node.width / 2, 'y2': node.top + node.height / 2 });
        node.lineOut && node.lineOut.set({ 'x1': node.left + node.width / 2, 'y1': node.top + node.height / 2 });

        this.fab.renderAll();
    } 
    */
}

// eslint-disable-next-line no-unused-vars
const DEBUG = true;
const DEBUG_INFO = false;
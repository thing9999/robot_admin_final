import { fabric } from "fabric";
// redux
import { createNode } from "../../redux/slices/site";
// component
import ColorPicker from "../../util/ColorPicker";
import { convertPoseToEuler, quaternionToYaw, radianToDegree } from "../../util/mathUtil";
import { ROLE } from "../core/config-fabric-vda";
import FabricMatrix from "../core/FabricMaxtrix";
import Robot from "../primitive/Robot";
import VDAParser from "../../protocol/vda5050/VDAParser";
import Node from "../primitive/Node";

const DEFAULT_STROKE_WIDTH = 3;
const TIMEOUT_SNAPSHOT = 5000;

const USE_GROUP_FOR_NODES = false;  // ISSUE: nodes are invisible when grouping
const USE_GROUP_FOR_ORDER = true;

export default class DrawSnapshot {
    constructor({
        fab,
        isRobot = false,
        currentRobotId,
        currentMapId,
        interval,
        dispatch
    }) {
        this.fab = fab;
        this.isRobot = isRobot;
        this.currentRobotId = currentRobotId;
        this.currentMapId = currentMapId;
        this.interval = interval;
        this.dispatch = dispatch;

        this.colorPicker = new ColorPicker();
        this.vdaParser = new VDAParser();
        this.refresh();
    }

    refresh = () => {
        DEBUG_INFO && console.log(`🌟🌟🌟🌟🌟🌟refresh canvas`);
        this._deleteAll();
        this.robots = {};
        this.nodes = {};
        this.edgeList = [];
    }

    drawNodeList = async (nodeList) => {
        const nodeStates = nodeList.map(node => ({
            nodeId: node.nodeId,
            description: node.description,
            nodePosition: {
                x: node.x,
                y: node.y,
                theta: node.theta
            },
            fab: {
                top: node.top,
                left: node.left,
                isReadOnly: node.isReadOnly,
            }
        }));
        console.log(`drawNodeList`, nodeStates);
        await this._drawCommonNodes(nodeStates, false);
    }

    draw = (snapshots) => {
        this._checkPerformance();

        snapshots.forEach(async (snapshot) => {
            try {
                const robotId = snapshot.robotId;

                if (this.isRobot && robotId !== this.currentRobotId) {
                    return;
                }
                DEBUG_INFO && console.log(`draw snapshot of ${snapshot.robotId}`); // robotId, raw, updated

                const robotState = JSON.parse(snapshot.raw);

                let isSnapshotUpdated = true;
                let isDrawOrder = true;
                if (!this.robots[robotId]) {
                    const color = this.colorPicker.assign(robotId);

                    const robot = new Robot(robotId, color);
                    const x = robotState.currentPose?.position?.x || 0;
                    const y = robotState.currentPose?.position?.y || 0;
                    const userMapXY = FabricMatrix.getInstance().translatePoseRobotToUser(x, y);
                    const angleRadian = quaternionToYaw(robotState.currentPose?.orientation);

                    const obj = await robot.createFabObj({ userMapXY, angleRadian, robotId });
                    this.fab.add(obj);
                    this.fab.bringToFront(obj);

                    this.robots[robotId] = {
                        robotId,
                        fab: robot,
                        color,
                        updated: snapshot.updated,
                        robotState
                    };
                } else {
                    const prevRobotState = this.robots[robotId].robotState;
                    DEBUG_INFO && console.log('prevRobotState', this.robots[robotId], prevRobotState, robotState);
                    if (prevRobotState?.orderId === robotState.orderId
                        && prevRobotState.orderUpdateId === robotState.orderUpdateId) {
                        isDrawOrder = false;
                    }

                    if (new Date() - new Date(snapshot.updated) > TIMEOUT_SNAPSHOT) {
                        isSnapshotUpdated = false;
                    }
                }

                this.robots[robotId].isDrawOrder = isDrawOrder;

                if (isSnapshotUpdated) {
                    DEBUG_INFO && console.log(`[${robotId}] robotState isDrawOrder:${isDrawOrder}`, robotState);

                    this.robots[robotId].updated = snapshot.updated;
                    this.robots[robotId].robotState = robotState;

                    await this._draw(this.robots[robotId]);
                } else {
                    this.robots[robotId].fab.setError(`No Response`);
                }
            } catch (err) {
                console.error(err);
            }
        });
    }

    _draw = async (robotInfo) => {
        try {
            if (robotInfo.isDrawOrder) {
                const { robotId, robotState } = robotInfo;
                DEBUG_INFO && console.log(`_draw() ${robotId} isDrawOrder: true`, DEBUG_INFO ? robotState : '');
                const nodeFabList = await this._drawCommonNodes(robotState.nodeStates);
                this._drawOrder(robotInfo, nodeFabList);
            }

            await this._drawRobot(robotInfo);

            this.fab.renderAll();
        } catch (err) {
            console.log(`robotInfo`, robotInfo);
            console.error(err);
        }
    }

    _drawCommonNodes = async (nodeStates, isCreateDB = true) => {
        try {
            const nodeFabList = [];
            for (let i = 0; i < nodeStates.length; i++) {
                const nodeState = nodeStates[i];

                if (this.nodes[nodeState.nodeId]) {
                    DEBUG_INFO && console.log(`_drawCommonNodes() node ${nodeState.nodeId} already exists`);
                    nodeFabList.push(this.nodes[nodeState.nodeId]);
                } else {
                    const isReadOnly = nodeState.fab?.isReadOnly !== false;
                    DEBUG_INFO && console.log(`_drawCommonNodes() node ${nodeState.nodeId} added isReadOnly: ${isReadOnly}`, nodeState);

                    const node = {
                        nodeId: nodeState.nodeId,
                        role: ROLE.NODE,
                        x: nodeState.nodePosition.x,
                        y: nodeState.nodePosition.y,
                        theta: nodeState.nodePosition.theta || 0,
                    }
                    const nodeFab = await new Node(nodeState.nodeId).createFabObj({
                        node,
                        useImage: false,
                        isReadOnly
                    });

                    nodeFabList.push(nodeFab);
                    this.nodes[nodeState.nodeId] = nodeFab;

                    if (isCreateDB) {
                        const newNode = {
                            ownerMapId: this.currentMapId,
                            nodeId: nodeState.nodeId,
                            type: ROLE.NODE,
                            x: nodeState.nodePosition.x,
                            y: nodeState.nodePosition.y,
                            top: nodeFab.top,
                            left: nodeFab.left,
                            isReadOnly
                        }
                        this.dispatch(createNode(newNode, this.currentMapId));
                    }

                    if (!USE_GROUP_FOR_NODES) {
                        nodeFab.name = `node_${nodeState.nodeId}`;
                        this.fab.add(nodeFab);
                    }
                };
            }

            if (USE_GROUP_FOR_NODES) {
                const groupName = 'nodeList';
                this._removeGroupByName(groupName);
                const group = new fabric.Group(this.nodes);
                group.name = groupName;
                group.selectable = false;
                this.fab.add(group);
            }
            return nodeFabList;
        } catch (err) {
            console.log(`nodeStates`, nodeStates);
            console.error(err);
        }
    }

    _drawOrder = (robotInfo, nodeFabList) => {
        const { color, robotId } = robotInfo;

        if (!USE_GROUP_FOR_ORDER) {
            this._deleteOrder(robotInfo);
        }

        DEBUG_INFO && console.log(`_drawOrder color=${color}`, robotInfo, nodeFabList);

        const edgeFabList = [];
        for (let i = 0; i < nodeFabList.length; i++) {
            if (i === 0) {
                this.prevObj = nodeFabList[i];
                DEBUG_INFO && console.log(`this.prevObj`, this.prevObj)
            } else {
                const obj = nodeFabList[i];
                DEBUG_INFO && console.log(`this.prevObj`, this.prevObj, obj);

                const strokeWidth = DEFAULT_STROKE_WIDTH * FabricMatrix.getInstance().getScale();
                const centerXY = obj.getCenterPoint();
                const edge = new fabric.Line([
                    this.prevObj.left,
                    this.prevObj.top,
                    centerXY.x,
                    centerXY.y,
                ], {
                    stroke: color || 'blue',
                    strokeWidth,
                    opacity: 0.6,
                    selectable: false,
                    evented: false,
                    edgeId: `${this.prevObj.title}_${obj.title}`,
                    role: ROLE.EDGE,
                });

                DEBUG_INFO && console.log(`added order edge`, edge);

                this.edgeList.push(edge);
                this.prevObj = nodeFabList[i];

                edgeFabList.push(edge);

                if (!USE_GROUP_FOR_ORDER) {
                    edge.name = `order`;
                    edge.createdBy = `${robotId}`;
                    this.fab.add(edge);
                }
            }
        };

        if (USE_GROUP_FOR_ORDER) {
            const groupName = `order_${robotId}`;
            this._removeGroupByName(groupName);
            const group = new fabric.Group(edgeFabList, {
                name: groupName,
                selectable: false,
                evented: false,
            });
            this.fab.add(group);
        }
    }

    _deleteOrder = (robotInfo) => {
        const name = `order_${robotInfo.robotId}`;
        const objects = this.fab.getObjects();
        objects.forEach(obj => {
            if (name === obj.name) {
                DEBUG_INFO && console.log(`deleteOrder ${name}`);
                this.fab.remove(obj)
            }
        });
        this.edgeList.filter(edge => edge.name !== name);
    }

    _drawRobot = async (robotInfo) => {
        try {
            const { fab, robotState } = robotInfo;

            const hasError = this.vdaParser.hasError(robotState);
            if (hasError) {
                fab.setError(hasError);
                return;
            }

            const euler = convertPoseToEuler(robotState?.currentPose);
            const x = euler ? euler.x : 10;
            const y = euler ? euler.y : 10;
            const userPos = FabricMatrix.getInstance().translatePoseRobotToUser(x, y);
            const degree = radianToDegree(euler?.theta || 0);

            DEBUG_INFO && console.log(`userMapXY`, userPos, degree);

            fab.updateState(userPos, degree, this.interval);

            this.fab.bringToFront(fab.getFabObj());
        } catch (err) {
            console.error(err);
            console.log(`draw robot state failed - ${err.message}`);
        }
    }

    _deleteAll = () => {
        try {
            const objects = this.fab.getObjects();
            objects.forEach(obj => {
                this.fab.remove(obj)
            });
        } catch (err) {
            console.error(err);
        }
    }

    destroy = () => {
        DEBUG && console.log('TODO destroy');
    }

    _removeGroupByName = (groupName) => {
        const objects = this.fab.getObjects();
        for (let i = 0; i < objects.length; i++) {
            if (objects[i] instanceof fabric.Group && objects[i].name === groupName) {
                this.fab.remove(objects[i]);
                break;
            }
        }
    }

    _checkPerformance = () => {
        if (DEBUG_PERFORMANCE) {
            const objs = this.fab.getObjects();
            console.log(`draw #objects=${objs.length}`, objs.map(obj => `${obj.name || obj.robotId}\n`));
        }
    }

    _countDuplicates = (arr) => {
        const counts = arr.reduce((acc, item) => {
            acc[item.name] = (acc[item.name] || 0) + 1;
            acc[item.id] = (acc[item.id] || 0) + 1;
            return acc;
        }, {});

        const duplicates = Object.entries(counts)
            .filter(([key, count]) => count > 1)
            .map(([key, count]) => ({ key, count }));

        return duplicates?.length > 0 && duplicates;
    };
}

const DEBUG = true;
const DEBUG_INFO = false;
const DEBUG_PERFORMANCE = false;